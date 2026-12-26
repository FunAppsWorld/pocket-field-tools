"""Check all of the public quiz, offline game and handoff assets after release."""
from pathlib import Path
from urllib.request import Request, urlopen
from concurrent.futures import ThreadPoolExecutor
from xml.etree import ElementTree as ET
from urllib.parse import urlparse, parse_qs
import hashlib, os, time, re, html
BASE = "https://funappsworld.github.io/pocket-field-tools/"
root = Path("museum-label")
def check(file):
    route = str(file).replace("/index.html", "/")
    url = BASE + route
    local = file.read_bytes()
    for attempt in range(5):
        try:
            req = Request(url, headers={"User-Agent":"HonestLittleApps-release-check"})
            with urlopen(req,timeout=12) as r:
                assert r.status==200 and r.url==url
                raw=r.read()
            assert raw==local, "different version"
            break
        except Exception as e:
            if attempt==4:
                raise RuntimeError(route) from e
            time.sleep(10)
    if file.suffix==".html":
        page=raw.decode()
        to=html.unescape(re.search(r'data-apple href="([^"]+)"',page)[1])
        dest=urlparse(to)
        assert dest.netloc=="apps.apple.com" and dest.path=="/app/id6794772046"
        room=file.parent.name=="room"
        assert parse_qs(dest.query)=={"pt":["129123876"],"ct":["fgMuseumHost" if room else "fgMuseum"],"mt":["8"]}
        assert "Days 2–90 require Premium" in page
        if room:
            assert page.count('class="turn box"')==3 and 'data:image/svg+xml;base64,' in page
        else:
            assert '<link rel="canonical" href="'+url+'">' in page
        if 'id="contest"' in page:
            assert page.count('data-good="1"')==1 and page.count('data-good="0"')==1
    print("OK",hashlib.sha256(raw).hexdigest()[:10],url,flush=True)
    return url
files=sorted(p for p in root.rglob("*") if p.is_file() and p.suffix in {".html",".css",".js",".svg",".xml"})
with ThreadPoolExecutor(max_workers=5) as pool:
    verified=set(pool.map(check,files))
sitemap={node.text for node in ET.parse(root/"sitemap.xml").findall(".//{*}loc")}
feed={node.text for node in ET.parse(root/"feed.xml").findall(".//item/link")}
assert len(feed)==18 and len(sitemap)==21 and feed<sitemap<=verified
assert len([u for u in verified if "/room/" in u])==18
assert (root/"creators.html").read_text().count('data-post=')==18
print("Verified",len(verified),"published files. 21 canonical pages, 18 offline games, 18 activities and 18 feed items. No visits to Apple.")

# The host's phone preview must contain every active case exactly once.
creator=(root/"creators.html").read_text()
cases={BASE+"museum-label/"+s for s in re.findall(r'<option value="([a-z0-9-]+\.html)">',creator)}
assert cases==feed
assert 'Share my score' in (root/"site.js").read_text()
print("The live creator preview has 18 matching choices and the score button is deployed.")
