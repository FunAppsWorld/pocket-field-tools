/* Krilldex (formerly Dles.Today): source-only App Store attribution for verified
 * public editorial landing URLs. No tracking requests, storage or raw referrer transmission.
 * Explicit campaigns, shared puzzle links, embeds and unrelated app IDs are untouched. */
(function(){
"use strict";
const root="/pocket-field-tools/",routes={"bible-highlighting/":{"name":"Mark","ids":["6794772046"],"query":""},"acts-map/":{"name":"Acts","ids":["6794772046","6820304462"],"query":""},"men-of-the-bible/":{"name":"Men","ids":["6794772046","6820304462"],"query":""},"bible-book-names/mystery.html":{"name":"BookNames","ids":["6794772046"],"query":"?via=d05"},"one-copper/":{"name":"Copper","ids":["6794772046"],"query":""},"open-the-scroll/":{"name":"Scroll","ids":["6794772046"],"query":""},"stage-or-scripture/":{"name":"Stage","ids":["6794772046"],"query":""},"matthew-register/":{"name":"Matthew","ids":["6794772046"],"query":""},"greek-word-study/":{"name":"Greek","ids":["6794772046","6820304462"],"query":""},"bible-rebus/":{"name":"Rebus","ids":["6794772046"],"query":""},"feather-trail/":{"name":"Bird","ids":["6794772046"],"query":""},"stray-sign/":{"name":"Stray","ids":["6794772046"],"query":""},"through-the-screen/daily-bible-two-choice-quiz.html":{"name":"TwoChoice","ids":["6794772046"],"query":""},"five-left/":{"name":"Five","ids":["6794772046"],"query":"?daily=1"},"margin-of-error/":{"name":"Margin","ids":["6794772046"],"query":""},"press/daily-bible-geography-game.html":{"name":"Geo","ids":["6820304462"],"query":""}};
const countries=new Set(["us","ca","gb","au","ie","nz","za","ph","in","sg","hk","my"]);
function match(ref,landing,embedded){
 if(embedded)return null;
 try{
  const u=new URL(ref),p=new URL(landing);
  if(u.protocol!=="https:"||!["krilldex.com","www.krilldex.com"].includes(u.hostname)||u.port||u.username||u.password||p.protocol!=="https:"||p.hostname!=="funappsworld.github.io"||p.port||p.username||p.password||p.hash||!p.pathname.startsWith(root))return null;
  const path=p.pathname.slice(root.length).replace(/\/index\.html$/,"/");
  const route=Object.prototype.hasOwnProperty.call(routes,path)?routes[path]:null;if(!route||p.search!==route.query)return null;
  return route;
 }catch{return null}
}
function tagged(route,href){
 if(!route)return href;
 try{
  const u=new URL(href),m=u.pathname.match(/^\/(?:(us|ca|gb|au|ie|nz|za|ph|in|sg|hk|my)\/)?app\/(?:[^/]+\/)?id(\d+)\/?$/);
  if(u.protocol!=="https:"||u.hostname!=="apps.apple.com"||u.port||u.username||u.password||!m||!route.ids.includes(m[2])||(m[1]&&!countries.has(m[1])))return href;
  if(u.searchParams.getAll("ct").length!==1||u.searchParams.getAll("pt").length!==1||u.searchParams.get("pt")!=="129123876"||u.searchParams.getAll("mt").length!==1||u.searchParams.get("mt")!=="8")return href;
  const old=u.searchParams.get("ct"),prefix=m[2]==="6794772046"?"fg":"wf";
  if(!old||(!old.startsWith(prefix)&&!(prefix==="fg"&&old==="mbdaily"))||/friend|share|paper|print|creator|invite/i.test(old))return href;
  if(old.startsWith(prefix+"Krill"+route.name))return href;
  const stage=/finish|done|result|afteranswer|win/i.test(old)?"F":"";
  u.searchParams.set("ct",prefix+"Krill"+route.name+stage+"27"+(m[1]?.toUpperCase()||"Local"));
  return u.href;
 }catch{return href}
}
/* Dec 30: consolidate the two observed discovery paths. A query-string
 * label is not a verified referral; give it a different campaign from the
 * actual Wordleverse referrer. No network analytics requests or persistence. */
function puzzleCampaign(ref,landing,embedded){
 if(embedded)return "";
 try{
  const p=new URL(landing);
  if(p.protocol!=="https:"||p.hostname!=="funappsworld.github.io"||p.port||p.username||p.password||p.hash||!p.pathname.startsWith(root))return "";
  const path=p.pathname.slice(root.length).replace(/\/index\.html$/,"/");
  if(path!=="bible-rebus/"&&path!=="men-of-the-bible/")return "";
  const q=p.searchParams;
  // Exact maker-submitted Men of the Bible campaign, not a claim of traffic.
  if(path==="men-of-the-bible/"&&[...q.keys()].length===2&&q.getAll("utm_source").length===1&&q.get("utm_source")==="dledir"&&q.getAll("utm_medium").length===1&&q.get("utm_medium")==="referral"){
   if(!ref)return "fgBibleQuizDledir27";
   try{const u=new URL(ref);if(u.protocol==="https:"&&["dledir.com","www.dledir.com"].includes(u.hostname)&&!u.port&&!u.username&&!u.password)return "fgBibleQuizDledir27";}catch{}
   return "";
  }
  const allowed=path==="men-of-the-bible/"?["via","utm_source"]:["utm_source"];
  if([...q.keys()].some(key=>!allowed.includes(key)||q.getAll(key).length!==1))return "";
  if(q.has("via")&&q.get("via")!=="d08")return "";
  if(q.has("utm_source")&&q.get("utm_source")!=="wordleverse.net")return "";
  try{
   const u=new URL(ref);
   if(u.protocol==="https:"&&!u.port&&!u.username&&!u.password){
    if(["wordleverse.net","www.wordleverse.net"].includes(u.hostname))return "fgBiblePuzzleWV27";
    if(/^(www\.)?google\.(com|ca|co\.uk|com\.au|co\.nz|ie|co\.in)$/.test(u.hostname)||/^(www\.)?bing\.com$/.test(u.hostname))return "fgBiblePuzzleSearch27";
   }
  }catch{}
  return q.get("utm_source")==="wordleverse.net"?"fgBiblePuzzleTag27":"";
 }catch{return ""}
}
function puzzleTagged(campaign,href){
 if(!["fgBiblePuzzleWV27","fgBiblePuzzleSearch27","fgBiblePuzzleTag27","fgBibleQuizDledir27"].includes(campaign))return href;
 try{
  const u=new URL(href),m=u.pathname.match(/^\/(?:(us|ca|gb|au|ie|nz|za|ph|in|sg|hk|my)\/)?app\/(?:[^/]+\/)?id6794772046\/?$/);
  if(u.protocol!=="https:"||u.hostname!=="apps.apple.com"||u.port||u.username||u.password||!m||u.searchParams.has("eventid"))return href;
  if(u.searchParams.getAll("ct").length!==1||u.searchParams.getAll("pt").length!==1||u.searchParams.get("pt")!=="129123876"||u.searchParams.getAll("mt").length!==1||u.searchParams.get("mt")!=="8")return href;
  const old=u.searchParams.get("ct");
  if(old===campaign)return href;
  // Only known generic entry/conversion tags on these two exact pages.
  // Preserve deliberate paper, share, creator, third-party and event links.
  if(!/^(?:fgRebus(?:Home|Finish|(?:WV|WVTag|Google|Bing)(?:Home|Finish)|Three(?:WV|WVTag|Google|Bing)?27)|fgGsc(?:Rebus|MenBible|RefWordleverse|RefGoogle|RefBing)(?:US|CA|GB|AU)|mb(?:daily|d08|Wordleverse|QuizGoogle|QuizBing))$/.test(old))return href;
  u.searchParams.set("ct",campaign);return u.href;
 }catch{return href}
}
if(typeof module==="object"&&module.exports){module.exports={routes,match,tagged,puzzleCampaign,puzzleTagged};return;}
const embedded=window.self!==window.top,route=match(document.referrer,location.href,embedded),puzzle=route?"":puzzleCampaign(document.referrer,location.href,embedded);if(!route&&!puzzle)return;
const change=a=>{if(!a.matches('a[href]'))return;const href=a.getAttribute("href"),next=route?tagged(route,href):puzzleTagged(puzzle,href);if(next!==href)a.setAttribute("href",next);};
const inspect=node=>{if(node.nodeType!==1)return;change(node);node.querySelectorAll('a[href*="apps.apple.com"]').forEach(change);};
function start(){if(!document.body)return;inspect(document.body);new MutationObserver(records=>records.forEach(r=>{if(r.type==="attributes")change(r.target);else r.addedNodes.forEach(inspect)})).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["href"]});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
