"""Lay out the verified reference diagrams and their matching activities for visual search."""
import csv
import json
from html import escape
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from PIL.PngImagePlugin import PngInfo

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "field-guides" / "cards"
FONTS = Path("/usr/share/fonts/truetype/dejavu")
BASE = "https://funappsworld.github.io/pocket-field-tools/field-guides/cards/"
INK = "#14352f"
PAPER = "#fffbef"
COLORS = ["#edd198", "#c3dbe0", "#f2c597", "#c8d2a0", "#efbd9d", "#c7c6e2", "#d1dba4", "#f1bec1"]


def font(name, size):
    return ImageFont.truetype(str(FONTS / (name + ".ttf")), size)


def lines(draw, text, face, width):
    result = []
    for word in text.split():
        if result and draw.textlength(result[-1] + " " + word, font=face) <= width:
            result[-1] += " " + word
        else:
            result.append(word)
    return result


def store_destinations(card):
    with (ROOT / "field-guides" / "activity-links.csv").open(encoding="utf8", newline="") as source:
        rows = [row for row in csv.DictReader(source) if row["activity_url"].split("#")[0] == card["guide"]]
    featured = next(row for row in rows if row["app_id"] == card["featured_app_id"])

    def store_pair(row):
        buttons = []
        for market, label in (("us", "U.S."), ("ca", "Canada")):
            href = escape(row[market + "_store"].replace("ct=fieldguide-blog", "ct=fieldguide-card"), quote=True)
            full_label = escape(row["app"] + " on the " + label + " App Store", quote=True)
            buttons.append(f'<a data-store href="{href}" aria-label="{full_label}">{label} App Store</a>')
        return ' <span aria-hidden="true">·</span> '.join(buttons)

    title = escape(featured["app"])
    rest = ''.join('<li><strong>' + escape(row["app"]) + '</strong><br>' + store_pair(row) + '</li>'
                   for row in rows if row != featured)
    return (f'<section class="apps"><h2>Try {title}</h2><p>{store_pair(featured)}</p>'
            f'<details><summary>More apps in this guide ({len(rows) - 1})</summary><ul>{rest}</ul></details></section>')


def create(card, accent):
    filename = card["key"] + ".png"
    with Image.open(ROOT / "diagram-studio" / (card["art"] + ".png")) as original:
        frame = original.convert("RGB")
        frame.thumbnail((828, 508), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (1000, 1500), PAPER)
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0, 0, 1000, 347), fill=accent)
    draw.text((62, 40), card["topic"].upper(), INK, font=font("DejaVuSans-Bold", 25))
    title = font("DejaVuSerif-Bold", 77)
    headline = lines(draw, card["title"], title, 875)
    if len(headline) > 2:
        title = font("DejaVuSerif-Bold", 68)
        headline = lines(draw, card["title"], title, 875)
    assert len(headline) <= 3
    for index, line in enumerate(headline):
        draw.text((59, 103 + index * 78), line, INK, font=title)
    draw.rectangle((58, 379, 942, 917), fill="#ffffff", outline="#b6c2b6", width=2)
    canvas.paste(frame, ((1000 - frame.width) // 2, 379 + (538 - frame.height) // 2))
    body = font("DejaVuSans", 40)
    exercise = lines(draw, card["exercise"], body, 871)
    assert len(exercise) <= 6
    for index, line in enumerate(exercise):
        draw.text((62, 962 + 56 * index), line, INK, font=body)
    draw.rounded_rectangle((54, 1332, 946, 1431), radius=18, fill=INK)
    draw.text((83, 1356), card["cta"] + "  →", "#ffffff", font=font("DejaVuSans-Bold", 36))
    draw.text((62, 1452), "HONEST LITTLE APPS", INK, font=font("DejaVuSans-Bold", 20))
    meta = PngInfo()
    meta.add_text("Title", card["title"])
    meta.add_text("Description", card["exercise"])
    canvas.save(OUT / filename, pnginfo=meta, optimize=True)
    title, exercise, cta, guide = [escape(card[field], quote=True) for field in ("title", "exercise", "cta", "guide")]
    stores = store_destinations(card)
    page = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title} | Honest Little Apps</title><meta name="description" content="{exercise}"><meta property="og:title" content="{title}"><meta property="og:description" content="{exercise}"><meta property="og:image" content="{BASE}{filename}"><meta property="og:image:width" content="1000"><meta property="og:image:height" content="1500"><link rel="canonical" href="{BASE}{card['key']}.html"><style>body{{margin:0;background:#fffbef;color:#14352f;font:1.1rem/1.55 system-ui,sans-serif}}main{{max-width:42rem;margin:auto;padding:1.5rem}}h1{{font:700 clamp(2rem,8vw,3.8rem)/1.08 Georgia,serif}}img{{width:100%;height:auto;display:block;margin:1rem 0}}a{{color:#18574a;text-underline-offset:.2em}}.button{{display:inline-block;background:#14352f;color:#fff;padding:.7rem 1rem;border-radius:.45rem}}.apps{{border-block:1px solid #bfcbbd;margin:1.1rem 0;padding:.4rem 0 1rem}}.apps h2{{font:700 1.45rem/1.25 Georgia,serif}}summary{{cursor:pointer}}li{{margin:.7rem 0}}a:focus-visible{{outline:3px solid #b95331;outline-offset:3px}}</style></head><body><main><a href="../">Honest Little Apps field guides</a><h1>{title}</h1><p>{exercise}</p><a class="button" href="{guide}">{cta}</a>{stores}<a href="{guide}" aria-label="{cta}"><img src="{filename}" width="1000" height="1500" alt="{title} {exercise}" data-pin-url="{guide}" data-pin-description="{title} {exercise}"></a><a href="{guide}">Open the full guide</a></main><script>if((new URLSearchParams(location.search).get("utm_source")||"").toLowerCase()==="pinterest"){{for(const link of document.querySelectorAll("a[data-store]")){{const url=new URL(link.href);url.searchParams.set("ct","fieldguide-pin");link.href=url.href;}}}}</script></body></html>"""
    (OUT / (card["key"] + ".html")).write_text(page + "\n", encoding="utf8")


OUT.mkdir(parents=True, exist_ok=True)
cards = json.loads((Path(__file__).parent / "cards.json").read_text(encoding="utf8"))
for item, color in zip(cards, COLORS, strict=True):
    create(item, color)
