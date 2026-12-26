(() => {
  "use strict";
  const query = new URLSearchParams(location.search);
  const sources = { friend: "pair-friend-round", profile: "hc-profile", bookmarks: "hc-bookmarks", ghdirectory: "hc-gh-directory", release: "hc-release", partner: "hc-partner", classroom: "hc-lesson", lesson: "hc-lesson", embed: "hc-embed", slowden: "hc-arcade" };
  let source = query.get("via");
  if (source === "embed" && query.get("utm_source") === "slowden") source = "slowden";
  if (document.body.dataset.lesson === "yes") source = "lesson";
  if (source && Object.hasOwn(sources, source)) {
    for (const link of document.querySelectorAll("a[data-internal]")) {
      const url = new URL(link.href);
      url.searchParams.set("via", source);
      link.href = url.href;
    }
  }
  const station = document.querySelector("#round");
  if (!station) return;
  const $ = id => document.getElementById(id);
  const info = JSON.parse($("round-data").textContent);
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const isLesson = document.body.dataset.lesson === "yes";
  if (query.get("embed") === "1") document.body.classList.add("embedded");
  const campaign = Object.hasOwn(sources, source) ? sources[source] : "hc-play";
  for (const link of document.querySelectorAll("[data-store]")) {
    const url = new URL(link.href);
    url.searchParams.set("ct", campaign);
    link.href = url.href;
  }
  let lms = null;
  if (isLesson) {
    try {
      let frame = window;
      for (let i = 0; i < 12; i++) {
        if (frame.API) { lms = frame.API; break; }
        if (frame.parent === frame) break;
        frame = frame.parent;
      }
      if (!lms && window.opener) lms = window.opener.API;
      if (lms && String(lms.LMSInitialize("")) === "true") {
        if (["not attempted", ""].includes(lms.LMSGetValue("cmi.core.lesson_status"))) {
          lms.LMSSetValue("cmi.core.lesson_status", "incomplete");
          lms.LMSCommit("");
        }
        window.addEventListener("pagehide", () => { lms.LMSFinish(""); }, { once:true });
      } else lms = null;
    } catch { lms = null; }
  }
  const phases = ["start", "card", "pass", "compare", "solved"];
  let activeRole = "a";
  let activePhase = "start";
  function closeShare() {
    $("manual-link").hidden = true;
    $("copy-note").textContent = "";
  }
  function phase(name, focus = true) {
    activePhase = name;
    closeShare();
    for (const key of phases) $(key).hidden = key !== name;
    if (focus) $(name).querySelector("h2").focus();
  }
  function showRole(role, focus = true) {
    activeRole = role;
    const label = role.toUpperCase();
    $("card-heading").textContent = "Your clue · Card " + label;
    $("clue").textContent = info[role];
    $("role-paper").classList.toggle("b", role === "b");
    $("share-partner").textContent = "Send card " + (role === "a" ? "B" : "A");
    phase("card", focus);
  }
  function tagged(params) {
    const url = new URL(canonical);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    return url.href;
  }
  async function share(text, title, native = false) {
    if (native && navigator.share) {
      try { await navigator.share({ title, url:text }); return; }
      catch (err) { if (err.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(text);
      $("copy-note").textContent = native ? "Partner link copied." : "Embed code copied.";
    } catch {
      $("manual-label").textContent = native ? "Copy this partner link" : "Copy this embed code";
      $("manual-link").hidden = false;
      $("manual-value").value = text;
      $("manual-value").focus();
      $("manual-value").select();
    }
  }
  for (const b of document.querySelectorAll("[data-card]")) b.addEventListener("click", () => showRole(b.dataset.card));
  $("share-partner").addEventListener("click", () => {
    const other = activeRole === "a" ? "b" : "a";
    share(tagged({ card:other, via:"partner" }),info.title + " · Card " + other.toUpperCase(),true);
  });
  $("pass-phone").addEventListener("click", () => {
    $("pass-heading").textContent = "Pass the phone to player " + (activeRole === "a" ? "B" : "A") + ".";
    phase("pass");
  });
  $("open-other").addEventListener("click", () => showRole(activeRole === "a" ? "b" : "a"));
  $("compare-now").addEventListener("click", () => { $("feedback").textContent = ""; phase("compare"); });
  $("recheck").addEventListener("click", () => showRole(activeRole));
  for (const choice of document.querySelectorAll("[data-answer]")) {
    choice.addEventListener("click", () => {
      if (activePhase !== "compare") return;
      if (Number(choice.dataset.answer) !== 0) {
        $("feedback").textContent = "One detail still conflicts. Read each card aloud and try again.";
        return;
      }
      if (lms) {
        try { lms.LMSSetValue("cmi.core.lesson_status", "completed"); lms.LMSCommit(""); } catch {}
      }
      phase("solved");
    });
  }
  $("again").addEventListener("click", () => phase("start"));
  const embed = $("copy-embed");
  if (embed) embed.addEventListener("click", () => share('<iframe src="' + tagged({embed:"1",via:"embed"}).replaceAll("&","&amp;") + '" title="' + info.title.replaceAll('"',"&quot;") + '" width="100%" height="780" loading="lazy"></iframe>',info.title));

  // A finished pair can pass along a fresh round without revealing either clue.
  const sourceStore = $("solved").querySelector("a[data-store]");
  if (sourceStore && !isLesson) {
    const idMatch = new URL(sourceStore.href).pathname.match(/id(\d+)\/?$/);
    const appNames = {"6830919010":"AheadSignal: Parking Timer","6830901901":"Blip: Family Time Zone Clock","6832183767":"GrimeBloom: Island Songs","6825758988":"Gecko Gulp: Eat & Grow","6826941663":"VerseInView: Bible Atlas","6819138224":"Leaveword: Hiking Trip Planner","6819705249":"MazeFang: Gate Logic Puzzle","6830896466":"DozeFold: Fall Back Asleep","6826415429":"DinnerHandy: Easy Dinner Ideas","6826991814":"Moteparade","6824098747":"EchoMallow: English Listening","6823844166":"Oopsville: Big Consequences","6821770165":"Scrollway: Bible Study Game","6823566932":"Puffgrove: Grove Creatures","6829816144":"Sumthread: Number Path Puzzle","6829238551":"Number Puzzles: Sumbriska","6820304462":"Wayfold: Understand the Bible","6820775927":"Lampstep: Bible for Real Life","6819697945":"RushOrb: Storm Atlas","6817125699":"Number Beasts: Bond Lab","6806044403":"Asterfold: Sunset Planner","6818795908":"PastRush: History Detective","6819135509":"Body Unpacked: Health Atlas","6820106548":"RoomMend: Safer Home Plans","6820778195":"Ninefruit: Fruit of the Spirit","6814637835":"My Midlife Story: Menopause","6808798253":"Cognilo: Brain Training Games","6800233450":"Sturdy: Strength on GLP-1","6806461390":"SecondYes: Second Date Planner","6806471522":"Dropkin: Water Reminder","6800187784":"BookingSolved: Client Booking","6796729890":"ScopeBid: Estimate & Invoice","6798048163":"EarnCheck: Shift & Pay Tracker","6796910918":"DoseBeacon: Pill Reminder","6796299594":"Sleepward: Bedtime Routine","6795311726":"Attention Age: Focus Test","6795713307":"SkillArena: Focus Training","6794488304":"Now: ADHD Task Starter","6795610975":"FocusPass: App Blocker","6794421070":"UnFight: Couples & Marriage","6794772046":"FORGED: Daily Bible for Men","6792827344":"Dear You: Daily Letters","6792393696":"Time Debt: Screen Time Limit","6792019825":"Family Ready: Emergency Plan","6787609925":"Cash Empire Clicker","6787641780":"Fluxo: Gravity Runner","6788619891":"Brainy Bucks: Math & Reading","6787559121":"MoneyShield: Sub Tracker","6787461078":"CraveBreaker: Quit Vaping"};
    const appName = idMatch && appNames[idMatch[1]];
    if (appName) {
      const shareRound = document.createElement("button");
      shareRound.type = "button";
      shareRound.textContent = "Send this round and app to a friend";
      const panel = document.createElement("div");
      panel.className = "actions";
      const status = document.createElement("p");
      status.setAttribute("role", "status");
      const manual = document.createElement("textarea");
      manual.hidden = true;
      manual.readOnly = true;
      manual.rows = 5;
      manual.style.width = "100%";
      manual.setAttribute("aria-label","Recommendation to copy");
      const url = new URL("https://apps.apple.com/app/id" + idMatch[1]);
      for (const [k,v] of [["pt","129123876"],["ct","pair-friend-app"],["mt","8"]]) url.searchParams.set(k,v);
      const message = info.title + " — a two-person puzzle. Open different clue cards and solve it together.\n" +
        tagged({via:"friend"}) + "\n\nThe companion iPhone app is " + appName + ".\n" + url.href;
      shareRound.addEventListener("click",async () => {
        manual.hidden = true;
        status.textContent = "";
        if (typeof navigator.share === "function") {
          try { await navigator.share({title:info.title,text:message}); return; }
          catch (err) { if (err.name === "AbortError") return; }
        }
        try {
          await navigator.clipboard.writeText(message);
          status.textContent = "Copied the round and app links. Paste them into your message.";
        } catch {
          manual.hidden = false;
          manual.value = message;
          manual.focus();
          manual.select();
          status.textContent = "Copy the selected message to share both links.";
        }
      });
      panel.append(shareRound);
      $("solved").append(panel, status, manual);
    }
  }

  const role = query.get("card");
  if (role === "a" || role === "b") showRole(role, false);
})();
