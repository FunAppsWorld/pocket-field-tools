/* Local, source-only attribution for known editorial placements.
 * No cookies, storage, network requests or raw referrer transfer.
 * Explicit share/QR/group and unrecognized campaign links are unchanged.
 */
(function () {
  "use strict";
  const config = {"wayfoldGeo":{"sources":{"dles.today":"DlesToday","playlin.io":"Playlin","sameroundgames.com":"SameRound","findle.org":"Findle"},"apps":{"6820304462":{"prefix":"wf","tags":["wfDailyGeo25","wfGeoFinish26"]}}},"zimblipTape":{"sources":{"boredbubble.com":"BoredBubble","browsergamesdaily.org":"BrowserGamesDaily","webscult.tech":"Endless","gggames.cc":"GGGames","promptforgekits.com":"PromptForgeKits","murdercartel.com":"MurderCartel","geeksandgrounds.com":"GeeksGrounds","vibegamer.io":"VibeGamer","playsuki.com":"PlaySuki","loveaigame.com":"LoveAIGame"},"apps":{"6827989278":{"prefix":"zb","tags":["zbTape25US","zbTape25CA","zbTape25GB","zbTape25AU"]}}},"zimblipSheet":{"sources":{"sharely.awpge.com":"Sharely","freesourceedu.com":"FreeSource"},"apps":{"6827989278":{"prefix":"zb","tags":["zbEchoCode25US","zbEchoCode25CA","zbEchoCode25GB","zbEchoCode25AU"]}}},"breakCalendar":{"sources":{"kis.tools":"KisTools","freenosignup.com":"FreeNoSignup","moderemote.com":"ModeRemote","workwell.usc.edu":"USCWorkWell"},"apps":{"6851529505":{"prefix":"nb","tags":["nbBreakCal25US","nbBreakCal25CA","nbBreakCal25GB","nbBreakCal25AU","nbCalendarFinish26"]},"6796299594":{"prefix":"sw","tags":["swBreakCal25US","swBreakCal25CA","swBreakCal25GB","swBreakCal25AU"]}}},"deskTimer":{"sources":{"pithmark.com":"Pithmark","littledirectoryofcalm.com":"CalmDirectory","everybodymoveshub.ca":"EverybodyMoves"},"apps":{"6851529505":{"prefix":"nb","tags":["nbWorkBreak26","nbWorkBreakFinish26"]}}},"noodlebackPress":{"sources":{"diflowrin.com":"Diflowrin"},"apps":{"6851529505":{"prefix":"nb","tags":["nbPressUS","nbPressCA","nbPressGB","nbPressAU"]}}},"quietTimer":{"sources":{"culturehealthandwellbeing.org.uk":"CHWA","altftool.com":"AltFDetour"},"apps":{"6796299594":{"prefix":"sw","tags":["swQuietFinish25US","swQuietFinish25CA","swQuietFinish25GB","swQuietFinish25AU","swQuietTimer25US","swQuietTimer25CA","swQuietTimer25GB","swQuietTimer25AU"]}}},"forgedLock":{"sources":{"nanolobster.com":"NanoLobster","daygames.net":"DayGames"},"apps":{"6794772046":{"prefix":"fg","tags":["fgLockPlay","fgLockWinUS","fgLockWinCA","fgLockWinGB","fgLockWinAU"]}}},"cogniloCheckout":{"sources":{"techtools.cz":"TechTools","lorikroo.com":"LorikRoo","publictools.live":"PublicTools","thefreetoolsdirectory.com":"FreeToolsDir","teacherresourcehaven.com":"TeacherHaven"},"apps":{"6808798253":{"prefix":"cg","tags":["cgCheckoutUS","cgCheckoutCA","cgCheckoutGB","cgCheckoutAU"]}}},"cogniloTile":{"sources":{"playgroundarcade.com":"PlaygroundArcade","dleslist.com":"DlesList","raidcade.games":"Raidcade","mydailydle.com":"MyDailyDle","redfoolsstudio.com":"RedFools","dlegameshub.com":"DleGamesHub","daygames.net":"DayGames","neoapp.jp":"NeoApp"},"apps":{"6808798253":{"prefix":"cg","tags":["cgTileCodeUS","cgTileCodeCA","cgTileCodeGB","cgTileCodeAU","cgTileCodeJP"]}}},"cogniloBridge":{"sources":{"scitechinstitute.org":"SciTech"},"apps":{"6808798253":{"prefix":"cg","tags":["cgBridge27US","cgBridge27CA","cgBridge27GB","cgBridge27AU"]}}}};
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  function sourceFor(route, referrer, landing) {
    if (!own(config, route)) return "";
    try {
      const page = new URL(landing), from = referrer ? new URL(referrer) : null;
      // VibeGamer’s verified public Start Game link appends these two literal parameters.
      // Keep share, score, QR and any other campaign parameters untouched.
      if (route === "zimblipTape" && page.protocol === "https:" && page.hostname === "funappsworld.github.io" && page.pathname === "/pocket-field-tools/press/zimblip-echo-tape-challenge.html" && [...page.searchParams.keys()].length === 2 && page.searchParams.getAll("utm_source").length === 1 && page.searchParams.get("utm_source") === "vibegamer.io" && page.searchParams.getAll("utm_medium").length === 1 && page.searchParams.get("utm_medium") === "referral" && (!from || (["https:","http:"].includes(from.protocol) && from.hostname.toLowerCase().replace(/^www\./,"") === "vibegamer.io"))) return "VibeGamer";
      // Playground Arcade's outbound link uses noreferrer. Accept only the
      // exact approved campaign URL for the tile-code game.
      if (route === "cogniloTile" && page.protocol === "https:" && page.hostname === "funappsworld.github.io" && page.pathname === "/pocket-field-tools/cognilo-practice/daily-tile-code-puzzle.html" && [...page.searchParams.keys()].length === 2 && page.searchParams.getAll("utm_source").length === 1 && page.searchParams.get("utm_source") === "playgroundarcade.com" && page.searchParams.getAll("utm_medium").length === 1 && page.searchParams.get("utm_medium") === "referral" && (!from || (["https:","http:"].includes(from.protocol) && from.hostname.toLowerCase().replace(/^www\./,"") === "playgroundarcade.com"))) return "PlaygroundArcade";
      // DlesList received this exact maker-submitted daily-puzzle URL.
      if (route === "cogniloTile" && page.protocol === "https:" && page.hostname === "funappsworld.github.io" && page.pathname === "/pocket-field-tools/cognilo-practice/daily-tile-code-puzzle.html" && [...page.searchParams.keys()].length === 2 && page.searchParams.getAll("utm_source").length === 1 && page.searchParams.get("utm_source") === "dleslist.com" && page.searchParams.getAll("utm_medium").length === 1 && page.searchParams.get("utm_medium") === "referral" && (!from || (["https:","http:"].includes(from.protocol) && from.hostname.toLowerCase().replace(/^www\./,"") === "dleslist.com"))) return "DlesList";
      // Everybody Moves received this exact maker-submitted resource URL.
      if (route === "deskTimer" && page.protocol === "https:" && page.hostname === "funappsworld.github.io" && page.pathname === "/pocket-field-tools/workbench/desk-work-and-stretch-break-timer.html" && [...page.searchParams.keys()].length === 2 && page.searchParams.getAll("utm_source").length === 1 && page.searchParams.get("utm_source") === "everybodymoves" && page.searchParams.getAll("utm_medium").length === 1 && page.searchParams.get("utm_medium") === "referral" && (!from || (["https:","http:"].includes(from.protocol) && from.hostname.toLowerCase().replace(/^www\./,"") === "everybodymoveshub.ca"))) return "EverybodyMoves";
      if (!from) return "";
      if (from.protocol !== "https:" && from.protocol !== "http:") return "";
      if (from.hostname === page.hostname) return "";
      // Preserve an explicitly attributed invitation or campaign.
      if (["utm_source","utm_campaign","ct","ref","source","campaign","invite","via"].some(k => page.searchParams.has(k))) return "";
      const host = from.hostname.toLowerCase().replace(/^www\./,"");
      return own(config[route].sources,host) ? config[route].sources[host] : "";
    } catch { return ""; }
  }
  function taggedHref(route, source, href) {
    if (!own(config,route) || !source || !Object.values(config[route].sources).includes(source)) return href;
    try {
      const url = new URL(href);
      if (url.protocol !== "https:" || url.hostname !== "apps.apple.com" || url.port || url.username || url.password) return href;
      const match = url.pathname.match(/^\/(?:(us|ca|gb|au|ie|nz|sg|za|in|ph|hk|my|jp|kr)\/)?app\/(?:[^/]+\/)?id(\d+)\/?$/);
      if (!match || !own(config[route].apps,match[2])) return href;
      const tapeGlobal = route === 'zimblipTape' && ['VibeGamer','PlaySuki','LoveAIGame'].includes(source);
      const tileJapan = route === 'cogniloTile' && source === 'NeoApp' && match[1] === 'jp';
      if (match[1] && !['us','ca','gb','au'].includes(match[1]) && route !== 'wayfoldGeo' && !tapeGlobal && !tileJapan) return href;
      if (route === 'wayfoldGeo' && ['jp','kr'].includes(match[1])) return href;
      const app = config[route].apps[match[2]];
      if (url.searchParams.getAll("ct").length !== 1 || url.searchParams.get("pt")!=="129123876" || url.searchParams.get("mt")!=="8") return href;
      const ct=url.searchParams.get("ct");
      const movementFinish = route === "deskTimer" && source === "EverybodyMoves" && /^nbQuickPauseFinish27(?:US|CA|GB|AU)$/.test(ct);
      if (!app.tags.includes(ct) && !movementFinish && !(tapeGlobal && ["zbTapeDaily27","zbAsiaTape27"].includes(ct))) return href;
      url.searchParams.set("ct", app.prefix + source + (route === "cogniloBridge" ? "27" : "26"));
      return url.href;
    } catch { return href; }
  }
  // Exports only in local CommonJS tests.
  if (typeof module === "object" && module.exports) { module.exports={sourceFor,taggedHref,config};return; }
  const route = document.currentScript?.dataset.hlaCtaRoute;
  const source = sourceFor(route,document.referrer,location.href);
  if (!source) return;
  function update(a) {
    if (!a.matches('a[href]')) return;
    const href = a.getAttribute("href"), changed = taggedHref(route,source,href);
    if (changed !== href) a.setAttribute("href",changed);
  }
  function inspect(node) {
    if (node.nodeType !== 1) return;
    update(node);
    node.querySelectorAll('a[href*="apps.apple.com"]').forEach(update);
  }
  function start() {
    if (!document.body) return;
    inspect(document.body);
    // Handles late-created result buttons while leaving existing non-default tags intact.
    new MutationObserver(records => records.forEach(record => {
      if (record.type === "attributes") update(record.target);
      else record.addedNodes.forEach(inspect);
    })).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["href"]});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
