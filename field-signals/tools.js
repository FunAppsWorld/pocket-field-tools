(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const node = (tag, text, parent) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (parent) parent.append(el);
    return el;
  };
  const result = (title, lines = []) => {
    const box = $("#result");
    box.replaceChildren();
    node("h3", title, box);
    lines.forEach(line => node("p", line, box));
    box.classList.remove("pulse");
    requestAnimationFrame(() => box.classList.add("pulse"));
    return box;
  };
  const action = (selector, fn) => $(selector).addEventListener("click", fn);
  const bind = (fn, displayInitial = false) => {
    const form = $("#tool-form");
    const update = () => {
      if (form.checkValidity()) fn(new FormData(form));
    };
    form.addEventListener("submit", event => { event.preventDefault(); update(); });
    if (displayInitial) update();
  };
  const clock = (s) => {
    const [h, m] = s.split(":").map(Number);
    return h * 60 + m;
  };
  const makeChoice = (group, label, fn) => {
    const b = node("button", label, group);
    b.type = "button";
    b.className = "ghost";
    b.addEventListener("click", fn);
    return b;
  };
  const setupCopy = () => {
    action("#copy", async () => {
      const data = $("#personal-note").textContent;
      if (!data) return;
      try { await navigator.clipboard.writeText(data); $("#copy-status").textContent = "Copied."; }
      catch { $("#copy-status").textContent = "Select the note to copy it."; }
    });
  };
  const personalNote = text => {
    $("#personal-note").textContent = text;
    $("#copy").disabled = false;
    $("#copy-status").textContent = "";
  };
  const asDuration = m => Math.floor(m / 60) + " h " + m % 60 + " min";

  function parking() {
    bind(f => {
      const a = clock(f.get("from"));
      const b = clock(f.get("to"));
      if (a === b) return result("Choose a different exit time.", ["The example models one stay under 24 hours."]);
      const dur = b > a ? b - a : 1440 - a + b;
      const before = Math.min(dur, 1440 - a);
      const after = dur - before;
      const rate = Math.round(Number(f.get("rate")) * 100);
      const block = Number(f.get("block"));
      const cap = Math.round(Number(f.get("cap")) * 100);
      const quote = m => Math.min(Math.ceil(m / block) * rate, cap);
      const total = quote(dur);
      const byDay = quote(before) + quote(after);
      const fmt = value => (value / 100).toFixed(2);
      const desc = after ? asDuration(before) + " before midnight and " + asDuration(after) + " after midnight." : asDuration(dur) + " in one calendar day.";
      result("Same stay, two possible prices.", [
        desc,
        "Cap per continuous visit: $" + fmt(total) + ".",
        "Cap resets at midnight: $" + fmt(byDay) + ".",
        "Difference from a midnight reset: $" + fmt(byDay - total) + ".",
      ]);
    }, true);
  }

  function clockfold() {
    const parsers = new Map();
    function nominal(ms, zone) {
      if (!parsers.has(zone)) parsers.set(zone, new Intl.DateTimeFormat("en-CA", {
        timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }));
      const v = Object.fromEntries(parsers.get(zone).formatToParts(ms).filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
      return Date.UTC(v.year, v.month - 1, v.day, v.hour, v.minute);
    }
    bind(f => {
      const time = Date.parse(f.get("date") + "T" + f.get("time") + ":00Z");
      const zone = f.get("zone");
      const other = f.get("compare");
      const found = new Set();
      for (const delta of [-36, -12, 0, 12, 36]) {
        const probe = time + delta * 3600000;
        const candidate = time - (nominal(probe, zone) - probe);
        if (nominal(candidate, zone) === time) found.add(candidate);
      }
      if (!found.size) return result("That wall-clock time is skipped on this date.", ["Choose another local time in the source city."]);
      const format = (stamp, tz) => new Intl.DateTimeFormat("en-US", {
        timeZone: tz, month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "shortOffset"
      }).format(stamp);
      const stamps = [...found].sort((a, b) => a - b);
      result(stamps.length === 2 ? "There are two possible instants." : "This local time has one matching instant.",
        stamps.map((stamp, i) => (stamps.length > 1 ? (i ? "Second occurrence: " : "First occurrence: ") : "") + format(stamp, zone) + " becomes " + format(stamp, other) + "."));
    }, true);
  }

  let audio;
  async function keys(times, triangle = false) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error("No browser audio");
    audio ||= new Audio();
    await audio.resume();
    const base = audio.currentTime + .045;
    for (const [delta, pitches, length] of times) {
      const start = base + delta;
      for (const midi of pitches) {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = triangle ? "triangle" : "sine";
        oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
        gain.gain.setValueAtTime(.001, start);
        gain.gain.exponentialRampToValueAtTime(.105 / Math.sqrt(pitches.length), start + .046);
        gain.gain.exponentialRampToValueAtTime(.001, start + length);
        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + length + .01);
      }
    }
  }

  function minorfour() {
    const root = () => Number($("#key").value);
    const chord = (notes, tonic) => notes.map(n => n + tonic);
    const cards = [
      {minor: true, key: "60"}, {minor: false, key: "67"}, {minor: false, key: "62"}, {minor: true, key: "65"}
    ];
    let stage = 0;
    let locked = false;
    const sound = async minor => {
      const tonic = root();
      const home = chord([0, 4, 7], tonic);
      try {
        await keys([[0, home, .55], [.7, chord(minor ? [5, 8, 12] : [5, 9, 12], tonic), .55], [1.4, home, .65]]);
        $("#audio-status").textContent = "Playing three chords.";
      } catch { $("#audio-status").textContent = "Audio is unavailable here. Use the note pattern below."; }
    };
    const guess = (minor) => {
      if (locked) return;
      locked = true;
      const correct = cards[stage].minor === minor;
      const picked = cards[stage].minor;
      result(correct ? "You heard it." : "Listen for the middle note again.", [
        picked ? "The middle chord is minor iv. Its third is one semitone lower than the third of IV." : "The middle chord is major IV. Lower its third one semitone to hear minor iv.",
        "In this exercise both versions return to the same major tonic."
      ]);
      $("#next").disabled = false;
    };
    function advance() {
      $("#key").value = cards[stage].key;
      $("#round").textContent = "Round " + (stage + 1) + " of " + cards.length;
      locked = false; $("#next").disabled = true;
      result("Play the mystery phrase.", ["Compare the middle chord with the labeled examples if needed."]);
    }
    action("#minor", () => sound(true)); action("#major", () => sound(false));
    action("#mystery", () => sound(cards[stage].minor));
    action("#guess-minor", () => guess(true)); action("#guess-major", () => guess(false));
    action("#next", () => { stage = (stage + 1) % cards.length; advance(); });
    advance();
  }

  function pans() {
    bind(f => {
      const get = key => Number(f.get(key));
      const base = get("base-width") * get("base-length");
      const pan1 = get("first-width") * get("first-length");
      const pan2 = get("second-width") * get("second-length");
      const factor = (pan1 + pan2) / base;
      const fmt = x => Number(x.toFixed(2)).toString();
      const ingredient = get("ingredient");
      const portions = get("portions");
      result("Scale the ingredients by " + fmt(factor) + "\u00d7.", [
        "Pan 1 is " + Math.round(100 * pan1 / (pan1 + pan2)) + "% of the total area. Pan 2 takes the rest.",
        "Your " + fmt(ingredient) + " units become " + fmt(ingredient * pan1 / base) + " in pan 1 and " + fmt(ingredient * pan2 / base) + " in pan 2.",
        "Estimated portions at equal depth: " + fmt(portions * factor) + ".",
      ]);
    }, true);
  }

  function night() {
    setupCopy();
    bind(f => {
      const task = f.get("task").trim();
      const deed = f.get("next").trim();
      if (!task || !deed) return result("Add the thought and one specific next action.");
      const when = f.get("when");
      const [h, m] = when.split(":");
      const t = (Number(h) % 12 || 12) + ":" + m + (Number(h) < 12 ? " a.m." : " p.m.");
      const mode = f.get("mode");
      const message = mode === "send" ? "Tomorrow at " + t + ", ask about " + task + ".\nStart with: " + deed : "For tomorrow at " + t + " \u2014 " + task + "\nFirst action: " + deed;
      result("The next action has a place.");
      personalNote(message);
    });
  }

  function trail() {
    setupCopy();
    bind(f => {
      const a = String(f.get("lat") ?? "").trim(), b = String(f.get("lon") ?? "").trim();
      const valid = (n, max) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(n) && Number.isFinite(Number(n)) && Math.abs(Number(n)) <= max;
      if (!valid(a, 90) || !valid(b, 180)) return result("Use signed decimal latitude and longitude.", ["Enter decimal numbers without compass letters or exponents, then check the map pin."]);
      const name = f.get("meet").trim();
      const when = f.get("when").trim();
      if (!name || !when) return result("Add a meeting label and a return or check-in note.");
      const point = "https://www.openstreetmap.org/?mlat=" + a + "&mlon=" + b + "#map=17/" + a + "/" + b;
      const box = result("Check the pin before sharing.", ["The coordinates are " + a + ", " + b + ". Opening the map shares those coordinates with OpenStreetMap."]);
      const link = node("a", "Open the map pin", box); link.href = point; link.target = "_blank"; link.rel = "noopener noreferrer";
      personalNote("Meet: " + name + "\nMap pin: " + point + "\nCheck-in: " + when);
    });
  }

  function gecko() {
    const rocks = new Set([2, 8, 11]);
    const berries = new Set([1, 5, 9, 14]);
    const trap = 6;
    const cap = 8;
    const goal = 15;
    let state;
    const grid = $("#patch");
    const buttons = Array.from({length: 16}, (_, i) => makeChoice(grid, "", () => move(i)));
    function stateName(i) {
      return [state.pos === i ? "Gecko" : "", rocks.has(i) ? "Rock" : "", i === goal ? "Exit" : "", i === trap ? "Mud" : "", berries.has(i) && !state.eaten.has(i) ? "Berry" : ""].filter(Boolean).join(", ") || "Empty";
    }
    function draw() {
      $("#trail-count").textContent = "Berries " + state.eaten.size + " of 3 \u00b7 steps " + state.steps + " of " + cap;
      buttons.forEach((b, i) => {
        const icons = state.pos === i ? "\u25cf" : rocks.has(i) ? "\u25a0" : i === goal ? "Exit" : i === trap ? "Mud" : berries.has(i) && !state.eaten.has(i) ? "\u25c6" : "\u00b7";
        b.textContent = icons;
        b.dataset.player = String(state.pos === i);
        b.dataset.rock = String(rocks.has(i));
        b.dataset.goal = String(i === goal);
        b.setAttribute("aria-label", "Row " + (Math.floor(i/4)+1) + " column " + (i%4+1) + ": " + stateName(i));
      });
    }
    function reset() {
      state = {pos: 0, steps: 0, eaten: new Set(), done: false};
      result("Reach the exit with three berries.", ["Move one square at a time. Mud uses two steps."]);
      draw();
    }
    function move(i) {
      if (state.done) return;
      if (Math.abs(Math.floor(state.pos/4)-Math.floor(i/4)) + Math.abs(state.pos%4-i%4) !== 1 || rocks.has(i)) {
        return result("That square is out of reach.", ["Choose an adjacent square without a rock."]);
      }
      if (i === goal && state.eaten.size < 3) return result("The exit needs three berries.");
      const steps = state.steps + (i === trap ? 2 : 1);
      if (steps > cap) {
        state.done = true;
        return result("That move exceeds eight steps.", ["Try the upper row, then the path along column two."]);
      }
      state.pos = i;
      state.steps = steps;
      if (berries.has(i)) state.eaten.add(i);
      draw();
      if (i === goal) {
        state.done = true;
        result("You cleared the patch.", [state.eaten.size + " berries in " + state.steps + " steps."]);
      } else if (steps === cap) {
        state.done = true;
        result("No steps left.", ["Reset the route and avoid using mud unless it saves enough distance."]);
      } else result("Keep going.", ["Three berries open the exit."]);
    }
    action("#reset", reset);
    reset();
  }

  function gates() {
    let values, moves;
    const toggles = $("#gates");
    const buttons = Array.from({length: 5}, (_, i) => makeChoice(toggles, "Gate " + (i+1), () => flip(i)));
    buttons.forEach(b => b.classList.add("gate"));
    function draw() {
      buttons.forEach((b, i) => {
        b.setAttribute("aria-pressed", String(values[i]));
        b.textContent = (i+1) + " \u00b7 " + (values[i] ? "Open" : "Shut");
        b.disabled = moves >= 3 || values.every(Boolean);
      });
      $("#moves").textContent = moves + " of 3 pulls used";
    }
    function reset() {
      values = [false, true, false, true, false]; moves = 0;
      draw();
      result("Every gate needs to be open.", ["Pulling a gate toggles it and its right-hand neighbor, if there is one."]);
    }
    function flip(i) {
      values[i] = !values[i];
      if (i + 1 < values.length) values[i+1] = !values[i+1];
      moves++;
      draw();
      if (values.every(Boolean)) result("All gates are open.", ["Solved in " + moves + " pulls."]);
      else if (moves === 3) result("Some gates are still shut.", ["Reset and start with gate 1. Nothing to its right changes gate 1."]);
      else result("One pull changed two positions.", ["Try to fix the left edge first."]);
    }
    action("#reset", reset);
    reset();
  }

  function musicgap() {
    const gaps = [1, 0, 2];
    let at = 0, locked = false;
    async function play() {
      const tones = [60, 64, 67, 72];
      let time = 0;
      const sequence = tones.map((tone, i) => {
        const entry = [time, [tone], .22];
        time += i === gaps[at] ? .73 : .34;
        return entry;
      });
      try { await keys(sequence, true); $("#audio-status").textContent = "Playing four notes."; }
      catch { $("#audio-status").textContent = "Audio is unavailable here. The solved explanation is still accessible below."; }
    }
    function guess(i) {
      if (locked) return;
      locked = true;
      const p = gaps[at] + 1;
      result(i === gaps[at] ? "You spotted the long gap." : "The long gap was in a different place.", [
        "In this round the gap came after note " + p + ", before note " + (p+1) + ".",
        "The other waits were 0.34 seconds. The longer wait was 0.73 seconds."
      ]);
      $("#next").disabled = false;
    }
    function start() {
      $("#round").textContent = "Round " + (at+1) + " of " + gaps.length;
      locked = false; $("#next").disabled = true;
      result("Listen for the longest pause.");
    }
    action("#play", play);
    for (let i = 0; i < 3; i++) makeChoice($("#guesses"), "After note " + (i + 1), () => guess(i));
    action("#next", () => { at = (at+1) % gaps.length; start(); });
    start();
  }

  function emmaus() {
    const events = [
      ["Two disciples set out from Jerusalem.", "Luke 24:13\u201314"],
      ["Jesus walks with them, and they do not recognize him.", "Luke 24:15\u201316"],
      ["They recognize him at the breaking of the bread.", "Luke 24:30\u201331"],
      ["They return to Jerusalem and tell the others.", "Luke 24:33\u201335"],
    ];
    const cards = [2, 0, 3, 1];
    const list = $("#order");
    const chosen = new Set();
    function reset(){
      chosen.clear(); list.replaceChildren(); $("#choose").replaceChildren();
      for (const index of cards) {
        const button = makeChoice($("#choose"), events[index][0], () => {
          if (chosen.has(index)) return;
          if (index !== chosen.size) return result("That happens later.", ["Look for which event begins the journey or follows the last event you chose."]);
          chosen.add(index); button.disabled = true;
          node("li", events[index].join(" \u00b7 "), list);
          if (chosen.size === events.length) result("The journey is in order.", ["This sequence uses only events in Luke 24:13\u201335."]);
          else result("That fits next.", ["Now choose the following event."]);
        });
      }
      result("Which event happens first?");
    }
    action("#reset", reset); reset();
  }

  function echo() {
    const calls = [
      ["The review has moved from room eleven to room fourteen. Bring the old draft, and we will start at nine fifteen.", ["Room 11", "Room 14", "Room 40"], 1, "The old room is room 11. The new room is 14."],
      ["We can keep the same room on level three. The start time changed to ten thirty, not ten thirteen.", ["10:13", "10:30", "Level 10"], 1, "The speaker updates the time to 10:30 and leaves the room unchanged."],
      ["The group will meet in the east lobby. Leave your badge at the desk by four fifteen, before you go upstairs.", ["At 4:50", "On level 4", "By 4:15"], 2, "The badge needs to be at the desk by 4:15."],
    ];
    const prompts = ["Where are they meeting now?", "What is the new start time?", "When must the badge be at the desk?"];
    let current = 0;
    function begin() {
      $("#round").textContent = "Message " + (current+1) + " of " + calls.length;
      $("#transcript").textContent = calls[current][0];
      $("#answers").replaceChildren();
      const [_, labels, right, detail] = calls[current];
      labels.forEach((label,i)=>makeChoice($("#answers"), label, () => {
        result(i===right ? "That matches the update." : "Replay the sentence and listen to the correction.", [detail]);
        $("#next").disabled=false;
      }));
      $("#next").disabled=true;
      result(prompts[current]);
    }
    const audioStatus = $("#audio-status");
    let activeVoice = null;
    function stopReading() {
      const wasReading = activeVoice !== null;
      activeVoice = null;
      if (wasReading) window.speechSynthesis.cancel();
      audioStatus.textContent = "";
    }
    action("#play", () => {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== "function") {
        return result("Device reading is unavailable.", ["Open the transcript to complete the round."]);
      }
      stopReading();
      const voice = new SpeechSynthesisUtterance(calls[current][0]);
      voice.lang = "en-US";
      voice.rate = .93;
      const finish = (message) => {
        if (activeVoice !== voice) return;
        activeVoice = null;
        audioStatus.textContent = message;
      };
      const unavailable = "Device reading is unavailable. Open the transcript.";
      voice.onend = () => finish("");
      voice.onerror = () => finish(unavailable);
      activeVoice = voice;
      audioStatus.textContent = "Reading with this device\u2019s English voice.";
      try { window.speechSynthesis.speak(voice); }
      catch { finish(unavailable); }
    });
    action("#next", () => {
      stopReading();
      current = (current+1)%calls.length;
      begin();
    });
    begin();
  }

  function town() {
    const scenes = [
      ["A broken bridge blocks stall deliveries. The town has six repair tokens.", [["Repair the bridge now", -3, 2, "Suppliers can get through before the market."], ["Wait for a free inspection", 0, -1, "The tokens stay put, but two suppliers turn back."]]],
      ["The market needs a dry place. The school hall has space if it gets cleaned first.", [["Hire the local cleanup crew", -2, 2, "The market moves indoors and starts on time."], ["Ask volunteers to clear it", -1, 0, "The room opens late. Regulars wait, but the lunch rush leaves."]]],
      ["The lost property box is full. People want a clear record of who got their items back.", [["Publish a simple claim log", -1, 2, "Everyone can check the process and report a missing item."], ["Keep a private list at the desk", 0, -1, "The records stay private, but some people cannot confirm their return."]]]
    ];
    let round, tokens, trust;
    function show() {
      $("#score").textContent = "Repair tokens " + tokens + " \u00b7 community trust " + trust;
      $("#replies").replaceChildren();
      if (round===scenes.length) return;
      const [question, choices] = scenes[round];
      $("#question").textContent = question;
      choices.forEach(([label, spent, change, story]) => makeChoice($("#replies"), label, () => {
        tokens+=spent; trust+=change; round++;
        if (round===scenes.length) {
          $("#question").textContent = "The market week is over.";
          show();
          result(trust>=5 ? "The market committee asks you to return." : "The town wants a different plan for next week.", [
            story, "You finished with " + tokens + " repair tokens and " + trust + " community trust."
          ]);
        } else {
          result(story, ["Choose what the town does next."]);
          show();
        }
      }));
    }
    function start() { round=0;tokens=6;trust=0; result("Three decisions build one outcome.");show(); }
    action("#reset", start);start();
  }

  const tasks = {parking, clockfold, minorfour, pans, night, trail, gecko, gates, musicgap, emmaus, echo, town};
  const choice = document.body.dataset.tool;
  const referral = new URLSearchParams(location.search).get("via");
  if (["techtools", "slowden", "teacher", "community"].includes(referral)) {
    for (const link of document.querySelectorAll("[data-store]")) {
      const address = new URL(link.href);
      address.searchParams.set("ct", "fw-field-" + choice + "-" + referral + "-" + link.dataset.store);
      link.href = address.href;
    }
  }
  if (choice && tasks[choice]) tasks[choice]();
})();
