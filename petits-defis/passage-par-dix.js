(() => {
  const lesson = document.querySelector("#passer-par-dix");
  if (!lesson) return;
  const pairs = [[8,5],[7,6],[9,4],[6,8],[8,7],[7,4]];
  const query = selector => lesson.querySelector(selector);
  const menu = query("select");
  const dots = query(".ten-frame");
  const input = query("input[type=number]");
  const check = query("button[type=submit]");
  const hint = query("[data-tip]");
  const result = query("[role=status]");
  const next = query("[data-next]");
  const linkOut = query("[data-link]");
  let phase;
  function draw(filled, moved) {
    dots.replaceChildren();
    for (let i = 0; i < 10; i++) {
      const dot = document.createElement("span");
      dot.className = i < filled ? "counter" : i < filled + moved ? "transfer" : "empty";
      dots.append(dot);
    }
    dots.setAttribute("aria-label", filled + " cases occupées au départ, " + moved +
      " jetons ajoutés, " + (10 - filled - moved) + " cases libres.");
  }
  pairs.forEach(([a,b], index) => menu.add(new Option(a + " + " + b, String(index))));
  const pairFromLink = new URLSearchParams(location.search).get("calcul");
  const initial = pairs.findIndex(pair => pair.join("-") === pairFromLink);
  menu.value = String(Math.max(0, initial));

  function start() {
    const [a,b] = pairs[Number(menu.value)];
    phase = 1;
    draw(a,0);
    query("[data-problem]").textContent = a + " + " + b;
    query("[data-reserve]").textContent = b + " jetons à côté de la boîte.";
    query("[data-ask]").textContent = "Combien de ces " + b + " jetons faut-il déplacer pour remplir les dix cases ?";
    input.value = "";
    input.disabled = check.disabled = false;
    hint.hidden = next.hidden = true;
    result.textContent = "";
    linkOut.hidden = true;
  }
  menu.addEventListener("change", start);
  next.addEventListener("click", () => {
    menu.value = String((Number(menu.value) + 1) % pairs.length);
    start(); input.focus();
  });
  query("form").addEventListener("submit", event => {
    event.preventDefault();
    const [a,b] = pairs[Number(menu.value)];
    const gap = 10 - a, rest = b - gap;
    const guess = input.valueAsNumber;
    if (!Number.isInteger(guess)) return;
    if (phase === 1) {
      if (guess !== gap) {
        result.textContent = "Pas encore. Compte les cases vides dans la boîte, puis essaie de nouveau.";
        input.select(); return;
      }
      draw(a,gap);
      query("[data-reserve]").textContent = "Il reste " + rest + " jetons à côté de la boîte.";
      query("[data-ask]").textContent = "La boîte est pleine. Combien de jetons y a-t-il en tout ?";
      result.textContent = "Oui. " + a + " + " + gap + " = 10.";
      input.value = ""; phase = 2; input.focus(); return;
    }
    if (guess !== a+b) {
      result.textContent = "Pars de dix et ajoute les " + rest + " jetons qui restent à côté.";
      input.select(); return;
    }
    result.textContent = "Exact ! " + a + " + " + b + " = " + a + " + " + gap + " + " + rest + " = 10 + " + rest + " = " + (a+b) + ".";
    input.disabled = check.disabled = true;
    hint.hidden = next.hidden = false;
    next.focus();
  });
  query("[data-copy-pair]").addEventListener("click", async () => {
    const u = new URL(document.querySelector('link[rel=canonical]').href);
    u.searchParams.set("calcul",pairs[Number(menu.value)].join("-"));
    u.searchParams.set("via","share");
    u.searchParams.set("store",requestedCountry());
    u.hash = "passer-par-dix";
    try { await navigator.clipboard.writeText(u.href); query("[data-copy-status]").textContent = "Lien copié."; }
    catch { linkOut.hidden = false; linkOut.value = u.href; linkOut.select(); }
  });
  start();query("[data-dynamic]").hidden = false;
})();
