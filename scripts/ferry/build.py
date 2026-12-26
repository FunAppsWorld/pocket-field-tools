"""Build the linked harbour mystery for the browser and reflowable EPUB 3 readers."""
import hashlib
import html
import re
import sys
import zipfile
from pathlib import Path
from urllib.parse import urlsplit, urlencode, urljoin

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/'scripts/workpad'))
from build import read_apps

BASE = 'https://funappsworld.github.io/pocket-field-tools/ferry-with-no-name/'
TITLE = 'The Ferry With No Name'
BOOK = 'the-ferry-with-no-name.epub'
DOWNLOAD = 'https://github.com/FunAppsWorld/pocket-field-tools/releases/download/ferry-gamebook-v1/'+BOOK
OUT = ROOT/'ferry-with-no-name'
DESCRIPTION = 'A free harbour mystery for your browser or e-reader. Seven rooms hold the letters of a missing ferry’s name. Choose which clues to follow.'
INTRO = 'A ferry has come home with its brass name stripped off. A girl on the pier says the boat was named for a bird. The harbourmaster gives you until the last bell to prove it.'
FIRST = ('The fog bell sounds twice. A chalkboard says “First bell: crew. Second bell: visitors.” Whose turn is it to go aboard?', 'The visitors', 'The crew', 'The first bell called the crew. The second opens the gangway to visitors.')
LAST = ('The seven letters go on the stern in room order. Which name fits your rubbings?', 'KESTREL', 'PETRELS', 'K, E, S, T, R, E, L. Kit fixes the last letter with a screw from the old seat. The girl calls “Kestrel!” and the woman at the wheel calls it back. This time the harbour answers by name.')
HINT = {'ticket':'Check the amount, order or exact words on the paper.', 'engine':'Follow one move at a time.', 'wireless':'Read the signal again in its original order.', 'lounge':'Look for the time or promise the passenger actually wrote.', 'mess':'Count only what the record shows.', 'shore':'Use the dated or directly observed detail.', 'reading':'Check the word or order on the bookmark.', 'opening':'Which bell sounded most recently?', 'last':'Put the letters in room order, starting with the ticket office.'}
def escape(s):
    return html.escape(str(s),quote=True)
def slug(s):
    return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def store_url(app, region, campaign):
    u=urlsplit(app[region+'_store'])
    return u._replace(query=urlencode({'pt':'129123876','ct':'ferry-'+campaign,'mt':8})).geturl()
def load():
    rooms=[]
    for s in Path(__file__).with_name('exhibits.txt').read_text().splitlines():
        fields=s[1:].split('|') if s[:1] in '#@' else s.split('|')
        if s.startswith('#'):
            room,title,intro,letter,rubbing=fields
            rooms.append(dict(id=room,title=title,intro=intro,letter=letter,rubbing=rubbing,cards=[]))
        elif s.startswith('@'):
            aid,title,scene=fields
            rooms[-1]['cards'].append(dict(app=aid,title=title,scene=scene,rows=[]))
        else:
            assert len(fields)==4
            rooms[-1]['cards'][-1]['rows'].append(fields)
    assert len(rooms)==7 and all(len(r['cards'])==7 for r in rooms)
    assert all(len(c['rows'])==2 for r in rooms for c in r['cards'])
    return rooms
def qa_id(r,c,i):
    return r['id']+'-'+slug(c['title'])+'-'+str(i+1)
def variants(qid,row):
    right,wrong=row[1:3]
    return (right,wrong) if hashlib.sha256(qid.encode()).digest()[0]%2 else (wrong,right)
