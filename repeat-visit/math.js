'use strict';
const RepeatMath=(()=>{
  const day=86400000;
  function bids(total,oldPrice,newPrice,oldWins,newWins,jobCost,bidCost){
    const oldNet=oldWins*(oldPrice-jobCost)-total*bidCost;
    const newNet=newWins*(newPrice-jobCost)-total*bidCost;
    const target=oldNet+total*bidCost,unit=newPrice-jobCost;
    const exact=[...Array(total+1).keys()].filter(n=>n*unit>=target-1e-8);
    return {oldNet,newNet,delta:newNet-oldNet,match:exact.length?exact[0]:null,maximum:exact.length?exact[exact.length-1]:null};
  }
  function slot(length,lead,service,notice,reset){
    const start=Math.max(0,notice-lead),finish=start+service+reset;
    return {start,finish,spare:length-finish,fits:finish<=length};
  }
  function parse(s){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return NaN;
    const n=Date.parse(s+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===s?n:NaN;
  }
  function renewal(start,first,cadence){
    const horizon=start+90*day,dates=[],anchor=new Date(first);
    if(!Number.isFinite(start)||!Number.isFinite(first)||first<start||!['monthly','annual'].includes(cadence))return null;
    for(let i=0;i<4;i++){
      const y=anchor.getUTCFullYear(),m=anchor.getUTCMonth()+i*(cadence==='monthly'?1:12);
      const last=new Date(Date.UTC(y,m+1,0)).getUTCDate(), date=Date.UTC(y,m,Math.min(last,anchor.getUTCDate()));
      if(date>=horizon)break;
      dates.push(date);
    }
    return dates;
  }
  return {bids,slot,parse,renewal,day};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RepeatMath;
