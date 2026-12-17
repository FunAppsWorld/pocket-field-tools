"use strict";
const $=id=>document.getElementById(id), params=new URLSearchParams(location.search);
const ref=params.get("via"), labels={feed:"Feed",pin:"Pin",creator:"Creator",reader:"Read",group:"Group",friend:"Share",sky:"Social",puzzle:"Play",study:"Study",note:"Social",directory:"Link",flip:"Social",lesson:"Read"};
const code=params.get("partner")||"",valid=x=>/^[A-Za-z0-9_-]{2,40}$/.test(x);
const root="https://funappsworld.github.io/pocket-field-tools/matthew-register/";
const dst=valid(code)?"https://influ.to/forged/"+code:"https://apps.apple.com/app/id6794772046?pt=129123876&ct=fgTree"+(Object.hasOwn(labels,ref)?labels[ref]:document.body.dataset.campaign)+"&mt=8";
for(const a of document.querySelectorAll("[data-apple]")){a.href=dst;if(valid(code)){a.textContent="Use creator link ↗";a.rel="sponsored noopener"}}
if(valid(code)){
 $("disclosure").hidden=false;$("disclosure").textContent="Affiliate referral • The sharing creator may earn a commission. Their code is "+code+". Use before your first purchase. The creator link opens InfluTo.";
 if($("qr"))$("qr").hidden=true;
 for(const a of document.links){if(a.href.startsWith(root)&&!a.href.includes("creators.html")&&!a.href.endsWith(".xml")){const u=new URL(a.href);u.searchParams.set("partner",code);a.href=u}}
}
function el(tag,txt,cls=""){let e=document.createElement(tag);e.textContent=txt;e.className=cls;return e}
function btn(txt,fn,cls=""){let e=el("button",txt,cls);e.onclick=fn;return e}
async function share(t,u,x){try{if(navigator.share)await navigator.share({title:"The Missing Name",text:t,url:u});else{await navigator.clipboard.writeText(t+" "+u);x.textContent="Copied ✓"}}catch(e){if(e.name!=="AbortError"){let field=el("textarea",t+" "+u);x.after(field);field.select()}}}
let test=$("quiz");
if(test){for(let b of test.querySelectorAll("button"))b.onclick=()=>{let ok=b.dataset.correct==="1";test.hidden=true;$("feedback").hidden=false;$("result").textContent=ok?"Exactly.":"Here’s the link to check.";$("feedback").focus()};$("share").onclick=e=>share(test.dataset.question,location.href.split(/[?#]/)[0]+"?via=friend",e.currentTarget)}
function shuffle(n,s){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=Math.floor(s/4294967296*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a}
let game=$("daily")||$("match");
if(game){
 const daily=game.id==="daily",day=Math.floor(Date.now()/86400000),list=JSON.parse($("data").textContent),today=new Date(day*86400000).toISOString().slice(0,10);
 const set=daily?shuffle(list.length,Math.imul(day,173231)).slice(0,3):[0];let round=0,miss=0;
 function render(){
  const data=list[set[round]], seq=shuffle(3,Math.imul(day+round,29123)), other=shuffle(3,Math.imul(day+7*round,109781));
  if(seq.join()===other.join())other.push(other.shift());
  game.replaceChildren(el("small",daily?today+"  /  "+(round+1)+" of 3  •  Mt 1:"+data.v:"Partner round  •  Mt 1:"+data.v),el("h2",daily?"Match all three.":"Switch sides."),el("p",daily?"Choose a clue on the left, then its match on the right.":"Let your partner pick the clues. You find the matches. Swap after a miss.","fine"));
  let pile=el("div","","pile"),L=el("div",""),R=el("div",""),hint=el("p","Pick a clue to begin.","fine"),chosen=null,count=0;
  pile.append(L,R);game.append(pile,hint);hint.setAttribute("role","status");
  const clues=[],names=[];
  for(const i of seq){let b=btn(data.p[i][0],()=>{chosen=i;for(let k of clues)k.setAttribute("aria-pressed",String(k===b));hint.textContent="Find the match for “"+b.textContent+"”."});b.setAttribute("aria-pressed","false");clues[i]=b;L.append(b)}
  for(const i of other){let b=btn(data.p[i][1],()=>{if(chosen===null){hint.textContent="First choose a clue on the left.";return}if(i!==chosen){miss++;hint.textContent="Try another match. This clue is still selected.";return}
    clues[i].setAttribute("aria-pressed","false");chosen=null;clues[i].disabled=b.disabled=true;b.textContent+=" ✓";clues[i].textContent+=" ✓";count++;
    hint.textContent=count<3?count+" of 3 linked. Pick another clue.":"All three linked.";
    if(count===3){let facts=el("p",data.p.map(q=>q.join(" → ")).join("  ·  "),"fine");game.append(facts);
      let a=el("a","Check the passage ↗","fine");a.href="https://bible.usccb.org/bible/matthew/1";a.target="_blank";a.rel="noopener";
      if(round<set.length-1){game.append(btn("Next round →",()=>{round++;render();game.focus()},"primary"),document.createTextNode("  "),a)}
      else {let score=(daily?"9/9":"3/3")+" linked • "+(miss?miss+" missed "+(miss===1?"try":"tries"):"perfect on the first try");hint.textContent=score;
       game.append(el("p",daily?"Come back at 00:00 UTC for another board.":"Ready for the daily nine?","fine"),btn("Share score",e=>share("The Missing Name • "+today+" • "+score+". Your turn.",(daily?root:location.href.split(/[?#]/)[0])+"?via=friend"+(daily?"":"#match"),e.currentTarget)),document.createTextNode("  "),a);
       let apple=el("a",valid(code)?"Use creator link ↗":"Try FORGED Day 1 free ↗","pill");apple.href=dst;apple.target="_blank";apple.rel=valid(code)?"sponsored noopener":"noopener";game.append(el("p","FORGED • Joshua 1:9, one action and prayer. Days 2–90 require Premium."+(valid(code)?" The creator may earn commission.":""),"fine"),apple);
       if(daily)try{localStorage.setItem("tree.v1",JSON.stringify({today,score}))}catch{}
      }
    }
  });names[i]=b;R.append(b)}
 }
 render();if(daily)try{let last=JSON.parse(localStorage.getItem("tree.v1"));if(last?.today===today)game.prepend(el("p","Today’s last score • "+last.score+" · Replay below","fine"))}catch{}
}
if($("code")){
 const update=()=>{let value=$("code").value.trim(),v=valid(value);$("notice").textContent=!value?"Previewing unpaid invitations.":v?"Preview with code "+value+". Check this is your assigned code before posting.":"Enter only the code, using 2–40 letters, digits, hyphens or underscores.";
 for(const area of document.querySelectorAll("textarea")){let url=root+area.dataset.path+"?via=creator"+(v?"&partner="+value:"");
 area.value=(v?"Affiliate disclosure • I may earn a commission if you subscribe through my link.\n\n":"")+area.dataset.copy+"\n"+url+"\n\nFrom Honest Little Apps, makers of FORGED. The web activity is free. Try Joshua 1:9 on Day 1 of FORGED for iPhone or iPad. Days 2–90 require Premium."+(v?" My creator code is "+value+". Apply it before your first purchase.":""); area.nextElementSibling.textContent="Copy invitation";area.nextElementSibling.onclick=async e=>{let b=e.currentTarget;try{await navigator.clipboard.writeText(area.value);b.textContent="Copied ✓"}catch{area.select();b.textContent="Selected • copy now"}}}
 };$("code").oninput=update;update()
}
