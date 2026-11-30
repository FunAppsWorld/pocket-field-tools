"""Verify examples, crawlable destinations, storefronts and image dimensions."""
import csv
import json
import struct
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

folder = Path(sys.argv[1])
ns = {"s":"http://www.sitemaps.org/schemas/sitemap/0.9", "i":"http://www.google.com/schemas/sitemap-image/1.1"}
site = ET.parse(folder / "sitemap.xml")
links = site.findall("s:url/s:loc", ns)
preview = site.findall("s:url/i:image/i:loc", ns)
assert len(set(x.text for x in links)) == 202
assert len(set(x.text for x in preview)) == 200
assert len(list(folder.glob("*.html"))) == 202
apps = list(csv.DictReader((folder / "app-store-directory.csv").open(encoding="utf8")))
assert len({a["id"] for a in apps}) == 49
ids = {a["id"]: a for a in apps}
class Tags(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = []
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

totals = Counter()
for image in preview:
    png = folder / image.text.rsplit("/", 1)[1]
    with png.open("rb") as f:
        header = f.read(24)
    assert header[:8] == bytes.fromhex("89504e470d0a1a0a")
    assert struct.unpack(">II", header[16:24]) == (1000, 730)
    html = png.with_suffix(".html").read_text(encoding="utf8")
    model = json.loads(html.split('id="model">', 1)[1].split("</script>", 1)[0])
    app = ids[str(model["app"])]
    totals[str(model["app"])] += 1
    tags = Tags()
    tags.feed(html)
    banners = [a.get("content") for tag, a in tags.tags if tag == "meta" and a.get("name") == "apple-itunes-app"]
    assert banners == [f"app-id={app['id']}, affiliate-data=pt=129123876&ct=ds-safari"]
    canonical = model["link"].split("?")[0]
    assert model["slug"] == png.stem and model["qr"]["path"]
    assert any(a.get("href") == canonical and a.get("rel") == "canonical" for _,a in tags.tags)
    for market in ("us", "ca"):
        assert any(a.get("href","").startswith(app[market+"_url"]+"?pt=") and "ct=ds-open-web" in a["href"] for _,a in tags.tags)
    assert any(a.get("src") == png.name and a.get("alt") for _,a in tags.tags)
    svg = ET.parse(png.with_suffix(".svg"))
    assert svg.getroot().get("viewBox") == "0 0 1000 730"
    for _, a in tags.tags:
        if "data-maker" in a:
            assert (folder / a["href"]).is_file()
assert all(totals[a["id"]] == (6 if i<12 else 4 if i<29 else 3) for i,a in enumerate(apps))
print("Validated 202 HTML pages, 200 illustrated editors, 49 apps and 98 storefront links.")

for general in ("index.html","app-directory.html"):
    assert 'name="apple-itunes-app"' not in (folder / general).read_text(encoding="utf8")
print("Verified the app-specific Smart App Banner metadata on all 200 editor pages.")
