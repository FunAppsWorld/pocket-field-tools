"""Verify the public reading and printable resources before referring readers."""
from urllib.request import urlopen, Request
from xml.etree import ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit
import re, html
host="https://pocket-chapters.rubberducked.chatgpt.site/"
def read(url):
    assert url.startswith(host)
    with urlopen(Request(url,headers={'User-Agent':'HonestLittleApps-publication-check/1'}),timeout=18) as r:
        assert r.status==200 and r.geturl()==url, (r.status,r.geturl())
        print(r.status,r.headers.get('content-type',''),r.headers.get('x-robots-tag','no header'),url,flush=True)
        return r.read()
def verify(url):
    content=read(url)
    if url.endswith('pdf'):
        assert content.startswith(b'%PDF-') and len(content)>2000
    elif url.endswith('/'):
        doc=content.decode()
        assert '<link rel="canonical" href="'+url+'">' in doc
        assert 'apps.apple.com/app/id6794772046?' in doc
        assert 'Days 2–90 require Premium' in doc
        if 'bible-journal/' in url:
            assert doc.count('<article class="day"')==7
    return url
smap=ET.fromstring(read(host+'sitemap.xml'))
pages=[n.text for n in smap.findall('.//{*}loc')]
feed=ET.fromstring(read(host+'feed.xml'))
articles=[n.findtext('guid') for n in feed.findall('.//item')]
assert len(pages)==23 and len(set(articles))==19 and set(articles)<set(pages)
slugs=[urlsplit(p).path.strip('/').removesuffix('-bible-journal') for p in articles]
targets=pages+[host+fmt+'/'+slug+'.pdf' for slug in slugs for fmt in ['a4','letter']]
targets.extend(host+x for x in ['paper.css','book.js','letter-collection.pdf','a4-collection.pdf','robots.txt'])
with ThreadPoolExecutor(max_workers=3) as pool:
    assert len(set(pool.map(verify,targets)))==66
print('Verified 23 pages, 40 print files, scripts, styles, robots, feed and sitemap. No Apple link was opened.')
