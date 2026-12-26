"""Build the public topic pages and the portable Markdown vault from edited templates."""
import csv
import html
import json
import re
import unicodedata
import zipfile
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlencode, urlsplit

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'workpad'
SOURCE = Path(__file__).with_name('notes.txt')
BASE = 'https://funappsworld.github.io/pocket-field-tools/workpad/'
TOPICS = {
    'work': ('Work & money', 'Quotes, shift records and client messages', 'scope', '#dac470'),
    'people': ('People & plans', 'Invitations, apologies and letters', 'lilac', '#c5a5d7'),
    'home': ('Home & outdoors', 'Trip notes, kitchen handoffs and repair captions', 'sage', '#a8c0a2'),
    'sound': ('Sound & language', 'Ear training, listening scripts and phonics', 'blue', '#a6c5cf'),
    'routine': ('Daily routines', 'Observation logs, gym setups and restart cues', 'peach', '#e6b49c'),
    'numbers': ('Numbers & recall', 'Puzzle hints, target sums and memory practice', 'lime', '#c3ce87'),
    'read': ('Reading & reflection', 'Story relays, source captions and reading prompts', 'sand', '#dfc8a6'),
    'play': ('Game night', 'Replay challenges, route notes and prediction slips', 'rose', '#dcadb1'),
}
def slug(text):
    letters = unicodedata.normalize('NFKD',text).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',letters).strip('-')
def tag_store(url, campaign):
    return urlsplit(url)._replace(query=urlencode(dict(pt='129123876',ct=campaign,mt=8))).geturl()
def esc(s): return html.escape(str(s), quote=True)
def price_text(us,ca):
    return 'Free to download' if us == ca == 'Free to download' else 'US '+us.split(' to download')[0]+' · CA '+ca.split(' to download')[0]
def read_apps():
    with (ROOT/'recall-studio/all-app-links.csv').open() as file:
        apps = {a['app_id']:a for a in csv.DictReader(file)}
    for page in (ROOT/'price-notebook').glob('*.html'):
        s=page.read_text()
        h=re.search(r'<h1>(.*?) pricing</h1>',s)
        if not h or page.name.startswith('card-'):continue
        match=re.search(r'https://apps.apple.com/us/app/[^" ]+/id(\d+)',s)
        if not match:continue
        row=apps[match[1]]
        row['name']=html.unescape(h[1])
        us,ca=re.findall(r'<p class="upfront">([^<]+)</p>',s)
        row['price']=price_text(us,ca)
        row['details']='../price-notebook/'+page.name
        row['action']=html.unescape(re.search(r'<p class="lead">(.*?)</p>',s)[1])
    assert len(apps)==49 and all('price' in app for app in apps.values())
    return apps
def read_notes():
    result=defaultdict(list)
    for line in SOURCE.read_text().splitlines():
        if line.startswith('@'):
            app_id,group=line[1:].split('|')
            continue
        title,*fields,template=line.split('|')
        fields=[f.split('=',1) for f in fields]
        assert len(fields)==3 and all('{'+k+'}' in template for k in 'abc'),title
        result[group].append(dict(title=title,id=slug(title),app=app_id,fields=fields,template=template))
    notes=[n for rows in result.values() for n in rows]
    assert len(notes)==len({n['id'] for n in notes})==100
    assert len({n['app'] for n in notes})==49
    return result
def example(n):
    return n['template'].format(**dict(zip('abc',(f[1] for f in n['fields']))))
def head(title,desc,path,body):
    url=BASE+path
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)} | Pocket Workpad</title><meta name="description" content="{esc(desc)}"><link rel="canonical" href="{url}"><meta property="og:type" content="website"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}"><meta name="theme-color" content="#f7f3eb"><link rel="stylesheet" href="workpad.css"><script defer src="workpad.js"></script></head><body><a class="skip" href="#main">Skip to tools</a><header><a class="brand" href="./">Pocket Workpad</a><span>Honest Little Apps</span></header>{body}<footer><a href="./">All templates</a><a href="pocket-workpad.zip" download>Obsidian vault (.zip)</a></footer></body></html>'''
def render_note(n,app):
    a=esc
    fields=''.join(f'<label>{a(label)}<input type="text" name="{key}" maxlength="500" placeholder="{a(ex)}" autocomplete="off"></label>' for key,(label,ex) in zip('abc',n['fields']))
    return f'''<details class="tool" id="{n['id']}" data-format="{a(n['template'])}"><summary><h3>{a(n['title'])}</h3><span aria-hidden="true">+</span></summary><div class="sheet">
<div class="compose"><p class="caption">Worked example</p><blockquote>{a(example(n))}</blockquote><div class="fields">{fields}</div>
<div class="edit-actions"><button type="button" data-example>Use example</button><a href="notes/{n['id']}.md" download>Blank Markdown</a></div></div>
<div class="result"><p class="caption">Your note</p><output>Fill in the three fields to write your note.</output><div class="output-actions"><button class="primary" data-copy disabled>Copy note</button><button data-save disabled>Save .md</button></div><div class="shareline"><button data-share>Share blank template</button><span role="status"></span></div>
<section class="app"><h4>{a(app['name'])}</h4><p>{a(app['action'])}</p><small>{a(app['price'])} · <a href="{a(app['details'])}">Prices and purchases</a></small><p class="stores"><a data-store href="{a(tag_store(app['us_store'],'workpad-web'))}">US App Store</a><a data-store href="{a(tag_store(app['ca_store'],'workpad-web'))}">Canada App Store</a></p></section></div></div></details>'''
def md(n,app,topic):
    blanks='\n'.join('- **'+label+'** — ' for label,_ in n['fields'])
    pattern=n['template'].format(**dict(zip('abc',('['+label.lower()+']' for label,_ in n['fields']))))
    return (f"# {n['title']}\n\n{blanks}\n\n## My note\n\n{pattern}\n\n"
            f"> [!example]- Worked example\n> {example(n)}\n\n"
            f"[Fill this in online]({BASE}{topic}.html?via=vault#{n['id']})\n\n"
            f"**{app['name']}** · {app['action']} {app['price']}. "
            f"[US App Store]({tag_store(app['us_store'],'workpad-vault')}) · [Canada App Store]({tag_store(app['ca_store'],'workpad-vault')})\n")
