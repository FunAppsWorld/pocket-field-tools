"use strict";

const current = new URL(location.href);
const sources = new Set(["embed", "feed", "share", "slowden", "techtools", "blog", "teach", "directory", "pin", "bluesky", "roundbell", "wix", "consultation", "prim76", "guide"]);
const source = current.searchParams.get("via");
const isEmbed = current.searchParams.get("view") === "embed";
const number = new Intl.NumberFormat("fr-CA", { maximumFractionDigits: 2 });

function create(tag, text = "", attrs = {}) {
  const element = document.createElement(tag);
  element.textContent = text;
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  return element;
}

async function copy(text, status) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Lien copi\u00e9.";
  } catch {
    const fallback = create("input", "", { "aria-label": "S\u00e9lectionnez et copiez ce lien", readonly: "" });
    fallback.value = text;
    status.replaceChildren(fallback);
    fallback.select();
  }
}

function evaluate(formula, values) {
  const value = token => values[Number(token)] ?? Number(token);
  const product = part => {
    const tokens = part.split(/([*/])/);
    let result = value(tokens[0]);
    for (let i = 1; i < tokens.length; i += 2) {
      const right = value(tokens[i + 1]);
      result = tokens[i] === "*" ? result * right : result / right;
    }
    return result;
  };
  const terms = formula.split(/([+-])/);
  let result = product(terms[0]);
  for (let i = 1; i < terms.length; i += 2) {
    const right = product(terms[i + 1]);
    result = terms[i] === "+" ? result + right : result - right;
  }
  return result;
}

function calculator(row, mount, show) {
  const form = create("form");
  const grid = create("div", "", { class: "fields" });
  const fields = row.entries.map(spec => {
    const [name, initial, min, max] = spec.split(":");
    const label = create("label", name);
    const field = create("input", "", { type: "number", step: "any", required: "", min, max, value: initial });
    label.append(field);
    grid.append(label);
    return field;
  });
  const submit = create("button", "Comparer les deux", { type: "submit", class: "primary" });
  form.append(grid, submit);
  mount.append(form);
  const compare = () => {
    const values = fields.map(field => field.valueAsNumber);
    const results = row.equations.map(equation => evaluate(equation, values));
    if (results.some(result => !Number.isFinite(result))) return;
    const explanations = row.rule.split("; ").map((line, i) => {
      const result = results[i];
      const amount = number.format(result);
      if (!line.includes("$%s")) return line.replace("%s", amount);
      const money = result < 0 ? `-$${number.format(Math.abs(result))}` : `$${amount}`;
      return line.replace("$%s", () => money);
    });
    show("Vos deux r\u00e9sultats", explanations);
  };
  form.addEventListener("submit", event => {
    event.preventDefault();
    compare();
  });
}

let audio;
async function playNotes(notes) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return false;
  audio ||= new Audio();
  await audio.resume();
  const start = audio.currentTime + .05;
  notes.forEach((note, i) => {
    const onset = start + i * .42;
    const tone = audio.createOscillator();
    const envelope = audio.createGain();
    tone.type = "triangle";
    tone.frequency.value = 440 * 2 ** ((note - 69) / 12);
    envelope.gain.setValueAtTime(.0001, onset);
    envelope.gain.exponentialRampToValueAtTime(.16, onset + .035);
    envelope.gain.exponentialRampToValueAtTime(.0001, onset + .35);
    tone.connect(envelope).connect(audio.destination);
    tone.start(onset);
    tone.stop(onset + .36);
  });
  return true;
}

