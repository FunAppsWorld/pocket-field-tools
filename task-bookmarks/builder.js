'use strict';
const groups={admin:'Work, money & planning',focus:'Focus & attention',learning:'Learning & logic',games:'Games & music',reflect:'Faith & reflection',home:'Home & relationships',routine:'Personal routines'};
const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const urlFor=r=>'https://funappsworld.github.io/pocket-field-tools/'+r.path+'?via=bookmarks';
function bookmarkFile(rows){
 const title='Pocket Field Tools',e=escapeHTML;
 const sections=Object.entries(groups).map(([g,n])=>{
   const matches=rows.filter(r=>r.group===g);
   if(!matches.length)return '';
   return '<DT><H3>'+e(n)+'</H3>\n<DL><p>\n'+matches.map(r=>'<DT><A HREF="'+e(urlFor(r))+'">'+e(r.name)+'</A>').join('\n')+'\n</DL><p>';
 }).filter(Boolean);
 return '<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>'+title+'</TITLE>\n<H1>'+title+'</H1>\n<DL><p>\n<DT><H3>'+title+'</H3>\n<DL><p>\n'+sections.join('\n')+'\n</DL><p>\n</DL><p>\n';
}
if(typeof module!=='undefined'&&module.exports)module.exports={groups,escapeHTML,urlFor,bookmarkFile};

(() => {
 const $=id=>document.getElementById(id),rows=JSON.parse($('entries').textContent),entries=[...document.querySelectorAll('.entry')],sections=[...document.querySelectorAll('.topic')];
 const selected=()=>entries.filter(e=>e.querySelector('input').checked);
 function update(){
   const count=selected().length;
   $('save').disabled=!count;$('clear').disabled=!count;
   $('status').textContent=count+' selected';
 }
 function filter(){
   let visible=0;
   for(const s of sections){
     let groupCount=0;
     for(const e of s.querySelectorAll('.entry')){
       e.hidden=!(['all',s.dataset.group].includes($('topic').value)&&['all',e.dataset.kind].includes($('kind').value));
       if(!e.hidden)groupCount++;
     }
     s.hidden=!groupCount;visible+=groupCount;
   }
   $('empty').hidden=!!visible;$('add').disabled=!visible;update();
 }
 $('controls').hidden=false;$('topic').onchange=$('kind').onchange=filter;
 for(const e of entries)e.querySelector('input').onchange=update;
 $('add').onclick=()=>{for(const e of entries)if(!e.hidden)e.querySelector('input').checked=true;update();};
 $('clear').onclick=()=>{for(const e of entries)e.querySelector('input').checked=false;update();};
 $('save').onclick=()=>{
   const keep=selected().map(e=>rows[Number(e.querySelector('input').value)]);
   if(!keep.length)return;
   const u=URL.createObjectURL(new Blob([bookmarkFile(keep)],{type:'text/html;charset=utf-8'}));
   const a=document.createElement('a');a.href=u;a.download='pocket-field-tools-bookmarks.html';document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(u),30000);
 };
 filter();
})();
