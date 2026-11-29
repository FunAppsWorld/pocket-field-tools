(() => {
 "use strict";
 const cases=[
 ["Lina from the bookshop","The guide you reserved just arrived.","2125550116","24"],
 ["Owen at the bike shop","Your new bell is fitted. The bike is ready.","4155550160","38"],
 ["Mo at the ice rink","We found a navy scarf near the lockers.","3125550138","17"],
 ["Nina at the studio","There's an earlier place in the Saturday class.","2065550190","62"],
 ["Rob at the theatre","The tickets are waiting at the side entrance.","6175550109","203"],
 ["Ari at the pottery room","The little green bowl is out of the kiln.","2025550171","45"],
 ["Jo from the rehearsal hall","I have the key for the afternoon session.","3035550148","72"],
 ["Dev at the garden shop","The terracotta pots are ready for pickup.","4045550185","301"],
 ["Kim at the photo lab","Your contact sheets are ready to collect.","2135550127","54"],
 ["Mara at the front desk","A red notebook was left in the reading room.","5035550196","82"],
 ["Theo at the music desk","The instrument case has arrived.","6465550104","19"],
 ["Bea from the art room","The framing sample is ready to view.","7185550168","206"]
 ];
 const words=["zero","one","two","three","four","five","six","seven","eight","nine"];
 const $=id=>document.getElementById(id);
 const params=new URLSearchParams(location.search);const start=params.get("message");
 let index=start&&/^\d+$/.test(start)&&Number(start)<cases.length?Number(start):0,utterance=null;
 const spell=s=>s.split("").map(c=>words[Number(c)]).join(", ");
 const format=s=>"("+s.slice(0,3)+") "+s.slice(3,6)+"-"+s.slice(6);
 function script(){const [who,why,num,ext]=cases[index];return "Hi, this is "+who+". "+why+" Call me back on "+[num.slice(0,3),num.slice(3,6),num.slice(6)].map(spell).join(". ")+". Ask for extension "+(index%3===1?"two, two. Sorry, the extension is ":"")+spell(ext)+"."; }
 function halt(){if(utterance&&"speechSynthesis" in window)window.speechSynthesis.cancel();utterance=null;}
 function show(){halt();$("message-title").textContent="Message "+(index+1)+" of "+cases.length;$("transcript").textContent=script();$("transcript-box").open=false;$("phone").value="";$("ext").value="";$("feedback").textContent="";$("answer").hidden=true;$("listen-note").textContent="";$("copied").textContent="";$("sharevalue").hidden=true;}
 $("listen").onclick=()=>{
   halt();
   if(!("speechSynthesis" in window)||!window.SpeechSynthesisUtterance){$("transcript-box").open=true;$("listen-note").textContent="This browser has no speech playback. The text version is open.";return;}
   const u=new SpeechSynthesisUtterance(script());utterance=u;u.lang="en-US";u.rate=Number($("rate").value);const voices=window.speechSynthesis.getVoices();const voice=voices.find(v=>v.localService&&/^en[-_]/i.test(v.lang))||voices.find(v=>/^en[-_]/i.test(v.lang));if(voice)u.voice=voice;
   u.onend=()=>{if(utterance===u){$("listen-note").textContent="Message finished. Enter the number and extension.";utterance=null;}};
   u.onerror=()=>{if(utterance===u){$("transcript-box").open=true;$("listen-note").textContent="Playback stopped. Replay the message or use the text version.";utterance=null;}};
   $("listen-note").textContent="Playing with your device’s English voice.";window.speechSynthesis.speak(u);
 };
 $("stop").onclick=()=>{halt();$("listen-note").textContent="Playback stopped.";};
 $("check-form").onsubmit=e=>{e.preventDefault();const digits=$("phone").value.replace(/\D/g,"").replace(/^1(?=\d{10}$)/,""),ext=$("ext").value.trim();const [, ,num,expected]=cases[index];
   if(digits===num&&ext===expected){$("feedback").textContent="Correct callback number and extension.";return;}
   const groups=[["area code",0,3],["middle three digits",3,6],["last four digits",6,10]];
   const wrong=groups.filter(([,a,b])=>digits.slice(a,b)!==num.slice(a,b)).map(([name])=>name);
   if(digits.length!==10)$("feedback").textContent="Enter a ten-digit callback number. You can include spaces or punctuation.";
   else $("feedback").textContent=(wrong.length?"Listen again for the "+wrong.join(" and ")+".":"The callback number is right.")+" "+(ext===expected?"The extension is right.":"Check the final extension.");
 };
 $("reveal").onclick=()=>{const [, ,num,ext]=cases[index];$("answer").hidden=false;$("answer").textContent=format(num)+" · extension "+ext;};
 $("next").onclick=()=>{index=(index+1)%cases.length;show();};
 $("share").onclick=async()=>{const u=new URL(document.querySelector('[rel="canonical"]').href);u.searchParams.set("message",index);u.searchParams.set("via","challenge");try{await navigator.clipboard.writeText(u.href);$("copied").textContent="Practice link copied.";}catch{$("sharevalue").hidden=false;$("sharevalue").value=u.href;$("sharevalue").select();}};
 const via=params.get("via");
 if(via==="challenge"||via==="directory")for(const link of document.querySelectorAll("[data-game-store]")){const url=new URL(link.href);url.searchParams.set("ct",via==="challenge"?"bp-voice-share":"bp-voice-directory");link.href=url.href;}
 window.addEventListener("pagehide",halt);show();
})();
