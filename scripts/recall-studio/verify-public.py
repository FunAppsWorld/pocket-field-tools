import csv
import hashlib
import io
import json
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from xml.etree import ElementTree

base="https://funappsworld.github.io/pocket-field-tools/"
folder=Path("recall-studio")
def get(url, payload=None):
    with urlopen(Request(url,data=payload,headers={"User-Agent":"HonestLittleApps-publication-check","Content-Type":"application/json"}),timeout=35) as r:
        return r.status,r.read()
urls=[v.text for v in ElementTree.fromstring((folder/"sitemap.xml").read_bytes()).findall("{*}url/{*}loc")]
assert len(urls)==59
def check_file(p):
    url=base+'recall-studio/'+('' if p.name=='index.html' else p.name)
    for i in range(7):
        try:
            status,data=get(url)
            assert status==200 and hashlib.sha256(data).digest()==hashlib.sha256(p.read_bytes()).digest()
            return
        except Exception:
            if i==6:raise
            time.sleep(8)
assets=[p for p in folder.iterdir() if p.is_file() and p.suffix in {'.html','.h5p','.tsv','.css','.js','.xml','.csv'}]
with ThreadPoolExecutor(max_workers=6) as t:list(t.map(check_file,assets))
rows=list(csv.DictReader((folder/'all-app-links.csv').open(encoding='utf8')))
expected={int(r['app_id']) for r in rows}
for country in ['us','ca']:
    q=urlencode({'id':','.join(map(str,sorted(expected))),'country':country,'entity':'software','limit':200})
    results=json.loads(get('https://itunes.apple.com/lookup?'+q)[1])['results']
    found={x.get('trackId') for x in results if x.get('wrapperType')=='software'}
    assert expected==found,(country,expected-found)
    catalog_query=urlencode({'id':'6787461080','country':country,'entity':'software','limit':200})
    artist_rows=json.loads(get('https://itunes.apple.com/lookup?'+catalog_query)[1])['results']
    current={a['trackId'] for a in artist_rows if a.get('wrapperType')=='software' and a.get('artistId')==6787461080}
    assert current==expected,(country,'new',current-expected,'absent',expected-current)
assert all(r['practice_url'] in urls for r in rows)
sitemap=ElementTree.fromstring(get(base+'sitemap.xml')[1])
listed={el.text for el in sitemap.findall('{*}url/{*}loc')}
if not set(urls)<=listed:
    for _ in range(10):
        time.sleep(8)
        listed={el.text for el in ElementTree.fromstring(get(base+'sitemap.xml')[1]).findall('{*}url/{*}loc')}
        if set(urls)<=listed:break
assert set(urls)<=listed
from wave import open as open_wave
wix_audio_root="https://headless-bobwwxwemvf-simpletonfacts-140e.wix-site-host.com/library-listening/"
for name,checksum in {"book-hold.wav":"9c6c39bebe3e5bfc548b2168d78a07573fd553a748c2c48e0f04f263a1891e4e","history-talk.wav":"12684735842f206977f8bdabb74e0cf29a9079b777b2b1b448f515edfffd5ece","reading-group.wav":"ba121e8aeab3966ee52b9dcaf00ef2e88dd9f5ade417a2a509dd744d3dc4a7cf","return-slot.wav":"e37b8fc906ce3fdc75087a3ad404026b7b41db0f88941876787808f1b2c0bbf7"}.items():
    raw=get(wix_audio_root+name)[1]
    assert hashlib.sha256(raw).hexdigest()==checksum,name
    with open_wave(io.BytesIO(raw),'rb') as audio:
        assert audio.getframerate()==16000 and 6 < audio.getnframes()/audio.getframerate() < 10
print("Four public Wix recordings match their source audio and decode as 16 kHz WAV.")

key='22951b62ae5d49c39eaec1f664625328'
assert get(base+key+'.txt')[1].decode().strip()==key
status,_=get('https://api.indexnow.org/indexnow',json.dumps({'host':'funappsworld.github.io','key':key,'keyLocation':base+key+'.txt','urlList':urls}).encode())
assert status in (200,202)
report=f'{len(assets)} public files matched their SHA-256 hashes; {len(urls)} sitemap URLs; all 49 Apple IDs available in US and Canada; IndexNow HTTP {status}.'
print(report)
import os
with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f:print(report,file=f)
