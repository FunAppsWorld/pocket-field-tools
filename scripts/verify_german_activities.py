"""Check the public German edition against Apple's current developer catalog."""
import csv
import html
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor
from io import StringIO
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

ROOT = "https://funappsworld.github.io/pocket-field-tools/de-uebungen/"

def get(url, attempts=4):
    for attempt in range(attempts):
        try:
            request = Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; HonestLittleApps-RouteCheck/1.0)", "Accept": "*/*"})
            with urlopen(request, timeout=22) as response:
                return response.read(), response.geturl()
        except (HTTPError, URLError, TimeoutError):
            if attempt == attempts - 1:
                raise
            time.sleep(2 + 2 * attempt)

def apple(country, ids, discover=False):
    args = {"id": ids, "country": country, "limit": 200}
    if discover:
        args["entity"] = "software"
    data = json.loads(get("https://itunes.apple.com/lookup?" + urlencode(args))[0])
    return {str(a["trackId"]): a for a in data["results"]
            if a.get("wrapperType") == "software" and str(a.get("artistId")) == "6787461080"}

def check():
    for attempt in range(26):
        try:
            routes = list(csv.DictReader(StringIO(get(ROOT + "app-routes.csv", 1)[0].decode("utf-8-sig"))))
            break
        except (HTTPError, URLError, TimeoutError):
            if attempt == 25:
                raise
            time.sleep(7)
    by_id = {r["Apple ID"]: r for r in routes}
    assert len(routes) == len(by_id) and len(routes) >= 49
    ids = set(by_id)
    for region in ("de", "us"):
        known = apple(region, ",".join(sorted(ids)))
        listed = apple(region, "6787461080", True)
        print(region, "known Apple ID matches", len(known), "artist listing", len(listed), "additional IDs", sorted(set(listed) - ids), flush=True)
        assert ids <= known.keys(), (region, sorted(ids - known.keys()))
    xml = ElementTree.fromstring(get(ROOT+"sitemap.xml")[0])
    urls = [u.text for u in xml.findall("{*}url/{*}loc")]
    assert len(urls) == 13
    with ThreadPoolExecutor(max_workers=4) as pool:
        pages = dict(zip(urls, pool.map(lambda url: get(url)[0].decode(), urls)))
    for app_id, row in by_id.items():
        page, anchor = row["German exercise"].split("#")
        assert 'id="' + anchor + '"' in pages[page], row
        assert html.escape(row["German App Store (web campaign)"], quote=True) in pages[page]
    bank = ElementTree.fromstring(get(ROOT+"moodle/alle-aufgaben.xml")[0])
    assert len(bank.findall("./question[@type='multichoice']")) == len(routes)
    print("Published topic anchors, campaign links and Moodle questions:", len(routes), flush=True)
    def destination(row):
        body, final_url = get(row["German App Store (web campaign)"])
        assert "/de/app/" in urlsplit(final_url).path and "id"+row["Apple ID"] in final_url
        assert "itunes:app" in body.decode("utf-8","replace") or "App Store" in body.decode("utf-8","replace")
        return row["Apple ID"]
    with ThreadPoolExecutor(max_workers=3) as pool:
        matches = list(pool.map(destination, routes))
    print("Working German App Store campaign destinations:", len(matches), flush=True)

if __name__ == "__main__":
    check()
