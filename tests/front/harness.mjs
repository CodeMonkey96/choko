// Loads a Choko browser script into a fresh, sandboxed fake browser so tests can
// use what it puts on `window`. No real browser or server is needed.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
    clear: () => data.clear(),
    key: (i) => [...data.keys()][i] ?? null,
    get length() { return data.size; },
  };
}

// globals: anything extra the script expects (fetch, navigator, ...).
// Pass an existing `window` to load several scripts into the same page.
export function loadScript(relPath, { window, globals = {} } = {}) {
  const win = window ?? {
    localStorage: memoryStorage(),
    location: { origin: "http://localhost:8000", pathname: "/" },
    addEventListener: () => {},
    removeEventListener: () => {},
    document: {
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, appendChild() {} }),
      addEventListener: () => {},
      body: { appendChild() {} },
    },
    console,
    setTimeout,
    clearTimeout,
  };
  Object.assign(win, globals);
  win.window = win;
  win.self = win;
  const ctx = vm.isContext(win) ? win : vm.createContext(win);
  vm.runInContext(readFileSync(join(ROOT, relPath), "utf8"), ctx, { filename: relPath });
  return { window: ctx };
}
