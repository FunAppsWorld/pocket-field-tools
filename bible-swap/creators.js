(()=>{
const $=id=>document.getElementById(id),rows=JSON.parse($('kits').textContent),sel=$('kit');
function show(){
 let x=rows[+sel.value],code=$('code').value.trim(),m=code.match(/^(?:https:\/\/influ\.to\/forged\/)?([a-z0-9_-]{2,80})\/?$/i),valid=!code||!!m;
 $('ok').textContent='';$('method').textContent=x.name.toUpperCase();$('intro').textContent=x.copy;$('how').textContent=x.how;$('answer').textContent=x.reveal;$('picture').href=x.img;$('test').href=x.url;
 const url=x.url+'?via=hosts'+(m?'#partner='+m[1]:'');
 $('message').textContent=!valid?'Use a FORGED creator code or an influ.to/forged/ link.':m?'Check the code against your InfluTo dashboard before publishing.':'Unpaid link. No affiliate code added.';
 $('copy').disabled=!valid;$('preview').hidden=!valid;$('preview').href=url;
 $('invite').value=valid?(m?'Ad · I may earn a commission if you subscribe to FORGED through my link.\n\n':'')+x.copy+'\n\nPlay the free Bible Swap round\n'+url+'\n\nFor a daily Bible plan for men, try Joshua 1:9 on Day 1 of FORGED for iPhone. No account needed. Days 2–90 require Premium.\n'+(m?'https://influ.to/forged/'+m[1]:'https://apps.apple.com/app/id6794772046?pt=129123876&ct=fgSwapHosts&mt=8'):'';
}
function select(){let id=+location.hash.slice(5);sel.value=Number.isInteger(id)&&id>0&&id<=18?id-1:0;show()}
window.onhashchange=select;sel.onchange=()=>{location.hash='kit-'+(+sel.value+1);show()};$('code').oninput=show;
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('invite').value);$('ok').textContent='Invitation copied.'}catch{$('invite').select();$('ok').textContent='Copy the selected invitation.'}};
select()
})();
