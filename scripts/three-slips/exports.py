"""Generate portable ordering games and EPUB 3 puzzle readers."""

from collections import defaultdict
from hashlib import sha256
from html import escape
from pathlib import Path
import re
from urllib.parse import parse_qsl, urlencode, urljoin, urlsplit, urlunsplit
from uuid import NAMESPACE_URL, uuid5
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile


def source_link(url, base, source):
    target = urlsplit(urljoin(base.rstrip("/") + "/", url))
    if target.scheme not in {"https", "http"} or not target.netloc:
        raise ValueError(f"Invalid online puzzle link {url!r}")
    query = [(k, v) for k, v in parse_qsl(target.query, keep_blank_values=True)
             if k != "via"]
    query.append(("via", source))
    return urlunsplit(target._replace(query=urlencode(query)))


def scrambled(row):
    # Vary the first view without ever opening in solution order.
    permutations = ((0, 2, 1), (1, 0, 2), (1, 2, 0), (2, 0, 1), (2, 1, 0))
    return permutations[sha256(str(row["slug"]).encode()).digest()[0] % 5]


def friendly_name(group):
    labels = {
        "admin": "Everyday logistics", "focus": "Attention and focus",
        "games": "Games and puzzles", "game": "Games and puzzles",
        "learning": "Learning and logic", "faith": "Faith and reflection",
        "health": "Personal routines", "people": "People and relationships",
        "work": "At work", "daily": "Everyday life", "music": "Music and listening",
    }
    return labels.get(group.lower(), re.sub(r"[_-]+", " ", group).strip().capitalize())


CSS = """
:root{color-scheme:light;--ink:#192821;--paper:#f7f5e9;--green:#10492f;--accent:#d2ff6d}
*{box-sizing:border-box}body{margin:0;color:var(--ink);background:var(--paper);
font:1.05rem/1.55 system-ui,sans-serif}main{max-width:49rem;margin:auto;padding:clamp(1rem,4vw,3rem)}
header{border-bottom:2px solid var(--ink);margin-bottom:1.8rem;padding-bottom:1.1rem}
header p{margin:.5rem 0}.mark,.tag{font-size:.88rem;letter-spacing:.08em;font-weight:750}
h1,h2{font-family:Georgia,serif;font-weight:500;line-height:1.13;overflow-wrap:anywhere}
h1{font-size:clamp(2.25rem,7vw,3.9rem);margin:.35rem 0}h2{font-size:clamp(1.65rem,4vw,2.65rem);margin:.6rem 0}
a{color:var(--green);text-underline-offset:.2em}button,select{font:inherit;color:inherit}
.picker{display:flex;gap:.65rem;align-items:center;flex-wrap:wrap}.picker label{font-weight:650}
select{max-width:100%;padding:.5rem;border:1px solid var(--ink);background:white}
article{background:white;border:1px solid #a6b3a5;border-top:.45rem solid var(--green);margin:1rem 0;padding:clamp(1rem,4vw,2rem)}
.tag{color:#526453}.prompt{margin:1rem 0 1.35rem}.choices,.picked,.controls{display:flex;gap:.5rem;flex-wrap:wrap}
.choices{flex-direction:column}.choices button,.controls button{border:1px solid var(--ink);background:#edf2e7;
padding:.62rem .85rem;text-align:left;border-radius:.35rem;cursor:pointer;min-height:2.8rem}
button:disabled{opacity:.58;cursor:default}.controls{margin-top:1rem}.controls .primary{background:var(--green);color:white}
.picked{list-style:decimal inside;display:block;padding:0}.picked li{padding:.3rem .6rem;border-left:3px solid var(--green);margin:.3rem 0}
.feedback{font-weight:650;color:var(--green)}button:focus-visible,a:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #a5410d;outline-offset:3px}
details{margin:1rem 0;padding:.65rem .8rem;background:#f3f5ec}summary{cursor:pointer}footer{margin-top:1.4rem;border-top:1px solid #c9cfc1;padding-top:.8rem}
button[data-next]{background:var(--accent)}[hidden]{display:none!important}.small{font-size:.92rem}
"""

