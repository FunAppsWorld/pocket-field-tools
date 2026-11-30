"""Build accessible watch pages and a video sitemap from the verified app catalog."""
import csv
import json
import os
import re
import shutil
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from hashlib import sha256
from html import escape
from pathlib import Path
from urllib.parse import urlencode
from xml.etree import ElementTree as ET

from bs4 import BeautifulSoup
from render import SECONDS, render

ROOT=Path(__file__).resolve().parents[2]
SRC=Path(__file__).parent
OUT=ROOT/"watch-one-move"
BASE="https://funappsworld.github.io/pocket-field-tools/watch-one-move/"
STAMP="2026-11-30T01:00:00Z"
ALL=json.loads((ROOT/"scripts/diagram-studio/catalog.json").read_text())["apps"]
BY_ID={a["id"]:a for a in ALL}
SCRIPTS=json.loads((SRC/"lessons.json").read_text())
TOPICS={"arcade":"Games","learn":"Learning","faith":"Faith","trip":"Outdoors","work":"Work","focus":"Focus and sleep","home":"Home and routines","people":"Relationships"}
def esc(s):return escape(str(s),quote=True)
def slug(text):return re.sub("[^a-z0-9]+","-",text.lower()).strip("-")
def store_url(app,market,campaign):
    return app[market]+"?"+urlencode({"pt":"129123876","ct":campaign,"mt":"8"})
def bookmark(t):
    return f"00:00:{int(t):02d}.{round((t%1)*1000):03d}"
def text_cues(item,app):
    return [(0,6,item["question"]), (6,9.5," / ".join(item["marks"][:-1])),
            (9.5,15.5,item["answer"].split(". ")[0].rstrip(".")+"."),
            (15.5,21,". ".join(item["answer"].split(". ")[1:]) or item["answer"]),
            (21,28,app["title"]+". "+app["description"])]
def get_photos():
    groups={}
    for path in (ROOT/"through-the-screen").glob("*.html"):
        page=BeautifulSoup(path.read_text(),"html.parser")
        hero=next((a for a in page.select("a[href]") if re.search(r"apps\.apple\.com/us/app/.+id[0-9]+",a["href"])),None)
        img=page.select_one('figure img[src^="https://"]')
        if not hero or not img:continue
        app_id=re.search(r"id(\d+)",hero["href"]).group(1)
        if app_id in BY_ID and path.stem==slug(BY_ID[app_id]["title"]):
            groups[app_id]=(img["src"],path.name)
        elif app_id in BY_ID and page.h1 and page.h1.get_text(" ",strip=True)==BY_ID[app_id]["title"]:
            groups[app_id]=(img["src"],path.name)
    return groups
def head(title,description,url,image,extra=""):
    return f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} | Honest Little Apps</title><meta name="description" content="{esc(description)}"><link rel="canonical" href="{esc(url)}"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(description)}"><meta property="og:url" content="{esc(url)}"><meta property="og:image" content="{esc(image)}"><link rel="stylesheet" href="style.css">{extra}</head><body><a class="skip" href="#main">Skip to content</a><nav><a href="./">Watch One Move</a><a href="../apps.html">App directory</a></nav>'
def tile(item,topic):
    name=item["file"]
    return f'<article class="tile" data-topic="{topic}"><a href="{name}.html"><img alt="" width="960" height="540" loading="lazy" src="{name}.jpg"><span>{esc(BY_ID[item["id"]]["title"])}</span><strong>{esc(item["title"])}</strong></a></article>'
