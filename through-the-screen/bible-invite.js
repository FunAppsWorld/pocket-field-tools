(()=>{"use strict";
const q=s=>document.querySelector(s),articles=[...document.querySelectorAll("article[data-pair]")],input=q("#pair-find"),count=q("#pair-count"),arrival=new URLSearchParams(location.search).get("from")==="pair-invite",box=q("#pair-invite");
const norm=s=>s.normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const searchable=articles.map(a=>norm([...a.querySelectorAll("h2,.context,.ref,.two-prompts")].map(x=>x.textContent).join(" ")));
function filter(){let n=0,w=norm(input.value).split(" ").filter(Boolean);articles.forEach((a,i)=>{a.hidden=!w.every(t=>searchable[i].includes(t));if(!a.hidden)n++});count.textContent=n+" of "+articles.length+" readings"}
if(input){input.addEventListener("input",filter);filter();addEventListener("hashchange",()=>{let a=articles.find(a=>"#"+a.id===location.hash);if(a?.hidden){input.value="";filter();a.scrollIntoView()}})}
if(arrival&&q("#invite-arrival"))q("#invite-arrival").hidden=false;
for(const el of document.querySelectorAll(".stores")){const us=el.querySelector("[data-us]"),ca=el.querySelector("[data-ca]");if(arrival)for(const a of [us,ca]){const u=new URL(a.href);u.searchParams.set("ct",el.dataset.inviteTag);a.href=u.href}
if(/-CA$/i.test(navigator.language||"")){el.prepend(ca);ca.classList.add("cta");us.classList.remove("cta")}}
if(!box)return;
const when=q("#when"),which=q("#which"),msg=q("#pair-message"),result=q("#pair-result");let current;
function link(a){const u=new URL(a.querySelector("h2 a").href);u.searchParams.set("from","pair-invite");return u.href}
function build(){if(!current)return;const ref=current.dataset.ref,other=which.value==="a"?"b":"a",mine=which.value.toUpperCase(),theirs=other.toUpperCase(),timing={anytime:"when you have a moment",tonight:"tonight",weekend:"this weekend"}[when.value];
const hook=current.querySelector(".hook").textContent.trim(),prompt=current.querySelector('[data-role="'+other+'"] p').textContent.trim();
msg.value="Want to read "+ref+" with me "+timing+"? "+hook+"\n\nI’ll take question "+mine+"; you can take question "+theirs+": "+prompt+"\n\nRead and reply whenever it suits you: "+link(current);result.textContent=""}
when.addEventListener("change",build);which.addEventListener("change",build);
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
if(b.dataset.card){const a=b.closest("article");if(b.dataset.card==="invite"){current=a;when.value="anytime";which.value="a";build();box.showModal();when.focus();return}
 try{await navigator.clipboard.writeText(link(a));a.querySelector(".status").textContent="Reading link copied."}catch{a.querySelector(".status").textContent="Use the title to copy the reading link."}return}
if(!b.dataset.do)return;if(b.dataset.do==="close"){box.close();return}
try{if(b.dataset.do==="share"&&navigator.share){await navigator.share({title:current.querySelector("h2").textContent,text:msg.value});return}await navigator.clipboard.writeText(msg.value);result.textContent="Invite copied. Nothing was sent."}catch(err){if(err.name!=="AbortError"){msg.select();result.textContent="Select the message text and copy it."}}
});
})();