GAME = """
(() => {
  const cards = [...document.querySelectorAll('article[data-puzzle]')];
  if (!cards.length) return;
  const picker = document.querySelector('#picker'), select = picker.querySelector('select');
  const solved = new Set(), total = document.querySelector('#progress');
  function show(index, focus) {
    cards.forEach((card, i) => {card.hidden = i !== index;});
    select.selectedIndex = index;
    if (focus) cards[index].querySelector('h2').focus();
  }
  cards.forEach((card, index) => {
    const controls = card.querySelector('.controls'), picked = card.querySelector('.picked');
    const choices = [...card.querySelectorAll('.choices button')], order = [];
    const feedback = card.querySelector('.feedback'), answer = card.querySelector('details');
    const undo = controls.querySelector('[data-undo]'), check = controls.querySelector('[data-check]');
    function draw() {
      picked.replaceChildren(...order.map(button => {
        const item = document.createElement('li');item.textContent = button.textContent;return item;
      }));
      choices.forEach(b => {b.disabled = order.includes(b);});
      undo.disabled = order.length === 0;
      check.disabled = order.length !== choices.length;
    }
    choices.forEach(button => button.addEventListener('click', () => {
      order.push(button);feedback.textContent = '';draw();
      (choices.find(b => !b.disabled) || check).focus();
    }));
    undo.addEventListener('click', () => {
      const previous = order.pop();feedback.textContent = '';draw();
      if(previous) previous.focus();
    });
    check.addEventListener('click', () => {
      if (order.every((b,i) => Number(b.dataset.pos) === i)) {
        solved.add(index);total.textContent = solved.size + ' of ' + cards.length + ' solved';
        feedback.textContent = 'In order. Read the reasoning below.';answer.open = true;
      } else {
        feedback.textContent = 'That order does not fit all the clues. Use Undo to change it, or open the solution.';
      }
    });
    const next = controls.querySelector('[data-next]');
    if (next) next.addEventListener('click', () => show(index + 1, true));
    card.querySelector('.interactive').hidden = false;
    card.querySelector('.fallback').hidden = true;
    draw();
  });
  select.addEventListener('change', () => show(select.selectedIndex, true));
  picker.hidden = false;total.hidden = false;show(0,false);
})();
"""


