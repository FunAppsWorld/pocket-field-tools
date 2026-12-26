import csv, hashlib, json, re, shutil, unicodedata
from collections import defaultdict
from html import escape
from pathlib import Path
from urllib.parse import urlencode
from xml.etree import ElementTree as ET
from exports import build_exports

here=Path(__file__).resolve().parent
out=here.parent.parent/"three-slips"
out.mkdir(exist_ok=True)
base="https://funappsworld.github.io/pocket-field-tools/three-slips/"
def read(path): return json.loads(path.read_text(encoding="utf-8-sig"))
def put(path,text):
    f=out/path
    f.parent.mkdir(parents=True,exist_ok=True)
    f.write_text(text,encoding="utf-8")
def h(x): return escape(str(x),quote=True)
def slugify(x): return re.sub(r"[^a-z0-9]+","-",unicodedata.normalize("NFKD",x).encode("ascii","ignore").decode().lower()).strip("-")
def link(path,label): return f'<a data-route href="{h(path)}">{h(label)}</a>'
def app_link(url,text): return f'<a data-apple href="{h(url+"?"+urlencode({"pt":"129123876","ct":"slips-web","mt":"8"}))}">{h(text)}</a>'

cat=read(here.parent/"app-fit"/"catalog.json")
meta={a["id"]:a for a in read(here.parent/"app-fit"/"metadata.json")["apps"]}
snap=read(here/"verified.json")
assert set(meta)=={a["id"] for a in cat}=={a[0] for a in snap["us"]}=={a[0] for a in snap["ca"]}
short={}
for a in cat:
    k=a["name"].split(":")[0]
    if "Sumbriska" in a["name"]: k="Sumbriska"
    short[k]=a
groups={"admin":("Work and money","#91690f","Calculate shift pay, compare bids and sort real calendar conflicts."),"focus":("Attention and memory","#5b49ae","Keep track of changes, interruptions and the order of small tasks."),"learning":("Words and numbers","#3b6488","Follow the evidence through language, arithmetic and archival clues."),"games":("Music and game logic","#93446a","Untangle melodies, trace moving pieces and work backwards from gate rules."),"reflect":("Stories and scripture","#555f94","Reconstruct a passage, a journey or a set of letters from the details given."),"home":("Home and outdoors","#41735e","Sort kitchen timings, family plans and shifting light by their clues."),"routine":("Daily records","#795440","Practice reading a log, lining up timestamps and spotting a change of date.")}
bridges=read(here/"bridges.json") if (here/"bridges.json").exists() else {}
rows=[]
byapp=defaultdict(list)
bygroup=defaultdict(list)
for filename in ("new","focus","play","life"):
    for r in read(here/(filename+".json")):
        a=short[r["app"]]
        ident=a["id"]; g=a["g"]
        r.update(id=ident,slug=slugify(r["title"]),group=groups[g][0],code=g)
        r["siteurl"]=base+r["slug"]+".html"
        byapp[ident].append(r);bygroup[g].append(r);rows.append(r)
assert len(rows)==len({r["slug"] for r in rows})==200 and len(byapp)==49
assert all(len(set(r["items"]))==3 and r["prompt"] and r["why"] and len(r["slug"])<120 for r in rows)

