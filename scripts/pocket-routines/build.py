"""Generate the topic pages and portable project files for Pocket Routines."""
import csv
import html
import io
import json
import re
import sys
import zipfile
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urlencode, urlsplit

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'pocket-routines'
BASE='https://funappsworld.github.io/pocket-field-tools/pocket-routines/'
sys.path.insert(0,str(ROOT/'scripts/workpad'))
from build import read_apps,slug,tag_store

TOPICS={
    'work':('Work & bills','Client bookings, timesheets and subscription audits'),
    'away':('On the go','Trail plans, parking and photography'),
    'home':('Around the house','Kitchen handoffs, repair visits and household contacts'),
    'people':('With people','Family calls, date plans and conversation checklists'),
    'practice':('Practice room','Music, listening and classroom drills'),
    'read':('At the reading table','Bible study, history and reflection'),
    'routine':('Daily routines','Focus blocks, observation logs and evening routines'),
    'numbers':('Numbers & patterns','Number puzzles, recall and fair score comparisons'),
    'games':('Game table','Route planning, replay practice and two-player challenges')}
COLUMNS='TYPE,CONTENT,DESCRIPTION,PRIORITY,INDENT,AUTHOR,RESPONSIBLE,DATE,DATE_LANG,TIMEZONE,DURATION,DURATION_UNIT,DEADLINE,DEADLINE_LANG'.split(',')
def attr(x):return html.escape(str(x),quote=True)
def read():
    rows=[]
    for line in Path(__file__).with_name('actions.txt').read_text().splitlines():
        if line.startswith('@'):
            app,topic=line[1:].split('|');continue
        title,*steps=line.split('|')
        assert len(steps)==len(set(steps))==4
        rows.append(dict(id=slug(title),title=title,steps=steps,app=app,topic=topic))
    counts=Counter(r['app'] for r in rows)
    assert len(rows)==len({r['title'] for r in rows})==len({r['id'] for r in rows})==100
    assert len(counts)==49 and min(counts.values())==2 and max(counts.values())==3
    return rows
def export_text(row,kind):
    back=BASE+row['topic']+'.html?via='+kind+'#'+row['id']
    if kind=='taskpaper':
        return row['title']+':\n\t'+back+'\n'+''.join('\t- '+s+'\n' for s in row['steps'])
    buf=io.StringIO(newline='')
    writer=csv.DictWriter(buf,fieldnames=COLUMNS);writer.writeheader()
    writer.writerow(dict(TYPE='section',CONTENT=row['title']))
    for i,step in enumerate(row['steps']):
        writer.writerow(dict(TYPE='task',CONTENT=step,DESCRIPTION=back if i==3 else '',PRIORITY='4',INDENT='1'))
    return '\ufeff'+buf.getvalue()