def web_quiz(qid,row,room,share=True):
    opts=variants(qid,row)
    buttons=''.join(f'<button type="button" data-pick="{i}" aria-pressed="false">{escape(a)}</button>' for i,a in enumerate(opts))
    href=(room+'.html' if room in [r['id'] for r in ROOMS] else './')
    peer=f'<a class="share" href="{href}?via=peer#{qid}">Share this clue</a><span class="share-status small" role="status"></span>' if share else ''
    return f'''<section class="quiz" id="{qid}" data-q="{qid}" data-correct="{opts.index(row[1])}" data-hint="{escape(HINT[room])}"><h3>{escape(row[0])}</h3><div class="actions jsOnly">{buttons}</div><p class="feedback" aria-live="polite"></p><details class="nojs"><summary>Choose {escape(opts[0])} or {escape(opts[1])}, then check</summary><p><strong>{escape(row[1])}.</strong> <span class="reason">{escape(row[3])}</span></p></details>{peer}</section>'''
def related(app,web=True):
    e=escape
    links=' · '.join(f'<a class="store" href="{e(store_url(app,region,"web" if web else "epub"))}">{label} App Store</a>' for region,label in [('us','US'),('ca','Canadian')])
    about=urljoin(BASE,app['details'])
    text=f'<p>{e(app["action"])} {e(app["price"])}. <a href="{e(about)}">Purchase details</a>.</p><p>{links}</p>'
    return (f'<details class="related"><summary>On iPhone · {e(app["name"])}</summary>{text}</details>' if web else f'<h3>{e(app["name"])}</h3>{text}')
def web_page(name,title,desc,main,room=''):
    e=escape
    canonical=BASE+('' if name=='index.html' else name)
    return f'''<!doctype html><html lang="en" data-room="{room}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{canonical}"><meta property="og:type" content="website"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{canonical}"><meta property="og:image" content="{BASE}ferry-jacket.jpg"><meta property="og:image:alt" content="The Ferry With No Name, a puzzle gamebook from Morrow Quay"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#123644"><link rel="stylesheet" href="harbour.css"><script defer src="harbour.js"></script></head><body><a class="skip" href="#main">Skip to story</a><header><a class="wordmark" data-inside href="./">MORROW QUAY</a><span>Honest Little Apps</span></header><main id="main">{main}</main><footer><a data-inside href="./">The Ferry With No Name</a><a href="{DOWNLOAD}" download>Get the EPUB</a></footer></body></html>'''
def html_files():
    directory='<ol class="rooms">'+''.join(f'<li><a data-inside href="{r["id"]}.html"><b>{escape(r["title"])}</b><span data-stamp="{r["id"]}"></span></a></li>' for r in ROOMS)+'</ol>'
    main=f'''<section class="cover"><p class="eyebrow">Morrow Quay · a puzzle gamebook</p><h1>The Ferry<br><em>With No Name</em></h1><p>{INTRO}</p><div class="actions"><a class="button" href="#gangway">Board the ferry</a><a class="secondary" href="{DOWNLOAD}" download>Read offline · EPUB</a></div></section><section id="gangway"><p class="eyebrow">The gangway</p>{web_quiz('first-bell',FIRST,'opening',False)}</section><section id="rooms"><h2>Find the seven letters.</h2><p>Choose a room and solve any one clue to lift a rubbing. Return for the other exhibits whenever you like.</p>{directory}<p class="small">This browser keeps your rubbings on this device. A clue link lets a friend start fresh.</p></section><section id="last-page"><p class="eyebrow">The last bell</p><h2>Put her name back.</h2><p class="plate" aria-label="Collected letters">· · · · · · ·</p><details class="exhibit"><summary>Try the name on the stern</summary>{web_quiz('the-stern',LAST,'last',False)}</details></section>'''
    (OUT/'index.html').write_text(web_page('index.html',TITLE+' | Free puzzle gamebook and EPUB',DESCRIPTION,main))
    for j,r in enumerate(ROOMS):
        parts=[]
        for card in r['cards']:
            qs=''.join(web_quiz(qa_id(r,card,i),row,r['id']) for i,row in enumerate(card['rows']))
            parts.append(f'<details class="exhibit"><summary>{escape(card["title"])}</summary><p class="byline">{escape(card["scene"])}</p>{qs}{related(APPS[card["app"]])}</details>')
        nextlink=ROOMS[j+1]['id']+'.html' if j+1<len(ROOMS) else './#last-page'
        nextlabel=ROOMS[j+1]['title'] if j+1<len(ROOMS) else 'Name the ferry'
        nav=f'<nav class="roomnav"><a data-inside href="./#rooms">All seven rooms</a><a data-inside class="button" href="{nextlink}">{escape(nextlabel)} →</a></nav>'
        main=f'''<section class="room-head"><p class="eyebrow">Morrow Quay · Room {j+1} of 7</p><h1>{escape(r["title"])}</h1><p class="lead">{escape(r["intro"])}</p><p class="small">Open an exhibit. One solved clue earns this room’s letter.</p></section><aside class="rubbing" aria-live="polite" hidden><p class="label">Your rubbing · {r["letter"]}</p><p>{escape(r["rubbing"])}</p></aside>{''.join(parts)}<noscript><details><summary>Lift the room rubbing after solving a clue</summary><p>{escape(r["rubbing"])}</p></details></noscript>{nav}'''
        (OUT/(r['id']+'.html')).write_text(web_page(r['id']+'.html',r['title']+' puzzles | '+TITLE,r['intro'],main,r['id']))