def shell(path,title,desc,body,article=False):
    desc=" ".join(desc.split())
    url=base+path
    name="Three Slips"
    graph={"@context":"https://schema.org","@type":"WebPage" if article else "CollectionPage","url":url,"name":title,"description":desc,"isPartOf":{"@type":"WebSite","name":name,"url":base}}
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{h(title)} | Three Slips</title><meta name="description" content="{h(desc)}"><link rel="canonical" href="{h(url)}"><meta property="og:title" content="{h(title)}"><meta property="og:description" content="{h(desc)}"><meta property="og:url" content="{h(url)}"><meta property="og:image" content="{base}cover.png"><meta name="twitter:card" content="summary_large_image"><link rel="stylesheet" href="game.css"><link rel="alternate" type="application/rss+xml" href="feed.xml" title="Three Slips puzzles"><script type="application/ld+json">{json.dumps(graph).replace("<","&lt;")}</script><script defer src="play-20261129.js"></script></head><body><header class="mast"><a class="brand" data-route href="./"><span aria-hidden="true"></span>Three Slips</a><nav>{link("puzzles.html","All puzzles")}{link("editions.html","Offline editions")}{link("apps.html","Apps")}</nav></header><main>{body}</main><footer><span>Honest Little Apps</span><a href="feed.xml">Puzzle feed</a>{link("./","Three Slips home")}</footer></body></html>'''
def li(r):
    return f'<li data-find>{link(r["slug"]+".html",r["title"])} <small>{h(r["app"])}</small></li>'
def collection_links():
    return '<div class="groups">'+''.join(f'<section class="group" style="--tone:{color}"><h3>{link(g+".html",name)}</h3><p>{h(desc)}</p><small>{len(bygroup[g])} puzzles</small></section>' for g,(name,color,desc) in groups.items())+'</div>'
def search_box(n):
    return f'<label for="search">Find a puzzle by topic or app</label><br><input class="finder" id="search" type="search" placeholder="Try a parking receipt or a midnight shift"><span id="hitcount" class="sr" aria-live="polite">{n} puzzles</span>'

exports=build_exports(rows,out,base)
packs={e["group"]:e for e in exports}
def offline(g):
    p=packs[groups[g][0]]
    return f'<p><a href="{h(p["html"])}" download>Download the offline game</a> · <a href="{h(p["epub"])}" download>Get the EPUB</a></p>'
for i,r in enumerate(rows):
    s=r["slug"]; ident=r["id"]; m=meta[ident]; group=groups[r["code"]][0]
    items=r["items"]; scramble=[(1,2,0),(2,0,1),(2,1,0),(1,0,2),(0,2,1)][int.from_bytes(hashlib.sha256(s.encode()).digest()[:2],"big")%5]
    buttons="".join(f'<button class="tile" data-correct="{j}" aria-pressed="false"><span class="pos" aria-hidden="true">·</span><span>{h(items[j])}</span></button>' for j in scramble)
    answer="<ol>"+''.join(f'<li>{h(x)}</li>' for x in items)+"</ol>"
    app=app_link(m["us"],m["title"]+" on the US App Store")+" · "+app_link(m["ca"],"Canadian App Store")
    sib=byapp[ident]; nxt=sib[(sib.index(r)+1)%len(sib)]
    more=[other for other in sib if other!=r][:3]
    related='<ul>'+''.join('<li>'+link(x["slug"]+".html",x["title"])+'</li>' for x in more)+'</ul>'
    bridge=bridges.get(ident) or m["title"]+" is the related iPhone app."
    body=f'''<section class="play"><div><a class="toplink" data-route href="{r['code']}.html">{h(group)}</a><h1>{h(r['title'])}</h1><p class="prompt">{h(r['prompt'])}</p><div class="tabletop" data-board><p><strong>Tap the three slips in order.</strong> Tap a numbered slip to take it back.</p><div class="tiles">{buttons}</div><div class="controls"><button id="judge" class="primary" disabled>Check my order</button><button id="reset">Start again</button></div><p id="message" class="message" role="status" aria-live="polite">Choose the first tile.</p></div><noscript><p>Read the three slips above, then open the worked answer below.</p></noscript><div id="result" class="result" hidden><h2 tabindex="-1">You put it together.</h2>{answer}<p>{h(r['why'])}</p><p>{h(bridge)} {app}</p>{link(nxt["slug"]+".html","Try the next puzzle")}</div><details><summary>Read the worked answer</summary>{answer}<p>{h(r['why'])}</p></details><div class="shareline"><button class="share" id="share">Copy challenge link</button> <input id="share-url" aria-label="Challenge link" readonly hidden></div></div><aside><h2>Try another</h2>{related}<h2>Take it further</h2><p>{h(bridge)}</p><p>{app}</p></aside></section>'''
    put(s+".html",shell(s+".html",r["title"],r["prompt"],body,True))
for g,(name,color,desc) in groups.items():
    rr=bygroup[g];body=f'<section class="intro"><h1>{h(name)}</h1><p>{h(desc)}</p>{offline(g)}</section><section class="block">{search_box(len(rr))}<ul class="indexlist">'+''.join(li(r) for r in rr)+'</ul></section>'
    put(g+".html",shell(g+".html",name+" sequencing puzzles",desc,body))
put("puzzles.html",shell("puzzles.html","Browse 200 free ordering puzzles","Find a three-tile sequencing puzzle by topic, app or question.",'<section class="intro"><h1>Find your puzzle.</h1></section>'+search_box(len(rows))+'<ul class="indexlist">'+''.join(li(r) for r in rows)+'</ul>'))
feat=[next(r for r in rows if r['app']==a) for a in ("MazeFang","GrimeBloom","AheadSignal","Blip","EchoMallow","DinnerHandy")]
first=next(r for r in feat if r["app"]=="AheadSignal")
body=f'<section class="hero"><div><h1>Three slips.<br>One order.</h1><p>A parking receipt, a wrong note, a gate that opens once. Each puzzle gives you three pieces and enough evidence to put them back in order.</p><a class="action" data-route href="{first["slug"]}.html">Play the parking puzzle</a> {link("puzzles.html","Browse all 200")}</div><a data-route href="{first["slug"]}.html" aria-label="Play the opening puzzle"><img class="cover" src="cover.png" width="1200" height="720" style="height:auto" alt="Three parking receipts, with their start times and lengths"></a></section>'
body+='<section class="block"><h2>From the latest apps</h2><ul class="indexlist">'+''.join(li(r) for r in feat)+'</ul></section><section class="block"><h2>Pick a subject</h2>'+collection_links()+'</section>'
body += "<section class=\"block\"><h2>Play together on one screen</h2><p><a data-route href=\"relay.html\">Start a Three Slips Relay match</a> for two to four teams. Take turns with 24 music, logic and number puzzles and a shared scoreboard.</p><a href=\"relay-press.html\">Game artwork and rules</a></section>"
put("index.html",shell("","Three Slips sequencing and logic puzzles","Play 200 original ordering puzzles in your browser, including gate logic, musical patterns, time zones and money math.",body))
for a in cat: assert a["id"] in byapp
ordered=sorted(cat,key=lambda a:(str(snap["first"].get(a["id"],"")),a["name"]),reverse=True)
apphtml=''.join('<li><div><strong>'+h(a["name"])+'</strong><br>'+link(byapp[a["id"]][0]["slug"]+".html","Try a related puzzle")+'</div><span class="storelink">'+app_link(meta[a["id"]]["us"],"US")+' '+app_link(meta[a["id"]]["ca"],"Canada")+'</span></li>' for a in ordered)
put("apps.html",shell("apps.html","49 iPhone apps and their playable puzzles","Browse all 49 Honest Little Apps titles with US and Canadian store links and a free standalone puzzle for each.",'<section class="intro"><h1>Find the app.</h1><p>Every title has a related browser puzzle. Open the App Store listing for current pricing and device support.</p><a href="catalog.csv">Download the full four-storefront list</a></section><section class="block" id="apps"><ul class="indexlist">'+apphtml+'</ul></section>'))
put("editions.html",shell("editions.html","Offline sequencing games and EPUB puzzle books","Download seven self-contained games and seven EPUB puzzle books, organized by subject.",'<section class="intro"><h1>Take a set with you.</h1><p>Save an HTML edition and open it in a browser to play offline. In an EPUB reader, turn from each question to its worked solution.</p></section><section class="lineup">'+''.join(f'<article class="pack"><h3>{h(groups[g][0])}</h3><p>{len(bygroup[g])} puzzles. {h(groups[g][2])}</p>{offline(g)}</article>' for g in groups)+'</section>'))
with (out/"catalog.csv").open("w",encoding="utf-8-sig",newline="") as f:
    w=csv.writer(f);w.writerow(["App","Apple ID","First US release","US","Canada","Mexico","Spain","Number of puzzles","Play"])
    for a in ordered:
        ident=a["id"];m=meta[ident]
        w.writerow([m["title"],ident,snap["first"].get(ident,""),m["us"],m["ca"],"https://apps.apple.com/mx/app/id"+ident,"https://apps.apple.com/es/app/id"+ident,len(byapp[ident]),byapp[ident][0]["siteurl"]])
with (out/"puzzle-index.csv").open("w",encoding="utf-8-sig",newline="") as f:
    w=csv.writer(f);w.writerow(["Question","Subject","Related app","Puzzle URL","App Store US","App Store Canada"])
    for r in rows:w.writerow([r["title"],r["group"],r["app"],r["siteurl"],meta[r["id"]]["us"],meta[r["id"]]["ca"]])
rss=ET.Element("rss",version="2.0");channel=ET.SubElement(rss,"channel")
def xe(el,key,value):ET.SubElement(el,key).text=value
for k,v in [("title","Three Slips · puzzle shelf"),("link",base),("description","Original three-tile puzzles from Honest Little Apps. Choose a clue to play.")]:xe(channel,k,v)
for r in rows:
    item=ET.SubElement(channel,"item")
    for k,v in [("title",r["title"]),("link",r["siteurl"]+"?via=feed"),("guid",r["siteurl"]),("description",r["prompt"]),("category",r["group"])]:xe(item,k,v)
(out/"feed.xml").write_bytes(ET.tostring(rss,encoding="utf-8",xml_declaration=True))
allurls=[base]+[base+p for p in ("puzzles.html","apps.html","editions.html","relay.html","relay-press.html")]+[base+g+".html" for g in groups]+[r["siteurl"] for r in rows]
sm=ET.Element("urlset",xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
for url in allurls:xe(ET.SubElement(sm,"url"),"loc",url)
(out/"sitemap.xml").write_bytes(ET.tostring(sm,encoding="utf-8",xml_declaration=True))

print(f"{len(rows)} puzzles, {len(byapp)} apps, {len(exports)} edition pairs, {len(allurls)} canonical URLs")
