import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import recipes from './recipes.mjs';

const origin = new URL(process.argv[2]);
if (origin.protocol !== 'https:' || origin.search || origin.hash || !origin.pathname.endsWith('/')) {
  throw new Error('Use an HTTPS base URL ending in a slash.');
}
const partner = 'https://funappsworld.github.io/pocket-field-tools/';
const apps = new Map(JSON.parse(await readFile(new URL('./app-data.json', import.meta.url), 'utf8')).map(app => [app.id, app]));
const used = recipes.flatMap(recipe => recipe.apps);
if (used.length !== apps.size || new Set(used).size !== apps.size || used.some(id => !apps.has(id))) {
  throw new Error('Every listed app must have exactly one setup guide.');
}

const out = new URL('./dist/', import.meta.url);
await mkdir(out, { recursive: true });
await Promise.all(['site.css', 'note.js'].map(file => copyFile(new URL(file, import.meta.url), new URL(file, out))));

const escape = value => String(value).replace(/[&<>"']/g, char => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));
const absolute = path => new URL(path, origin).href;
const href = recipe => `${recipe.slug}.html`;
const product = 'iPhone Setup Recipes';
const heroApps = ['6830919010', '6824098747', '6830901901'].map(id => apps.get(id));

function photo(app, cssClass = '', alt = '', load = 'lazy') {
  return `<img src="${escape(app.image)}" class="${cssClass}" alt="${escape(alt)}" width="480" height="1040" loading="${load}" decoding="async">`;
}

function page({ title, description, canonical, image, schema, body, type = 'website' }) {
  const openGraphImage = image ? `<meta property="og:image" content="${escape(image)}"><meta name="twitter:card" content="summary_large_image">` : '';
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${escape(canonical)}"><meta name="theme-color" content="#112e26">
<meta property="og:type" content="${type}"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${escape(canonical)}">${openGraphImage}
<link rel="stylesheet" href="site.css"><script src="note.js" defer></script>
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
</head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="bar"><div class="shell"><a class="brand" href="./"><span aria-hidden="true"></span>${product}</a><nav aria-label="Site"><a href="./#find">All setups</a><a href="${partner}apps.html">All 49 apps</a></nav></div></header>
${body}
<footer class="footer"><div class="shell"><strong>Honest Little Apps</strong><a href="${partner}price-cards/">App prices and purchases</a></div></footer>
</body></html>`;
}

const index = page({
  title: 'iPhone Setup Recipes | Useful iPhone Guides from Honest Little Apps',
  description: 'Ten short iPhone guides for parking, time-zone calls, focus, client bookings, practice and daily routines. Follow a setup and copy a note you can keep.',
  canonical: origin.href, image: heroApps[1].image,
  schema: {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: product, url: origin.href,
    mainEntity: { '@type': 'ItemList', itemListElement: recipes.map((recipe, i) => ({ '@type': 'ListItem', position: i+1, name: recipe.title, url: absolute(href(recipe)) })) }
  },
  body: `<main id="main"><section class="hero"><div class="shell"><div><h1>Put your iPhone <em>to work.</em></h1><p>Find the parked car. Get two time zones right. Finish one quiet study block. Pick a setup and leave with a note you can use.</p><a href="#find" class="first-link">Browse the setups</a></div><div class="stills" aria-label="Screens from AheadSignal, EchoMallow and Blip">${heroApps.map(app=>photo(app,'still',`${app.name} App Store screenshot`,'eager')).join('')}</div></div></section>
<section class="collection shell" id="find"><h2>What do you need to do?</h2><div class="grid">${recipes.map(recipe => `<article class="guide-card" style="--card:${recipe.color}"><a href="${href(recipe)}" aria-label="${escape(recipe.short)}">${photo(apps.get(recipe.leadApp))}</a><div><h3><a href="${href(recipe)}">${escape(recipe.short)}</a></h3><p>${escape(recipe.description)}</p></div></article>`).join('')}</div></section></main>`
});

function storeLink(app, recipe, region) {
  const url = new URL(app[region]);
  if (url.hostname !== 'apps.apple.com' || !url.pathname.startsWith(`/${region}/`) || !url.pathname.endsWith(`id${app.id}`)) {
    throw new Error(`Incorrect storefront for ${app.name} ${region}`);
  }
  const group = recipe.surname.toLowerCase().replaceAll(' ', '-');
  const ct = `hla-setup-${group}-${region}`;
  url.searchParams.set('ct', ct);
  const label = region === 'us' ? 'U.S. App Store' : 'Canada';
  return `<a ${region === 'us' ? 'class="store"' : ''} data-campaign="${ct}" href="${escape(url.href)}" aria-label="${escape(`${app.name} – ${label}`)}">${label}</a>`;
}

function appCard(id, recipe) {
  const app = apps.get(id);
  return `<article id="app-${id}" class="app"><h3>${escape(app.name)}</h3><p>${escape(app.description)}</p><div class="links">${storeLink(app, recipe, 'us')}${storeLink(app, recipe, 'ca')}<a href="${escape(app.trialUrl)}" aria-label="Try the browser activity for ${escape(app.name)}">Try in browser</a><a href="${escape(partner+app.screens)}">Screenshots</a></div></article>`;
}

function guidePage(recipe) {
  const app = apps.get(recipe.leadApp);
  const canonical = absolute(href(recipe));
  const fields = recipe.fields.map(([label, val], i) => `<label for="detail-${i}">${escape(label)}</label><input id="detail-${i}" placeholder="${escape(val)}" maxlength="180" autocomplete="off">`).join('');
  const manual = recipe.fields.map(([label, val]) => `${escape(label)}: ${escape(val)}`).join('\n');
  return page({
    title: `${recipe.title} | ${product}`, description: recipe.description, canonical, image: app.image,
    type: 'article',
    schema: { '@context': 'https://schema.org', '@type': 'WebPage', name: recipe.title, description: recipe.description, url: canonical,
      breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: product, item: origin.href },
        { '@type': 'ListItem', position: 2, name: recipe.title, item: canonical }
      ] }
    },
    body: `<main id="main">
<section class="guide-hero" style="--card:${recipe.color}"><div class="shell"><div><a class="back" href="./#find">All setups</a><h1>${escape(recipe.title)}</h1><p>${escape(recipe.intro)}</p></div><figure class="shot"><a href="#app-${app.id}">${photo(app, '', `${app.name} App Store screenshot`, 'eager')}</a><figcaption>${escape(app.name.split(':')[0])} for iPhone</figcaption></figure></div></section>
<div class="body shell"><div class="working"><section aria-labelledby="steps"><h2 id="steps">Set it up</h2><ol class="steps">${recipe.instructions.map(text=>`<li>${escape(text)}</li>`).join('')}</ol><div class="example"><strong>Try this example</strong><p>${escape(recipe.example)}</p></div>${recipe.books.length ? `<aside class="sources" aria-label="Apple Support">${recipe.books.map(([label,url])=>`<a href="${escape(url)}">${escape(label)} · Apple Support</a>`).join('')}</aside>` : ''}</section>
<section class="recipe-note" data-title="${escape(recipe.short)}" aria-labelledby="make-note"><h2 id="make-note">${escape(recipe.fieldTitle)}</h2>${fields}<button data-copy type="button">Copy note</button><p class="privacy">The fields stay on this page. You choose where to paste the note.</p><p class="status" role="status"></p><textarea aria-label="Note to copy" readonly hidden></textarea><noscript><pre>${manual}</pre></noscript></section></div>
<section class="apps-section" aria-labelledby="apps-on-phone"><h2 id="apps-on-phone">When you need it again</h2><p class="apps-intro">Try the browser activity or look inside the app before you download. Current prices and in-app purchases are shown in the App Store.</p><div class="apps">${recipe.apps.map(id=>appCard(id,recipe)).join('')}</div></section>
<nav class="next" aria-label="More iPhone setups">${recipes.filter(r=>r!==recipe).map(r=>`<a href="${href(r)}">${escape(r.short)}</a>`).join('')}</nav></div></main>`
  });
}

const urls = [origin.href, ...recipes.map(recipe => absolute(href(recipe)))];
await Promise.all([
  writeFile(new URL('index.html', out), index),
  ...recipes.map(recipe => writeFile(new URL(href(recipe), out), guidePage(recipe))),
  writeFile(new URL('sitemap.xml', out), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url=>`<url><loc>${escape(url)}</loc></url>`).join('\n')}\n</urlset>\n`),
  writeFile(new URL('robots.txt', out), `User-agent: *\nAllow: /\nSitemap: ${absolute('sitemap.xml')}\n`)
]);
console.log(`Built ${urls.length} canonical pages covering ${apps.size} apps.`);
