"""Notify search engines once for 19 existing pages after contextual updates are public."""
from concurrent.futures import ThreadPoolExecutor
import time,json,urllib.request as http
base='https://funappsworld.github.io/pocket-field-tools/'
links={
  "first-reply/when-a-group-chat-makes-you-angry.html": "https://pocket-chapters.rubberducked.chatgpt.site/anger-bible-journal/",
  "game-day/sports-dad-drive-home.html": "https://pocket-chapters.rubberducked.chatgpt.site/fatherhood-bible-journal/",
  "first-cast/fly-fishing-friendship.html": "https://pocket-chapters.rubberducked.chatgpt.site/friendship-bible-journal/",
  "mens-bible-challenges/christian-work-ethics.html": "https://pocket-chapters.rubberducked.chatgpt.site/work-bible-journal/",
  "men-of-the-bible/joshua-leadership-handoff.html": "https://pocket-chapters.rubberducked.chatgpt.site/courage-bible-journal/",
  "reading-desk/restart-in-acts.html": "https://pocket-chapters.rubberducked.chatgpt.site/discipline-bible-journal/",
  "pray-and-return/prayer-for-waiting-for-news.html": "https://pocket-chapters.rubberducked.chatgpt.site/patience-bible-journal/",
  "genesis-quiz/joseph-forgiveness.html": "https://pocket-chapters.rubberducked.chatgpt.site/forgiveness-bible-journal/",
  "word-in-action/gratitude.html": "https://pocket-chapters.rubberducked.chatgpt.site/gratitude-bible-journal/",
  "doorstep/john-13-servant-leadership.html": "https://pocket-chapters.rubberducked.chatgpt.site/leadership-bible-journal/",
  "before-the-toast/weekly-marriage-check-in.html": "https://pocket-chapters.rubberducked.chatgpt.site/husbands-bible-journal/",
  "next-interview/resume-honesty.html": "https://pocket-chapters.rubberducked.chatgpt.site/integrity-bible-journal/",
  "between-sets/mark-6-31-rest-day.html": "https://pocket-chapters.rubberducked.chatgpt.site/rest-bible-journal/",
  "before-the-scroll/morning-focus.html": "https://pocket-chapters.rubberducked.chatgpt.site/self-control-bible-journal/",
  "before-you-answer/teaching-kids-about-giving-allowance.html": "https://pocket-chapters.rubberducked.chatgpt.site/generosity-bible-journal/",
  "evening-light/wisdom.html": "https://pocket-chapters.rubberducked.chatgpt.site/decisions-bible-journal/",
  "two-chairs/listen-before-giving-advice.html": "https://pocket-chapters.rubberducked.chatgpt.site/humility-bible-journal/",
  "prayer-paths/new-year.html": "https://pocket-chapters.rubberducked.chatgpt.site/new-beginnings-bible-journal/",
  "quiet-room/1-timothy-2.html": "https://pocket-chapters.rubberducked.chatgpt.site/prayer-bible-journal/"
}
key='22951b62ae5d49c39eaec1f664625328'
def get(url):
    with http.urlopen(http.Request(url,headers={'User-Agent':'HonestLittleApps-release-check/1'}),timeout=12) as resp:
        assert resp.status==200 and resp.geturl()==url
        return resp.read().decode('utf-8-sig')
def ready(path):
    try:
        body=get(base+path)
        return body.count('href="'+links[path]+'"')==1 and '6794772046' in body and 'data-pocket-chapters' in body
    except OSError:
        return False
for trial in range(10):
    if ready(next(iter(links))): break
    if trial<9:time.sleep(21)
if __name__=='__main__':
    with ThreadPoolExecutor(max_workers=4) as pool:
        checks=list(pool.map(ready,links))
    print('Confirmed printed journal links on',sum(checks),'public guides',flush=True)
    failed=[path for path,ok in zip(links,checks) if not ok]
    assert not failed,failed
    key_url=base+key+'.txt'
    assert get(key_url).strip()==key
    data={'host':'funappsworld.github.io','keyLocation':key_url,'key':key,'urlList':[base+p for p in links]}
    with http.urlopen(http.Request('https://api.indexnow.org/indexnow',data=json.dumps(data).encode('utf-8'),headers={'Content-Type':'application/json; charset=utf-8'}),timeout=20) as result:
        print('IndexNow HTTP',result.status,'for',len(links),'updated URLs')
