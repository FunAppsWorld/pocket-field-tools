from pathlib import Path
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

here = Path(__file__).resolve().parent
out = Path(sys.argv[1]) / "cards"
out.mkdir(parents=True, exist_ok=True)
apps = json.loads((here.parent / "pattern-book" / "apps.json").read_text(encoding="utf-8"))
tracks = [t for key in "abc" for t in json.loads((here / f"batch-{key}.json").read_text(encoding="utf-8"))]
def pick(names):
    return next(str(path) for name in names if (path := Path(name)).exists())
display = pick(["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "C:/Windows/Fonts/verdanab.ttf"])
normal = pick(["/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "C:/Windows/Fonts/verdana.ttf"])
colors = dict(admin="#ffd75f", games="#a5e1ea", home="#ffbfa8", routine="#b3e5b6", learning="#ffda5e", reflect="#e6c1f2", focus="#b9d4ff")

def card(slug, title, label, sessions, tone):
    img = Image.new("RGB", (1000, 1250), "#142d3c")
    d = ImageDraw.Draw(img)
    def face(size,bold=False): return ImageFont.truetype(display if bold else normal,size)
    def wrap(text, font, width):
        rows = []
        for w in text.split():
            if rows and d.textlength(rows[-1]+" "+w,font=font) <= width: rows[-1] += " "+w
            else: rows.append(w)
        return rows
    d.rounded_rectangle((62,61,126,125),13,fill=tone)
    for x,h in ((77,26),(90,17),(103,32)): d.rectangle((x,110-h,x+6,110),fill="#142d3c")
    d.text((150,71),"THREE SESSIONS",font=face(39,True),fill="#fffdf7",stroke_width=0)
    d.line((64,157,936,157),fill="#65818a",width=2)
    d.text((66,202),label,font=face(35),fill=tone)
    size=78
    while True:
        headline=face(size,True);lines=wrap(title,headline,871)
        if len(lines)<=4 or size<=60: break
        size-=2
    for i,line in enumerate(lines):d.text((61,276+i*(size+12)),line,font=headline,fill="#fffdf7")
    y=699
    for i,(caption,stamp) in enumerate(sessions):
        yy=y+i*132
        d.line((65,yy,935,yy),fill="#8c9fa5",width=2)
        d.text((68,yy+22),'0'+str(i+1),font=face(33,True),fill=tone)
        f=face(35,True);parts=wrap(caption,f,616)
        if len(parts)>2:f=face(29,True);parts=wrap(caption,f,616)
        for k,line in enumerate(parts):d.text((157,yy+16+k*43),line,font=f,fill="#fffdf7")
        w=d.textlength(stamp,font=face(28))
        d.text((935-w,yy+22),stamp,font=face(28),fill=tone)
    d.line((65,1095,935,1095),fill="#8c9fa5",width=2)
    d.text((65,1155),'HONEST LITTLE APPS',font=face(28),fill="#d9e7e7")
    img.save(out/(slug+".png"),optimize=True)

card("cover","A little time, set aside.","A PRACTICE PLANNER",[("Choose a small task","Pick"),("Set the dates","Plan"),("Try it with someone","Share")],"#ffdc56")
for app in apps:
    t = next(t for t in tracks if str(t["id"]) == str(app["id"]))
    card(app["slug"],t["title"],app["name"].split(":")[0],[(s["name"],f'{s["min"]} min') for s in t["sessions"]],colors[app["g"]])