GAME='<details class="practice" open><summary>Play the two-gate runner</summary><p>Start on the floor. Flip once for each gate. Use the button or tap the track.</p><canvas width="480" height="180" id="run" aria-label="The first orange gate blocks the floor. The second blocks the ceiling."></canvas><div class="links"><button id="start" type="button">Start run</button><button id="flip" type="button" disabled>Flip gravity</button></div><p role="status" aria-live="polite" id="run-status"></p><fieldset id="choose-lane"><legend>Try each gate at your own pace</legend><p id="gate-question">Gate one blocks the floor. Which lane do you choose?</p><button type="button" data-lane="floor">Floor</button> <button type="button" data-lane="ceiling">Ceiling</button><p id="gate-result" role="status" aria-live="polite"></p></fieldset></details><script defer src="runner.js?v=3"></script>'
RECALL="<section class=\"practice recall\" id=\"recall-practice\"><h2>Play the free daily memory game</h2><p>Study three pairs. Hide them, then find the six original words among ten choices. Everyone who opens the daily challenge gets the same first set.</p><div data-words hidden></div><fieldset data-answers hidden aria-label=\"Choose six words\"></fieldset><div class=\"links\"><button type=\"button\" data-start>Start the memory game</button><button type=\"button\" data-hide hidden>Hide the words</button><button type=\"button\" data-grade hidden>Check my six words</button><button type=\"button\" data-copy>Copy daily challenge</button></div><p role=\"status\" aria-live=\"polite\"></p><p data-copy-status></p></section><script defer src=\"recall.js\"></script>"
def build():
    assert len(SCRIPTS)==len(ALL)==49 and {s["id"] for s in SCRIPTS}==set(BY_ID)
    OUT.mkdir(exist_ok=True)
    for f in ("style.css","runner.js","recall.js"):shutil.copyfile(SRC/f,OUT/f)
    with (ROOT/"field-guides/activity-links.csv").open(encoding="utf8") as fh: topics={r["app_id"]:Path(r["illustrated_example"]).stem for r in csv.DictReader(fh)}
    pics=get_photos()
    examples={s["id"]:s for s in SCRIPTS}
    for item in SCRIPTS:item["file"]=slug(item["title"])
    assert len({s["file"] for s in SCRIPTS})==49
    fingerprints_file=OUT/".render-digests.json"
    prior=json.loads(fingerprints_file.read_text()) if fingerprints_file.exists() else {}
    fingerprints={}
    renderer_digest=sha256((SRC/"render.py").read_bytes()).hexdigest()
    def produce(item):
        app=BY_ID[item["id"]]; file=item["file"]; out=OUT/file
        src,source_page=pics.get(app["id"],(app["icon"],None))
        video=out.with_suffix(".mp4"); poster=out.with_suffix(".jpg")
        fingerprint=sha256(json.dumps([item,app["title"],app["description"],src,renderer_digest],sort_keys=True).encode()).hexdigest()
        fingerprints[app["id"]]=fingerprint
        if prior.get(app["id"])!=fingerprint or not video.exists() or not poster.exists():
            for i in range(3):
                try:render(out,item,app,src,store_url(app,"us","wom-qr"));break
                except OSError:
                    if i==2:raise
                    time.sleep(2**i)
        assert video.stat().st_size>20000
        vtt="WEBVTT\n\n"+"\n\n".join(f"{bookmark(a)} --> {bookmark(b)}\n{line}" for a,b,line in text_cues(item,app))+"\n"
        out.with_suffix(".vtt").write_text(vtt,encoding="utf8")
        vid_url=BASE+file+".mp4";url=BASE+file+".html";image=BASE+file+".jpg"
        sections=[(0,9.5,"Try the problem"),(9.5,21,"See the answer"),(21,28,"See the matching app")]
        schema={"@context":"https://schema.org","@type":"VideoObject","name":item["title"],"description":item["question"]+" "+item["answer"],"thumbnailUrl":[image],"uploadDate":STAMP,"duration":"PT28S","contentUrl":vid_url,"publisher":{"@type":"Organization","name":"Honest Little Apps"},"inLanguage":"en","hasPart":[{"@type":"Clip","name":title,"startOffset":a,"endOffset":b,"url":url+"?t="+str(a)} for a,b,title in sections]}
        extra='<meta property="og:type" content="video.other"><meta property="og:video" content="'+vid_url+'"><meta property="og:video:type" content="video/mp4"><meta name="apple-itunes-app" content="app-id='+app["id"]+', affiliate-data=pt=129123876&amp;ct=wom-safari"><script type="application/ld+json">'+json.dumps(schema).replace("<","\\u003c")+'</script>'
        links=''.join(f'<a data-market="{country}" href="{esc(store_url(app,country,"wom-watch"))}">{label} App Store</a>' for country,label in (("us","U.S."),("ca","Canadian")))
        more=next(s for s in SCRIPTS if topics[s["id"]]==topics[app["id"]] and s["id"]!=app["id"])
        src_link=('<a href="../through-the-screen/'+source_page+'">Explore the app screenshots</a>' if source_page else '<a href="'+esc(app["us"])+'">View the app listing</a>')
        offer='<p>'+esc(app["offer"])+'</p>' if app.get("offer") else ''
        page=head(item["title"],item["question"]+" "+item["answer"],url,image,extra)+f'<main id="main"><h1>{esc(item["title"])}</h1><p class="intro">{esc(item["question"])}</p><div class="player"><video controls playsinline preload="metadata" width="960" height="540" poster="{file}.jpg" aria-label="{esc(item["title"])}"><source src="{file}.mp4" type="video/mp4"><track kind="captions" srclang="en" label="English" src="{file}.vtt"><a href="{file}.mp4">Download this video</a></video><aside class="side"><h2>{esc(app["title"])}</h2><p>{esc(app["description"])}</p><div class="links">{links}</div>{offer}<p>{src_link}</p></aside></div>'
        page+=GAME if item["kind"]=="gravity" else RECALL if item["title"].startswith("Remember six items") else ""
        if app["id"] == "6796729890":
            page += (SRC / "quote-check.html").read_text(encoding="utf8")
        page+=f'<section class="story"><h2>Watch it in three parts</h2><p><a data-seek="0" href="?t=0">0:00 · Try it</a> &nbsp; <a data-seek="9.5" href="?t=9.5">0:09.5 · Answer</a> &nbsp; <a data-seek="21" href="?t=21">0:21 · In the app</a></p><h2>Read the example</h2><p>{esc(item["question"])}</p><p>{" · ".join(esc(m) for m in item["marks"])}</p><p>{esc(item["answer"])}</p><p><a href="{file}.mp4" download>Save video</a> · <a href="{file}.vtt" download>Download English captions</a></p><h2>Another lesson</h2><a href="{more["file"]}.html">{esc(more["title"])}</a></section></main><footer>Made by Honest Little Apps, publisher of the featured app. <a href="./">Browse every lesson</a></footer><script defer src="watch.js?v=2"></script></body></html>'
        out.with_suffix(".html").write_text(page,encoding="utf8")
        return (item["id"],app["title"],url,store_url(app,"us","wom-watch"),store_url(app,"ca","wom-watch"),vid_url,image,src)
    with ThreadPoolExecutor(max_workers=2) as pool: records=list(pool.map(produce,SCRIPTS))
    fingerprints_file.write_text(json.dumps(fingerprints,sort_keys=True),encoding="utf8")
    with (OUT/"all-app-links.csv").open("w",newline="",encoding="utf8") as fh:
        writer=csv.writer(fh);writer.writerow(["app_id","app","watch_page","us_app_store","canadian_app_store","mp4","thumbnail","artwork_source"]);writer.writerows(records)
    featured=[45,28,0,33,1,2]
    ordered=[SCRIPTS[i] for i in featured]+[s for i,s in enumerate(SCRIPTS) if i not in featured]
    first=ordered[0]["file"]
    filters='<div class="filters" hidden aria-label="Filter lessons">'+''.join(f'<button type="button" data-filter="{k}" aria-pressed="{str(k=="all").lower()}">{v}</button>' for k,v in [("all","All lessons"),*TOPICS.items()])+'</div>'
    index=head("Short video lessons for daily tasks and iPhone games","Learn a gravity flip, practise a six-item memory exercise or price a service call with a 28-second example.",BASE,BASE+first+".jpg")+f'<main id="main"><h1>Watch one move. Try it yourself.</h1><p class="intro">Twenty-eight seconds to test a memory trick, time a gravity flip or work out what a job really pays. Watch the question, pause for your answer, then see how it works.</p>{filters}<div class="catalog">'+''.join(tile(s,topics[s["id"]]) for s in ordered)+'</div></main><footer><a href="all-app-links.csv" download>All app and video links (CSV)</a> · <a href="video-sitemap.xml">Video sitemap</a></footer><script defer src="watch.js?v=2"></script></body></html>'
    (OUT/"index.html").write_text(index,encoding="utf8")
    ns="http://www.google.com/schemas/sitemap-video/1.1";root=ET.Element("urlset",xmlns="http://www.sitemaps.org/schemas/sitemap/0.9");ET.register_namespace("video",ns)
    for s,record in zip(SCRIPTS,records):
        node=ET.SubElement(root,"url");ET.SubElement(node,"loc").text=record[2];v=ET.SubElement(node,"{"+ns+"}video")
        for k,val in (("thumbnail_loc",record[6]),("title",s["title"]),("description",s["question"]+" "+s["answer"]),("content_loc",record[5]),("duration","28"),("publication_date",STAMP)):ET.SubElement(v,"{"+ns+"}"+k).text=val
    ET.ElementTree(root).write(OUT/"video-sitemap.xml",encoding="utf-8",xml_declaration=True)
    shutil.copyfile(SRC/"watch.js",OUT/"watch.js")
    print(f"{len(records)} lessons, {len(pics)} official screenshot matches, {sum((OUT/(s['file']+'.mp4')).stat().st_size for s in SCRIPTS)/1e6:.1f} MB of original video",flush=True)
if __name__=="__main__":build()