def export_html(rows, name, base):
    pages = []
    options = []
    for i, r in enumerate(rows, 1):
        title = escape(r["title"])
        options.append(f'<option>{i}. {title}</option>')
        items = [escape(x) for x in r["items"]]
        order = scrambled(r)
        choices = "".join(f'<button type="button" data-pos="{j}">{items[j]}</button>' for j in order)
        fallback = "".join(f"<li>{items[j]}</li>" for j in order)
        solution = "".join(f"<li>{item}</li>" for item in items)
        nxt = '<button type="button" data-next>Next puzzle</button>' if i < len(rows) else ""
        online = escape(source_link(r["siteurl"], base, "offline"), quote=True)
        pages.append(f"""<article data-puzzle><div class="tag">Puzzle {i} of {len(rows)}</div>
<h2 tabindex="-1">{title}</h2><p class="prompt">{escape(r['prompt'])}</p>
<ul class="fallback">{fallback}</ul>
<div class="interactive" hidden><div class="choices" role="group" aria-label="Choose the tiles in order">{choices}</div>
<ol class="picked" aria-label="Your sequence" aria-live="polite"></ol><div class="controls">
<button type="button" data-undo>Undo last tile</button><button type="button" class="primary" data-check>Check order</button>{nxt}</div>
<p class="feedback" role="status"></p></div><details><summary>Solution and reasoning</summary>
<ol>{solution}</ol><p>{escape(r['why'])}</p></details><footer><a href="{online}">Open this puzzle online</a></footer></article>""")
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(name)} | Put It in Order</title><style>{CSS}</style></head><body><main>
<header><p class="mark">HONEST LITTLE APPS</p><h1>{escape(name)}</h1>
<p>Read the clues, then choose the three tiles from first to last. Open the solution to compare your reasoning.</p></header>
<div id="picker" class="picker" hidden><label for="puzzle">Choose a puzzle</label><select id="puzzle">{''.join(options)}</select></div>
<p id="progress" class="small" aria-live="polite" hidden>0 of {len(rows)} solved</p>
{''.join(pages)}</main><script>{GAME}</script></body></html>"""


EPUB_CSS = """body{font:1em/1.5 serif;margin:5%;color:#172c23}
h1,h2{font-weight:normal;line-height:1.15}h1{font-size:2.1em}ol,ul{padding-left:1.55em}
li{padding:.2em 0}a{color:#15513e}.eyebrow{font: bold .8em sans-serif;
letter-spacing:.06em}.tiles li{margin:.4em 0;padding:.3em .5em;background:#eff4ea}
.go{font-weight:bold}nav li{margin-bottom:.2em}"""

def xhtml(title, content):
    return f'''<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en">
<head><title>{escape(title)}</title><link rel="stylesheet" type="text/css" href="book.css"/></head>
<body>{content}</body></html>'''


def export_epub(path, rows, name, base):
    title = f"{name} | Put It in Order"
    uid = uuid5(NAMESPACE_URL, base.rstrip("/") + "/" + path.name)
    entries = {}
    toc = []
    manifest = ['<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
                '<item id="css" href="book.css" media-type="text/css"/>']
    spine = ['<itemref idref="nav"/>']
    for n, r in enumerate(rows, 1):
        qt, ans = f"q{n}", f"a{n}"
        name_xml = escape(r["title"])
        items = [escape(x) for x in r["items"]]
        shuffled = "".join(f"<li>{items[j]}</li>" for j in scrambled(r))
        ordered = "".join(f"<li>{x}</li>" for x in items)
        online = escape(source_link(r["siteurl"], base, "reader"), quote=True)
        toc.append(f'<li><a href="{qt}.xhtml">{name_xml}</a></li>')
        later = f'<a href="q{n+1}.xhtml">Next puzzle</a>' if n < len(rows) else '<a href="nav.xhtml">Choose another puzzle</a>'
        entries[f"{qt}.xhtml"] = xhtml(r["title"], f'''<main><p class="eyebrow">PUZZLE {n} OF {len(rows)}</p>
<h1>{name_xml}</h1><p>{escape(r['prompt'])}</p><ul class="tiles">{shuffled}</ul>
<p class="go"><a href="{ans}.xhtml">Turn to the solution</a></p><p><a href="{online}">Play this puzzle online</a></p></main>''')
        entries[f"{ans}.xhtml"] = xhtml(r["title"] + " solution", f'''<main><p class="eyebrow">SOLUTION {n}</p>
<h1>{name_xml}</h1><ol>{ordered}</ol><p>{escape(r['why'])}</p><p class="go">{later}</p>
<p><a href="{qt}.xhtml">Return to the question</a></p></main>''')
        for key in (qt, ans):
            manifest.append(f'<item id="{key}" href="{key}.xhtml" media-type="application/xhtml+xml"/>')
            spine.append(f'<itemref idref="{key}"/>')
    entries["nav.xhtml"] = xhtml(title, f'''<header><p class="eyebrow">HONEST LITTLE APPS</p>
<h1>{escape(name)}</h1><p>Read each clue and settle on an order for the three tiles. Turn one page to check your answer.</p></header>
<nav epub:type="toc" id="toc"><h2>Puzzles</h2><ol>{''.join(toc)}</ol></nav>''')
    cover = path.parent / "music-game-logic-cover.jpg"
    if path.name == "music-and-game-logic.epub" and cover.is_file():
        manifest.extend(['<item id="cover-image" href="music-game-logic-cover.jpg" media-type="image/jpeg" properties="cover-image"/>', '<item id="cover-page" href="cover.xhtml" media-type="application/xhtml+xml"/>'])
        spine.insert(0, '<itemref idref="cover-page"/>')
        entries["music-game-logic-cover.jpg"] = cover.read_bytes()
        entries["cover.xhtml"] = xhtml("Cover", '<main><img src="music-game-logic-cover.jpg" alt="Music and game logic. Three chord slips in gold, lilac and cream." style="max-width:100%;height:auto"/></main>')
    package = f'''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">urn:uuid:{uid}</dc:identifier>
<dc:title>{escape(title)}</dc:title><dc:creator>Honest Little Apps</dc:creator><dc:language>en</dc:language>
<meta property="dcterms:modified">2026-11-29T00:00:00Z</meta></metadata><manifest>{''.join(manifest)}</manifest>
<spine>{''.join(spine)}</spine></package>'''
    container = '''<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="EPUB/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'''
    with ZipFile(path, "w", compression=ZIP_DEFLATED) as z:
        z.writestr("mimetype", b"application/epub+zip", compress_type=ZIP_STORED)
        z.writestr("META-INF/container.xml", container)
        z.writestr("EPUB/content.opf", package)
        z.writestr("EPUB/book.css", EPUB_CSS)
        for filename, content in entries.items():
            z.writestr("EPUB/" + filename, content)


def build_exports(rows, out_dir, base_url):
    """Return one linked HTML/EPUB pair for each audience represented by rows."""
    grouped = defaultdict(list)
    for row in rows:
        if len(row["items"]) != 3 or len(set(row["items"])) != 3:
            raise ValueError(f'Expected three distinct tiles for {row["title"]}')
        grouped[row["group"]].append(row)
    target = Path(out_dir) / "export"
    target.mkdir(parents=True, exist_ok=True)
    outputs = []
    used = set()
    for group, challenges in grouped.items():
        slug = re.sub(r"[^a-z0-9]+", "-", group.lower()).strip("-")
        if not slug or slug in used:
            raise ValueError(f"Invalid or duplicate group filename for {group}")
        used.add(slug)
        offline, book = target / f"{slug}-offline.html", target / f"{slug}.epub"
        name = friendly_name(group)
        offline.write_text(export_html(challenges, name, base_url), encoding="utf-8")
        export_epub(book, challenges, name, base_url)
        outputs.append({"group": group, "html": f"export/{offline.name}",
                        "epub": f"export/{book.name}", "count": len(challenges)})
    return outputs
