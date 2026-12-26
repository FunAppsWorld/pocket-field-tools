(()=>{"use strict";
const cards=[...document.querySelectorAll("article[data-flash]")],input=document.querySelector("#find-flash"),count=document.querySelector("#card-count"),start=document.querySelector("#start-deck");
const norm=x=>x.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const index=cards.map(a=>norm([...a.querySelectorAll("h2,.answer p,.answer a,.hint p")].map(x=>x.textContent).join(" ")));
let cursor=0;
function filter(){if(!input)return;const terms=norm(input.value).split(" ").filter(Boolean);let n=0;cards.forEach((a,i)=>{a.hidden=!terms.every(t=>index[i].includes(t));if(!a.hidden)n++});count.textContent=n+" of "+cards.length+" cards";start.disabled=n===0;cursor=0;}
if(input){input.addEventListener("input",filter);filter();addEventListener("hashchange",()=>{const a=cards.find(x=>"#"+x.id===location.hash);if(a?.hidden){input.value="";filter();a.scrollIntoView()}});}
let printed,oldOpen;function restore(){if(printed){printed.querySelector('.answer').open=oldOpen;printed.classList.remove("print-current");printed=null}document.body.classList.remove("print-one")}
addEventListener("afterprint",restore);
const box=document.querySelector("#practice-box");
let queue=[],missed=[],ix=0,correct=0,shown=false;
function setText(x,v){box.querySelector(x).textContent=v}
function hide(x,b){box.querySelector(x).hidden=b}
function view(){
 const finished=ix>=queue.length;
 setText("#round-count",finished?"Round complete":"Card "+(ix+1)+" of "+queue.length);
 hide("#round-done",!finished);hide("#round-actions",finished);hide("#round-answer",true);hide("#round-hint",true);shown=false;
 if(finished){setText("#practice-title","Round complete");setText("#round-result","Marked recalled: "+correct+" of "+queue.length+". Cards to practice again: "+missed.length+".");hide('[data-practice="retry"]',missed.length===0);}
 else{const a=queue[ix];setText("#practice-title",a.querySelector("h2").textContent.trim());setText("#round-hint",a.querySelector(".hint p").textContent);setText("#round-answer",a.querySelector(".answer p").textContent+" · "+a.querySelector(".verse").textContent.replace(" · Read the passage",""));hide('[data-practice="hint"]',false);hide('[data-practice="reveal"]',false);hide('[data-practice="know"]',true);hide('[data-practice="again"]',true);}
 box.querySelector("#practice-title").focus();
}
function fresh(){const visible=cards.filter(a=>!a.hidden);if(!visible.length)return;const length=Math.min(5,visible.length),q=[];for(let i=0;i<length;i++)q.push(visible[(cursor+i)%visible.length]);cursor=(cursor+length)%visible.length;begin(q)}
function begin(q){queue=q.slice();ix=0;correct=0;missed=[];if(!box.open)box.showModal();view()}
if(start)start.addEventListener("click",fresh);
document.addEventListener("click",async e=>{
const b=e.target.closest("button");
if(!b)return;
if(b.dataset.practice){
const mode=b.dataset.practice;
if(mode==="close"){box.close();return}
if(mode==="restart"){fresh();return}
if(mode==="retry"&&missed.length){begin(missed);return}
if(ix>=queue.length)return;
if(mode==="hint"){hide("#round-hint",false);return}
if(mode==="reveal"){shown=true;hide("#round-answer",false);hide('[data-practice="hint"]',true);hide('[data-practice="reveal"]',true);hide('[data-practice="know"]',false);hide('[data-practice="again"]',false);box.querySelector('[data-practice="know"]').focus();return}
if(shown&&(mode==="know"||mode==="again")){if(mode==="know")correct++;else missed.push(queue[ix]);ix++;view()}
return
}
if(!b.dataset.card)return;const a=b.closest("article"),link=a.querySelector("h2 a"),title=link.textContent,st=a.querySelector(".status");
if(b.dataset.card==="print"){restore();printed=a;const ans=a.querySelector(".answer");oldOpen=ans.open;ans.open=true;a.classList.add("print-current");document.body.classList.add("print-one");print();return}
try{if(navigator.share){await navigator.share({title,text:"A Bible flashcard question",url:link.href});return}await navigator.clipboard.writeText(title+"\n"+link.href);st.textContent="Question link copied. Answer not included."}catch(er){if(er.name!=="AbortError")st.textContent="Use the question heading to copy the link."}
});
if(/-CA$/i.test(navigator.language||""))for(const x of document.querySelectorAll(".stores")){const us=x.querySelector("[data-us]"),ca=x.querySelector("[data-ca]");x.prepend(ca);ca.classList.add("cta");us.classList.remove("cta")}
})();