/* Choko — minimal QR Code encoder, Byte mode + error-correction level M only.
   Ported from the `qrcode` npm package (MIT, https://github.com/soldair/node-qrcode),
   which implements ISO/IEC 18004. Vendored as a local file (no CDN) so it fits
   Choko's same-origin script-src CSP and its no-external-dependency approach.
   Enough to turn a short ASCII otpauth:// URI into a scannable QR <svg>. */
window.ChokoQR = (function () {
"use strict";

// Error-correction level M: blocks, EC codewords and total codewords per version (1..40),
// and total codewords per version at index [version] (index 0 unused).
const BLOCKS_M = [1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16,17,17,18,20,21,23,25,26,28,29,31,33,35,37,38,40,43,45,47,49];
const EC_CODEWORDS_M = [10,16,26,36,48,64,72,88,110,130,150,176,198,216,240,280,308,338,364,416,442,476,504,560,588,644,700,728,784,812,868,924,980,1036,1064,1120,1204,1260,1316,1372];
const TOTAL_CODEWORDS = [0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];

function symbolSize(version) { return version * 4 + 17; }
function charCountBits(version) { return version < 10 ? 8 : 16; } // Byte mode: [8,16,16]

function bestVersion(byteLen) {
  for (let v = 1; v <= 40; v++) {
    const dataBits = (TOTAL_CODEWORDS[v] - EC_CODEWORDS_M[v - 1]) * 8;
    const usableBits = dataBits - (4 + charCountBits(v)); // mode indicator + char count
    if (byteLen <= Math.floor(usableBits / 8)) return v;
  }
  return 0;
}

// ---- Galois field GF(256), QR's primitive polynomial 0x11D ----
const GF_EXP = new Uint8Array(512), GF_LOG = new Uint8Array(256);
(function () {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x; GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11D;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();
function gfMul(x, y) { return (x === 0 || y === 0) ? 0 : GF_EXP[GF_LOG[x] + GF_LOG[y]]; }

function polyMul(p1, p2) {
  const c = new Uint8Array(p1.length + p2.length - 1);
  for (let i = 0; i < p1.length; i++) for (let j = 0; j < p2.length; j++) c[i + j] ^= gfMul(p1[i], p2[j]);
  return c;
}
function polyMod(dividend, divisor) {
  let result = new Uint8Array(dividend);
  while (result.length - divisor.length >= 0) {
    const coeff = result[0];
    for (let i = 0; i < divisor.length; i++) result[i] ^= gfMul(divisor[i], coeff);
    let offset = 0; while (offset < result.length && result[offset] === 0) offset++;
    result = result.slice(offset);
  }
  return result;
}
function genECPoly(degree) {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) poly = polyMul(poly, new Uint8Array([1, GF_EXP[i]]));
  return poly;
}
function rsEncode(data, degree) {
  const genPoly = genECPoly(degree);
  const padded = new Uint8Array(data.length + degree);
  padded.set(data);
  const remainder = polyMod(padded, genPoly);
  const start = degree - remainder.length;
  if (start > 0) { const buf = new Uint8Array(degree); buf.set(remainder, start); return buf; }
  return remainder;
}

// ---- bit buffer ----
function BitBuffer() { this.buffer = []; this.length = 0; }
BitBuffer.prototype.putBit = function (bit) {
  const idx = Math.floor(this.length / 8);
  if (this.buffer.length <= idx) this.buffer.push(0);
  if (bit) this.buffer[idx] |= (0x80 >>> (this.length % 8));
  this.length++;
};
BitBuffer.prototype.put = function (num, len) {
  for (let i = 0; i < len; i++) this.putBit(((num >>> (len - i - 1)) & 1) === 1);
};

function bchDigit(data) { let d = 0; while (data !== 0) { d++; data >>>= 1; } return d; }

// Format info: (15,5) BCH code over {errorCorrectionLevel bits, mask}. Level M -> bit 0.
const G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
const G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);
const G15_BCH = bchDigit(G15);
function formatBits(mask) {
  const data = (0 << 3) | mask; // level M bit = 0
  let d = data << 10;
  while (bchDigit(d) - G15_BCH >= 0) d ^= (G15 << (bchDigit(d) - G15_BCH));
  return ((data << 10) | d) ^ G15_MASK;
}

// Version info: (18,6) Golay code, only needed for version >= 7.
const G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
const G18_BCH = bchDigit(G18);
function versionBits(version) {
  let d = version << 12;
  while (bchDigit(d) - G18_BCH >= 0) d ^= (G18 << (bchDigit(d) - G18_BCH));
  return (version << 12) | d;
}

function alignmentCoords(version) {
  if (version === 1) return [];
  const posCount = Math.floor(version / 7) + 2;
  const size = symbolSize(version);
  const intervals = size === 145 ? 26 : Math.ceil((size - 13) / (2 * posCount - 2)) * 2;
  const positions = [size - 7];
  for (let i = 1; i < posCount - 1; i++) positions[i] = positions[i - 1] - intervals;
  positions.push(6);
  return positions.reverse();
}
function alignmentPositions(version) {
  const pos = alignmentCoords(version), n = pos.length, coords = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)) continue;
    coords.push([pos[i], pos[j]]);
  }
  return coords;
}

