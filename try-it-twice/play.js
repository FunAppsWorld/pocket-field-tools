"use strict";

const current = new URL(location.href);
const sources = new Set(["embed", "feed", "share", "slowden", "techtools", "blog", "teach", "directory", "pin", "bluesky", "roundbell"]);
const source = current.searchParams.get("via");
const isEmbed = current.searchParams.get("view") === "embed";
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });

function create(tag, text = "", attrs = {}) {
  const element = document.createElement(tag);
  element.textContent = text;
  for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
  return element;
}

async function copy(text, status) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Copied.";
  } catch {
    const fallback = create("input", "", { "aria-label": "Copy this text", readonly: "" });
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
  const submit = create("button", "Compare both", { type: "submit", class: "primary" });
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
    show("Your two results", explanations);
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
    const status = create("p", "Audio plays after you press a button.", { class: "action-status", role: "status" });
    if (row.type === "audio") {
      const samples = row.entries.map(entry => entry.split(":"));
      options = samples.map(([name]) => name);
      for (const [name, notes] of samples) {
        const button = create("button", "Play " + name, { type: "button" });
        button.addEventListener("click", async () => {
          try {
            status.textContent = await playNotes(notes.split(",").map(Number)) ? `Playing ${name}.` : "Audio is unavailable in this browser.";
          } catch { status.textContent = "Audio is unavailable in this browser."; }
        });
        actions.append(button);
      }
    } else {
      const button = create("button", "Play the order", { type: "button" });
      button.addEventListener("click", () => {
        if (!("speechSynthesis" in window)) {
          status.textContent = "Speech is unavailable. The worked answer includes the transcript.";
          return;
        }
        const message = new SpeechSynthesisUtterance(row.transcript);
        message.lang = "en-US";
        message.rate = .91;
        message.onerror = () => { status.textContent = "Speech is unavailable. The worked answer includes the transcript."; };
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(message);
        status.textContent = "Reading the lunch order.";
      });
      actions.append(button);
    }
    mount.append(actions, status);
  }
  const choices = create("div", "", { class: "choices", role: "group", "aria-label": "Choose your answer" });
  const answer = Number(row.rule);
  options.forEach((option, index) => {
    const label = row.type === "audio" ? "Choose " + option : option;
    const button = create("button", label, { type: "button", "aria-pressed": "false" });
    button.addEventListener("click", () => {
      for (const peer of choices.children) {
        peer.classList.toggle("selected", peer === button);
        peer.setAttribute("aria-pressed", String(peer === button));
      }
      const title = index === answer ? "That fits the example." : `Take a second look. The answer is ${options[answer]}.`;
      show(title, [row.explanation]);
    });
    choices.append(button);
  });
  mount.append(choices);
}

function sequence(row, mount, show) {
  const actions = create("div", "", { class: "choices", role: "group", "aria-label": "Set the order" });
  const picked = create("ol", "", { class: "step-list", "aria-label": "Your order", "aria-live": "polite" });
  const reset = create("button", "Start over", { type: "button" });
  const selected = [];
  row.entries.forEach((entry, index) => {
    const button = create("button", entry, { type: "button" });
    button.addEventListener("click", () => {
      button.disabled = true;
      button.classList.add("selected");
      selected.push(index);
      picked.append(create("li", entry));
      if (selected.length === row.entries.length) {
        const title = selected.join(",") === row.rule ? "You put it in order." : "Try another order.";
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
  if (embed) tagged.searchParams.set("view", "embed");
  return tagged;
}

function storefronts() {
  const links = Array.from(document.querySelectorAll(".appbox [data-store]"));
  if (links.length !== 2) return;
  const [primary, secondary] = links;
  const requested = current.searchParams.get("store");
  const country = requested === "us" || requested === "ca" ? requested : (/-CA$/i.test(navigator.language) ? "ca" : "us");
  if (country === "ca") {
    const usLink = primary.href;
    primary.href = secondary.href;
    secondary.href = usLink;
    secondary.textContent = "U.S. App Store";
  }
  primary.setAttribute("aria-label", `${primary.textContent.trim().replace(/\s*\u2197$/, "")} (${country === "ca" ? "Canadian" : "U.S."} App Store)`);
  for (const link of links) {
    if (sources.has(source)) {
      const appUrl = new URL(link.href);
      const tag = appUrl.searchParams.get("ct");
      appUrl.searchParams.set("ct", tag.replace(/-(us|ca)$/, `-${source}-$1`));
      link.href = appUrl.href;
    }
    if (isEmbed) {
      link.target = "_blank";
      link.rel = "noopener";
    }
  }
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
publisher();
