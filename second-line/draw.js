/* The card is drawn entirely on the sender's device. */
function renderCard(canvas,d,mode='note'){
 const c=canvas.getContext('2d'), promo=mode==='guide', n=d.i, bg=[
 ['#092937','#175965','#55938b','#f4cc82'],['#441d31','#903d42','#bc6951','#ffd389'],['#10283f','#27487c','#748caa','#ffc25e'],['#0b3830','#206858','#7b9f7d','#ffd486'],['#312044','#5c4676','#bc8295','#ffcf84'],['#112838','#245671','#639bab','#ffb960']
 ][(n-1)%6], ivory='#fff9e8', gold=bg[3];
 canvas.width=1000;canvas.height=1500;
 let seed=981*n+7;const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const path=(pts,col)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()};
 const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=col;c.fill()};
 function star(x,y,l,col){let pts=[];for(let i=0;i<16;i++){let a=i*Math.PI/8,r=i%2?.115:i%4?.42:1;pts.push([x+Math.cos(a)*l*r,y+Math.sin(a)*l*r*1.23])}path(pts,col)}
 const sky=c.createLinearGradient(0,0,0,1280);[0,.67,.91,1].forEach((v,i)=>sky.addColorStop(v,bg[i]));rect(0,0,1000,1500,sky);
 for(let i=0;i<330;i++){let x=rng()*1000,y=rng()*1300;if(x<71||x>928||y>1015||y<190)dot(x,y,rng()*2.4+.35,'#fff8e58a')}
 let sx=100+(n*157)%800;
 if(n<14){star(500,117,44,gold);star(419,135,10,gold);star(581,135,10,gold)}else{dot(500,116,41,gold);dot(516,106,36,bg[0]);star(550,119,16,ivory)}
 if(n%3){dot(sx,1130,48+(n%4)*9,ivory);if(n%3===1)dot(sx+18,1115,48+(n%4)*9,bg[2])}
 else for(let i=0;i<4;i++)star(rng()*710+140,1080+rng()*85,6+rng()*19,ivory);
 function ridge(y,k,col){let pts=[[0,1500]];for(let x=0;x<=1050;x+=35)pts.push([x,y+k*Math.sin(x*.006+n)+rng()*15+9*Math.sin(.023*x)]);path([...pts,[1050,1500]],col)}
 ridge(1215,54,bg[2]);ridge(1250,56,bg[1]);ridge(1320,33,ivory);
 function pine(x,y,h,col){rect(x-h*.025,y-h*.5,h*.05,h*.52,col);for(let i=0;i<5;i++){let b=y-h*.66+i*.139*h,w=h*(.11+i*.032);path([[x-w,b],[x,b-.36*h],[x+w,b]],col)}}
 let hx=[230,522,617,425,335,691][n%6];for(let i=0;i<64;i++){let x=rng()*1000;if(Math.abs(x-hx)>148)pine(x,1301+Math.sin(x*.006+n)*33+rng()*41,46+rng()*123,bg[0])}
 function house(x,y,a){
 c.save();c.translate(x,y);c.scale(a,a);rect(-79,-75,155,75,bg[0]);rect(-54,-129,19,62,bg[0]);path([[-91,-67],[0,-152],[91,-67]],bg[0]);path([[-101,-67],[0,-162],[101,-67],[84,-67],[0,-145],[-84,-67]],ivory);rect(-18,-54,36,54,bg[1]);[-52,49].forEach(i=>{rect(i-12,-53,25,30,gold);rect(i,-53,3,30,bg[0]);rect(i-12,-39,25,3,bg[0])});dot(0,-95,11,gold);c.restore()}
 house(hx,1338,1.03);if(n%2===0)house(hx-128,1331,.55);pine(hx+109,1340,112,bg[0]);
 for(let i=0;i<7;i++){let x=i*44;pine(x,1380,265-x*.78,bg[0]);pine(995-x,1385,248-x*.68,bg[0])}
 ridge(1378,20,bg[0]);c.lineWidth=2;c.strokeStyle='#f5dd9c77';c.strokeRect(31,31,938,1438);
 c.textAlign='center';c.textBaseline='middle';
 const sans='Arial, "Liberation Sans", sans-serif',serif='Georgia, "Liberation Serif", serif';
 function single(s,y,size,color,font=sans,w=832){c.font='bold '+size+'px '+font;while(c.measureText(s).width>w&&size>12)c.font='bold '+(--size)+'px '+font;c.fillStyle=color;c.fillText(s,500,y)}
 function block(s,y,h,size,col,w=805){
 let lines=[],lh;
 do {c.font=size+'px '+serif;lh=size*1.17;lines=[];let line='';
 for(let word of s.trim().split(/\s+/u)){
 if(c.measureText(line?line+' '+word:word).width>w&&line){lines.push(line);line=''}
 let part='';for(let letter of word){if(c.measureText(part+letter).width>w){lines.push(part);part=''}part+=letter}
 line+=(line?' ':'')+part}
 if(line)lines.push(line);size--}while(lines.length*lh>h&&size>17);
 c.fillStyle=col;lines.forEach((l,i)=>c.fillText(l,500,y+(i-(lines.length-1)/2)*lh));return [lines.length,lh];
 }
 single(d.label.toUpperCase(),237,33,gold);
 const fits=block(d.msg,569,538,promo?81:77,ivory);
 rect(421,884,158,2,gold);single(d.ref,947,41,gold,serif);
 if(d.sign)single(d.sign,1021,37,ivory,serif);
 if(promo)single('MAKE YOUR OWN FREE CARD    →    SECOND LINE',1422,27,ivory);
 else{star(500,1420,12,gold);rect(395,1419,74,2,gold);rect(531,1419,74,2,gold)}
 return fits;
}
if(typeof module==='object'&&module.exports)module.exports=renderCard;
