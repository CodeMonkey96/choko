"""Download the Choko web fonts into public/fonts/ so pages load them from this server, not Google.

Run once (and again only if the font list changes):  python3 tools/fetch_fonts.py
Writes public/fonts/*.woff2 and public/fonts/fonts.css. Commit both.
Why: Google Fonts CSS changes per browser, so it can't carry a Subresource Integrity hash; self-hosting
removes the third-party request and lets the CSP drop fonts.googleapis.com / fonts.gstatic.com.
"""
import hashlib, os, re, urllib.request

FAMILIES = "family=Baloo+2:wght@600;800&family=Nunito:wght@400;600;800&family=Inter:wght@400;600"
CSS_URL = "https://fonts.googleapis.com/css2?" + FAMILIES + "&display=swap"
# A current Chrome user agent makes Google return woff2 files split by language subset.
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36"
KEEP_SUBSETS = {"latin", "latin-ext"}   # South African languages are covered by these two

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "fonts")


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()


def main():
    os.makedirs(OUT, exist_ok=True)
    css = get(CSS_URL).decode()
    blocks = re.findall(r"/\* ([\w-]+) \*/\s*(@font-face\s*\{.*?\})", css, re.S)
    out = ["/* Choko fonts: Baloo 2, Nunito, Inter (SIL Open Font License). Made by tools/fetch_fonts.py, do not edit. */"]
    count = 0
    saved = {}
    for subset, block in blocks:
        if subset not in KEEP_SUBSETS:
            continue
        url = re.search(r"url\((https://[^)]+)\)", block).group(1)
        fam = re.search(r"font-family:\s*'([^']+)'", block).group(1).replace(" ", "")
        if url not in saved:   # variable fonts reuse one file for several weights
            data = get(url)
            saved[url] = f"{fam}-{subset}-{hashlib.sha256(data).hexdigest()[:8]}.woff2"
            with open(os.path.join(OUT, saved[url]), "wb") as f:
                f.write(data)
        name = saved[url]
        out.append(f"/* {subset} */\n" + block.replace(url, name))
        count += 1
    if not count:
        raise SystemExit("No font files found in Google's response; fonts.css left unchanged.")
    with open(os.path.join(OUT, "fonts.css"), "w") as f:
        f.write("\n".join(out) + "\n")
    print(f"Saved {count} font files and fonts.css to {os.path.normpath(OUT)}")


if __name__ == "__main__":
    main()