def shell(title,desc,path,content):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{attr(title)} | Pocket Routines</title><meta name="description" content="{attr(desc)}"><meta name="theme-color" content="#192b32"><link rel="canonical" href="{BASE}{path}"><meta property="og:type" content="website"><meta property="og:title" content="{attr(title)}"><meta property="og:description" content="{attr(desc)}"><meta property="og:url" content="{BASE}{path}"><link rel="stylesheet" href="routines.css"><script src="routines.js" defer></script></head><body><a class="skip" href="#main">Skip to checklists</a><header><a class="wordmark" href="./">Pocket <i>Routines</i></a><a class="home" href="../">Honest Little Apps</a></header>{content}<footer><a href="./">Browse 100 checklists</a><a href="pocket-routines.zip" download>Download all projects</a></footer></body></html>'''
def routine(row,app):
    id=row['id']; title=attr(row['title']); opts=''.join(f'<label class="task"><input type="checkbox" value="{i}"><span>{attr(step)}</span></label>' for i,step in enumerate(row['steps']))
    return f'''<details id="{id}" class="routine" data-title="{title}" data-topic="{row['topic']}"><summary><h3>{title}</h3><span aria-hidden="true" class="toggle"></span></summary><div class="inside"><div class="check"><div class="meter"><progress max="4" value="0" aria-label="Steps done"></progress><output aria-live="polite">0 of 4 done</output></div>{opts}<div class="controls"><button data-handoff>Copy handoff link</button><button data-clear disabled>Start over</button></div><p role="status" class="notice"></p></div><aside><h4>Take it with you</h4><div class="formats"><a download href="files/{id}.csv">Todoist CSV</a><a download href="files/{id}.taskpaper">TaskPaper</a><a class="native" hidden>Open remaining steps in OmniFocus</a></div><div class="app"><h4>{attr(app['name'])}</h4><p>{attr(app['action'])}</p><small>{attr(app['price'])} · <a href="{attr(app['details'])}">Purchase options</a></small><div class="stores"><a data-store href="{attr(tag_store(app['us_store'],'pr-web'))}">US App Store</a><a data-store href="{attr(tag_store(app['ca_store'],'pr-web'))}">Canada App Store</a></div></div></aside></div></details>'''
def main():
    apps=read_apps();rows=read();OUT.mkdir(exist_ok=True);(OUT/'files').mkdir(exist_ok=True)
    topics=defaultdict(list);bundle={}
    for r in rows:
        topics[r['topic']].append(r)
        for kind,extension in [('taskpaper','taskpaper'),('todoist','csv')]:
            text=export_text(r,kind);name=r['id']+'.'+extension
            (OUT/'files'/name).write_bytes(text.encode());bundle[f"{kind}/{r['topic']}/{name}"]=text
    bundle['START HERE.txt']='Pocket Routines\n\nTodoist: choose a CSV inside the todoist folder. In a project on the web or desktop, open the project menu and select Import from CSV. Import into a fresh project to keep the tasks separate. Reimporting adds another copy.\n\nOmniFocus: open a .taskpaper file as plain text and copy its whole indented project into the outline. For a partly checked routine, open its web page and use Open remaining steps in OmniFocus on a device with the application installed.\n\nThe browser works without an account. Links in the projects open the matching free checklist. The optional iPhone apps have their own pricing.\n'
    with zipfile.ZipFile(OUT/'pocket-routines.zip','w') as archive:
        for name,text in sorted(bundle.items()):
            item=zipfile.ZipInfo('Pocket Routines/'+name,(2026,11,30,0,0,0));item.compress_type=zipfile.ZIP_DEFLATED
            archive.writestr(item,text)
    tiles=[];all_links=[]
    for k,(name,description) in TOPICS.items():
        items=topics[k]; path=k+'.html'
        body=''.join(routine(i,apps[i['app']]) for i in items)
        topical=f'<main id="main"><nav><a href="./">All checklists</a> / {attr(name)}</nav><div class="topic"><h1>{attr(name)}</h1><p>{attr(description)}. Check off each step or send someone the rest.</p></div><section class="items" aria-label="Checklists">{body}</section></main>'
        (OUT/path).write_text(shell(description+' checklists',f'{len(items)} four-step checklists for {description.lower()}. Resume, hand off, or import the tasks.',path,topical))
        tiles.append(f'<a class="tile" href="{path}"><b>{attr(name)}</b><span>{len(items)} routines</span></a>')
        for r in items:
            all_links.append(f'<li data-app="{attr(apps[r["app"]]["name"])}"><a href="{path}#{r["id"]}">{attr(r["title"])}</a></li>')
    featured=next(r for r in rows if r['id']=='audit-a-subscription-before-it-renews')
    showcase=''.join(f'<li><span>{attr(t)}</span></li>' for t in ['Find the biller','Check the date','Make the call','Keep the proof'])
    body=f'''<main id="main"><section class="hero"><div><h1>Pick up where<br><em>they left off.</em></h1><p>100 four-step checklists. Finish one yourself or pass the remaining steps to someone else.</p><a class="primary" href="#browse">Find a checklist</a></div><a class="preview" href="work.html#{featured['id']}"><small>Work &amp; bills</small><strong>Before the next renewal</strong><ol>{showcase}</ol><b>Open checklist &#8594;</b></a></section><section id="browse"><h2>What are you doing?</h2><div class="tiles">{''.join(tiles)}</div><label class="filter" hidden>Search all checklists<input type="search" id="find" placeholder="Try hiking, rehearsal or pay"></label><p class="count" role="status"></p><ul class="directory">{''.join(all_links)}</ul></section><section class="offline"><h2>Use your task manager.</h2><p>Import a Todoist CSV from a project menu, or paste the indented TaskPaper text into OmniFocus. Each checklist has its own file.</p><a href="pocket-routines.zip" download>Download the complete pack</a></section></main>'''
    (OUT/'index.html').write_text(shell('100 four-step checklists for work, home and play','Complete a short checklist, pass the remaining steps to someone else, or import it into Todoist or OmniFocus.','',body))
if __name__=='__main__':main()
