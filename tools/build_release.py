"""Build the release copy of Choko that you actually put online.

    python3 tools/build_release.py

Writes dist/public/: every script and stylesheet minified (comments, spacing and local names removed),
HTML comments stripped, and a copyright notice on every file. Then serve it with:

    MM_PUBLIC_DIR=dist/public python3 server.py

Keep public/ (the readable source) private: in your own folder and in a private Git repository only.

Needs esbuild once:  npm install --global esbuild   (or it uses `npx esbuild`, which downloads it).
Minifying makes the code much harder to read and copy, but nothing sent to a browser can be made
impossible to read. The real protection is in LICENSE, the copyright notices and keeping the
server-side parts (scores, badges, accounts, data) on the server.
"""
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "public")
OUT = os.path.join(ROOT, "dist", "public")
YEAR = "2026"
BANNER = f"/*! © {YEAR} Choko. All rights reserved. Unauthorised copying, reuse or reverse engineering is prohibited. See LICENSE. */"


def find_esbuild():
    for cand in (os.environ.get("ESBUILD"), shutil.which("esbuild"),
                 os.path.join(ROOT, "node_modules", ".bin", "esbuild")):
        if cand and os.path.exists(cand):
            return [cand]
    if shutil.which("npx"):
        return ["npx", "--yes", "esbuild"]
    sys.exit("esbuild not found. Install it once with:  npm install --global esbuild")


def main():
    esb = find_esbuild()
    if os.path.exists(OUT):
        shutil.rmtree(OUT)
    shutil.copytree(SRC, OUT, ignore=shutil.ignore_patterns(".*", "*.map"))
    n_js = n_css = n_html = 0
    for dp, _, files in os.walk(OUT):
        for f in files:
            p = os.path.join(dp, f)
            rel = os.path.relpath(p, OUT)
            if f.endswith(".js"):
                # sw.js keeps its readable cache list but still gets minified; i18n dictionaries are data
                r = subprocess.run(esb + [p, "--minify", "--target=es2019", f"--banner:js={BANNER}",
                                          "--legal-comments=none", "--log-level=error", f"--outfile={p}", "--allow-overwrite"],
                                   capture_output=True, text=True)
                if r.returncode:
                    sys.exit(f"Minify failed for {rel}:\n{r.stderr}")
                n_js += 1
            elif f.endswith(".css"):
                r = subprocess.run(esb + [p, "--minify", f"--banner:css={BANNER}", "--log-level=error",
                                          f"--outfile={p}", "--allow-overwrite"], capture_output=True, text=True)
                if r.returncode:
                    sys.exit(f"Minify failed for {rel}:\n{r.stderr}")
                n_css += 1
            elif f.endswith(".html"):
                s = open(p, encoding="utf-8").read()
                s = re.sub(r"<!--(?!\[if).*?-->", "", s, flags=re.S)       # HTML comments
                s = re.sub(r"\n\s*\n+", "\n", s)                           # blank lines
                s = s.replace("<head>", "<head>\n<!-- © " + YEAR + " Choko. All rights reserved. -->", 1)
                open(p, "w", encoding="utf-8").write(s)
                n_html += 1
    print(f"Release build in {OUT}: {n_js} scripts, {n_css} stylesheets, {n_html} pages.")
    print("Serve it with:  MM_PUBLIC_DIR=dist/public python3 server.py")


if __name__ == "__main__":
    main()
