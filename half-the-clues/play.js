(() => {
  "use strict";
  const query = new URLSearchParams(location.search);
  const sources = { profile: "hc-profile", partner: "hc-partner", classroom: "hc-lesson", lesson: "hc-lesson", embed: "hc-embed", slowden: "hc-arcade" };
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
    $("card-heading").textContent = "Your clue � Card " + label;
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
    share(tagged({ card:other, via:"partner" }),info.title + " � Card " + other.toUpperCase(),true);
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
  const role = query.get("card");
  if (role === "a" || role === "b") showRole(role, false);
})();
