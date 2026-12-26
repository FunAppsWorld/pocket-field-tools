from pathlib import Path
from time import sleep
from urllib.request import Request, urlopen
from xml.etree import ElementTree
import json
import re

base = 'https://funappsworld.github.io/pocket-field-tools/'
urls = [el.text for el in ElementTree.parse('pattern-book/sitemap.xml').iter() if el.tag.endswith('}loc')]
assert len(set(urls)) == 259
probe = next(url for url in urls if url.endswith('/parking-garage-location-note.html'))
for attempt in range(28):
    try:
        with urlopen(probe, timeout=10) as response:
            if b'id="model"' in response.read():
                break
    except OSError:
        pass
    sleep(7)
else:
    raise RuntimeError('Public page did not reach this release in time')
key_file = next(p for p in Path('.').glob('*.txt') if re.fullmatch(r'[a-f0-9]{32}', p.stem) and p.read_text().strip()==p.stem)
body = dict(host='funappsworld.github.io', key=key_file.stem, keyLocation=base+key_file.name, urlList=urls)
request = Request('https://api.indexnow.org/indexnow', data=json.dumps(body).encode(), headers={'Content-Type':'application/json'})
with urlopen(request, timeout=25) as response:
    print(f'IndexNow HTTP {response.status} for {len(urls)} new URLs')