def main():
    OUT.mkdir(exist_ok=True)
    (OUT/'notes').mkdir(exist_ok=True)
    apps=read_apps(); topics=read_notes()
    tiles=[]; catalog=[]; vault={}; handles=[]
    for topic,(name,desc,_,color) in TOPICS.items():
        rows=topics[topic]; path=f'{topic}.html'
        opts=[render_note(n,apps[n['app']]) for n in rows]
        body=f'<main id="main" style="--accent:{color}"><nav aria-label="Breadcrumb"><a href="./">All templates</a> / {esc(name)}</nav><div class="intro"><h1>{esc(name)}</h1><p>{esc(desc)}.</p></div><div class="tools">{"".join(opts)}</div></main>'
        (OUT/path).write_text(head(desc+' templates',f'{len(rows)} free editable templates. {desc}. Copy your text or save it as Markdown.',path,body))
        tiles.append(f'<a class="tile" href="{path}" style="--accent:{color}"><strong>{esc(name)}</strong><small>{esc(desc)}</small><span>{len(rows)} templates</span></a>')
        topic_file=[]
        for n in rows:
            title=n['title']
            app=apps[n['app']]
            native=md(n,app,topic)
            (OUT/'notes'/(n['id']+'.md')).write_text(native)
            vault['Templates/'+title+'.md']=native
            topic_file.append(f'- [[{title}]]')
            handles.append(f'| {title} | {app["name"]} | [Open]({BASE}{path}#{n["id"]}) |')
            catalog.append(dict(title=title,app=app['name'],url=path+'#'+n['id'],topic=name))
        vault['Topics/'+name.replace('&','and')+'.md']='# '+name+'\n\n'+'\n'.join(topic_file)+'\n'
    vault['START HERE.md']='# Pocket Workpad\n\nOpen a topic. Duplicate a note before editing its three fields. In Obsidian you can also enable the built-in Templates plugin and use the Templates folder. The notes work offline as plain Markdown. App Store and web links need internet.\n\n'+'\n'.join('- [['+v[0].replace('&','and')+']]' for v in TOPICS.values())+'\n'
    vault['.obsidian/templates.json']=json.dumps({'folder':'Templates'})+'\n'
    with zipfile.ZipFile(OUT/'pocket-workpad.zip','w') as out:
        for name,body in sorted(vault.items()):
            info=zipfile.ZipInfo('Pocket Workpad/'+name,(2026,11,30,0,0,0))
            info.compress_type=zipfile.ZIP_DEFLATED
            out.writestr(info,body)
    (OUT/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,separators=(',',':')))
    openers=''.join(f'<li><a href="{row["url"]}">{esc(row["title"])}</a></li>' for row in catalog)
    body=f'''<main id="main"><div class="hero"><div><h1>A note for<br>the job.</h1><p>100 fill-in templates. Change three details, then copy the words you need.</p><a class="primary" href="#find">Find a template</a></div><a class="sample" href="work.html#change-order-approval-text"><small>Client messages</small><strong>Put the extra shelf in writing.</strong><span>Open the approval text</span></a></div>
<section id="find"><h2>Find your note</h2><label class="search">Search by task or app<input type="search" id="query" placeholder="Try “receipt”, “call” or “melody”"></label><p id="matches" role="status"></p><ul id="search-results" hidden></ul><div class="tiles">{''.join(tiles)}</div></section>
<section class="offline"><div><h2>Keep the whole workpad.</h2><p>Open the unzipped folder as an Obsidian vault, or use any Markdown editor. No plugins required.</p></div><a class="primary" href="pocket-workpad.zip" download>Download the vault</a></section><aside id="obsidian-gallery" style="margin:1em 0 2em"><p>Looking for another vault? Browse the <a rel="nofollow" href="https://vaults.obsidian-community.com/">Obsidian Garden Gallery</a>.</p></aside><details class="all"><summary>Browse all 100 templates</summary><ul>{openers}</ul></details></main>'''
    (OUT/'index.html').write_text(head('100 free note and message templates for Obsidian and the web','Find a ready-to-edit client message, family call invitation, rehearsal cue or game note. Write it here or download the complete Markdown vault.','',body))
    return handles
if __name__=='__main__':main()
