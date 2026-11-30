"""Render the Which First guides as vertical social cards using real App Store artwork."""
import argparse
import hashlib
import io
import os
import re
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

from PIL import Image, ImageDraw, ImageFont, ImageOps


SIZE = (1000, 1500)
PAPER, INK, DIM = '#FBF7EB', '#182C28', '#394D46'
PALETTES = [
    ('#123E39', '#C4E7B1'), ('#302B50', '#E0D2FB'),
    ('#4B292C', '#FBD5B1'), ('#173C50', '#BFE6F4'),
]
HEADINGS = ('Choose it when', 'Tradeoff', 'First thing to try')
CDN_HOST = re.compile(r'(?:[A-Za-z0-9-]+\.)+mzstatic\.com\Z', re.I)
RESAMPLE = Image.Resampling.LANCZOS


def tidy(value):
    return ' '.join(value.split())


@dataclass
class Product:
    name: str = ''
    shot: str = ''
    copy: dict = field(default_factory=dict)


class GuideParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ''
        self.products = []
        self.current = None
        self.capture = None
        self.fragments = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'article' and 'product' in attrs.get('class', '').split():
            self.current = Product()
        if tag == 'img' and self.current and not self.current.shot:
            src = attrs.get('src', '')
            if urlsplit(src).scheme == 'https' and CDN_HOST.fullmatch(urlsplit(src).hostname or ''):
                self.current.shot = src
        if tag == 'h1' or (self.current and tag in ('h3', 'p')):
            self.capture = tag
            self.fragments = []

    def handle_data(self, data):
        if self.capture:
            self.fragments.append(data)

    def handle_endtag(self, tag):
        if tag == self.capture:
            value = tidy(''.join(self.fragments))
            if tag == 'h1':
                self.title = value
            elif tag == 'h3':
                self.current.name = value
            elif tag == 'p':
                for heading in HEADINGS:
                    if value.startswith(heading):
                        self.current.copy[heading] = value[len(heading):].lstrip(' \u00b7\u2014\u2013:.-')
                        break
            self.capture = None
            self.fragments = []
        if tag == 'article' and self.current is not None:
            self.products.append(self.current)
            self.current = None


FONT_FILES = {
    'serif': ('DejaVuSerif.ttf', 'LiberationSerif-Regular.ttf', 'georgia.ttf'),
    'sans': ('DejaVuSans.ttf', 'LiberationSans-Regular.ttf', 'arial.ttf'),
    'bold': ('DejaVuSans-Bold.ttf', 'LiberationSans-Bold.ttf', 'arialbd.ttf'),
}


@lru_cache(maxsize=None)
def font(face, size):
    dirs = [Path('/usr/share/fonts/truetype/dejavu'), Path('/usr/share/fonts/truetype/liberation2'),
            Path('/usr/share/fonts/truetype/liberation'), Path(os.getenv('WINDIR', 'C:/Windows')) / 'Fonts']
    for folder in dirs:
        for name in FONT_FILES[face]:
            p = folder / name
            if p.is_file():
                return ImageFont.truetype(str(p), size)
    raise RuntimeError('Install DejaVu Sans and Serif or Liberation fonts.')


def wrap(text, face, width):
    lines = []
    for word in text.split():
        if face.getlength(word) > width:
            raise ValueError(f'Text contains an oversized word: {word}')
        if lines and face.getlength(lines[-1] + ' ' + word) <= width:
            lines[-1] += ' ' + word
        else:
            lines.append(word)
    return lines


def fit(text, face, width, height, maximum, minimum, leading=1.22):
    for size in range(maximum, minimum-1, -1):
        f = font(face, size)
        lines = wrap(text, f, width)
        step = round(size * leading)
        if len(lines) * step <= height:
            return f, lines, step
    raise ValueError(f'Text does not fit the layout: {text}')


def write(draw, x, y, layout, color):
    face, lines, step = layout
    for line in lines:
        draw.text((x, y), line, font=face, fill=color, anchor='lt', stroke_width=0)
        y += step
    return y


def app_name(name):
    if name.startswith('Number Puzzles: '):
        return name.split(': ', 1)[1], 'Number Puzzles'
    clean, _, rest = name.partition(': ')
    return clean, rest


def screenshot(url, cache):
    parsed = urlsplit(url)
    if parsed.scheme != 'https' or not CDN_HOST.fullmatch(parsed.hostname or ''):
        raise ValueError(f'Expected an Apple listing screenshot: {url}')
    path = cache / (hashlib.sha256(url.encode()).hexdigest() + '.png')
    if path.exists():
        with Image.open(path) as im:
            return im.convert('RGB')
    for attempt in range(3):
        try:
            req = Request(url, headers={'User-Agent':'HonestLittleApps-GuideCards/1.0', 'Accept':'image/webp,image/png,image/jpeg'})
            with urlopen(req, timeout=30) as response:
                if response.status != 200 or 'image/' not in response.headers.get('Content-Type', ''):
                    raise OSError(f'Invalid image response for {url}')
                data = response.read(10_000_001)
            if len(data) > 10_000_000:
                raise ValueError('Unexpectedly large screenshot')
            with Image.open(io.BytesIO(data)) as image:
                result = ImageOps.exif_transpose(image).convert('RGB')
            if min(result.size) < 140:
                raise ValueError(f'Screenshot too small: {url}')
            tmp = path.with_suffix('.part.png')
            result.save(tmp, format='PNG', compress_level=2)
            tmp.replace(path)
            return result
        except OSError:
            if attempt == 2:
                raise
            time.sleep(1 + 2 * attempt)


