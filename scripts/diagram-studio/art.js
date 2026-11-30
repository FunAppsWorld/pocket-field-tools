(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.PocketArt=factory();})(typeof window!=="undefined"?window:this,function(){
  "use strict";
  const palettes=[
    ["#20263e","#f8f4ed","#5032ba","#bbdc96","#f5bd96"],["#102f3c","#f5f8ef","#12637b","#e5c661","#b7cedd"],
    ["#24312c","#f4f5e9","#36663b","#e9ac73","#bad8c2"],["#33253e","#fbf4f1","#8a3971","#bcd3fb","#e9c878"],
    ["#24304a","#f1f5fb","#3453a2","#c2dc8c","#dbb6ec"],["#342c28","#faf4e6","#95512f","#c6cca5","#c1d9e5"]
  ];
  const notes=["C4","C♯4","D4","D♯4","E4","F4","F♯4","G4","G♯4","A4","A♯4","B4","C5"];
  function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));}
  function wrap(s,n){
    const lines=[];let line="";
    for(let word of String(s).split(/\s+/)){
      while(word.length>n){if(line)lines.push(line);line="";lines.push(word.slice(0,n));word=word.slice(n);}
      if(line&&line.length+word.length+1>n){lines.push(line);line="";}
      line+=(line?" ":"")+word;
    }
    if(line)lines.push(line);return lines;
  }
  const fmt=n=>Number(n).toLocaleString("en-US",{maximumFractionDigits:2});
  function render(m,items,title){
    const [ink,paper,accent,light,soft]=palettes[m.palette%palettes.length], colors=[accent,light,soft,"#5a8890","#b28eaa","#c6a162"];
    const rect=(x,y,w,h,fill,rad=0)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${h}" rx="${rad}" fill="${fill}"/>`;
    const txt=(x,y,s,size=21,fill=ink,weight=500,anchor="start")=>`<text x="${x}" y="${y}" fill="${fill}" font-family="DejaVu Sans,Arial,sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(s)}</text>`;
    const ln=(x,y,X,Y,c=ink,w=2)=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}"/>`;
    const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const n=items.length, vals=items.map(v=>v[1]), y0=206;
    let s=rect(0,0,1000,730,paper)+rect(0,0,1000,15,accent)+txt(48,54,"POCKET DIAGRAM STUDIO",16,accent,700);
    wrap(title,43).slice(0,3).forEach((line,i)=>s+=txt(48,108+39*i,line,35,ink,700));
    s+=ln(48,185,952,185,"#a9b3ad",1);
    if(m.kind==="bars"||m.kind==="timeline"){
      const max=Math.max(1,...vals), step=330/n, x0=364,span=420;
      for(let i=0;i<n;i++){
        const y=y0+17+i*step, x=x0+vals[i]/max*span;
        s+=txt(50,y+15,items[i][0],18)+ln(x0,y+10,x0+span,y+10,"#c8d0ca",m.kind==="bars"?11:2);
        if(m.kind==="bars")s+=rect(x0,y+2,x-x0,16,i%2?ink:accent,5);
        else s+=ln(x0,y+10,x,y+10,accent,4)+circle(x,y+10,9,accent);
        s+=txt(950,y+16,fmt(vals[i]),21,ink,700,"end");
      }
      s+=txt(x0,567,m.kind==="timeline"?"Offset from start · "+m.unit:m.unit,17,accent,650);
    }else if(m.kind==="stack"){
      const total=vals.reduce((a,b)=>a+b,0);let x=50;
      for(let i=0;i<n;i++){const len=total?900*vals[i]/total:0;s+=rect(x,216,len,52,colors[i]);x+=len;}
      if(!total)s+=rect(50,216,900,52,"#c8d0ca");
      const gap=235/n;items.forEach(([l,v],i)=>{const y=310+i*gap;s+=circle(63,y-6,9,colors[i])+txt(87,y,l,20)+txt(946,y,fmt(v)+" "+m.unit,20,ink,650,"end");});
      s+=txt(50,568,"Total  "+fmt(total)+" "+m.unit,21,accent,700);
    }else if(m.kind==="map"||m.kind==="route"){
      const X=x=>87+59*x,Y=y=>548-49*y;
      for(let i=0;i<=6;i++){s+=ln(X(i),Y(0),X(i),Y(6),"#c3cfc8",1)+ln(X(0),Y(i),X(6),Y(i),"#c3cfc8",1)+txt(X(i),580,i,14,ink,400,"middle")+txt(60,Y(i)+5,i,14);}
      if(m.kind==="route")for(let i=1;i<n;i++)s+=ln(X(vals[i-1][0]),Y(vals[i-1][1]),X(vals[i][0]),Y(vals[i][1]),accent,5);
      const pins=new Map();items.forEach(([l,p],i)=>{let k=p.join(",");pins.set(k,[...(pins.get(k)||[]),i+1]);const y=247+i*55;s+=txt(504,y,i+1,22,accent,700)+txt(543,y,l,19)+txt(543,y+20,"("+p.join(", ")+")",14,ink);});
      for(const [key,idx] of pins){const [a,b]=key.split(",").map(Number),x=X(a),y=Y(b),label=idx.join("/");s+=circle(x,y,Math.max(15,label.length*5+4),ink)+txt(x,y+5,label,14,"#ffffff",700,"middle");}
    }else if(m.kind==="melody"){
      const X=i=>95+i*800/(n-1),Y=v=>510-v*20;
      for(const p of [0,4,7,12])s+=ln(80,Y(p),925,Y(p),"#c4ccc9",2)+txt(46,Y(p)+5,notes[p],14);
      for(let i=1;i<n;i++)s+=ln(X(i-1),Y(vals[i-1]),X(i),Y(vals[i]),accent,6);
      for(let i=0;i<n;i++){s+=circle(X(i),Y(vals[i]),11,ink)+txt(X(i),Y(vals[i])-19,notes[vals[i]],20,ink,700,"middle");wrap(items[i][0],13).slice(0,3).forEach((l,j)=>s+=txt(X(i),548+j*17,l,14,ink,500,"middle"));}
    }else{
      items.forEach(([label,note],i)=>{const y=229+i*(350/n);s+=rect(50,y-17,30,30,accent,6)+txt(65,y+4,i+1,16,"#ffffff",700,"middle")+txt(95,y+5,label,18,ink,700);wrap(note,46).slice(0,3).forEach((l,j)=>s+=txt(448,y+3+j*20,l,17));});
    }
    s+=rect(0,607,1000,123,ink)+txt(50,651,"Made with Pocket Diagram Studio",21,"#ffffff",700)+txt(50,687,"Scan to open a fresh copy of this tool",17,"#ecf1e9");
    s+=`<a href="${esc(m.link)}"><g transform="translate(${965-(m.qr.size+8)*2} ${607+Math.floor((123-(m.qr.size+8)*2)/2)}) scale(2)" shape-rendering="crispEdges"><rect width="${m.qr.size+8}" height="${m.qr.size+8}" fill="#fff"/><path transform="translate(4 4)" d="${esc(m.qr.path)}" fill="#101923"/></g></a>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="730" viewBox="0 0 1000 730" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${s}</svg>`;
  }
  return {render,esc,notes,palettes};
});
