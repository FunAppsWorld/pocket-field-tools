"""Check the live HTML and images before notifying search engines."""
import concurrent.futures
import json
import os
import time
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.request import Request, urlopen

host = "funappsworld.github.io"
base = f"https://{host}/pocket-field-tools/"
prefix = base + "diagram-studio/"
key = "22951b62ae5d49c39eaec1f664625328"
key_url = base + key + ".txt"
def fetch(url, limit=None):
    request = Request(url, headers={"User-Agent":"PocketDiagramStudio-publication-check"})
    with urlopen(request, timeout=25) as response:
        return response.read(limit)
expected = Path("diagram-studio/sitemap.xml").read_bytes()
for i in range(36):
    try:
        if fetch(prefix + "sitemap.xml") == expected:
            break
    except OSError as error:
        print("Deployment pending", error, flush=True)
    time.sleep(12)
else:
    raise RuntimeError("Live sitemap did not match the published revision")
root = ET.fromstring(expected)
pages = [x.text for x in root.findall("{*}url/{*}loc")]
images = [x.text for x in root.findall("{*}url/{*}image/{*}loc")]
assert len(pages)==202 and len(images)==200
def verify(url):
    assert url.startswith(prefix)
    for attempt in range(3):
        try:
            content = fetch(url, 400)
            signature = bytes.fromhex("89504e470d0a1a0a") if url.endswith(".png") else b"<!doctype html>"
            assert content.startswith(signature), url
            return
        except OSError:
            if attempt==2: raise
            time.sleep(3 + attempt*4)
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    list(pool.map(verify, pages+images))
print("Verified 202 public HTML pages and 200 public PNG examples.", flush=True)
assert fetch(key_url).decode().strip()==key
data = json.dumps({"host":host,"key":key,"keyLocation":key_url,"urlList":pages}).encode()
request = Request("https://api.indexnow.org/indexnow", data=data, headers={"Content-Type":"application/json; charset=utf-8","User-Agent":"FunAppsWorld-publisher"})
with urlopen(request,timeout=35) as response:
    assert response.status in (200,202)
    receipt = f"Verified 202 public HTML pages and 200 PNGs. IndexNow HTTP {response.status} for {len(pages)} URLs."
print(receipt)
with open(os.environ["GITHUB_STEP_SUMMARY"],"a") as summary:
    print(receipt, file=summary)
