'use strict';
const DeskMath = (() => {
  const cents = value => Math.round(Number(value) * 100);
  function priceFormatter(currency) {
    const formatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency });
    return value => formatter.format(value / 100);
  }
  function change(v, money) {
    const labor = Math.round(Number(v.hours) * cents(v.rate));
    const delta = labor + cents(v.materials) - cents(v.credit);
    const revised = cents(v.base) + delta;
    if (revised < 0) throw Error('The credit exceeds the original subtotal plus the added work. Check the amounts before sharing.');
    const due = revised - cents(v.paid);
    const rows = [['Added labor',money(labor)],['Added materials',money(cents(v.materials))],['Removed work',money(cents(v.credit))],['Net change',money(delta)],['Revised subtotal',money(revised)],['Already received',money(cents(v.paid))]];
    const label = due < 0 ? 'Credit after payments' : 'Remaining before tax';
    const note = 'The original quote was '+money(cents(v.base))+'. Added labor is '+money(labor)+' and added materials are '+money(cents(v.materials))+'. The credit for removed work is '+money(cents(v.credit))+'. The revised subtotal is '+money(revised)+' before tax. Payments received total '+money(cents(v.paid))+'. '+(due<0?'This leaves a credit of '+money(-due)+'.':'The remaining balance before tax is '+money(due)+'.');
    return {label, value:money(Math.abs(due)),rows,note};
  }
  function clockMinutes(text) {
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(text)) throw Error('Enter a valid start time for all three appointments.');
    const [h,m]=text.split(':').map(Number);return h*60+m;
  }
  function clockText(minutes) {
    const day=Math.floor(minutes/1440), hour=Math.floor(minutes%1440/60), minute=minutes%60;
    return (hour%12||12)+':'+String(minute).padStart(2,'0')+(hour<12?' a.m.':' p.m.')+(day===1?' next day':day>1?' (+'+day+' days)':'');
  }
  function late(v) {
    const starts=[v.a1,v.a2,v.a3].map(clockMinutes),durations=[+v.d1,+v.d2,+v.d3],gap=+v.buffer;
    for(let i=1;i<3;i++)if(starts[i]<starts[i-1]+durations[i-1]+gap)throw Error('The original appointments overlap when turnaround is included. Check the original start times, durations and turnaround.');
    let available=starts[0]+Number(v.late);
    const rows=[],messages=[];let shifted=0;
    for(let i=0;i<3;i++){
      const actual=Math.max(starts[i],available),delay=actual-starts[i],ordinal=['First','Second','Third'][i];
      rows.push([ordinal+' booking · '+clockText(starts[i]),clockText(actual)+(delay?' (+'+delay+' min)':' (on time)')]);
      if(delay){shifted++;messages.push(ordinal+' client\nMy schedule is running '+delay+' minutes behind. Would '+clockText(actual)+' instead of '+clockText(starts[i])+' still work for you?');}
      available=actual+durations[i]+gap;
    }
    rows.push(['Last service finishes',clockText(available-gap)]);
    return {label:'Appointments with a later start',value:shifted+' of 3',rows,note:messages.join('\n\n')||'All three appointments keep their original start time.'};
  }
  function duration(seconds) {
    const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=seconds%60;
    return [h?h+' h':'',m?m+' min':'',s?s+' sec':''].filter(Boolean).join(' ')||'0 min';
  }
  function stub(v,money) {
    const logged=(+v.hours*60+ +v.minutes)*60, paid=Math.round(Number(v.stub)*3600), diff=logged-paid, unit=cents(v.rate);
    const amount=money(Math.round(Math.abs(diff)*unit/3600));
    const rows=[['Timesheet paid time',duration(logged)],['Pay stub time',duration(paid)],['Value of difference at this rate',amount]];
    const relation=diff>0?'less on the pay stub':diff<0?'more on the pay stub':'Matching totals';
    const note='My log for this pay period shows '+duration(logged)+'. The pay stub lists '+Number(v.stub)+' decimal hours ('+duration(paid)+'). '+(diff?'The difference is '+duration(Math.abs(diff))+' ('+amount+' at '+money(unit)+' per hour, before deductions). Could you help me reconcile this line?':'The paid time matches my log.');
    return {label:relation,value:duration(Math.abs(diff)),rows,note};
  }
  function pass(v,money){
    const fee=cents(v.fee),member=cents(v.member),drop=cents(v.drop),visits=Number(v.visits);
    const membership=fee+member*visits,dropins=drop*visits,gap=membership-dropins,saving=drop-member;
    let crossing;
    if(saving>0){const first=Math.floor(fee/saving)+1;crossing=(fee%saving===0?'Tie at '+(fee/saving)+' visits. ':'')+'Membership first costs less at '+first+(first===1?' visit.':' visits.');}
    else if(fee===0&&saving===0)crossing='Both options cost the same at every visit count.';
    else crossing='There is no positive visit count where the membership costs less.';
    const rows=[['Membership at '+visits+' visits',money(membership)],['Drop-ins at '+visits+' visits',money(dropins)],['Break-even check',crossing]];
    const label=gap>0?'Drop-ins save':gap<0?'Membership saves':'Same cost at this visit count';
    return {label,value:money(gap?Math.abs(gap):dropins),rows,note:'At '+visits+' visits this period, membership totals '+money(membership)+' and drop-ins total '+money(dropins)+'. '+crossing};
  }
  return {change,late,stub,pass,priceFormatter};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=DeskMath;