// ---- matrix (module) buffer ----
function Matrix(size) {
  this.size = size;
  this.data = new Uint8Array(size * size);
  this.reserved = new Uint8Array(size * size);
}
Matrix.prototype.set = function (row, col, value, reserved) {
  const i = row * this.size + col;
  this.data[i] = value ? 1 : 0;
  if (reserved) this.reserved[i] = 1;
};
Matrix.prototype.get = function (row, col) { return this.data[row * this.size + col]; };
Matrix.prototype.xor = function (row, col, value) { this.data[row * this.size + col] ^= value ? 1 : 0; };
Matrix.prototype.isReserved = function (row, col) { return this.reserved[row * this.size + col]; };

function setupFinderPatterns(m, version) {
  const size = m.size;
  const positions = [[0, 0], [size - 7, 0], [0, size - 7]];
  for (const [row, col] of positions) {
    for (let r = -1; r <= 7; r++) {
      if (row + r <= -1 || size <= row + r) continue;
      for (let c = -1; c <= 7; c++) {
        if (col + c <= -1 || size <= col + c) continue;
        const dark = (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
          (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        m.set(row + r, col + c, dark, true);
      }
    }
  }
}
function setupTimingPattern(m) {
  const size = m.size;
  for (let r = 8; r < size - 8; r++) {
    const value = r % 2 === 0;
    m.set(r, 6, value, true);
    m.set(6, r, value, true);
  }
}
function setupAlignmentPatterns(m, version) {
  for (const [row, col] of alignmentPositions(version)) {
    for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) {
      const dark = (r === -2 || r === 2 || c === -2 || c === 2 || (r === 0 && c === 0));
      m.set(row + r, col + c, dark, true);
    }
  }
}
function setupVersionInfo(m, version) {
  if (version < 7) return;
  const size = m.size, bits = versionBits(version);
  for (let i = 0; i < 18; i++) {
    const row = Math.floor(i / 3), col = (i % 3) + size - 8 - 3, mod = ((bits >> i) & 1) === 1;
    m.set(row, col, mod, true);
    m.set(col, row, mod, true);
  }
}
function setupFormatInfo(m, mask) {
  const size = m.size, bits = formatBits(mask);
  for (let i = 0; i < 15; i++) {
    const mod = ((bits >> i) & 1) === 1;
    if (i < 6) m.set(i, 8, mod, true);
    else if (i < 8) m.set(i + 1, 8, mod, true);
    else m.set(size - 15 + i, 8, mod, true);
    if (i < 8) m.set(8, size - i - 1, mod, true);
    else if (i < 9) m.set(8, 15 - i - 1 + 1, mod, true);
    else m.set(8, 15 - i - 1, mod, true);
  }
  m.set(size - 8, 8, true, true);
}
function setupData(m, data) {
  const size = m.size;
  let inc = -1, row = size - 1, bitIndex = 7, byteIndex = 0;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    while (true) {
      for (let c = 0; c < 2; c++) {
        if (!m.isReserved(row, col - c)) {
          let dark = false;
          if (byteIndex < data.length) dark = (((data[byteIndex] >>> bitIndex) & 1) === 1);
          m.set(row, col - c, dark);
          bitIndex--;
          if (bitIndex === -1) { byteIndex++; bitIndex = 7; }
        }
      }
      row += inc;
      if (row < 0 || size <= row) { row -= inc; inc = -inc; break; }
    }
  }
}