def screenshot_panel(canvas, src, xywh, backing):
    # Keep the actual capture's aspect ratio. A tall screenshot shows its upper section at
    # authentic relative scale. A landscape capture retains its entire horizontal context.
    x, y, width, height = xywh
    panel = Image.new('RGB', (width, height), backing)
    if src.width >= src.height:
        piece = ImageOps.contain(src,(width, height),method=RESAMPLE)
        panel.paste(piece, ((width-piece.width)//2, (height-piece.height)//2))
    else:
        piece = ImageOps.fit(src, (width, height), method=RESAMPLE, centering=(.5, .14))
        panel.paste(piece, (0,0))
    canvas.paste(panel, (x,y))
    ImageDraw.Draw(canvas).rectangle((x,y,x+width-1,y+height-1),outline='#788C83',width=2)


def render(guide, slug, get_image):
    products = guide.products[:3]
    count = len(products)
    if count not in (2,3):
        raise ValueError(f'{slug} needs two or three recommendations')
    idx = hashlib.sha256(slug.encode()).digest()[0] % len(PALETTES)
    dark, accent = PALETTES[idx]
    canvas = Image.new('RGB', SIZE, PAPER)
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0,0,999,370),fill=dark)
    draw.text((53,47),'HONEST LITTLE APPS',font=font('bold',26),fill=accent,anchor='lt')
    title_layout = fit(guide.title,'serif',888,220,74,48,leading=1.13)
    title_height = len(title_layout[1]) * title_layout[2]
    write(draw,52,112+(218-title_height)//2,title_layout,'#FFFFFF')
    margin, xcopy, right = 53, 352, 55
    width = SIZE[0]-xcopy-right
    row_start, row_end = 409, 1345
    row_height = (row_end-row_start)//count
    for i, app in enumerate(products):
        if not app.shot or not app.name or not all(app.copy.get(k) for k in HEADINGS):
            raise ValueError(f'Incomplete guide data in {slug}: {app.name}')
        y = row_start + i*row_height
        if i:
            draw.line((margin,y-12,947,y-12),fill='#AAADA0',width=2)
        sh = row_height-43
        screenshot_panel(canvas,get_image(app.shot),(margin, y+8, 260, sh),dark)
        name, sub = app_name(app.name)
        name_layout = fit(name,'bold',width,87,53,35,1.06)
        pos = write(draw,xcopy,y+16,name_layout,dark)+6
        if sub:
            sublayout = fit(sub,'sans',width,57,27,22,1.1)
            pos=write(draw,xcopy,pos,sublayout,DIM)+14
        else:
            pos+=11
        # On the 3-choice guide there is room for a single complete, specific reason.
        # The 2-choice format also offers an actionable first step to try.
        bottom = y+sh+10
        if count==2:
            tryarea = 170
            reasonheight = bottom-pos-tryarea-22
            chosen=fit(app.copy[HEADINGS[0]],'sans',width,reasonheight,33,23,1.21)
            pos=write(draw,xcopy,pos,chosen,INK)+21
            pos=write(draw,xcopy,pos,(font('bold',22),['FIRST THING TO TRY'],28),dark)+4
            write(draw,xcopy,pos,fit(app.copy[HEADINGS[2]],'sans',width,bottom-pos,27,21),DIM)
        else:
            write(draw,xcopy,pos,fit(app.copy[HEADINGS[0]],'sans',width,bottom-pos,34,25),INK)
    draw.rectangle((0,1372,999,1499),fill=dark)
    draw.text((53,1401),'Read the full comparison',font=font('bold',40),fill='#FFFFFF',anchor='lt')
    draw.text((55,1460),'Screenshots from the App Store',font=font('sans',22),fill=accent,anchor='lt')
    return canvas


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--guide-dir',type=Path,default=Path('which-first'))
    ap.add_argument('--output-dir',type=Path)
    ap.add_argument('--cache-dir',type=Path,default=Path(os.getenv('RUNNER_TEMP',os.getenv('TEMP','/tmp'))) / 'which-first-apple-png')
    args = ap.parse_args()
    out = args.output_dir or args.guide_dir/'cards'
    if not args.guide_dir.is_dir():
        raise SystemExit('Cannot find the published which-first directory.')
    args.cache_dir.mkdir(parents=True,exist_ok=True)
    pages = []
    for path in sorted(args.guide_dir.glob('*.html')):
        if path.stem=='index' or path.stem.startswith('embed-'):
            continue
        parser=GuideParser()
        parser.feed(path.read_text(encoding='utf-8'))
        if parser.products:
            if not parser.title:
                raise ValueError(f'{path} lacks a guide headline')
            pages.append((path.stem,parser))
    if not pages:
        raise ValueError('No comparison guides were found')
    sources = sorted({app.shot for _, page in pages for app in page.products[:3]})
    # The cache deduplicates app images reused across guides or repeated builds.
    with ThreadPoolExecutor(max_workers=6) as pool:
        for image in pool.map(lambda url:screenshot(url,args.cache_dir),sources):
            image.close()
    out.mkdir(parents=True,exist_ok=True)
    for slug, page in pages:
        image = render(page,slug,lambda url:screenshot(url,args.cache_dir))
        final=out/(slug+'.jpg')
        temp=out/(slug+'.part.jpg')
        image.save(temp,quality=90,subsampling=0,optimize=True,format='JPEG')
        temp.replace(final)
    print(f'Rendered {len(pages)} guide cards using {len(sources)} unique Apple screenshots.')


if __name__=='__main__':
    main()

