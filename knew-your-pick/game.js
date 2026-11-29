"use strict";
(() => {
  const deck = JSON.parse(document.getElementById("deck").textContent);
  const stage = document.getElementById("stage");
  const page = new URL(location.href);
  const anchor = new URLSearchParams(page.hash.slice(1));
  const allowed = ["catalog","github","slowden","stillonline","share","reply","embed","blog","social","teacher"];
  const via = allowed.includes(page.searchParams.get("via")) ? page.searchParams.get("via") : "web";
  if (via !== "web") {
    document.querySelectorAll(".shelves a, .guide li a, header .brand").forEach(link => {
      const url = new URL(link.href);
      url.searchParams.set("via",via);
      link.href = url.href;
    });
  }
  const first = deck.find(card => card.id === page.searchParams.get("card")) || deck[0];
  const shuffled = deck.filter(card => card !== first);
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const rounds = [first, ...shuffled.slice(0, 2)];
  let turn = 0, score = 0, prediction, mode = "local", actual;
  const el = (tag, value, className) => {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    if (className) node.className = className;
    return node;
  };
  function button(label, run, cls = "button") {
    const b = el("button",label,cls);
    b.type = "button"; b.addEventListener("click",run); return b;
  }
  function ref(label, url, cls) {
    const a = el("a",label,cls);
    a.href = url;
    if (window.self !== window.top) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  }
  function cardUrl(source, extras = {}) {
    const link = new URL(rounds[turn].edition + ".html", document.querySelector('link[rel="canonical"]').href);
    link.searchParams.set("card",rounds[turn].id);
    link.searchParams.set("via",source);
    link.hash = new URLSearchParams(extras).toString();
    return link.href;
  }
  async function copy(value, label, output) {
    try {
      await navigator.clipboard.writeText(value);
      output.textContent = label;
    } catch {
      const field = el("textarea"); field.readOnly = true; field.value = value;
      field.setAttribute("aria-label","Copy this text");
      output.replaceChildren(field); field.focus(); field.select();
    }
  }
  function frame(kicker,title,description) {
    const status = el("div",undefined,"round-status");
    status.append(el("span",kicker),el("span",mode === "local" ? "Round " + (turn+1) + " of " + rounds.length : "Friend challenge"));
    const h = el("h2",title); h.tabIndex = -1;
    stage.replaceChildren(status,h);
    if (description) stage.append(el("p",description,"instruction"));
    h.focus({preventScroll:true});
  }
  function choices(yes) {
    const pair = el("div",undefined,"choices");
    ["a","b"].forEach((key,i) => {
      const b = button("",() => yes(key),"pick pick-" + key);
      b.append(el("span",i ? "B" : "A","letter"),el("span",rounds[turn][key]));
      pair.append(b);
    });
    stage.append(pair);
  }
  function guess() {
    const player = turn % 2 ? "Player two" : "Player one";
    frame("Predict",rounds[turn].prompt,player + ", which answer will the other person choose?");
    choices(key => { prediction = key; handoff(); });
  }
  function handoff() {
    frame("Pick saved","Hand over the phone.","Keep the prediction to yourself. The other player chooses next.");
    stage.append(button("I'm ready to choose",choose,"button primary"));
    const out = el("div",undefined,"notice"); out.setAttribute("role","status");
    stage.append(button("Or copy an invite link",() => copy(cardUrl("share",{guess:prediction}),"Invite copied. Send it to the other player to reveal the prediction.",out),"button quiet"),out);
  }
  function choose() {
    frame("Choose",rounds[turn].prompt,"Which would you actually pick? Your answer reveals the prediction.");
    choices(key => { actual = key; if (actual === prediction) score++; reveal(); });
  }
  function reveal() {
    const c = rounds[turn], same = actual === prediction;
    frame("The reveal",same ? "Called it." : "That was a surprise.",null);
    const ruled = el("dl",undefined,"recap");
    for (const [role,key] of [["Prediction",prediction],["Actual pick",actual]]) {
      ruled.append(el("dt",role),el("dd",c[key]));
    }
    stage.append(ruled,el("p",actual === "a" ? c.afterA : c.afterB,"insight"));
    const panel = el("aside",undefined,"app-offer");
    const link = new URL("https://apps.apple.com/app/id"+c.id);
    link.search = new URLSearchParams({pt:"129123876",ct:"kyp-"+via,mt:"8"}).toString();
    panel.append(el("p",c.brief),ref("Explore "+c.name.split(":")[0]+" on the App Store",link.href,"store"));
    const practice = {
      "6796729890":["Try your own job price","fixed-price-job-hourly-rate-calculator.html"],
      "6800187784":["Work out what a missed appointment cost","appointment-no-show-recovery-calculator.html"],
      "6798048163":["Compare two shifts with your actual hours","two-shift-differential-pay-calculator.html"],
      "6787559121":["Compare a monthly and annual subscription","seasonal-annual-vs-monthly-subscription-calculator.html"],
      "6794772046":["Build a short Mark 2 group discussion","mark-2-friends-mens-bible-study-guide.html"],
      "6819697945":["Race two marbles on different tracks","which-marble-wins-track-race.html"],
      "6824098747":["Hear eight real-life changes of plan","changed-message/"]
    }[c.id];
    if (practice) {
      const row = el("p");
      row.append(ref(practice[0],"https://funappsworld.github.io/pocket-field-tools/"+practice[1]+"?via=game"));
      panel.append(row);
    }
    stage.append(panel);
    const actions = el("div",undefined,"actions");
    if (mode === "local" && turn+1 < rounds.length) {
      actions.append(button("Swap roles · next round",() => {turn++; guess();},"button primary"));
    } else if (mode === "local") {
      const total = el("strong",score+" of "+rounds.length+" predictions matched.","total");
      const newSet = new URL(document.querySelector('link[rel="canonical"]').href);
      newSet.searchParams.set("card",shuffled[2]?.id || shuffled[0]?.id || deck[0].id);
      newSet.searchParams.set("via",via);
      actions.append(total,ref("Start another set",newSet.href,"button primary"));
    } else {
      actions.append(ref("Play a three-round set",new URL(c.edition+".html",document.querySelector('link[rel="canonical"]').href).href,"button primary"));
    }
    const output=el("div",undefined,"notice"); output.setAttribute("role","status");
    actions.append(button("Copy this result",() => copy(cardUrl("reply",{guess:prediction,pick:actual}),"Result link copied. Anyone with it can see both picks.",output),"button quiet"));
    stage.append(actions,output);
  }
  const entry = deck.find(c=>c.id === page.searchParams.get("card"));
  const validKey = x => x === "a" || x === "b";
  if (page.searchParams.get("embed")==="1") document.body.classList.add("compact");
  if (entry && validKey(anchor.get("guess"))) {
    prediction = anchor.get("guess"); mode = "challenge";
    if (validKey(anchor.get("pick"))) { actual = anchor.get("pick"); reveal(); }
    else choose();
  } else guess();
  const share = document.getElementById("embed-copy");
  if (share) share.addEventListener("click",() => {
    const url = new URL(document.querySelector('link[rel="canonical"]').href);
    url.searchParams.set("via","embed"); url.searchParams.set("embed","1");
    const snippet = '<iframe title="Knew Your Pick two-player game" src="'+url.href.replaceAll("&","&amp;")+'" width="100%" height="780" loading="lazy" style="border:0"></iframe>';
    copy(snippet,"Embed code copied.",document.getElementById("embed-status"));
  });
})();
