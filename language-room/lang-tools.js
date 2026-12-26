(() => {
  "use strict";

  const labels = {
    fr: {
      tomorrow: "le lendemain", sameDay: "le jour de l’arrivée", limit: "Heure limite de stationnement",
      impossible: "Temps insuffisant", short: "Il manque {n} min pour le retour et la marge, même en repartant dès l’arrivée.",
      gate: "Porte", time: "Embarquement", seat: "Siège", number: "Annonce",
      failed: "La lecture audio est indisponible. L’annonce écrite est ouverte ci-dessous.",
      choose: "Choisissez une réponse.", right: "Exact.", wrong: "La bonne réponse est", old: "Votre ancienne carte indique",
      retype: "Reprenez la valeur annoncée et réessayez.", fixed: "Carte corrigée.", 
      invalid: "Vérifiez la date et l’heure UTC.", timezone: "Ce fuseau horaire est indisponible dans votre navigateur."
    },
    es: {
      tomorrow: "al día siguiente", sameDay: "el día de llegada", limit: "Fin del estacionamiento",
      impossible: "No hay tiempo suficiente", short: "Faltan {n} min para cubrir el regreso y el margen, incluso saliendo en cuanto llegas.",
      gate: "Puerta", time: "Embarque", seat: "Asiento", number: "Aviso",
      failed: "El audio no está disponible. Hemos abierto el aviso escrito más abajo.",
      choose: "Selecciona una respuesta.", right: "Correcto.", wrong: "La respuesta correcta es", old: "Tu tarjeta anterior indica",
      retype: "Vuelve a escribir el dato anunciado.", fixed: "Tarjeta corregida.",
      invalid: "Revisa la fecha y la hora UTC.", timezone: "Esta zona horaria no está disponible en tu navegador."
    }
  };

  function minutesOfDay(value) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new RangeError("clock");
    const [hour, minute] = value.split(":").map(Number);
    return hour * 60 + minute;
  }

  function clockTime(total, words) {
    const local = total % 1440;
    const digits = value => String(value).padStart(2, "0");
    return digits(Math.floor(local / 60)) + ":" + digits(local % 60) + " · " + (total >= 1440 ? words.tomorrow : words.sameDay);
  }

  function parkingResult(arrival, paid, allowed, walk, buffer) {
    function duration(value, low) {
      const n = Number(value);
      if (value === "" || !Number.isInteger(n) || n < low || n > 1440) throw new RangeError("duration");
      return n;
    }
    const start = minutesOfDay(arrival);
    const permit = duration(paid, 1);
    const effective = allowed === "" ? permit : Math.min(permit, duration(allowed, 1));
    const remaining = effective - duration(walk, 0) - duration(buffer, 0);
    return {end: start + effective, leave: remaining < 0 ? null : start + remaining, short: Math.max(0, -remaining)};
  }

  function utcInstant(date, clock) {
    minutesOfDay(clock);
    if (!/^(20\d\d)-\d\d-\d\d$/.test(date)) throw new RangeError("date");
    const instant = new Date(date + "T" + clock + ":00Z");
    if (!Number.isFinite(instant.valueOf()) || instant.toISOString().slice(0,10) !== date) throw new RangeError("date");
    return instant;
  }

  function localClock(instant, zone, locale) {
    const clock = new Intl.DateTimeFormat(locale, {timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23"});
    const date = new Intl.DateTimeFormat(locale, {timeZone: zone, weekday: "short", year: "numeric", month: "short", day: "numeric"});
    return {time: clock.format(instant), date: date.format(instant)};
  }

  // Each announcement includes a second plausible number. Students must hear what changed.
  const bank = {
    gate: [
      {words:"Passengers for Dublin, your gate has changed from B forty to B fourteen. Check the screen at gate B fourteen.", choices:["B40","B14","D14"], answer:"B14", old:"B40", cue:"from B forty to B fourteen"},
      {words:"Flight two six eight to Lima will now board at gate C nineteen. Gate C ninety on your boarding pass is no longer in use.", choices:["C19","C90","268"], answer:"C19", old:"C90", cue:"now board at gate C nineteen"},
      {words:"If you are waiting at A thirteen for the flight to Oslo, please go to gate A thirty. Boarding starts at seven.", choices:["A13","A7","A30"], answer:"A30", old:"A13", cue:"please go to gate A thirty"}
    ],
    time: [
      {words:"Your boarding pass lists six fifty p.m. Boarding now begins at six fifteen p.m. at gate B twelve.", choices:["18:50","18:15","06:15"], answer:"18:15", old:"18:50", cue:"boarding now begins at six fifteen p.m."},
      {words:"The nine thirty a.m. departure is on schedule. Your printed boarding time of nine ten has changed. Please begin boarding at eight fifty-five a.m.", choices:["09:30","09:10","08:55"], answer:"08:55", old:"09:10", cue:"begin boarding at eight fifty-five a.m."},
      {words:"Midnight boarding has been moved back by twenty minutes. We will begin boarding at twelve twenty a.m. and close the gate at twelve forty.", choices:["12:20","00:20","00:40"], answer:"00:20", old:"00:00", cue:"begin boarding at twelve twenty a.m."}
    ],
    seat: [
      {words:"I have changed your seat from forty C to fourteen C. You are in row fourteen, on the aisle.", choices:["40C","14A","14C"], answer:"14C", old:"40C", cue:"your seat from forty C to fourteen C"},
      {words:"Your old boarding pass shows seat twelve F. You asked to sit closer to the front, so your new seat is two F, by the window.", choices:["2F","12F","2A"], answer:"2F", old:"12F", cue:"your new seat is two F"},
      {words:"Your companion is in twenty-three B. We moved you from thirty-two A to twenty-three A so you can sit together.", choices:["32A","23A","23B"], answer:"23A", old:"32A", cue:"moved you from thirty-two A to twenty-three A"}
    ]
  };

  function correction(value) {
    return value.trim().toUpperCase().replace(/\s/g, "").replace(/^(\d{1,2})H(\d{2})$/, "$1:$2").replace(/^(\d):/, "0$1:");
  }

  function attach() {
    const lang = document.documentElement.lang;
    const words = labels[lang];
    const id = name => document.getElementById(name);
    const val = name => id(name).value;
    const item = (tag, value) => {
      const el = document.createElement(tag);
      if (value) el.textContent = value;
      return el;
    };
    const parking = id("parking");
    if (parking) {
      const calculate = () => {
        if (!parking.checkValidity()) {
          id("leave").textContent = "—";
          id("deadline").textContent = "";
          return;
        }
        const result = parkingResult(val("arrival"), val("paid"), val("allowed"), val("walk"), val("buffer"));
        id("leave").textContent = result.leave === null ? words.impossible : clockTime(result.leave, words);
        const warning = result.short ? words.short.replace("{n}", result.short) + " " : "";
        id("deadline").textContent = warning + words.limit + " · " + clockTime(result.end, words);
      };
      parking.addEventListener("input", calculate);
      parking.addEventListener("submit", e => { e.preventDefault(); calculate(); });
      calculate();
    }

    const call = id("call");
    if (call) {
      const calculate = () => {
        const list = id("clocks");
        list.replaceChildren();
        if (!call.checkValidity()) return;
        let instant;
        try { instant = utcInstant(val("date"), val("utc")); }
        catch { list.append(item("li", words.invalid)); return; }
        for (let i = 0; i < 3; i++) {
          const city = id("city" + i);
          const row = item("li"), description = item("div");
          description.append(item("b", city.selectedOptions[0].textContent));
          try {
            const result = localClock(instant, city.value, lang === "fr" ? "fr-FR" : "es-MX");
            description.append(item("small", result.date));
            row.append(description, item("strong", result.time));
          } catch { description.append(item("small", words.timezone)); row.append(description); }
          list.append(row);
        }
      };
      call.addEventListener("input", calculate);
      call.addEventListener("submit", e => { e.preventDefault(); calculate(); });
      calculate();
    }

    if (!id("gate")) return;
    let idx = 0, speechVersion = 0;
    const group = () => bank[val("kind")];
    const current = () => group()[idx];
    function stopSpeech() {
      speechVersion++;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }
    function notifyNoAudio() {
      id("speechstatus").textContent = words.failed;
      id("transcript").open = true;
    }
    function render() {
      stopSpeech();
      const question = current();
      id("progress").textContent = words.number + " " + (idx + 1) + " / " + group().length;
      id("words").textContent = question.words;
      id("options").replaceChildren();
      question.choices.forEach(choice => {
        const label = item("label"), input = item("input");
        input.type = "radio"; input.name = "pick"; input.value = choice;
        label.append(input, item("span", choice)); id("options").append(label);
      });
      id("transcript").open = false; id("drill").open = false;
      id("response").textContent = ""; id("fixresult").textContent = "";
      id("speechstatus").textContent = ""; id("correction").value = "";
      id("old").textContent = words.old + " · " + words[val("kind")] + " " + question.old;
    }
    id("kind").addEventListener("change", () => { idx = 0; render(); });
    id("next").addEventListener("click", () => { idx = (idx + 1) % group().length; render(); });
    id("listen").addEventListener("click", () => {
      stopSpeech();
      if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {notifyNoAudio(); return;}
      const version = speechVersion;
      try {
        const utterance = new SpeechSynthesisUtterance(current().words);
        utterance.lang = "en-US"; utterance.rate = 0.85;
        const voice = window.speechSynthesis.getVoices().find(v => /^en[-_]/i.test(v.lang));
        if (voice) {utterance.voice = voice; utterance.lang = voice.lang;}
        utterance.onerror = () => { if (version === speechVersion) notifyNoAudio(); };
        id("speechstatus").textContent = "";
        window.speechSynthesis.speak(utterance);
      } catch {notifyNoAudio();}
    });
    id("answer").addEventListener("submit", event => {
      event.preventDefault();
      const picked = id("options").querySelector("input:checked"), report = id("response");
      if (!picked) {report.textContent = words.choose; return;}
      const correct = picked.value === current().answer;
      report.replaceChildren(item("b", (correct ? words.right : words.wrong) + " " + current().answer + ". "));
      const cue = item("q", current().cue);
      cue.lang = "en"; report.append(cue);
    });
    id("fix").addEventListener("submit", event => {
      event.preventDefault();
      id("fixresult").textContent = correction(val("correction")) === current().answer ? words.fixed : words.retype;
    });
    render();
  }

  if (typeof module !== "undefined" && module.exports) module.exports = {parkingResult, clockTime, utcInstant, localClock, correction, bank, labels};
  if (typeof document !== "undefined") attach();
})();

// Open the price comparison when a buyer follows its link from an app guide.
function openLinkedPlanOptions() {
  if (location.hash === '#plans') document.querySelector('details#plans').open = true;
}
openLinkedPlanOptions();
window.addEventListener('hashchange', openLinkedPlanOptions);