function choice(row, mount, show) {
  let options = row.entries;
  if (row.type === "audio" || row.type === "speech") {
    const actions = create("div", "", { class: "actions" });
    const status = create("p", "Le son d\u00e9marre lorsque vous appuyez.", { class: "action-status", role: "status" });
    if (row.type === "audio") {
      const samples = row.entries.map(entry => entry.split(":"));
      options = samples.map(([name]) => name);
      for (const [name, notes] of samples) {
        const button = create("button", "Lire " + name, { type: "button" });
        button.addEventListener("click", async () => {
          try {
            status.textContent = await playNotes(notes.split(",").map(Number)) ? `Lecture en cours. ${name}.` : "Le son est indisponible dans ce navigateur.";
          } catch { status.textContent = "Le son est indisponible dans ce navigateur."; }
        });
        actions.append(button);
      }
    } else {
      const button = create("button", "\u00c9couter la commande", { type: "button" });
      button.addEventListener("click", () => {
        if (!("speechSynthesis" in window)) {
          status.textContent = "La lecture audio est indisponible. Le texte figure dans la r\u00e9ponse.";
          return;
        }
        const message = new SpeechSynthesisUtterance(row.transcript);
        message.lang = "en-US";
        message.rate = .91;
        message.onerror = () => { status.textContent = "La lecture audio est indisponible. Le texte figure dans la r\u00e9ponse."; };
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(message);
        status.textContent = "Lecture de la commande en cours.";
      });
      actions.append(button);
    }
    mount.append(actions, status);
  }
  const choices = create("div", "", { class: "choices", role: "group", "aria-label": "Choisir votre r\u00e9ponse" });
  const answer = Number(row.rule);
  options.forEach((option, index) => {
    const label = row.type === "audio" ? "Choisir " + option : option;
    const button = create("button", label, { type: "button", "aria-pressed": "false" });
    button.addEventListener("click", () => {
      for (const peer of choices.children) {
        peer.classList.toggle("selected", peer === button);
        peer.setAttribute("aria-pressed", String(peer === button));
      }
      const title = index === answer ? "Bonne r\u00e9ponse." : `La bonne r\u00e9ponse est ${options[answer]}.`;
      show(title, [row.explanation]);
    });
    choices.append(button);
  });
  mount.append(choices);
}

function sequence(row, mount, show) {
  const actions = create("div", "", { class: "choices", role: "group", "aria-label": "Mettre en ordre" });
  const picked = create("ol", "", { class: "step-list", "aria-label": "Votre ordre", "aria-live": "polite" });
  const reset = create("button", "Recommencer", { type: "button" });
  const selected = [];
  row.entries.forEach((entry, index) => {
    const button = create("button", entry, { type: "button" });
    button.addEventListener("click", () => {
      button.disabled = true;
      button.classList.add("selected");
      selected.push(index);
      picked.append(create("li", entry));
      if (selected.length === row.entries.length) {
        const title = selected.join(",") === row.rule ? "C\u2019est le bon ordre." : "Essayez un autre ordre.";
        show(title, [row.explanation]);
        reset.focus();
        return;
      }
      actions.querySelector("button:not(:disabled)")?.focus();
    });
    actions.append(button);
  });
  reset.addEventListener("click", () => {
    selected.length = 0;
    picked.replaceChildren();
    for (const button of actions.children) {
      button.classList.remove("selected");
      button.disabled = false;
    }
    show();
    actions.querySelector("button").focus();
  });
  mount.append(actions, picked, reset);
}

function routedUrl(url, via, embed = false) {
  const tagged = new URL(url);
  tagged.searchParams.set("via", via);
  tagged.searchParams.set("store", requestedCountry());
  if (embed) tagged.searchParams.set("view", "embed");
  return tagged;
}

