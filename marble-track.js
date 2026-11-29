"use strict";
function makeTrack(depth){
  const points=[];let lastDistance=0,lastSpeed=0,time=0;
  for(let i=0;i<=800;i++){
    const x=i/800, y=.48*x+4*depth*x*(1-x), speed=Math.sqrt(10/7*9.81*y);
    if(i) time+=2*Math.hypot(1/800,y-lastDistance)/(lastSpeed+speed);
    points.push({x,y,time});lastDistance=y;lastSpeed=speed;
  }
  return points;
}
function onTrack(track,t){
  if(t<=0) return track[0];
  let low=0,high=track.length-1;
  if(t>=track[high].time) return track[high];
  while(high-low>1){const m=Math.floor((low+high)/2);if(track[m].time<t) low=m;else high=m;}
  const a=track[low],b=track[high],k=(t-a.time)/(b.time-a.time);
  return {x:a.x+k*(b.x-a.x),y:a.y+k*(b.y-a.y)};
}
function bindRace(){
  const source=new URLSearchParams(location.search).get("via");
  const campaign = {film: "fw-marble-film", short: "fw-marble-short", community: "fw-marble-poll"};
  if (Object.prototype.hasOwnProperty.call(campaign, source)) {
    document.querySelectorAll("a[data-apple]").forEach(link => {
      const url = new URL(link.href);
      url.searchParams.set("ct", campaign[source]);
      link.href = url.href;
    });
  }
  const select=document.querySelector("#depth"),canvas=document.querySelector("canvas"),ctx=canvas.getContext("2d");
  let tracks,animation,run=0;
  const colors=["#83e7cf","#ffb276"],message=document.querySelector("#race-result");
  function draw(t){
    const width=canvas.width,height=canvas.height;
    ctx.clearRect(0,0,width,height);ctx.lineJoin="round";
    tracks.forEach((track,i)=>{
      const left=44,span=width-90,top=55+i*162,amp=116;
      ctx.fillStyle=colors[i];ctx.font="bold 19px system-ui";ctx.fillText(i?"AMBER  /  SCOOP":"MINT  /  STRAIGHT",left,top-24);
      ctx.beginPath();track.forEach(({x,y},j)=>{if(!j)ctx.moveTo(left+x*span,top+y*amp);else ctx.lineTo(left+x*span,top+y*amp);});
      ctx.strokeStyle=colors[i];ctx.lineWidth=4;ctx.stroke();
      ctx.beginPath();ctx.moveTo(left+span,top+.48*amp-20);ctx.lineTo(left+span,top+.48*amp+14);ctx.strokeStyle="#e1e8e7";ctx.lineWidth=2;ctx.stroke();
      const p=onTrack(track,t),x=left+span*p.x,y=top+amp*p.y-10;
      const grad=ctx.createRadialGradient(x-3,y-4,1,x,y,10);
      grad.addColorStop(0,"#ffffff");grad.addColorStop(.35,colors[i]);grad.addColorStop(1,"#325054");
      ctx.fillStyle=grad;ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fill();
    });
  }
  function reset(){run++;cancelAnimationFrame(animation);tracks=[makeTrack(0),makeTrack(Number(select.value))];draw(0);message.textContent="Choose the track you think will win."; }
  select.addEventListener("change",reset);
  document.querySelectorAll("[data-pick]").forEach(b=>b.addEventListener("click",()=>{
    reset();const token=run,guess=Number(b.dataset.pick),times=tracks.map(v=>v[v.length-1].time),end=Math.max(...times);
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start=performance.now();
    message.textContent="Marbles released…";
    function frame(now){if(token!==run)return;const t=reduced?end:(now-start)/3200;draw(Math.min(t,end));
      if(t<end){animation=requestAnimationFrame(frame);return;}
      const tie=Math.abs(times[0]-times[1])<1e-8,winner=times[0]<times[1]?0:1;
      message.textContent=(tie?"A tie. The two tracks have the same shape.":((guess===winner?"You called it. ":"")+["Mint","Amber"][winner]+" wins."))+" Mint "+times[0].toFixed(3)+" s · Amber "+times[1].toFixed(3)+" s (model time).";
    }animation=requestAnimationFrame(frame);
  }));
  reset();
}
if(typeof document!=="undefined") bindRace();
if(typeof module!=="undefined") module.exports={makeTrack,onTrack};
