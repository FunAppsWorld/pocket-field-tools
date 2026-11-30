"""Create the public source table and stable QR artwork for the editor."""
import argparse, csv, json, re, unicodedata
from collections import Counter
from pathlib import Path
import qrcode

def slug(text):
    s = unicodedata.normalize("NFKD",text).encode("ascii","ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+","-",s).strip("-")
def qr(url):
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=0)
    q.add_data(url, optimize=0)
    q.make(fit=True)
    matrix = q.get_matrix()
    n = len(matrix)
    parts=[]
    for y in range(n):
        x=0
        while x<n:
            if not matrix[y][x]:
                x+=1
                continue
            start=x
            while x<n and matrix[y][x]:x+=1
            w=x-start
            parts.append(f"M{start} {y}h{w}v1h-{w}z")
    return dict(size=n,path="".join(parts))

def main():
    par=argparse.ArgumentParser();par.add_argument("src",type=Path);par.add_argument("out",type=Path);args=par.parse_args()
    src,out=args.src,args.out;out.mkdir(exist_ok=True,parents=True)
    data=json.loads((src/"catalog.json").read_text(encoding="utf8"))
    apps=data["apps"];objects=data["makers"]
    assert len(apps)==49 and len(objects)==200
    counts=Counter(str(o["app"]) for o in objects)
    assert all(counts[str(a["id"])]==(6 if i<12 else 4 if i<29 else 3) for i,a in enumerate(apps))
    assert len({slug(r["title"]) for r in objects})==200
    for r in objects:
        r["slug"]=slug(r["title"]);r["link"]="https://funappsworld.github.io/pocket-field-tools/diagram-studio/"+r["slug"]+".html?via=picture"
        r["qr"]=qr(r["link"])
    (out/"prepared.json").write_text(json.dumps(data,ensure_ascii=False),encoding="utf8")
    with (out/"app-store-directory.csv").open("w",encoding="utf8",newline="") as fp:
        writer=csv.writer(fp);writer.writerow(["id","title","first_release","us_url","ca_url"])
        for a in apps:writer.writerow([a["id"],a["title"],a["firstRelease"],a["us"],a["ca"]])
if __name__=="__main__":main()
