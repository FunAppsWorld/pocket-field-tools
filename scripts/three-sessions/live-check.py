from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError
import json, time
import xml.etree.ElementTree as ET

base = "https://funappsworld.github.io/pocket-field-tools/three-sessions/"
def read(url):
    req = Request(url, headers={"User-Agent":"HonestLittleApps-PublicationCheck/1.0"})
    with urlopen(req, timeout=20) as resp:
        return resp.read()
for attempt in range(45):
    try:
        if b"finder" in read(base):
            break
    except (URLError, HTTPError):
        pass
    time.sleep(5)
else:
    raise RuntimeError("The public planner is not yet available")
catalog = json.loads(Path("scripts/pattern-book/apps.json").read_text())
def verify(app):
    html = read(base + app["slug"] + ".html").decode()
    assert html.count("data-session>") == 3 and app["us"] in html and app["ca"] in html, app["name"]
    assert read(base + "cards/" + app["slug"] + ".png")[:8] == b"\x89PNG\r\n\x1a\n", app["slug"]
with ThreadPoolExecutor(max_workers=5) as pool:
    list(pool.map(verify,catalog))
assert len(ET.fromstring(read(base+"sitemap.xml"))) == 50
print("Verified all 49 public app plans, 98 product destinations in HTML, 49 PNG covers, and 50 URLs in sitemap.")
