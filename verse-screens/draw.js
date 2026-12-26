function verseScreen(c,d,mode="verse",palette=d.palette,offset=0){
const ctx=c.getContext("2d"),W=1290,H=2796,pi=Math.PI;
c.width=W;c.height=H;
let seed=Number(d.num)*24267829;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const P={
 ember:["#0f1119","#251e28","#73332b","#f47b39","#ffe0a1","#f7a256","#b9512b","#783524","#512429","#271b22","#12141b","#090e14","#ffaf67"],
 steel:["#0b1121","#172c47","#395d79","#8096b6","#ffdfb8","#f5c18c","#64728e","#3c5271","#2a3956","#19253b","#0c1423","#070e19","#ffcc99"],
 pine:["#09161a","#10272e","#194d51","#688779","#ffdf99","#efad66","#587969","#365c54","#244946","#123437","#0d2229","#07161d","#ffcf90"]
}[palette];
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fillStyle=color;ctx.fill()}
function line(x,y,a,b,t,color){ctx.strokeStyle=color;ctx.lineWidth=t;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
function poly(pts,color){ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<pts.length;i++){let p=pts[i];if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1])}ctx.closePath();ctx.fill()}
let grad=ctx.createLinearGradient(0,0,0,H);
[[0,P[0]],[.37,P[1]],[.53,P[2]],[.666,P[3]],[.75,P[5]],[1,P[10]]].forEach(([n,s])=>grad.addColorStop(n,s));rect(0,0,W,H,grad);
for(let i=0;i<340;i++){let x=rand()*W,y=rand()*1490,r=.6+rand()*1.5;ctx.globalAlpha=.12+rand()*.46;dot(x,y,r,'#fff4df');if(i%49===0){line(x-7,y,x+7,y,1.8,'#fff');line(x,y-9,x,y+9,1.4,'#fff')}}
ctx.globalAlpha=1;
const art=d.art, n=Number(d.num),sx=art==="lake"?W*.5:art==="pass"?W*.47:art==="summit"?W*.72:art==="ridge"?W*.33:W*(.3+rand()*.42),sy=1860+rand()*65,R=art==='dunes'?240:art==='pines'?130:art==='lake'?171:201;
let aura=ctx.createRadialGradient(sx,sy,0,sx,sy,R*3.7);aura.addColorStop(0,P[5]+"9d");aura.addColorStop(1,P[5]+"00");rect(0,1120,W,1510,aura);
for(let i=0;i<3;i++){ctx.strokeStyle=P[4]+['72','43','23'][i];ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(sx,sy,R+30+i*25,0,pi*2);ctx.stroke()}
let sun=ctx.createLinearGradient(0,sy-R,0,sy+R);sun.addColorStop(0,"#fff0bc");sun.addColorStop(1,P[5]);dot(sx,sy,R,sun);
for(let j=0;j<54;j++){let y=1630+rand()*400;let w=rand()*420,x=rand()*(W+200)-200;poly([[x,y],[x+w,y-3],[x+w*.33,y+rand()*5]],P[4]+"3f")}
function tree(x,y,h,col){line(x,y,x,y-h,Math.max(1,h*.016),col);for(let f=0;f<12;f++){let a=1-f/13,w=(1-a+.21)*h*(.1+rand()*.1);let ty=y-a*h;poly([[x,ty-h*.06],[x-w,ty+h*.14],[x-w*.22,ty+h*.11],[x+w*.4,ty+h*.11],[x+w,ty+h*.16]],col)}}
const height=(x,k,phase,noise)=>{
 let f=x/W,q=1880+k*115,scale=1;
 switch(art){
 case 'lake':q=1980+k*60-225*Math.abs(2*f-1);scale=.55;break;
 case 'pass':q=2080+k*91-480*Math.pow(Math.abs(f-.48)*2,1.2);break;
 case 'summit':q=2115+k*95-424*Math.max(0,1-Math.abs(f-(.37+.084*k))*2.4);scale=1.14;break;
 case 'ridge':q=1940+94*k+340*(f-.5)*(k%2?1:-1);break;
 case 'dunes':q=1930+93*k+135*Math.sin(5*f+.97*k);scale=.1;break;
 case 'pines':q=1920+95*k+136*Math.cos(4*f+.84*k);scale=.62;break;}
 return q+scale*(72*Math.sin(12*f+phase)+40*Math.cos(25*f-phase)+18*Math.sin(63*f+phase)+noise);
};
for(let k=0;k<6;k++){
 const phase=rand()*pi*2,edge=[];let noise=0;
 for(let x=-5;x<W+8;x+=3){noise=noise*.92+(rand()-.5)*(k<3?18:10);edge.push([x,height(x,k,phase,noise)])}
 const color=P[6+k];
 let ink=ctx.createLinearGradient(0,edge[180][1]-130,0,edge[180][1]+410);ink.addColorStop(0,color);ink.addColorStop(1,P[Math.min(11,k+7)]);
 poly([...edge,[W+8,H],[-6,H]],ink);
 if(art==='dunes'||art==='ridge'||art==='summit'||art==='pass'){
  for(let r=0;r<(art==='dunes'?25:11);r++){ctx.beginPath();ctx.strokeStyle=P[5]+(r===0?'92':'2a');ctx.lineWidth=r===0?2.6:1.2;for(let idx=0;idx<edge.length;idx++){let [x,y]=edge[idx];ctx.lineTo(x,y+2+r*(3+6*(1+Math.sin(x/196+phase))))}ctx.stroke()}
 }
 if(art==='pines'||(k>2&&art!=='dunes'))for(let ix=0;ix<edge.length;ix+=1+Math.floor(rand()*4)){let [x,y]=edge[ix];let h=(10+rand()*(art==='pines'?68:24))*(k+1)/3.5;tree(x,y+8,h+5,color)}
 if(art==='lake'&&k===5){let water=ctx.createLinearGradient(0,2082,0,2630);water.addColorStop(0,P[6]);water.addColorStop(.35,P[8]);water.addColorStop(.8,P[10]);water.addColorStop(1,P[11]);rect(0,2082,W,714,water);for(let z=0;z<1200;z++){let y=2082+rand()**1.55*547,x=rand()*W;rect(x,y,4+rand()*90,.7+rand()*3,P[3]+'40')}
 for(let j=0;j<590;j++){let y=2082+rand()**1.8*489,spread=280+0.3*(y-2082);let x=sx+(rand()-.5)*spread;rect(x,y,2+rand()*79,1+rand()*4,P[4]+(rand()>.39?'69':'b8'))}
 for(let h=0;h<4;h++){for(let dir of [1,-1]){let y=2110+h*145+rand()*64,width=255+rand()*258;let base=dir==1?0:W;let xy=[];for(let x=0;x<=width;x+=3){let yy=y-Math.pow(1-x/width,1.6)*(80+rand()*32);xy.push([base+x*dir,yy]);if(rand()>.57)tree(base+x*dir,yy+6,(1-x/width)*(40+rand()*105),P[8+h])}
 poly([...xy,[base+width*dir,y],[base,y+2]],P[8+h]);for(let j=0;j<95;j++){rect(base+rand()*width*dir,y+rand()*11,dir*rand()*35,1.9,P[8+h]+'91')}
 }}}

}
if(art==='pines'||art==='lake'){for(let side of [0,1])for(let x=0;x<21;x++){let a=rand()*371;tree(side?W-a:a,H+16,120+(380+rand()*400)*(1-a/414),P[11])}}
let tx=645,ty=1168+Number(offset),lines=d.line.split('/');
if(mode==='reference')lines=[];
ctx.textAlign='center';ctx.textBaseline="middle";ctx.fillStyle="#fffaeb";
let size=lines.length>=4?86:lines.length>=3?96:106;
function fit(str,sz,w,style){let f;do{f=style.replace("SZ",sz--);ctx.font=f}while(ctx.measureText(str).width>w&&sz>36);return sz+1}
for(let s of lines)size=Math.min(size,fit(s,size,1080,'normal SZpx Georgia,serif'));
const step=size*1.16,ref=d.ref.toUpperCase();
let start=ty-(lines.length-1)*step/2;
ctx.shadowColor="#070a0d55";ctx.shadowBlur=10;ctx.shadowOffsetY=4;ctx.font="normal "+size+"px Georgia,serif";
lines.forEach((s,i)=>ctx.fillText(s,tx,start+i*step,1100));
ctx.shadowBlur=0;ctx.shadowOffsetY=0;
let y=lines.length?start+(lines.length-1)*step+size*.76+55:ty;
let font=lines.length?40:68;ctx.font='bold '+font+'px Arial,sans-serif';ctx.fillStyle=palette==='steel'?'#ffebbf':P[12];
let spaced=ref.split('').join(' ');ctx.fillText(spaced,tx,y,1040);
let top=lines.length?start-size*.77-74:ty-150;
line(tx-91,top,tx-23,top,2,P[12]+'a0');line(tx+23,top,tx+91,top,2,P[12]+'a0');line(tx,top-22,tx,top+27,5,P[12]);line(tx-13,top-7,tx+13,top-7,5,P[12]);
return c
}