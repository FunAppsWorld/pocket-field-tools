'use strict';
const ListeningScore=(()=>{
  const keys={C:0,D:2,F:5,G:7,Bb:-2,A:9},endings=['home','detour','open','amen'];
  const descriptions={
    home:['Authentic','V–I','The bass moves from scale degree five to one. The last chord is the major tonic.'],
    detour:['Deceptive','V–vi','The upper voice can still reach the tonic note. The bass lands on six, giving the ending a minor chord.'],
    open:['Half','ii–V','The last bass note is scale degree five. The phrase ends on the dominant.'],
    amen:['Plagal','IV–I','The bass approaches home from scale degree four. Listen for the fourth-to-first landing.']
  };
  const pitches={I:[48,55,64],ii:[50,57,65],IV:[53,57,65],V:[43,55,62],vi:[45,57,64]};
  const endingsParts={home:['V','I',71,72],detour:['V','vi',71,72],open:['ii','V',69,71],amen:['IV','I',69,72]};
  const tones=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
  const noteName=n=>tones[n%12]+(Math.floor(n/12)-1);
  function build(kind,options={}){
    const key=Object.hasOwn(keys,options.key)?options.key:'C',d=keys[key],tempo=Number(options.tempo)||92,events=[];
    function add(beat,dur,pitch,part){events.push({beat,dur,pitch:pitch+d,part});}
    if(kind==='cadence'){
      const end=endings.includes(options.ending)?options.ending:'home';
      const [pre,last,sop1,sop2]=endingsParts[end],harm=['I','IV',pre,last];
      [[0,1,64],[1,1,67],[2,2,69],[4,1,69],[5,1,72],[6,2,69],[8,4,sop1],[12,4,sop2]].forEach(a=>add(...a,0));
      for(let i=0;i<harm.length;i++)pitches[harm[i]].forEach((n,j)=>add(i*4,4,n,j===0?2:1));
      return {title:'Harbour Steps',kind,key,tempo,events,beats:16,description:descriptions[end]};
    }
    const gap=[1,2,3,4].includes(Number(options.gap))?Number(options.gap):2;
    const direction=options.direction==='backward'?'backward':'forward';
    const steps=[[0,1,72],[1,1,76],[2,2,74],[4,1,67],[5,1,69],[6,2,72]];
    steps.forEach(([b,t,n])=>add(b,t,n,0));
    steps.forEach(([b,t,n])=>add(gap+(direction==='forward'?b:8-b-t),t,n-12,1));
    return {title:'Lanterns in Canon',kind,key,tempo,events,beats:8+gap,description:[direction==='forward'?'Canon':'Retrograde imitation','',direction==='forward'?'The follower repeats the leader one octave lower.':'The follower plays the original notes and durations in reverse order, one octave lower.']};
  }
  function parts(score,mode){return score.events.filter(e=>mode==='all'||(mode==='top'&&e.part===0)||(mode==='bass'&&e.part===2)||(mode==='answer'&&e.part===1));}
  const str=s=>[...s].map(c=>c.charCodeAt(0));
  function vlq(n){const v=[n&127];while((n=Math.floor(n/128))>0)v.unshift((n&127)|128);return v;}
  function midi(score,mode='all'){
    const us=Math.round(60000000/score.tempo),ticks=96;
    const data=[0,255,81,3,(us>>16)&255,(us>>8)&255,us&255,0,255,88,4,4,2,24,8,0,192,0,0,193,10,0,194,32];
    const ev=[];for(const e of parts(score,mode)){ev.push([e.beat*ticks,1,144+e.part,e.pitch,78],[Math.round((e.beat+e.dur)*ticks)-3,0,128+e.part,e.pitch,0]);}
    ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let prior=0;for(const [tick,_,s,n,v] of ev){data.push(...vlq(tick-prior),s,n,v);prior=tick;}data.push(...vlq(Math.max(0,score.beats*ticks-prior)),255,47,0);
    const n=data.length;return Uint8Array.from([...str('MThd'),0,0,0,6,0,0,0,1,0,ticks,...str('MTrk'),(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255,...data]);
  }
  return {build,parts,midi,noteName,keys,endings,descriptions};
})();
if(typeof module!=='undefined')module.exports=ListeningScore;