function getMaskAt(pattern, i, j) {
  switch (pattern) {
    case 0: return (i + j) % 2 === 0;
    case 1: return i % 2 === 0;
    case 2: return j % 3 === 0;
    case 3: return (i + j) % 3 === 0;
    case 4: return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
    case 5: return (i * j) % 2 + (i * j) % 3 === 0;
    case 6: return ((i * j) % 2 + (i * j) % 3) % 2 === 0;
    case 7: return ((i * j) % 3 + (i + j) % 2) % 2 === 0;
  }
}
function applyMask(pattern, m) {
  const size = m.size;
  for (let col = 0; col < size; col++) for (let row = 0; row < size; row++) {
    if (m.isReserved(row, col)) continue;
    m.xor(row, col, getMaskAt(pattern, row, col));
  }
}
function penaltyN1(m) {
  const size = m.size; let points = 0;
  for (let row = 0; row < size; row++) {
    let sameCol = 0, sameRow = 0, lastCol = null, lastRow = null;
    for (let col = 0; col < size; col++) {
      let v = m.get(row, col);
      if (v === lastCol) sameCol++; else { if (sameCol >= 5) points += 3 + (sameCol - 5); lastCol = v; sameCol = 1; }
      v = m.get(col, row);
      if (v === lastRow) sameRow++; else { if (sameRow >= 5) points += 3 + (sameRow - 5); lastRow = v; sameRow = 1; }
    }
    if (sameCol >= 5) points += 3 + (sameCol - 5);
    if (sameRow >= 5) points += 3 + (sameRow - 5);
  }
  return points;
}
function penaltyN2(m) {
  const size = m.size; let points = 0;
  for (let row = 0; row < size - 1; row++) for (let col = 0; col < size - 1; col++) {
    const sum = m.get(row, col) + m.get(row, col + 1) + m.get(row + 1, col) + m.get(row + 1, col + 1);
    if (sum === 4 || sum === 0) points++;
  }
  return points * 3;
}
function penaltyN3(m) {
  const size = m.size; let points = 0;
  for (let row = 0; row < size; row++) {
    let bitsCol = 0, bitsRow = 0;
    for (let col = 0; col < size; col++) {
      bitsCol = ((bitsCol << 1) & 0x7FF) | m.get(row, col);
      if (col >= 10 && (bitsCol === 0x5D0 || bitsCol === 0x05D)) points++;
      bitsRow = ((bitsRow << 1) & 0x7FF) | m.get(col, row);
      if (col >= 10 && (bitsRow === 0x5D0 || bitsRow === 0x05D)) points++;
    }
  }
  return points * 40;
}
function penaltyN4(m) {
  let dark = 0;
  for (let i = 0; i < m.data.length; i++) dark += m.data[i];
  const k = Math.abs(Math.ceil((dark * 100 / m.data.length) / 5) - 10);
  return k * 10;
}
function bestMask(m, version) {
  let best = 0, lowest = Infinity;
  for (let p = 0; p < 8; p++) {
    setupFormatInfo(m, p);
    if (version >= 7) setupVersionInfo(m, version);
    applyMask(p, m);
    const penalty = penaltyN1(m) + penaltyN2(m) + penaltyN3(m) + penaltyN4(m);
    applyMask(p, m); // undo
    if (penalty < lowest) { lowest = penalty; best = p; }
  }
  return best;
}

