"""Build the content translation files.
   Edit i18n-source/<name>.txt (one line per text: English || Afrikaans || isiZulu || Setswana),
   then run:  python3 tools/build_i18n.py
   This writes public/i18n/<name>.js for every .txt file. {0}, {1} stand for values that change."""
import json,os,glob
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for src in sorted(glob.glob(os.path.join(ROOT,"i18n-source","*.txt"))):
    name=os.path.splitext(os.path.basename(src))[0]
    dst=os.path.join(ROOT,"public","i18n",name+".js")
    d={}
    for ln in open(src,encoding="utf-8"):
        ln=ln.rstrip("\n")
        if not ln.strip() or ln.startswith("#"): continue
        parts=[p.strip() for p in ln.split(" || ")]
        if len(parts)!=4: print("Skipped (needs 4 parts):",ln[:80]); continue
        d[parts[0]]=parts[1:]
    open(dst,"w",encoding="utf-8").write("/* Choko content translations (DRAFT: Afrikaans, isiZulu, Setswana). Built from i18n-source/"+name+".txt; edit that file, not this one.\n   \"English\": [Afrikaans, isiZulu, Setswana]. {0}, {1} are values that change. */\nFLI18N_C_ADD("+json.dumps(d,ensure_ascii=False,indent=0)+");\n")
    print(dst,len(d))