// Public Apple storefront records checked on 30 November 2026.
const europeanApps = {
  "6787461078": {"slug":{"fr":"cravebreaker-quit-vaping","be":"cravebreaker-quit-vaping","ch":"cravebreaker-quit-vaping"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6787559121": {"slug":{"fr":"moneyshield-sub-tracker","be":"moneyshield-sub-tracker","ch":"moneyshield-sub-tracker"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6787609925": {"slug":{"fr":"cash-empire-clicker","be":"cash-empire-clicker","ch":"cash-empire-clicker"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6787641780": {"slug":{"fr":"fluxo-gravity-runner","be":"fluxo-gravity-runner","ch":"fluxo-gravity-runner"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6788619891": {"slug":{"fr":"brainy-bucks-math-reading","be":"brainy-bucks-math-reading","ch":"brainy-bucks-math-reading"},"price":{"fr":2.99,"be":2.99,"ch":3.0},"fr":false},
  "6792019825": {"slug":{"fr":"family-ready-emergency-plan","be":"family-ready-emergency-plan","ch":"family-ready-emergency-plan"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6792393696": {"slug":{"fr":"time-debt-screen-time-limit","be":"time-debt-phone-screen-limit","ch":"time-debt-screen-time-limit"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6792827344": {"slug":{"fr":"dear-you-daily-letters","be":"dear-you-letters-to-yourself","ch":"dear-you-daily-letters"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6794421070": {"slug":{"fr":"unfight-couples-marriage","be":"unfight-couples-marriage","ch":"unfight-couples-marriage"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6794488304": {"slug":{"fr":"now-adhd-task-starter","be":"now-adhd-task-starter","ch":"now-adhd-task-starter"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6794772046": {"slug":{"fr":"forged-daily-bible-for-men","be":"forged-daily-bible-for-men","ch":"forged-daily-bible-for-men"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6795311726": {"slug":{"fr":"attention-age-focus-test","be":"attention-age-focus-test","ch":"attention-age-focus-test"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6795610975": {"slug":{"fr":"focuspass-bloqueur-dapps","be":"focuspass-app-blocker","ch":"focuspass-app-blocker"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6795713307": {"slug":{"fr":"skillarena-focus-training","be":"skillarena-focus-training","ch":"skillarena-focus-training"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6796299594": {"slug":{"fr":"sleepward-bedtime-routine","be":"sleepward-bedtime-routine","ch":"sleepward-bedtime-routine"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6796729890": {"slug":{"fr":"scopebid-estimate-invoice","be":"scopebid-quote-invoice","ch":"scopebid-estimate-invoice"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6796910918": {"slug":{"fr":"dosebeacon-pill-reminder","be":"dosebeacon-pill-reminder","ch":"dosebeacon-pill-reminder"},"price":{"fr":2.99,"be":2.99,"ch":3.0},"fr":false},
  "6798048163": {"slug":{"fr":"earncheck-shift-pay-tracker","be":"earncheck-shift-pay-tracker","ch":"earncheck-shift-pay-tracker"},"price":{"fr":2.99,"be":2.99,"ch":3.0},"fr":false},
  "6800187784": {"slug":{"fr":"bookingsolved-client-booking","be":"bookingsolved-client-booking","ch":"bookingsolved-client-booking"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6800233450": {"slug":{"fr":"sturdy-strength-on-glp-1","be":"sturdy-strength-on-glp-1","ch":"sturdy-strength-on-glp-1"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6806044403": {"slug":{"fr":"asterfold-sunset-planner","be":"asterfold-sunset-planner","ch":"asterfold-sunset-planner"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6806461390": {"slug":{"fr":"secondyes-second-date-planner","be":"secondyes-second-date-planner","ch":"secondyes-second-date-planner"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6806471522": {"slug":{"fr":"dropkin-water-reminder","be":"dropkin-water-reminder","ch":"dropkin-water-reminder"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6808798253": {"slug":{"fr":"cognilo-brain-training-games","be":"cognilo-brain-training-games","ch":"cognilo-brain-training-games"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6814637835": {"slug":{"fr":"my-midlife-story-menopause","be":"my-midlife-story-menopause","ch":"my-midlife-story-menopause"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6817125699": {"slug":{"fr":"number-beasts-bond-lab","be":"number-beasts-bond-lab","ch":"number-beasts-bond-lab"},"price":{"fr":2.99,"be":2.99,"ch":3.0},"fr":false},
  "6818795908": {"slug":{"fr":"pastrush-history-detective","be":"pastrush-history-detective","ch":"pastrush-history-detective"},"price":{"fr":2.99,"be":2.99,"ch":3.0},"fr":false},
  "6819135509": {"slug":{"fr":"body-unpacked-health-atlas","be":"body-unpacked-health-atlas","ch":"body-unpacked-health-atlas"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6819138224": {"slug":{"fr":"leaveword-hiking-trip-planner","be":"leaveword-hiking-trip-planner","ch":"leaveword-hiking-trip-planner"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6819697945": {"slug":{"fr":"rushorb-storm-atlas","be":"rushorb-storm-atlas","ch":"rushorb-storm-atlas"},"price":{"fr":2.99,"be":2.99,"ch":3.0},"fr":false},
  "6819705249": {"slug":{"fr":"mazefang-gate-logic-puzzle","be":"mazefang-gate-logic-puzzle","ch":"mazefang-gate-logic-puzzle"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6820106548": {"slug":{"fr":"roommend-safer-home-plans","be":"roommend-safer-home-plans","ch":"roommend-safer-home-plans"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6820304462": {"slug":{"fr":"wayfold-understand-the-bible","be":"wayfold-understand-the-bible","ch":"wayfold-understand-the-bible"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6820775927": {"slug":{"fr":"lampstep-bible-for-real-life","be":"lampstep-bible-for-real-life","ch":"lampstep-bible-for-real-life"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6820778195": {"slug":{"fr":"ninefruit-fruit-of-the-spirit","be":"ninefruit-fruit-of-the-spirit","ch":"ninefruit-fruit-of-the-spirit"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6821770165": {"slug":{"fr":"scrollway-bible-study-game","be":"scrollway-bible-study-game","ch":"scrollway-bible-study-game"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6823566932": {"slug":{"fr":"puffgrove-grove-creatures","be":"puffgrove-grove-creatures","ch":"puffgrove-grove-creatures"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6823844166": {"slug":{"fr":"oopsville-big-consequences","be":"oopsville-big-consequences","ch":"oopsville-big-consequences"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6824098747": {"slug":{"fr":"echomallow-english-listening","be":"echomallow-english-listening","ch":"echomallow-english-listening"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6825758988": {"slug":{"fr":"gecko-gulp-eat-grow","be":"gecko-gulp-eat-grow","ch":"gecko-gulp-eat-grow"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6826415429": {"slug":{"fr":"dinnerhandy-easy-dinner-ideas","be":"dinnerhandy-easy-dinner-ideas","ch":"dinnerhandy-easy-dinner-ideas"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6826941663": {"slug":{"fr":"verseinview-bible-atlas","be":"verseinview-bible-atlas","ch":"verseinview-bible-atlas"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6826991814": {"slug":{"fr":"moteparade","be":"moteparade","ch":"moteparade"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6829238551": {"slug":{"fr":"number-puzzles-sumbriska","be":"number-puzzles-sumbriska","ch":"number-puzzles-sumbriska"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6829816144": {"slug":{"fr":"sumthread-number-path-puzzle","be":"sumthread-number-path-puzzle","ch":"sumthread-number-path-puzzle"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6830896466": {"slug":{"fr":"dozefold-fall-back-asleep","be":"dozefold-fall-back-asleep","ch":"dozefold-fall-back-asleep"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6830901901": {"slug":{"fr":"blip-family-time-zone-clock","be":"blip-family-time-zone-clock","ch":"blip-family-time-zone-clock"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false},
  "6830919010": {"slug":{"fr":"aheadsignal-stationnement","be":"aheadsignal-parking-timer","ch":"aheadsignal-parking-timer"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":true},
  "6832183767": {"slug":{"fr":"grimebloom-island-songs","be":"grimebloom-island-songs","ch":"grimebloom-island-songs"},"price":{"fr":0.0,"be":0.0,"ch":0.0},"fr":false}
};

const countries = {ca: "Canada", us: "États-Unis", fr: "France", be: "Belgique", ch: "Suisse"};
function requestedCountry() {
  const selected = current.searchParams.get("store");
  if (Object.hasOwn(countries, selected)) return selected;
  const language = navigator.language.toLowerCase();
  return ({"fr-fr": "fr", "fr-be": "be", "fr-ch": "ch"})[language] || "ca";
}

function carryCountry(country) {
  for (const link of document.querySelectorAll("a[href]")) {
    const url = new URL(link.href, current);
    if (url.origin !== current.origin || !url.pathname.includes("/petits-defis/")) continue;
    if (!url.pathname.endsWith("/") && !url.pathname.endsWith(".html")) continue;
    url.searchParams.set("store", country);
    link.href = url.href;
  }
}

function storefronts() {
  const primary = document.querySelector(".store .install");
  if (!primary) return;
  const box = primary.parentElement;
  const alternate = box.querySelector("a[data-store]:not(.install)");
  if (!alternate) return;
  const originals = {ca: primary.href, us: alternate.href};
  const appId = new URL(originals.ca).pathname.match(/id(\d+)$/)?.[1];
  const edition = europeanApps[appId];
  if (!edition) return;
  const name = primary.textContent.trim().replace(/\s*↗$/, "");
  const note = box.querySelector("p");
  const oldNote = note.textContent;
  const label = create("label", "Pays de l’App Store ", {class: "store-country"});
  const select = create("select", "", {"aria-label": "Pays de l’App Store"});
  for (const [value, text] of Object.entries(countries)) select.add(new Option(text, value));
  label.append(select);
  box.prepend(label);

  function regionalLink(country) {
    const url = new URL(originals[country] || originals.ca);
    if (edition.slug[country]) {
      url.pathname = "/" + country + "/app/" + edition.slug[country] + "/id" + appId;
      const ref = sources.has(source) ? source : "web";
      url.searchParams.set("ct", "pd-" + ref + "-" + country);
    } else if (sources.has(source)) {
      url.searchParams.set("ct", url.searchParams.get("ct").replace(/-(us|ca)$/, "-" + source + "-$1"));
    }
    return url.href;
  }
  function display(country) {
    select.value = country;
    primary.href = regionalLink(country);
    primary.setAttribute("aria-label", name + " (App Store " + countries[country] + ")");
    const other = country === "us" ? "ca" : "us";
    alternate.href = regionalLink(other);
    alternate.textContent = "App Store " + countries[other];
    if (edition.slug[country]) {
      const amount = edition.price[country];
      const formatted = new Intl.NumberFormat("fr-" + country.toUpperCase(), {
        style: "currency", currency: country === "ch" ? "CHF" : "EUR"
      }).format(amount);
      note.textContent = (amount ? "Prix du téléchargement : " + formatted : "Téléchargement gratuit") +
        " au 30 novembre 2026. " + (edition.fr ? "App disponible en français." : "App en anglais.");
    } else note.textContent = oldNote;
    if (isEmbed) for (const link of [primary, alternate]) {
      link.target = "_blank";
      link.rel = "noopener";
    }
  }
  select.addEventListener("change", () => {
    current.searchParams.set("store", select.value);
    history.replaceState(null, "", current.href);
    display(select.value);
    carryCountry(select.value);
  });
  display(requestedCountry());
}

function exercise() {
  const data = document.querySelector("#exercise-data");
  if (!data) return;
  const row = JSON.parse(data.textContent);
  const mount = document.querySelector("[data-exercise]");
  const output = document.querySelector("[data-feedback]");
  const canonical = document.querySelector('link[rel="canonical"]').href;
  const show = (title, details = []) => {
    output.hidden = !title;
    output.replaceChildren();
    if (!title) return;
    output.append(create("strong", title));
    details.forEach(line => output.append(create("p", line)));
  };
  if (row.type === "calc") calculator(row, mount, show);
  else if (row.type === "order") sequence(row, mount, show);
  else choice(row, mount, show);
  document.querySelector("[data-share]").addEventListener("click", () => copy(String(routedUrl(canonical, "share")), document.querySelector("[data-share-status]")));
  storefronts();
}

function publisher() {
  const panel = document.querySelector("[data-publisher]");
  if (!panel) return;
  const chooser = panel.querySelector("select");
  const preview = panel.querySelector("[data-preview]");
  const textarea = panel.querySelector("textarea");
  const status = panel.querySelector("[data-share-status]");
  const fromQuery = current.searchParams.get("lesson");
  if ([...chooser.options].some(option => option.value === fromQuery)) chooser.value = fromQuery;
  const update = () => {
    const base = new URL(`${chooser.value}.html`, current);
    const embed = routedUrl(base, "embed", true);
    const frame = create("iframe", "", { src: String(embed), title: chooser.selectedOptions[0].textContent, loading: "lazy", width: "100%", height: "680", style: "border:0;max-width:800px" });
    base.searchParams.set("store", requestedCountry());
    preview.href = base.href;
    textarea.value = frame.outerHTML;
    status.textContent = "";
  };
  chooser.addEventListener("change", update);
  panel.querySelector("[data-copy-embed]").addEventListener("click", () => copy(textarea.value, status));
  panel.querySelector("[data-copy-link]").addEventListener("click", () => copy(String(routedUrl(preview.href, "share")), status));
  update();
}

if (isEmbed) document.body.classList.add("embed");
exercise();
if (current.searchParams.has("store") || requestedCountry() !== "ca") carryCountry(requestedCountry());
publisher();
