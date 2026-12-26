"use strict";
function calculate(kind, n, months) {
  const dollars = v => (v < 0 ? "−$" : "$") + Math.abs(v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  const cash = x => Math.round((x + Number.EPSILON) * 100) / 100;
  const percent = x => x.toLocaleString("en-US",{maximumFractionDigits:1}) + "%";
  if (kind === "quote") {
    const hours=n.work+n.travel;
    if (!hours) return {error:"Add some on-site or off-site time to calculate an hourly amount."};
    const remaining=cash(n.price-n.cost), target=cash(n.cost+hours*n.target), difference=cash(target-n.price);
    return {headline:dollars(remaining/hours)+"/hour",lines:[dollars(remaining)+" left after direct costs across "+Number(hours.toFixed(2))+" total hours.","Quote needed for your target: "+dollars(target)+".",difference>0?"Your current quote is "+dollars(difference)+" below that amount.":difference<0?"Your current quote is "+dollars(-difference)+" above that amount.":"Your quote meets your target exactly."]};
  }
  if (kind === "booking") {
    if (n.missed>n.booked || n.refill>n.missed) return {error:"Missed slots cannot exceed original bookings. Refills cannot exceed missed slots."};
    const original=cash(n.missed*n.fee), recovered=cash(n.refill*n.replacement), gap=cash(original-recovered);
    return {headline:gap<0?dollars(-gap)+" above original":dollars(gap)+" revenue gap",lines:[n.missed+" of "+n.booked+" original slots fell through ("+percent(n.missed/n.booked*100)+").",n.refill+" refilled; "+(n.missed-n.refill)+" stayed empty.",dollars(recovered)+" in replacement bookings against "+dollars(original)+" originally booked."]};
  }
  if (kind === "shift") {
    if (n.ap>n.a || n.bp>n.b) return {error:"Premium hours must fit inside the corresponding shift’s paid hours."};
    const a=cash(n.a*n.base+n.ap*n.ar), b=cash(n.b*n.base+n.bp*n.br), delta=cash(a-b);
    const detail=(k,h,v)=>"Shift "+k+": "+dollars(v)+" total"+(h?" · "+dollars(v/h)+"/paid hour.":".");
    return {headline:delta===0?"Equal gross pay":(delta>0?"A":"B")+" pays "+dollars(Math.abs(delta))+" more",lines:[detail("A",n.a,a),detail("B",n.b,b),"Base pay applies to every paid hour. The premium is added only to eligible hours."]};
  }
  const byMonth=cash(n.monthly*months), delta=cash(byMonth-n.annual);
  const monthCents=Math.round(n.monthly*100), annualCents=Math.round(n.annual*100);
  const first=monthCents?Math.floor(annualCents/monthCents)+1:Infinity;
  const tie=monthCents && annualCents%monthCents===0?annualCents/monthCents:null;
  return {headline:delta===0?"Same cost":(delta>0?"Annual":"Monthly")+" saves "+dollars(Math.abs(delta)),lines:[months+" active months on monthly billing: "+dollars(byMonth)+". One annual charge: "+dollars(n.annual)+".",first<=12?"Annual first costs less at "+first+" active "+(first===1?"month.":"months."):"Annual never costs less within these 12 months.",tie!==null && tie<=12?"The prices tie at "+tie+" active "+(tie===1?"month.":"months."):"Comparison covers this one billing year."]};
}
function bindCalculator(){
  const form=document.querySelector("[data-calc]"); if(!form) return;
  const fields=[...form.querySelectorAll("input[type=number]")], result=document.querySelector("#amount"), lines=document.querySelector("#breakdown");
  if (form.dataset.calc === "quote" && new URLSearchParams(location.search).get("via") === "crew-guide") {
    const crewJob = {price: 580, cost: 85, work: 15, travel: 3, target: 36};
    fields.forEach(field => { field.value = crewJob[field.name]; });
    document.querySelectorAll("a[data-apple], a[href^='https://www.patreon.com/checkout/']").forEach(link => {
      const url = new URL(link.href);
      const key = link.hasAttribute("data-apple") ? "ct" : "utm_campaign";
      url.searchParams.set(key, "fw-crew-guide");
      link.href = url.href;
    });
  }
  function render(){
    const n={};
    const invalid=fields.find(field=>!field.validity.valid||!Number.isFinite(field.valueAsNumber));
    let answer;
    if(invalid) answer={error:"Enter a valid value for "+invalid.labels[0].textContent.trim()+"."};
    else {
      fields.forEach(field=>{n[field.name]=field.valueAsNumber;});
      answer=calculate(form.dataset.calc,n,form.querySelectorAll("input[type=checkbox]:checked").length);
    }
    result.textContent=answer.error?"Check your inputs":answer.headline;
    lines.replaceChildren(...(answer.error?[answer.error]:answer.lines).map(line=>{const p=document.createElement("p");p.textContent=line;return p;}));
  }
  form.addEventListener("submit",event=>event.preventDefault());
  form.addEventListener("input",render);
  form.querySelectorAll("[data-preset]").forEach(button=>button.addEventListener("click",()=>{
    const values=JSON.parse(button.dataset.preset);
    fields.forEach((field,i)=>{field.value=values[i]});render();
  }));
  render();
}
if(typeof document!=="undefined") bindCalculator();
if(typeof module!=="undefined") module.exports={calculate};