function createCodewords(bitBuffer, version) {
  const totalCodewords = TOTAL_CODEWORDS[version];
  const ecTotalCodewords = EC_CODEWORDS_M[version - 1];
  const dataTotalCodewords = totalCodewords - ecTotalCodewords;
  const ecTotalBlocks = BLOCKS_M[version - 1];
  const blocksInGroup2 = totalCodewords % ecTotalBlocks;
  const blocksInGroup1 = ecTotalBlocks - blocksInGroup2;
  const totalCodewordsInGroup1 = Math.floor(totalCodewords / ecTotalBlocks);
  const dataCodewordsInGroup1 = Math.floor(dataTotalCodewords / ecTotalBlocks);
  const dataCodewordsInGroup2 = dataCodewordsInGroup1 + 1;
  const ecCount = totalCodewordsInGroup1 - dataCodewordsInGroup1;

  const buffer = new Uint8Array(bitBuffer.buffer);
  let offset = 0;
  const dcData = new Array(ecTotalBlocks), ecData = new Array(ecTotalBlocks);
  let maxDataSize = 0;
  for (let b = 0; b < ecTotalBlocks; b++) {
    const dataSize = b < blocksInGroup1 ? dataCodewordsInGroup1 : dataCodewordsInGroup2;
    dcData[b] = buffer.slice(offset, offset + dataSize);
    ecData[b] = rsEncode(dcData[b], ecCount);
    offset += dataSize;
    maxDataSize = Math.max(maxDataSize, dataSize);
  }
  const data = new Uint8Array(totalCodewords);
  let index = 0;
  for (let i = 0; i < maxDataSize; i++) for (let r = 0; r < ecTotalBlocks; r++) if (i < dcData[r].length) data[index++] = dcData[r][i];
  for (let i = 0; i < ecCount; i++) for (let r = 0; r < ecTotalBlocks; r++) data[index++] = ecData[r][i];
  return data;
}

function buildMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const version = bestVersion(bytes.length);
  if (!version) throw new Error("Too much data for a QR code");

  const buffer = new BitBuffer();
  buffer.put(0b0100, 4); // Byte mode indicator
  buffer.put(bytes.length, charCountBits(version));
  for (let i = 0; i < bytes.length; i++) buffer.put(bytes[i], 8);

  const totalCodewords = TOTAL_CODEWORDS[version];
  const ecTotalCodewords = EC_CODEWORDS_M[version - 1];
  const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
  if (buffer.length + 4 <= dataTotalCodewordsBits) buffer.put(0, 4);
  while (buffer.length % 8 !== 0) buffer.putBit(0);
  const remainingBytes = (dataTotalCodewordsBits - buffer.length) / 8;
  for (let i = 0; i < remainingBytes; i++) buffer.put(i % 2 ? 0x11 : 0xEC, 8);

  const dataCodewords = createCodewords(buffer, version);
  const m = new Matrix(symbolSize(version));
  setupFinderPatterns(m, version);
  setupTimingPattern(m);
  setupAlignmentPatterns(m, version);
  setupFormatInfo(m, 0); // reserve format-info area before placing data
  if (version >= 7) setupVersionInfo(m, version);
  setupData(m, dataCodewords);

  const mask = bestMask(m, version);
  applyMask(mask, m);
  setupFormatInfo(m, mask);
  if (version >= 7) setupVersionInfo(m, version);
  return m;
}

/* Render `text` as an SVG QR code string. `moduleSize` is the pixel size of one
   module; `margin` is the quiet zone, in modules (QR codes need at least 4). */
function toSVG(text, opts) {
  opts = opts || {};
  const moduleSize = opts.moduleSize || 6, margin = opts.margin == null ? 4 : opts.margin;
  const m = buildMatrix(text);
  const size = m.size, px = (size + margin * 2) * moduleSize;
  let path = "";
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (m.get(row, col)) {
        const x = (col + margin) * moduleSize, y = (row + margin) * moduleSize;
        path += `M${x},${y}h${moduleSize}v${moduleSize}h${-moduleSize}z`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${px} ${px}" width="${px}" height="${px}" role="img" aria-label="QR code">` +
    `<rect width="${px}" height="${px}" fill="#fff"/><path d="${path}" fill="#14213D"/></svg>`;
}

return { toSVG: toSVG, buildMatrix: buildMatrix };
})();
