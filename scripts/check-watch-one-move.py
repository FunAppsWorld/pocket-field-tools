"""Audit the public watch pages and their media before notifying IndexNow."""
import csv
import hashlib
import json
import os
import time
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

BASE="https://funappsworld.github.io/pocket-field-tools/"
PREFIX=BASE+"watch-one-move/"
FOLDER=Path("watch-one-move")
def get(url):
    for attempt in range(6):
        try:
            req=Request(url,headers={"User-Agent":"HonestLittleApps-publication-check/1.0"})
            with urlopen(req,timeout=25) as response:return response.read()
        except (HTTPError,URLError,TimeoutError) as exc:
            if isinstance(exc,HTTPError) and exc.code not in [404,408,429,500,502,503,504]:raise
            if attempt==5:raise
            time.sleep(2**attempt)
class Page(HTMLParser):
    def __init__(self,html):
        super().__init__();self.hrefs=set();self.media={};self.feed(html.decode("utf8"))
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="a" and "href" in a:self.hrefs.add(a["href"])
        if tag in ("track","source"):self.media[tag]=a.get("src")
with (FOLDER/"all-app-links.csv").open(encoding="utf8") as fh:rows=list(csv.DictReader(fh))
ids={r["app_id"] for r in rows}
assert len(ids)==len(rows)==49
for market in ("us","ca"):
    data=json.loads(get("https://itunes.apple.com/lookup?id=6787461080&entity=software&limit=200&country="+market))
    available={str(a["trackId"]) for a in data["results"] if a.get("wrapperType")=="software"}
    assert ids<=available,(market,ids-available)
    print(market,"lists",len(available),"apps; additions",sorted(available-ids),flush=True)
def check(row):
    url=row["watch_page"];local=FOLDER/url.rsplit("/",1)[1];page=Page(get(url))
    assert {row["us_app_store"],row["canadian_app_store"]}<=page.hrefs,url
    assert urljoin(url,page.media["source"])==row["mp4"]
    for asset in (row["mp4"],row["thumbnail"],urljoin(url,page.media["track"])):
        raw=get(asset);match=FOLDER/asset.rsplit("/",1)[1]
        assert hashlib.sha256(raw).digest()==hashlib.sha256(match.read_bytes()).digest(),asset
    return url
with ThreadPoolExecutor(max_workers=4) as pool:urls=list(pool.map(check,rows))
site=ElementTree.fromstring(get(PREFIX+"video-sitemap.xml"))
assert {n.text for n in site.findall("{*}url/{*}loc")}==set(urls)
for attempt in range(15):
    directory=Page(get(BASE+"apps.html"))
    if all("watch-one-move/"+url.rsplit("/",1)[1]+"?via=directory" in directory.hrefs for url in urls):break
    if attempt==14:raise AssertionError("Public directory has not updated")
    time.sleep(12)
html=Page(get(PREFIX))
assert all(url.rsplit("/",1)[1] in html.hrefs for url in urls)
key="22951b62ae5d49c39eaec1f664625328";key_url=BASE+key+".txt"
assert get(key_url).decode().strip()==key
targets=urls+[PREFIX]
payload={"host":"funappsworld.github.io","key":key,"keyLocation":key_url,"urlList":targets}
req=Request("https://api.indexnow.org/indexnow",data=json.dumps(payload).encode(),headers={"Content-Type":"application/json","User-Agent":"HonestLittleApps-publisher"})
with urlopen(req,timeout=30) as response:
    assert response.status in (200,202)
    msg=f"49 live watch pages, 49 MP4 files, 49 posters, 49 caption tracks, 98 correct regional App Store destinations. IndexNow HTTP {response.status} for {len(targets)} URLs."
    print(msg)
    with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as f:print(msg,file=f)
