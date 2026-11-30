"""Verify the published guide-to-store routes and deployed Apple banner identifiers."""
import csv
import json
import re
import time
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urldefrag, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

HOME = "https://funappsworld.github.io/pocket-field-tools/"
MANIFEST = "field-guides/activity-links.csv"


def read_url(url):
    request = Request(url, headers={"User-Agent": "HonestLittleApps-PublicLinkCheck/1.0"})
    for attempt in range(4):
        try:
            with urlopen(request, timeout=30) as response:
                return response.read().decode("utf-8")
        except (HTTPError, URLError, TimeoutError) as error:
            if isinstance(error, HTTPError) and error.code < 500 and error.code not in (404, 408, 429):
                raise
            if attempt == 3:
                raise
            time.sleep((2 ** attempt) * 2)


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.section = None
        self.anchors = set()
        self.hrefs = set()
        self.links = defaultdict(set)
        self.banner = None
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        anchor = data.get("id", "")
        if tag == "h3":
            self.section = anchor
        if anchor:
            self.anchors.add(anchor)
        if tag == "a" and data.get("href"):
            self.hrefs.add(data["href"])
            self.links[self.section].add(data["href"])
        if tag == "meta" and data.get("name") == "apple-itunes-app":
            self.banner = data.get("content")


def apple_link_key(link):
    url = urlsplit(link)
    if url.hostname != "apps.apple.com":
        return None
    match = re.fullmatch(r"/(us|ca)/app/(?:[^/]+/)?id(\d+)/?", url.path)
    if not match:
        return None
    params = parse_qs(url.query)
    return (*match.groups(), tuple(params.get("ct", [])), tuple(params.get("pt", [])), tuple(params.get("mt", [])))


def check_guide(group):
    url, rows = group
    page = Page(read_url(url))
    for row in rows:
        anchor = "app-" + row["app_id"]
        assert anchor in page.anchors, (url, anchor)
        actual = {apple_link_key(link) for link in page.links[anchor]}
        for market in ("us", "ca"):
            expected = (market, row["app_id"], ("fieldguide-blog",), ("129123876",), ("8",))
            assert apple_link_key(row[market + "_store"]) == expected
            assert expected in actual, (url, anchor, market)
    print(f"Public guide: {len(rows)} activities and {2*len(rows)} tagged store links, {url}", flush=True)


def check_store(country, ids):
    url = f"https://itunes.apple.com/lookup?id=6787461080&entity=software&limit=200&country={country}"
    result = json.loads(read_url(url))
    live = {str(row["trackId"]) for row in result["results"] if row.get("wrapperType") == "software"}
    assert ids <= live, (country, "unavailable", sorted(ids - live))
    print(f"Apple {country.upper()}: confirmed all {len(ids)} listings. Additional IDs: {sorted(live - ids)}", flush=True)


def check_card(group):
    url, rows = group
    for attempt in range(12):
        page = Page(read_url(url))
        actual = {apple_link_key(link) for link in page.hrefs}
        expected = {(market, row["app_id"], ("fieldguide-card",), ("129123876",), ("8",))
                    for row in rows for market in ("us", "ca")}
        if expected <= actual:
            break
        if attempt == 11:
            raise AssertionError((url, "missing direct app links", expected - actual))
        time.sleep(15)
    assert all(urldefrag(row["activity_url"])[0] in page.hrefs for row in rows)
    print(f"Public illustrated exercise: {len(expected)} direct store destinations at {url}", flush=True)


def check_banner(url):
    relative = url.removeprefix(HOME)
    expected = Page(Path(relative).read_text(encoding="utf8")).banner
    assert expected and re.fullmatch(r"app-id=\d+,\s*affiliate-data=pt=129123876&ct=ds-safari", expected), relative
    actual = Page(read_url(url)).banner
    assert actual == expected, (relative, actual, expected)
    return re.search(r"app-id=(\d+)", actual).group(1)


def main():
    with open(MANIFEST, newline="", encoding="utf8") as source:
        rows = list(csv.DictReader(source))
    ids = {row["app_id"] for row in rows}
    guides = defaultdict(list)
    for row in rows:
        guide_url, fragment = urldefrag(row["activity_url"])
        assert fragment == "app-" + row["app_id"]
        guides[guide_url].append(row)
    assert len(ids) == len(rows) == 49 and len(guides) == 8
    with ThreadPoolExecutor(max_workers=3) as pool:
        list(pool.map(check_guide, guides.items()))
    cards = defaultdict(list)
    for row in rows:
        cards[row["illustrated_example"]].append(row)
    assert len(cards) == len({row["pinterest_pin"] for row in rows}) == 8
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(check_card, cards.items()))
    for country in ("us", "ca"):
        check_store(country, ids)

    # Pages deploys independently of the commit that triggers this check.
    directory_urls = [row["activity_url"] for row in rows]
    for attempt in range(12):
        try:
            for url in (HOME + "field-guides/", HOME + "apps.html"):
                page = Page(read_url(url))
                assert set(directory_urls) <= page.hrefs, url
            assert "field-guides/" in read_url(HOME + "sitemap.xml")
            sample = read_url(HOME + MANIFEST)
            assert len(list(csv.DictReader(sample.splitlines()))) == len(rows)
            break
        except (AssertionError, HTTPError, URLError):
            if attempt == 11:
                raise
            time.sleep(15)
    print("Public index, app directory and CSV link all 49 apps. Sitemap contains the index.", flush=True)
    sitemap = ElementTree.fromstring(read_url(HOME + "diagram-studio/sitemap.xml"))
    tag = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
    urls = [item.text for item in sitemap.findall(f"{tag}url/{tag}loc")]
    editors = [url for url in urls if url.endswith(".html") and not url.endswith("app-directory.html")]
    assert len(set(editors)) == len(editors) == 200
    with ThreadPoolExecutor(max_workers=4) as pool:
        covered = set(pool.map(check_banner, editors))
    assert covered == ids
    print("200 live editor pages carry their verified Apple app ID and ds-safari campaign across all 49 apps.", flush=True)


if __name__ == "__main__":
    main()
