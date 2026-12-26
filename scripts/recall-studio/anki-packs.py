"""Build the eight portable topic decks with genanki 0.13.1."""
import io
import json
import zipfile
import re
from html import escape
from pathlib import Path

import genanki

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "recall-studio" / "anki"
BASE = "https://funappsworld.github.io/pocket-field-tools/recall-studio/"
GROUPS = {
    "arcade": "Puzzle moves", "learn": "Memory, maths and language",
    "faith": "Bible study and discussion", "trip": "Outdoors and travel",
    "work": "Client work and money", "focus": "Attention and routines",
    "home": "Home and recordkeeping", "people": "Meals and conversations",
}
MODEL = genanki.Model(
    1684295011, "Honest Little Apps worked question",
    fields=[{"name": name} for name in ["Question", "Answer", "Source"]],
    templates=[{"name": "Recall", "qfmt": "{{Question}}",
                "afmt": "{{FrontSide}}<hr id=answer>{{Answer}}<p class=source>{{Source}}</p>"}],
    css=".card {font: 20px/1.5 system-ui; text-align:left; max-width:40em; margin:2em auto; padding:0 1em} .source {font-size:.8em; margin-top:2em}",
)
OUT.mkdir(exist_ok=True)
records = json.loads((ROOT / "scripts/recall-studio/decks.json").read_text())
for index, (group, title) in enumerate(GROUPS.items()):
    deck = genanki.Deck(1684295111 + index, "Recall Studio::" + title)
    for app in (record for record in records if record["topic"] == group):
        slug = re.sub(r"[^a-z0-9]+", "-", app["title"].lower()).strip("-")
        for number, (question, answer) in enumerate(app["cards"], 1):
            key = f"{app['id']}-{number}"
            url = f"{BASE}{slug}.html?card={key}&amp;via=anki"
            source = f'<a href="{url}">Open this question and the {escape(app["app"].split(":")[0])} app links</a>'
            deck.add_note(genanki.Note(
                model=MODEL, fields=[escape(question), escape(answer), source],
                guid=genanki.guid_for("Honest Little Apps/Recall Studio", key),
            ))
    package = io.BytesIO()
    genanki.Package(deck).write_to_file(package)
    package.seek(0)
    with zipfile.ZipFile(package) as original, zipfile.ZipFile(
        OUT / (group + ".apkg"), "w", zipfile.ZIP_DEFLATED
    ) as compressed:
        for filename in original.namelist():
            compressed.writestr(filename, original.read(filename))
    print(title, len(deck.notes))
