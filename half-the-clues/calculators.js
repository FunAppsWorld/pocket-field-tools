(() => {
  "use strict";
  const form = document.querySelector("#calculator");
  if (!form) return;
  const result = document.querySelector("#result-fields");
  const live = document.querySelector("#result-heading");
  const status = document.querySelector("#calc-status");
  const copy = document.querySelector("#copy-result");
  const manual = document.querySelector("#manual-result");
  const values = () => Object.fromEntries(new FormData(form));
  const cash = v => "$" + v.toLocaleString("en-US", {minimumFractionDigits:2,maximumFractionDigits:2});
  const duration = n => Math.floor(n / 60) + "h " + String(n % 60).padStart(2,"0") + "m";
  const clock = v => { const [h,m]=v.split(":").map(Number); return h*60+m; };
  function shift(v) {
    const a=clock(v.start1), b=clock(v.end1), c=clock(v.start2), d=clock(v.end2);
    if (a===b || c===d) throw Error("Give each block a different start and end time.");
    const end1=b+(b<a?1440:0);
    const start2=c+Number(v.day2)*1440;
    const end2=d+Number(v.day2)*1440+(d<c?1440:0);
    if (start2<end1) throw Error("The second block starts before the first one ends. Check its start day and times.");
    const paid=end1-a+end2-start2;
    const span=end2-a, gross=paid/60*Number(v.rate);
    return {
      title:duration(paid)+" of work across "+duration(span),
      lines:[["Unpaid gap",duration(start2-end1)],["Paid decimal hours",(paid/60).toFixed(2)],["Straight-time gross pay",cash(gross)],["Gross pay per hour from first start to last finish",cash(gross/(span/60))]],
      note:"Both blocks use your entered rate. The full gap is unpaid. Separate breaks within blocks, commutes, clock changes, premiums, overtime and deductions are excluded."
    };
  }
  function refund(v) {
    const value=Number(v.value), fee=Number(v.fee)/100, travel=Number(v.travel);
    const time=Number(v.minutes)/60*Number(v.hour);
    const feeAmount=Math.round(value*fee*100)/100;
    const refund=value-feeAmount, cashBack=refund-travel, net=cashBack-time;
    const threshold=fee===1?"No refund at a 100% fee":cash(Math.ceil((travel+time)/(1-fee)*100-1e-7)/100);
    return {title:cash(Math.abs(net))+(net>=0?" left after the return trip":" more in costs than the refund"),
      lines:[["Restocking fee",cash(feeAmount)],["Refund before trip costs",cash(refund)],["Cash recovered after travel",cash(cashBack)],["Value assigned to your time",cash(time)],["Approximate merchandise value to break even",threshold]],
      note:"Use the eligible return value and fee quoted by your supplier. This estimate leaves out tax adjustments, possible future use of the materials and other charges."
    };
  }
  let summary="";
  function update() {
    result.replaceChildren(); manual.hidden=true; status.textContent=""; summary=""; copy.disabled=true;
    if (!form.checkValidity()) {live.textContent="Check the highlighted inputs to see your result."; return;}
    try {
      const out=form.dataset.kind==="shift"?shift(values()):refund(values());
      live.textContent=out.title;
      for(const [label,value] of out.lines){
        const dt=document.createElement("dt"),dd=document.createElement("dd");
        dt.textContent=label; dd.textContent=value; result.append(dt,dd);
      }
      document.querySelector("#calc-note").textContent=out.note;
      summary=[out.title,...out.lines.map(([k,v])=>k+" - "+v),out.note].join("\n");copy.disabled=false;
    } catch(err) {live.textContent=err.message;}
  }
  form.addEventListener("input",update);
  form.addEventListener("submit",e=>{e.preventDefault();update();live.focus();});
  copy.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(summary);status.textContent="Result copied.";}
    catch{manual.hidden=false;manual.value=summary;manual.focus();manual.select();status.textContent="Select and copy the result below.";}
  });
  update();
})();