def xhtml(title,body):
    return '<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en"><head><title>'+escape(title)+'</title><link href="book.css" rel="stylesheet" type="text/css"/></head><body>'+body+'</body></html>'
def epub_quiz(qid,row,success,retry):
    opts=variants(qid,row)
    links=''.join(f'<li><a href="#{qid}-pick{n}">{escape(a)}</a></li>' for n,a in enumerate(opts))
    question=f'<section id="{qid}"><h3>{escape(row[0])}</h3><ul>{links}</ul></section>'
    outcomes=[]
    for n,a in enumerate(opts):
        right=a==row[1]
        label=' · Follow the clue' if right else ' · Look again'
        after=success if right else retry
        why=row[3] if right else 'That reading leaves a detail unexplained. Return to the evidence and try the other reading.'
        outcomes.append(f'<section class="turn" id="{qid}-pick{n}"><h2>{escape(a+label)}</h2><p>{escape(why)}</p>{after}</section>')
    return question,''.join(outcomes)
def epub_file():
    files={}
    navitems=[('start','The gangway')]+[(r['id'],r['title']) for r in ROOMS]+[('stern','The stern'),('notes','Exhibits and iPhone apps')]
    navlist=''.join(f'<li><a href="{k}.xhtml">{escape(v)}</a></li>' for k,v in navitems)
    files['cover.xhtml']=xhtml('Cover', '<div epub:type="cover"><img style="max-width:100%;max-height:95vh" alt="The Ferry With No Name, by Honest Little Apps" src="jacket.jpg"/></div>')
    files['nav.xhtml']=xhtml('Contents',f'<nav epub:type="toc"><h1>Contents</h1><ol>{navlist}</ol></nav>')
    deck='<p><a href="nav.xhtml">Choose a room</a></p>'
    q,resp=epub_quiz('first-bell',FIRST,deck,'<p><a href="#first-bell">Back to the gangway</a></p>')
    files['start.xhtml']=xhtml(TITLE,f'<p class="small">MORROW QUAY</p><h1>{TITLE}</h1><p>Honest Little Apps</p><p>{INTRO}</p><p>In each room, pick an exhibit and follow an answer link. A sound reading earns a letter. Keep the seven letters in room order, then go to the stern. The book works offline.</p>{q}{resp}{deck}')
    apps=[]
    for j,r in enumerate(ROOMS):
        contents=[]
        feedback=[]
        choices=[]
        for c in r['cards']:
            cardid=slug(c['title'])
            choices.append(f'<li><a href="#{cardid}">{escape(c["title"])}</a></li>')
            qs=[]
            for i,row in enumerate(c['rows']):
                qid=qa_id(r,c,i)
                success=f'<p><a href="#rubbing">Lift the room rubbing</a></p><p><a href="#{cardid}">Return to this exhibit</a></p><p><a href="notes.xhtml#a{c["app"]}">Related iPhone app</a></p>'
                question,outcomes=epub_quiz(qid,row,success,f'<p><a href="#{cardid}">Read the exhibit again</a></p>')
                qs.append(question);feedback.append(outcomes)
            contents.append(f'<section class="turn" id="{cardid}"><h2>{escape(c["title"])}</h2><p>{escape(c["scene"])}</p>{"".join(qs)}</section>')
            apps.append(f'<section id="a{c["app"]}"><h2>{escape(c["title"])}</h2>{related(APPS[c["app"]],False)}<p><a href="{r["id"]}.xhtml#{cardid}">Back to the exhibit</a></p></section>')
        nxt=ROOMS[j+1]['id'] if j+1<len(ROOMS) else 'stern'
        files[r['id']+'.xhtml']=xhtml(r['title'],f'<h1>{escape(r["title"])}</h1><p>{escape(r["intro"])}</p><p>Which exhibit will you open?</p><ul>{"".join(choices)}</ul>{"".join(contents)}{"".join(feedback)}<section id="rubbing" class="turn"><h2>Letter {j+1}: {r["letter"]}</h2><p>{escape(r["rubbing"])}</p><p><a href="{nxt}.xhtml">Go on</a></p>{deck}</section>')
    q,resp=epub_quiz('the-stern',LAST,'<p>The end.</p>'+deck,deck)
    files['stern.xhtml']=xhtml('The stern','<h1>The last bell</h1><p>Kit waits with seven screws. Read your letters in room order, starting at the ticket office.</p>'+q+resp)
    files['notes.xhtml']=xhtml('Exhibits and iPhone apps','<h1>After the crossing</h1><p>The story is complete. These optional links connect each exhibit to a related app by Honest Little Apps. Store links require internet. Prices can change.</p>'+''.join(apps))
    files['book.css']='body{margin:5%;font-family:serif;line-height:1.5}h1{font-size:2.2em}h2{margin-top:1em}h3{font-size:1.04em}li{margin:.55em 0}.turn{break-before:page;page-break-before:always}.small{font-family:sans-serif;letter-spacing:.12em}a{text-decoration:underline}'
    manifest='<item id="cover-image" href="jacket.jpg" media-type="image/jpeg" properties="cover-image"/><item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="book.css" media-type="text/css"/>'+''.join(f'<item id="{k}" href="{k}.xhtml" media-type="application/xhtml+xml"/>' for k,v in navitems)
    spine='<itemref idref="cover"/><itemref idref="start"/><itemref idref="nav"/>'+''.join(f'<itemref idref="{k}"/>' for k,v in navitems[1:])
    files['book.opf']=f'''<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="book-id" xml:lang="en"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="book-id">urn:uuid:21922a5e-f009-4e2d-a9d1-e760aac06d70</dc:identifier><dc:title>{TITLE}</dc:title><dc:creator>Honest Little Apps</dc:creator><dc:language>en</dc:language><dc:description>{escape(DESCRIPTION)}</dc:description><meta property="dcterms:modified">2026-11-30T18:00:00Z</meta></metadata><manifest>{manifest}</manifest><spine>{spine}</spine></package>'''
    container='<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="EPUB/book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
    def write(z,k,s,comp=zipfile.ZIP_DEFLATED):
        entry=zipfile.ZipInfo(k,(2026,11,30,18,0,0));entry.compress_type=comp;z.writestr(entry,s)
    with zipfile.ZipFile(OUT/BOOK,'w') as z:
        write(z,'mimetype','application/epub+zip',zipfile.ZIP_STORED)
        write(z,'META-INF/container.xml',container)
        write(z,'EPUB/jacket.jpg',(OUT/'ferry-jacket.jpg').read_bytes())
        for k,s in files.items():write(z,'EPUB/'+k,s)
ROOMS=load()
APPS=read_apps()
if __name__=='__main__':
    assert {c['app'] for r in ROOMS for c in r['cards']}==set(APPS)
    html_files();epub_file()
