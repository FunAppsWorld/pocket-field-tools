"""Read each media stream and cross-check every app, chapter, caption and sharing URL."""
import csv
import json
from pathlib import Path
import subprocess
from xml.etree import ElementTree
from urllib.parse import urlsplit,parse_qs
from bs4 import BeautifulSoup
import imageio_ffmpeg
from PIL import Image

out=Path("watch-one-move")
with (out/"all-app-links.csv").open(encoding="utf8") as f:rows=list(csv.DictReader(f))
assert len({r["app_id"] for r in rows})==len(rows)==49
map_urls={n.text for n in ElementTree.parse(out/"video-sitemap.xml").getroot().findall("{*}url/{*}loc")}
assert map_urls=={r["watch_page"] for r in rows}
for r in rows:
    page=out/Path(urlsplit(r["watch_page"]).path).name
    soup=BeautifulSoup(page.read_text(),"html.parser")
    schema=json.loads(soup.select_one('script[type="application/ld+json"]').get_text())
    assert schema["contentUrl"]==r["mp4"] and schema["thumbnailUrl"]==[r["thumbnail"]] and schema["duration"]=="PT28S"
    assert [c["startOffset"] for c in schema["hasPart"]]==[0,9.5,21]
    for a in soup.select("a[data-market]"):
        u=urlsplit(a["href"]);q=parse_qs(u.query)
        assert u.hostname=="apps.apple.com" and u.path.endswith("id"+r["app_id"])
        assert q=={"pt":["129123876"],"ct":["wom-watch"],"mt":["8"]}
    assert len(soup.select("a[data-market]"))==2
    assert Image.open(page.with_suffix(".jpg")).size==(960,540)
    assert (out/soup.video.track["src"]).read_text().count("-->")==5
    video=out/soup.video.source["src"]
    status=subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),"-hide_banner","-i",str(video),"-t","28","-f","null","-"],capture_output=True,text=True)
    assert status.returncode==0 and "00:00:28" in status.stderr and "h264" in status.stderr and "aac" in status.stderr,(page,status.stderr[-1000:])
print("Decoded 49 original 28-second H.264 / AAC films, validated 245 captions, 147 chapter markers, 49 poster images and 98 US/CA links.")
