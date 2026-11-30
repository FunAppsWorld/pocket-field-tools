'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]),dest=path.resolve(process.argv[3]);
const catalogDir=path.join(__dirname,'..','pattern-book');
const activities=['business','games','groups','home'].flatMap(name=>require(path.join(catalogDir,name+'.json')));
const groups=new Map();
function add(dir,rel=''){
 for(const name of fs.readdirSync(dir)){
  const filename=path.join(dir,name),key=rel+name;if(fs.statSync(filename).isDirectory()){add(filename,key+'/');continue;}
  const found=activities.find(a=>key===a.slug+'.html');const block=rel==='live/'?'room':found?'activity-'+found.id:'other-'+(key.startsWith('app-')?key.charAt(4):name.split('.').pop());
  if(!groups.has(block))groups.set(block,{});
  groups.get(block)[key]=fs.readFileSync(filename,name.endsWith('.woff2')?'base64':'utf8');
 }
}
add(root);
const lookup={},blocks=[];for(const contents of groups.values()){
 const i=blocks.length;Object.keys(contents).forEach(k=>lookup[k]=i);
 blocks.push(zlib.gzipSync(JSON.stringify(contents),{level:9}).toString('base64'));
}
const digest=crypto.createHash('sha256').update(JSON.stringify(blocks)).digest('hex').slice(0,16);
const code=[
 '// Pattern Book Classroom. Generated from verified static assets; reads no external services.',
 'const version='+JSON.stringify(digest)+';',
 'const paths='+JSON.stringify(lookup)+';',
 'const blocks=[\n'+blocks.map(s=>JSON.stringify(s)).join(',\n')+'\n];',
 'const cache=new Map();',
 'const types={html:"text/html; charset=utf-8",css:"text/css; charset=utf-8",js:"application/javascript; charset=utf-8",xml:"application/xml; charset=utf-8",csv:"text/csv; charset=utf-8",txt:"text/plain; charset=utf-8",woff2:"font/woff2"};',
 'const bytes=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));',
 'async function unpack(i){if(!cache.has(i)){const stream=new Blob([bytes(blocks[i])]).stream().pipeThrough(new DecompressionStream("gzip"));cache.set(i,new Response(stream).json().catch(error=>{cache.delete(i);throw error;}));}return cache.get(i);}',
 'export default {async fetch(request){',
 '  if(!["GET","HEAD"].includes(request.method))return new Response("Method not allowed",{status:405,headers:{Allow:"GET, HEAD"}});',
 '  const url=new URL(request.url);let key=url.pathname.slice(1);if(!key||key.endsWith("/"))key+="index.html";',
 '  if(!Object.hasOwn(paths,key))return new Response("Activity not found",{status:404,headers:{"Content-Type":"text/plain; charset=utf-8"}});',
 '  const ext=key.split(".").pop(),etag="\\""+version+"\\"";const headers={"Content-Type":types[ext]||"application/octet-stream","ETag":etag,"Cache-Control":"public, max-age=900","X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin"};',
 '  if(request.headers.get("If-None-Match")===etag)return new Response(null,{status:304,headers});',
 '  if(request.method==="HEAD")return new Response(null,{headers});',
 '  const body=(await unpack(paths[key]))[key];return new Response(ext==="woff2"?bytes(body):body,{headers});',
 '}};',''
].join('\n');fs.writeFileSync(dest,code);
console.log(JSON.stringify({assets:Object.keys(lookup).length,blocks:blocks.length,bytes:Buffer.byteLength(code),version:digest}));

