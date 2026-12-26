(() => {
  "use strict";
  const allowed = new Set(["web","share","classroom","anki","quizlet","canvas","catalog","profile","blog","directory","education","social"]);
  const requestSource = new URLSearchParams(location.search).get("via");
  const source = allowed.has(requestSource) ? requestSource : "web";

  function track(card, completed) {
    card.querySelectorAll("[data-store]").forEach(link => {
      const u = new URL(link.href);
      u.searchParams.set("ct", ["er",card.dataset.kind,completed ? "done" : "open",source].join("-"));
      link.href = u.href;
    });
    if (completed) card.querySelector(".follow").open = true;
  }
  async function copy(text, feedback, success) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("aria-label","Select and copy the text");
      feedback.replaceChildren(area);
      area.focus(); area.select();
      try { ok = document.execCommand("copy"); } catch {}
      if (!ok) return false;
    }
    feedback.textContent = success;
    return true;
  }
  for (const card of document.querySelectorAll(".card")) {
    track(card, false);
    const msg = card.querySelector("[data-feedback]");
    const draft = card.querySelector("[data-pattern]");
    if (draft) {
      const fields = [...card.querySelectorAll(".fields input")];
      const refresh = () => {
        draft.textContent = draft.dataset.pattern.replace(/\{(\d+)\}/g, (_, index) => {
          const field = fields[Number(index)-1];
          return field.value.trim() || "[" + field.parentElement.firstChild.textContent + "]";
        });
        msg.textContent = "";
      };
      fields.forEach(field => field.addEventListener("input", refresh));
      card.querySelector("[data-copydraft]").onclick = async () => {
        if (await copy(draft.textContent, msg, "Draft copied.")) track(card, true);
      };
    }
    if (card.dataset.kind === "check") {
      const boxes = [...card.querySelectorAll("input[type=checkbox]")];
      const progress = card.querySelector("[data-progress]");
      const update = () => {
        const n = boxes.filter(x => x.checked).length;
        progress.textContent = n + " of " + boxes.length + " complete";
        if (n === boxes.length) {msg.textContent = "Checklist complete.";track(card, true);}
        else {msg.textContent = "";track(card, false);}
      };
      boxes.forEach(box => box.addEventListener("change", update));
      card.querySelector("[data-copycheck]").onclick = () => copy(boxes.map(b => (b.checked ? "[x] " : "[ ] ") + b.parentElement.textContent.trim()).join("\n"), msg, "Checklist copied.");
    }
    if (card.dataset.kind === "order") {
      const fields = [...card.querySelectorAll("[data-rank]")];
      const explain = card.querySelector(".solution");
      fields.forEach(field => field.onchange = () => {msg.textContent = "";explain.hidden = true;track(card,false);});
      card.querySelector("[data-gradeorder]").onclick = () => {
        if (fields.some(field => !field.value)) {msg.textContent = "Choose a position for every step.";return;}
        if (new Set(fields.map(f => f.value)).size !== fields.length) {msg.textContent = "Use each position once.";return;}
        const correct = fields.filter(f => f.value === f.dataset.rank).length;
        const solved = correct === fields.length;
        msg.textContent = solved ? "That sequence fits." : correct + " of " + fields.length + " steps are in position. Try again.";
        explain.hidden = !solved;
        track(card, solved);
      };
    }
    for (const b of card.querySelectorAll("[data-pick]")) {
      b.setAttribute("aria-pressed","false");
      b.onclick = () => {
        const correct = b.dataset.pick === "0";
        card.querySelectorAll("[data-pick]").forEach(x => x.setAttribute("aria-pressed",String(x===b)));
        msg.textContent = (correct ? "Yes. " : "Try another answer. ") + b.dataset.explain;
        track(card,correct);
      };
    }
    const sharing = card.querySelector("[data-copylink]");
    sharing.onclick = async event => {
      event.preventDefault();
      await copy(sharing.href, msg, "Activity link copied. Your entries stay on this page.");
    };
  }
  if (source !== "web") {
    for (const link of document.querySelectorAll('a[href]')) {
      const raw = link.getAttribute("href");
      if (raw.startsWith("#") || link.hasAttribute("download") || link.hasAttribute("data-copylink") || link.hasAttribute("data-store")) continue;
      const url = new URL(raw,location.href);
      if (url.origin===location.origin && url.pathname.startsWith("/pocket-field-tools/rehearsals/") && url.pathname.endsWith(".html") && !url.searchParams.has("via")) {
        url.searchParams.set("via",source);link.href=url.href;
      }
    }
  }
  const find = document.getElementById("find");
  if (find) {
    const group = document.getElementById("group"), kind = document.getElementById("kind"), count = document.getElementById("found");
    const list = [...document.querySelectorAll("[data-item]")],sections=[...document.querySelectorAll(".topic")];
    const filter = () => {
      const words = find.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let n = 0;
      for (const li of list) {
        const text=li.innerText || li.textContent;
        li.hidden = !(words.every(word => text.toLowerCase().includes(word)) && (!group.value || group.value===li.dataset.group) && (!kind.value || kind.value===li.dataset.type));
        if (!li.hidden) n++;
      }
      sections.forEach(s => s.hidden = !s.querySelector("li:not([hidden])"));
      count.textContent=n ? n+" "+(n===1?"activity":"activities") : "No matches. Try another word or choose All topics.";
    };
    find.addEventListener("input",filter);group.onchange=filter;kind.onchange=filter;
  }
})();
