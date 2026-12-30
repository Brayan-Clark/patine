// Patine — générateur de site statique, zéro dépendance.
// Usage : node src/build.js   (variables optionnelles : SITE_URL, BASE_PATH)

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import cfg from '../site.config.js';
import { categories, products as rawProducts, featured } from '../content/catalogue.js';
import { illustration } from './illustrations.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'dist');
const BASE = (cfg.basePath || '').replace(/\/$/, '');
const SITE = cfg.url.replace(/\/$/, '');
const BUILD_DATE = new Date().toISOString().slice(0, 10);

// ── utilitaires ──────────────────────────────────────────────
const u = (p) => BASE + p;
const abs = (p) => SITE + BASE + p;
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf1 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const eur = (n) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: n < 10 && n % 1 ? 2 : 0,
    maximumFractionDigits: n < 10 ? 2 : 0,
  }).format(n);
const eurx = (n) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
const years = (n) => (n < 1 ? `${Math.round(n * 12)} mois` : `${nf1.format(n).replace(',0', '')} an${n >= 2 ? 's' : ''}`);
const slugify = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fmtDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const write = (rel, content) => {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
};
const SCORE_LABELS = {
  materiaux: 'Matériaux',
  reparabilite: 'Réparabilité',
  garantie: 'Garantie',
  intemporalite: 'Intemporalité',
  usage: 'Valeur d’usage',
};

// ── données réelles (scripts/fetch-live.js) ──────────────────
const LIVE_DIR = process.env.LIVE_DIR || path.join(ROOT, 'data');
const readLive = (f) => { try { return JSON.parse(fs.readFileSync(path.join(LIVE_DIR, f), 'utf8')); } catch { return null; } };
const ageH = (d) => (d ? (Date.now() - Date.parse(d.fetchedAt)) / 36e5 : Infinity);
const liveAw = readLive('live.json');
const liveAm = readLive('live-amazon.json');
const AW_OK = ageH(liveAw) < 24 * 7; // au-delà d'une semaine, on n'affiche plus de prix
const AM_OK = ageH(liveAm) < 24; // règle Amazon : prix de moins de 24 h
const history = readLive('prices.json') || {};
const DEAL = cfg.live?.dealThreshold ?? 10;
const isSafeUrl = (x) => typeof x === 'string' && /^(https:\/\/|\/(?!\/))/.test(x);
const fmtStamp = (iso) =>
  new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
function liveFor(slug) {
  const aw = AW_OK ? liveAw?.products?.[slug] : null;
  const am = AM_OK ? liveAm?.products?.[slug] : null;
  const offers = [...(am?.offers || []).map((o) => ({ ...o, at: liveAm.fetchedAt })), ...(aw?.offers || []).map((o) => ({ ...o, at: liveAw.fetchedAt }))]
    .filter((o) => isSafeUrl(o.url) && o.price > 0)
    .sort((a, b) => b.inStock - a.inStock || a.price - b.price);
  const imgSrc = [am?.image, aw?.image].find((i) => i && isSafeUrl(i.url));
  if (!offers.length && !imgSrc) return null;
  const best = offers.find((o) => o.inStock) || null;
  // conseil d'achat à partir de l'historique (Awin uniquement)
  const h = (history[slug] || []).filter((x) => Date.now() - Date.parse(x[0]) < 90 * 864e5).map((x) => x[1]);
  let advice = null, dealPct = 0;
  if (best) {
    const rrpPct = best.rrp > best.price ? Math.round((1 - best.price / best.rrp) * 100) : 0;
    if (h.length >= 14) {
      const sorted = [...h].sort((a, b) => a - b);
      const med = sorted[Math.floor(sorted.length / 2)], min = sorted[0];
      const medPct = Math.round((1 - best.price / med) * 100);
      dealPct = Math.max(rrpPct, medPct);
      if (best.price <= min * 1.02) advice = { tone: 'good', text: `Prix au plus bas depuis ${h.length >= 80 ? '90' : h.length} jours` };
      else if (medPct >= 5) advice = { tone: 'good', text: `${medPct} % sous son prix habituel` };
      else if (best.price > med * 1.08) advice = { tone: 'wait', text: 'Plus cher que d’habitude : patientez si vous pouvez' };
      else advice = { tone: 'neutral', text: 'Prix dans la normale' };
    } else if (rrpPct >= 5) {
      dealPct = rrpPct;
      advice = { tone: 'good', text: `${rrpPct} % sous le prix conseillé` };
    }
  }
  const rated = offers.filter((o) => o.rating && o.reviews >= 5).sort((a, b) => b.reviews - a.reviews)[0] || null;
  return { offers, best, image: imgSrc || null, advice, deal: dealPct >= DEAL ? dealPct : 0, rated, history: h };
}

// ── données dérivées ─────────────────────────────────────────
const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
const products = rawProducts.map((p, i) => {
  const vals = Object.values(p.scores);
  const indice = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
  const live = liveFor(p.slug);
  const realPrice = live?.best?.price ?? null;
  const cpy = (realPrice ?? p.price) / p.lifespan;
  const cheapCpy = p.cheap.price / p.cheap.lifespan;
  const cheapTotal = Math.ceil(p.lifespan / p.cheap.lifespan - 1e-9) * p.cheap.price;
  return {
    ...p,
    live,
    realPrice,
    cost: realPrice ?? p.price,
    no: String(i + 1).padStart(3, '0'),
    cat: catBySlug[p.category],
    indice,
    cpy,
    cheapCpy,
    savings: cheapTotal - (realPrice ?? p.price),
    url: `/objet/${p.slug}/`,
  };
});
const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
const deals = products.filter((p) => p.live?.deal).sort((a, b) => b.live.deal - a.live.deal);
for (const p of rawProducts) if (!catBySlug[p.category]) throw new Error(`Rayon inconnu pour ${p.slug}: ${p.category}`);

// ── affiliation ──────────────────────────────────────────────
function offerLink(o) {
  const m = cfg.merchants[o.merchant] || { label: o.merchant, kind: 'direct' };
  const label = o.label || m.label;
  if (m.kind === 'amazon') {
    const tag = cfg.affiliates.amazonTag;
    const base = o.asin ? `https://www.amazon.fr/dp/${o.asin}` : `https://www.amazon.fr/s?k=${encodeURIComponent(o.query)}`;
    return { label, href: tag ? `${base}${base.includes('?') ? '&' : '?'}tag=${encodeURIComponent(tag)}` : base, aff: !!tag };
  }
  const mid = o.awinMid || m.awinMid;
  if (cfg.affiliates.awinPublisherId && mid) {
    return {
      label,
      href: `https://www.awin1.com/cread.php?awinmid=${mid}&awinaffid=${cfg.affiliates.awinPublisherId}&ued=${encodeURIComponent(o.url)}`,
      aff: true,
    };
  }
  if (o.affiliateUrl) return { label, href: o.affiliateUrl, aff: true };
  return { label, href: o.url, aff: false };
}
const liveButton = (p, cls = '') => {
  const b = p.live?.best;
  return b
    ? `<a class="btn btn--primary ${cls}" href="${esc(b.url)}" target="_blank" rel="sponsored nofollow noopener" data-out="${esc(p.slug)}">${eurx(b.price)} chez ${esc(b.merchant)} <span aria-hidden="true">↗</span></a>`
    : '';
};
const offerButtons = (p, cls = '') =>
  liveButton(p, cls) +
  p.offers
    .filter((o) => !(p.live?.best && o.merchant === 'amazon' && p.live.offers.some((x) => x.source === 'amazon')))
    .map((o, i) => {
      const l = offerLink(o);
      const text = (cfg.merchants[o.merchant]?.kind || 'direct') === 'direct' && !o.label ? `Site ${p.brand}` : `Voir chez ${l.label}`;
      return `<a class="btn ${i === 0 && !p.live?.best ? 'btn--primary' : 'btn--ghost'} ${cls}" href="${esc(l.href)}" target="_blank" rel="${l.aff ? 'sponsored ' : ''}nofollow noopener" data-out="${esc(p.slug)}">${esc(text)} <span aria-hidden="true">↗</span></a>`;
    })
    .join('');
const DISCLOSURE = `<p class="disclosure">Lien partenaire : si vous achetez, Patine peut toucher une petite commission. <strong>Le prix reste le même pour vous.</strong> <a href="${u('/transparence/')}">En savoir plus</a></p>`;

// ── composants ───────────────────────────────────────────────
const visual = (p, { eager = false, label = '' } = {}) =>
  p.live?.image
    ? `<img class="photo" src="${esc(p.live.image.url)}" alt="${esc(label || `${p.brand} ${p.name}`)}" ${p.live.image.width ? `width="${+p.live.image.width}" height="${+p.live.image.height}"` : 'width="600" height="450"'} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer">`
    : illustration(p.kind, label);
const priceTag = (p) =>
  p.live?.best
    ? `<p class="pricetag"><b>${eurx(p.live.best.price)}</b>${p.live.best.rrp > p.live.best.price ? ` <s>${eurx(p.live.best.rrp)}</s>` : ''} <span>chez ${esc(p.live.best.merchant)}</span></p>`
    : '';
const gauge = (v, label = true) =>
  `<div class="gauge" style="--v:${v / 10}" role="img" aria-label="Indice Patine ${nf1.format(v)} sur 10"><span class="gauge__fill"></span><span class="gauge__mark"></span></div>${
    label ? `<p class="gauge__legend"><span>Neuf</span><span>Patiné</span></p>` : ''
  }`;

const keepBtn = (p) =>
  `<button class="keep" type="button" data-keep="${p.slug}" aria-pressed="false" title="Garder dans mon carnet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span class="sr">Garder ${esc(p.name)} dans mon carnet</span></button>`;

const card = (p, h = 'h3') => `
<article class="spec" data-cat="${p.category}" data-indice="${p.indice}" data-cpy="${p.cpy.toFixed(4)}" data-price="${p.cost}" data-life="${p.lifespan}" data-q="${esc(slugify(`${p.name} ${p.brand} ${p.cat.name}`))}">
  <a class="spec__link" href="${u(p.url)}">
    <div class="spec__top"><span>N° ${p.no}</span><span>${esc(p.cat.name)}</span></div>
    <div class="spec__art${p.live?.image ? ' spec__art--photo' : ''}">${visual(p)}${p.live?.deal ? `<span class="badge-deal">−${p.live.deal} %</span>` : ''}</div>
    <p class="spec__brand">${esc(p.brand)}${p.since ? ` · depuis ${p.since}` : ''}</p>
    <${h} class="spec__name">${esc(p.name)}</${h}>
    <p class="spec__verdict">${esc(p.verdict)}</p>
    ${priceTag(p)}
    <dl class="spec__facts">
      <div><dt>Indice</dt><dd>${nf1.format(p.indice)}</dd></div>
      <div><dt>Par an</dt><dd>${eur(p.cpy)}</dd></div>
      <div><dt>Durée</dt><dd>${years(p.lifespan)}</dd></div>
    </dl>
  </a>
  ${keepBtn(p)}
</article>`;

const embed = (p) => `
<aside class="embed">
  <a class="embed__art" href="${u(p.url)}" tabindex="-1" aria-hidden="true">${visual(p)}</a>
  <div class="embed__body">
    <p class="embed__kicker">N° ${p.no} · ${esc(p.brand)}</p>
    <p class="embed__name"><a href="${u(p.url)}">${esc(p.name)}</a></p>
    <p class="embed__facts"><span>Indice <b>${nf1.format(p.indice)}</b>/10</span><span><b>${eur(p.cpy)}</b> par an</span><span>${years(p.lifespan)} de service</span>${p.live?.best ? `<span><b>${eurx(p.live.best.price)}</b> chez ${esc(p.live.best.merchant)}</span>` : ''}</p>
    <div class="embed__cta">${offerButtons(p, 'btn--sm')}</div>
  </div>
</aside>`;

const crumbs = (items) =>
  `<nav class="crumbs" aria-label="Fil d’Ariane"><ol>${items
    .map((it, i) => (i < items.length - 1 ? `<li><a href="${u(it[1])}">${esc(it[0])}</a></li>` : `<li aria-current="page">${esc(it[0])}</li>`))
    .join('')}</ol></nav>`;
const crumbsLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: abs(it[1]) })),
});

// ── mini-markdown pour les guides ────────────────────────────
function inline(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\((.+?)\)/g, (_, t, h) => {
      const href = h.startsWith('/') ? u(h) : h;
      const ext = /^https?:/.test(h);
      return `<a href="${href}"${ext ? ' rel="noopener" target="_blank"' : ''}>${t}</a>`;
    });
}
function markdown(src) {
  const lines = src.split('\n');
  const out = [];
  const toc = [];
  const used = [];
  let para = [];
  let list = null;
  let quote = [];
  const flush = () => {
    if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`), (para = []);
    if (list) out.push(`<${list.t}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.t}>`), (list = null);
    if (quote.length) out.push(`<blockquote><p>${inline(quote.join(' '))}</p></blockquote>`), (quote = []);
  };
  for (const raw of lines) {
    const l = raw.trimEnd();
    let m;
    if ((m = l.match(/^::objet\s+(\S+)/))) {
      flush();
      const p = bySlug[m[1]];
      if (!p) throw new Error(`Objet inconnu dans un guide : ${m[1]}`);
      used.push(p.slug);
      out.push(embed(p));
    } else if ((m = l.match(/^(#{2,3})\s+(.*)/))) {
      flush();
      const id = slugify(m[2]);
      if (m[1] === '##') toc.push({ id, text: m[2] });
      out.push(`<h${m[1].length} id="${id}">${inline(m[2])}</h${m[1].length}>`);
    } else if ((m = l.match(/^>\s?(.*)/))) {
      if (para.length || list) flush();
      quote.push(m[1]);
    } else if ((m = l.match(/^(-|\d+\.)\s+(.*)/))) {
      const t = m[1] === '-' ? 'ul' : 'ol';
      if (para.length || quote.length || (list && list.t !== t)) flush();
      list ??= { t, items: [] };
      list.items.push(m[2]);
    } else if (!l.trim()) {
      flush();
    } else {
      if (list || quote.length) flush();
      para.push(l.trim());
    }
  }
  flush();
  return { html: out.join('\n'), toc, used };
}
function frontMatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  const data = {};
  if (m)
    for (const line of m[1].split('\n')) {
      const i = line.indexOf(':');
      if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"(.*)"$/, '$1');
    }
  return { data, body: m ? src.slice(m[0].length) : src };
}

const guides = fs
  .readdirSync(path.join(ROOT, 'content/guides'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const { data, body } = frontMatter(fs.readFileSync(path.join(ROOT, 'content/guides', f), 'utf8'));
    const md = markdown(body);
    const words = body.split(/\s+/).length;
    return { ...data, slug: f.replace(/\.md$/, ''), url: `/guides/${f.replace(/\.md$/, '')}/`, ...md, minutes: Math.max(2, Math.round(words / 220)) };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

// ── assets ───────────────────────────────────────────────────
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const minCss = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{};,>])\s*/g, '$1').replace(/;}/g, '}').trim();
const css = minCss(fs.readFileSync(path.join(ROOT, 'assets/styles.css'), 'utf8'));
const js = fs.readFileSync(path.join(ROOT, 'assets/app.js'), 'utf8');
const hash = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);
const cssFile = `/assets/patine.${hash(css)}.css`;
const jsFile = `/assets/patine.${hash(js)}.js`;
write(cssFile, css);
write(jsFile, js);
for (const f of fs.readdirSync(path.join(ROOT, 'assets'))) {
  if (/\.(png|jpg|webp|svg|ico)$/.test(f)) fs.copyFileSync(path.join(ROOT, 'assets', f), path.join(OUT, 'assets', f));
}
fs.mkdirSync(path.join(OUT, 'assets/og'), { recursive: true });
for (const f of fs.existsSync(path.join(ROOT, 'assets/og')) ? fs.readdirSync(path.join(ROOT, 'assets/og')) : [])
  if (f.endsWith('.png')) fs.copyFileSync(path.join(ROOT, 'assets/og', f), path.join(OUT, 'assets/og', f));
const ogFor = (slug) => (fs.existsSync(path.join(ROOT, `assets/og/${slug}.png`)) ? abs(`/assets/og/${slug}.png`) : null);
const ogDefault = fs.existsSync(path.join(ROOT, 'assets/og.png')) ? abs('/assets/og.png') : null;

const LOGO = `<svg class="mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" class="mark__cu"/><path class="mark__vg" d="M16 2a14 14 0 0 1 9.9 23.9A14 14 0 0 1 6 26c6 0 13-5 13-13 0-4-1.2-7.6-3-11z"/><circle cx="16" cy="16" r="14" class="mark__ring"/></svg>`;

// ── gabarit ──────────────────────────────────────────────────
const NAV = [
  ['Catalogue', '/catalogue/'],
  ['Bons plans', '/bons-plans/'],
  ['Guides', '/guides/'],
  ['Méthode', '/methode/'],
];
function layout({ title, description, pathname, body, jsonld = [], type = 'website', image, bodyClass = '' }) {
  const fullTitle = pathname === '/' ? `${cfg.name} — ${cfg.tagline}` : `${title} · ${cfg.name}`;
  const img = image || ogDefault;
  const nav = NAV.map(
    ([t, h]) => `<a href="${u(h)}"${pathname.startsWith(h) ? ' aria-current="page"' : ''}>${t}</a>`
  ).join('');
  const ld = [].concat(jsonld).map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('');
  return `<!doctype html>
<html lang="${cfg.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(pathname)}">
${cfg.verification?.google ? `<meta name="google-site-verification" content="${esc(cfg.verification.google)}">` : ''}${cfg.verification?.bing ? `<meta name="msvalidate.01" content="${esc(cfg.verification.bing)}">` : ''}${cfg.verification?.pinterest ? `<meta name="p:domain_verify" content="${esc(cfg.verification.pinterest)}">` : ''}
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${cfg.name}">
<meta property="og:locale" content="${cfg.locale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(pathname)}">
${img ? `<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F3EEE3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#191612" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${u('/favicon.svg')}" type="image/svg+xml">
<link rel="manifest" href="${u('/manifest.webmanifest')}">
<link rel="alternate" type="application/rss+xml" title="${cfg.name} — Guides" href="${u('/feed.xml')}">
<link rel="alternate" type="application/rss+xml" title="${cfg.name} — Bons plans" href="${u('/bons-plans/feed.xml')}">
<link rel="stylesheet" href="${u(cssFile)}">
<script>try{var t=localStorage.getItem('patine:theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<script src="${u(jsFile)}" defer></script>
${cfg.goatcounter ? `<script data-goatcounter="https://${cfg.goatcounter}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>` : ''}
${ld}
</head>
<body class="${bodyClass}" data-base="${BASE}">
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="top">
  <div class="wrap top__in">
    <a class="brand" href="${u('/')}" aria-label="${cfg.name}, accueil">${LOGO}<span class="brand__name">${cfg.name}</span></a>
    <nav class="nav" aria-label="Navigation principale">${nav}</nav>
    <div class="tools">
      <button class="tool" type="button" data-search-open aria-label="Rechercher (raccourci /)"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></button>
      <a class="tool tool--carnet" href="${u('/carnet/')}" aria-label="Mon carnet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span class="count" data-count hidden>0</span></a>
      <button class="tool" type="button" data-theme-toggle aria-label="Changer de thème"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" class="solid"/></svg></button>
    </div>
  </div>
  <nav class="mnav" aria-label="Navigation mobile">${nav}</nav>
</header>
<main id="contenu">
${body}
</main>
<footer class="foot">
  <div class="wrap foot__in">
    <div class="foot__brand">
      <a class="brand" href="${u('/')}">${LOGO}<span class="brand__name">${cfg.name}</span></a>
      <p>${esc(cfg.tagline)}. Une revue indépendante qui note les objets sur leur capacité à durer, pas sur leur nouveauté.</p>
    </div>
    <nav aria-label="Rayons"><p class="foot__h">Rayons</p>${categories.map((c) => `<a href="${u(`/rayon/${c.slug}/`)}">${esc(c.name)}</a>`).join('')}</nav>
    <nav aria-label="Patine"><p class="foot__h">Patine</p><a href="${u('/methode/')}">L’Indice Patine</a><a href="${u('/guides/')}">Guides</a><a href="${u('/quiz/')}">Le quiz</a><a href="${u('/a-propos/')}">Qui sommes-nous</a><a href="${u('/contact/')}">Contact</a><a href="${u('/transparence/')}">Transparence &amp; affiliation</a><a href="${u('/feed.xml')}">RSS guides</a><a href="${u('/bons-plans/feed.xml')}">RSS bons plans</a></nav>
    <nav aria-label="Légal"><p class="foot__h">Légal</p><a href="${u('/mentions-legales/')}">Mentions légales</a><a href="${u('/confidentialite/')}">Confidentialité</a></nav>
  </div>
  <div class="wrap foot__legal">
    <p>Patine participe au Programme Partenaires d’Amazon EU et à d’autres programmes d’affiliation. En tant que Partenaire Amazon, Patine réalise un bénéfice sur les achats remplissant les conditions requises. Les budgets affichés sont indicatifs ; vérifiez le prix chez le marchand.</p>
    <p>© ${new Date().getFullYear()} ${cfg.name}. Aucun cookie, aucun traceur publicitaire.</p>
  </div>
</footer>
<dialog class="search" id="search" aria-label="Rechercher">
  <form method="dialog" class="search__bar">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
    <input type="search" placeholder="Une poêle, un couteau, une marque…" aria-label="Rechercher un objet ou un guide" autocomplete="off" data-search-input>
    <button class="search__close" value="close" aria-label="Fermer">Échap</button>
  </form>
  <ul class="search__results" data-search-results role="listbox" aria-label="Résultats"></ul>
</dialog>
</body>
</html>`;
}

// ── pages ────────────────────────────────────────────────────
const pages = []; // pour le sitemap
function page(pathname, opts, priority = 0.6, lastmod = BUILD_DATE) {
  write(pathname === '/404.html' ? '404.html' : path.join(pathname, 'index.html'), layout({ pathname, ...opts }));
  if (pathname !== '/404.html') pages.push({ loc: abs(pathname), priority, lastmod });
}
const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: cfg.name,
  url: abs('/'),
  logo: abs('/favicon.svg'),
};

// Accueil
{
  const hero = bySlug[featured[0]];
  const leaders = [...products].sort((a, b) => a.cpy - b.cpy).slice(0, 5);
  const body = `
<section class="hero">
  <div class="wrap hero__in">
    <div class="hero__text">
      <p class="eyebrow">Revue indépendante · ${products.length} objets inventoriés</p>
      <h1 class="display">Achetez moins.<br>Achetez ce qui <em class="patina-word">patine</em>.</h1>
      <p class="lead">Nous cherchons les objets qui s'améliorent avec le temps : la poêle qu'on lègue, le couteau qu'on affûte, le téléphone qu'on répare. Chacun est noté avec l'<a href="${u('/methode/')}">Indice Patine</a> et son <strong>coût réel par année d'usage</strong>.</p>
      <div class="hero__cta">
        <a class="btn btn--primary" href="${u('/catalogue/')}">Explorer le catalogue</a>
        <a class="btn btn--ghost" href="${u('/guides/cout-par-annee-d-usage/')}">Comprendre le coût par année</a>
      </div>
    </div>
    <a class="plate" href="${u(hero.url)}">
      <div class="plate__frame${hero.live?.image ? ' plate__frame--photo' : ''}">${visual(hero, { eager: true })}</div>
      <div class="plate__label">
        <p class="plate__no">N° ${hero.no} — ${esc(hero.cat.name)}</p>
        <p class="plate__name">${esc(hero.name)}</p>
        <p class="plate__meta">${esc(hero.brand)}, depuis ${hero.since} · ${esc(hero.origin)}</p>
        <p class="plate__price"><span>${eur(hero.cost)}</span> une fois, soit <b>${eur(hero.cpy)}</b> par an pendant ${years(hero.lifespan)}.</p>
      </div>
    </a>
  </div>
</section>

<section class="principles wrap" aria-labelledby="principe">
  <h2 id="principe" class="sr">Le principe Patine</h2>
  <div class="principle"><span class="principle__n">I</span><h3>L’Indice Patine</h3><p>Cinq critères notés sur 10 : matériaux, réparabilité, garantie, intemporalité et valeur d’usage. La <a href="${u('/methode/')}">méthode est publique</a>.</p></div>
  <div class="principle"><span class="principle__n">II</span><h3>Le coût par année</h3><p>Le prix affiché ne dit rien. Divisé par la durée de service, il dit tout. Chaque fiche contient un simulateur.</p></div>
  <div class="principle"><span class="principle__n">III</span><h3>Pas de placement payé</h3><p>Aucune marque ne paie pour figurer ici. Nous vivons de liens partenaires, <a href="${u('/transparence/')}">en toute transparence</a>.</p></div>
</section>

${
    deals.length
      ? `<section class="section wrap" aria-labelledby="deals"><div class="section__head"><h2 id="deals" class="h2">En baisse en ce moment</h2><a class="more" href="${u('/bons-plans/')}">Tous les bons plans →</a></div><div class="grid">${deals.slice(0, 4).map((p) => card(p)).join('')}</div></section>`
      : ''
  }
<section class="section wrap" aria-labelledby="sel">
  <div class="section__head"><h2 id="sel" class="h2">La sélection du moment</h2><a class="more" href="${u('/catalogue/')}">Tout le catalogue →</a></div>
  <div class="grid">${featured.map((s) => card(bySlug[s])).join('')}</div>
</section>

<section class="section section--band" aria-labelledby="palmares">
  <div class="wrap band__in">
    <div>
      <p class="eyebrow">Le palmarès</p>
      <h2 id="palmares" class="h2">Les objets qui coûtent le moins par année</h2>
      <p>Le prix d'achat divisé par la durée de service estimée. Les plus économiques ne sont pas forcément les moins chers en magasin.</p>
    </div>
    <ol class="ranking">${leaders
      .map(
        (p, i) => `<li><a href="${u(p.url)}"><span class="ranking__n">${i + 1}</span><span class="ranking__name">${esc(p.name)}<small>${esc(p.brand)} · ${eur(p.cost)} pour ${years(p.lifespan)}</small></span><span class="ranking__v">${eur(p.cpy)}<small>par an</small></span></a></li>`
      )
      .join('')}</ol>
  </div>
</section>

<div class="wrap"><div class="cta-quiz"><p>Pas sûr de ce qu’il vous faut ? Trois questions suffisent.</p><a class="btn btn--primary" href="${u('/quiz/')}">Faire le quiz</a></div></div>

<section class="section wrap" aria-labelledby="rayons">
  <div class="section__head"><h2 id="rayons" class="h2">Les rayons</h2></div>
  <div class="aisles">${categories
    .map((c) => {
      const items = products.filter((p) => p.category === c.slug);
      return `<a class="aisle" href="${u(`/rayon/${c.slug}/`)}"><span class="aisle__art">${illustration(items[0].kind)}</span><span class="aisle__name">${esc(c.name)}</span><span class="aisle__n">${items.length} objet${items.length > 1 ? 's' : ''}</span></a>`;
    })
    .join('')}</div>
</section>

<section class="section wrap" aria-labelledby="g">
  <div class="section__head"><h2 id="g" class="h2">Guides</h2><a class="more" href="${u('/guides/')}">Tous les guides →</a></div>
  <div class="guides">${guides.slice(0, 3).map(guideCard).join('')}</div>
</section>

<section class="manifesto">
  <div class="wrap"><blockquote><p>« Un objet bien fait ne s’use pas : il se patine. »</p><footer>Le principe de la maison</footer></blockquote></div>
</section>`;
  page(
    '/',
    {
      title: `${cfg.name} — ${cfg.tagline}`,
      description: cfg.description,
      body,
      bodyClass: 'home',
      jsonld: [
        orgLd,
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: cfg.name,
          url: abs('/'),
          inLanguage: 'fr-FR',
        },
      ],
    },
    1
  );
}

function guideCard(g) {
  return `<article class="gcard"><a href="${u(g.url)}"><span class="gcard__art">${illustration(g.kind)}</span><span class="gcard__meta">${fmtDate(g.date)} · ${g.minutes} min</span><h3 class="gcard__title">${esc(g.title)}</h3><p>${esc(g.description)}</p></a></article>`;
}

// Catalogue
{
  const body = `
<section class="wrap page-head">
  ${crumbs([['Accueil', '/'], ['Catalogue', '/catalogue/']])}
  <h1 class="display display--m">Le catalogue</h1>
  <p class="lead">${products.length} objets choisis pour leur capacité à durer. Filtrez par rayon et triez par Indice Patine ou par coût annuel.</p>
</section>
<section class="wrap">
  <div class="filters" data-filters>
    <div class="chips" role="group" aria-label="Rayons">
      <button type="button" class="chip" data-cat="" aria-pressed="true">Tout</button>
      ${categories.map((c) => `<button type="button" class="chip" data-cat="${c.slug}" aria-pressed="false">${esc(c.name)}</button>`).join('')}
    </div>
    <div class="filters__right">
      <label class="field"><span class="sr">Filtrer</span><input type="search" placeholder="Filtrer…" data-filter-q></label>
      <label class="field"><span>Trier par</span>
        <select data-sort>
          <option value="indice">Indice Patine</option>
          <option value="cpy">Coût par an</option>
          <option value="price">Budget</option>
          <option value="life">Durée de vie</option>
        </select>
      </label>
    </div>
  </div>
  <p class="filters__count" data-result-count aria-live="polite">${products.length} objets</p>
  <div class="grid" data-grid>${[...products].sort((a, b) => b.indice - a.indice).map((p) => card(p, 'h2')).join('')}</div>
  <p class="empty" data-empty hidden>Aucun objet ne correspond. Essayez un autre mot.</p>
</section>`;
  page(
    '/catalogue/',
    {
      title: 'Catalogue des objets durables',
      description: `Les ${products.length} objets durables sélectionnés par Patine, notés avec l'Indice Patine et leur coût par année d'usage.`,
      body,
      jsonld: [crumbsLd([['Accueil', '/'], ['Catalogue', '/catalogue/']])],
    },
    0.9
  );
}

// Rayons
for (const c of categories) {
  const items = products.filter((p) => p.category === c.slug).sort((a, b) => b.indice - a.indice);
  const trail = [['Accueil', '/'], ['Catalogue', '/catalogue/'], [c.name, `/rayon/${c.slug}/`]];
  const body = `
<section class="wrap page-head">
  ${crumbs(trail)}
  <p class="eyebrow">Rayon</p>
  <h1 class="display display--m">${esc(c.title)}</h1>
  <p class="lead">${esc(c.intro)}</p>
</section>
<section class="wrap"><div class="grid">${items.map((p) => card(p, 'h2')).join('')}</div></section>
<section class="wrap section"><p class="h3">Autres rayons</p><div class="chips">${categories
    .filter((x) => x !== c)
    .map((x) => `<a class="chip" href="${u(`/rayon/${x.slug}/`)}">${esc(x.name)}</a>`)
    .join('')}</div></section>`;
  page(
    `/rayon/${c.slug}/`,
    {
      title: c.title,
      description: c.intro.slice(0, 155),
      body,
      jsonld: [
        crumbsLd(trail),
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: c.title,
          itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(p.url), name: `${p.brand} ${p.name}` })),
        },
      ],
    },
    0.8
  );
}

// Fiches objets
const MILESTONES = [1, 2, 3, 5, 10, 15, 20, 30, 40, 50];
const totalAt = (price, life, y) => Math.ceil(y / life - 1e-9) * price;
for (const p of products) {
  const trail = [['Accueil', '/'], [p.cat.name, `/rayon/${p.category}/`], [`${p.brand} ${p.name}`, p.url]];
  const horizon = Math.min(Math.ceil(p.lifespan), 40);
  const related = products.filter((x) => x.category === p.category && x !== p).slice(0, 3);
  const inGuides = guides.filter((g) => g.used.includes(p.slug));
  const a = totalAt(p.cost, p.lifespan, horizon);
  const L = p.live;
  const hasAmazon = L?.offers.some((o) => o.source === 'amazon');
  const offersTable = L?.offers.length
    ? `<section class="wrap where" id="ou-acheter" aria-labelledby="ou">
    <div class="section__head"><h2 id="ou" class="h2">Où l’acheter</h2><p class="stamp">Prix relevés automatiquement le ${fmtStamp(L.offers[0].at)}</p></div>
    <div class="table-scroll"><table class="offers">
      <thead><tr><th scope="col">Marchand</th><th scope="col">Prix</th><th scope="col">Disponibilité</th><th scope="col">Avis clients</th><th scope="col"><span class="sr">Lien</span></th></tr></thead>
      <tbody>${L.offers
        .map(
          (o, i) => `<tr${i === 0 && o.inStock ? ' class="is-best"' : ''}><th scope="row">${esc(o.merchant)}${i === 0 && o.inStock ? ' <span class="best">Meilleur prix</span>' : ''}</th>
        <td class="num"><b>${eurx(o.price)}</b>${o.rrp > o.price ? ` <s>${eurx(o.rrp)}</s>` : ''}${o.delivery ? `<small>+ ${eurx(o.delivery)} de livraison</small>` : ''}</td>
        <td>${o.inStock ? '<span class="stock stock--ok">En stock</span>' : '<span class="stock">Indisponible</span>'}</td>
        <td>${o.rating && o.reviews ? `${nf1.format(o.rating)}/5 <small>${Math.round(o.reviews)} avis</small>` : '—'}</td>
        <td><a class="btn btn--sm ${i === 0 ? 'btn--primary' : 'btn--ghost'}" href="${esc(o.url)}" target="_blank" rel="sponsored nofollow noopener" data-out="${esc(p.slug)}">Voir <span aria-hidden="true">↗</span></a></td></tr>`
        )
        .join('')}</tbody>
    </table></div>
    ${hasAmazon ? `<p class="note">Prix Amazon exacts à la date et l’heure indiquées, susceptibles de changer. Le prix et la disponibilité affichés sur Amazon.fr au moment de l’achat s’appliquent.</p>` : ''}
    ${DISCLOSURE}
  </section>`
    : '';
  const b = totalAt(p.cheap.price, p.cheap.lifespan, horizon);
  const body = `
<article class="object" itemscope>
  <div class="wrap">${crumbs(trail)}</div>
  <section class="wrap object__head">
    <figure class="object__plate">
      <div class="plate__frame plate__frame--lg${L?.image ? ' plate__frame--photo' : ''}">${visual(p, { eager: true })}</div>
      ${L?.image ? `<p class="photo-credit">Photo : ${esc(L.image.source || 'marchand')}</p>` : ''}
      <figcaption class="plate__label">
        <p class="plate__no">N° ${p.no} — ${esc(p.cat.name)}</p>
        <p class="plate__meta">${p.since ? `Modèle d’origine : ${p.since}` : ''}${p.origin ? ` · ${esc(p.origin)}` : ''}</p>
      </figcaption>
    </figure>
    <div class="object__info">
      <p class="eyebrow">${esc(p.brand)}</p>
      <h1 class="display display--m">${esc(p.name)}</h1>
      <p class="verdict">${esc(p.verdict)}</p>
      <div class="score">
        <div class="score__big"><span class="score__v">${nf1.format(p.indice)}</span><span class="score__of">/10</span><span class="score__l">Indice Patine</span></div>
        <div class="score__gauge">${gauge(p.indice)}</div>
      </div>
      <dl class="keyfacts">
        ${
          L?.best
            ? `<div><dt>Meilleur prix</dt><dd>${eurx(L.best.price)}<small>chez ${esc(L.best.merchant)}</small></dd></div>`
            : `<div><dt>Budget indicatif</dt><dd>≈ ${eur(p.price)}</dd></div>`
        }
        <div><dt>Durée de service</dt><dd>${years(p.lifespan)}</dd></div>
        <div><dt>Coût par an</dt><dd class="hl">${eur(p.cpy)}</dd></div>
      </dl>
      ${L?.advice || L?.rated ? `<div class="signals">${L.advice ? `<span class="advice advice--${L.advice.tone}">${esc(L.advice.text)}</span>` : ''}${L.rated ? `<span class="rating" title="Note des clients chez ${esc(L.rated.merchant)}"><span class="stars" style="--r:${L.rated.rating / 5}" aria-hidden="true">★★★★★</span> ${nf1.format(L.rated.rating)}/5 · ${Math.round(L.rated.reviews)} avis clients chez ${esc(L.rated.merchant)}</span>` : ''}</div>` : ''}
      <div class="buy">${offerButtons(p)}${keepBtn(p)}</div>
      ${L?.offers.length ? `<p class="disclosure"><a href="#ou-acheter">Comparer ${L.offers.length} offre${L.offers.length > 1 ? 's' : ''} ↓</a> · Lien partenaire, sans surcoût pour vous.</p>` : DISCLOSURE}
    </div>
  </section>

  <section class="wrap object__body">
    <div class="prose">
      <h2>Pourquoi il dure</h2>
      <p>${esc(p.summary)}</p>
      <div class="proscons">
        <div><h3>Ce qu’on aime</h3><ul class="list list--plus">${p.pros.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div><h3>À savoir</h3><ul class="list list--minus">${p.cons.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
      </div>
      <h2>Le faire durer</h2>
      <ol class="list list--steps">${p.care.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <p class="note"><strong>Garantie :</strong> ${esc(p.warranty)}</p>
    </div>
    <aside class="subscores" aria-label="Détail de l’Indice Patine">
      <h2 class="h3">Détail de l’indice</h2>
      <ul>${Object.entries(p.scores)
        .map(([k, v]) => `<li><span>${SCORE_LABELS[k]}</span><span class="bar" style="--v:${v / 10}" aria-hidden="true"></span><b>${v}</b></li>`)
        .join('')}</ul>
      <a class="more" href="${u('/methode/')}">Comment on note →</a>
    </aside>
  </section>

  ${offersTable}
  ${
    (history[p.slug] || []).length >= 7
      ? `<section class="wrap history" aria-labelledby="hist">
    <div class="section__head"><h2 id="hist" class="h2">Historique du meilleur prix</h2><p class="stamp">${history[p.slug].length} relevés · ${esc(L?.advice?.text || '')}</p></div>
    <div class="chart chart--hist" data-history='${esc(JSON.stringify(history[p.slug].slice(-180)))}'></div>
    <details class="calc__table"><summary>Voir les relevés en tableau</summary><table><thead><tr><th scope="col">Date</th><th scope="col">Meilleur prix</th></tr></thead><tbody>${history[p.slug]
      .slice(-30)
      .reverse()
      .map((h) => `<tr><th scope="row">${fmtDate(h[0])}</th><td>${eurx(h[1])}</td></tr>`)
      .join('')}</tbody></table></details>
  </section>`
      : ''
  }

  <section class="wrap calc" id="calcul" data-calc
    data-a-price="${p.cost}" data-a-life="${p.lifespan}" data-a-name="${esc(p.brand)}"
    data-b-price="${p.cheap.price}" data-b-life="${p.cheap.lifespan}" data-b-name="${esc(p.cheap.label)}">
    <div class="calc__head">
      <div>
        <p class="eyebrow">Simulateur</p>
        <h2 class="h2">Ce que ça vous coûte vraiment</h2>
        <p>Coût cumulé, rachats compris, face à : <em>${esc(p.cheap.label.toLowerCase())}</em> (≈ ${eur(p.cheap.price)}, ${years(p.cheap.lifespan)} de durée de vie).</p>
      </div>
      <label class="range">
        <span>Sur <output data-horizon-out>${horizon}</output> ans</span>
        <input type="range" min="1" max="60" value="${horizon}" data-horizon aria-label="Horizon en années">
      </label>
    </div>
    <div class="calc__stats">
      <div class="stat stat--a"><span class="stat__k"><i class="sw sw--a"></i>${esc(p.brand)}</span><span class="stat__v" data-total-a>${eur(a)}</span></div>
      <div class="stat stat--b"><span class="stat__k"><i class="sw sw--b"></i>Alternative bas de gamme</span><span class="stat__v" data-total-b>${eur(b)}</span></div>
      <div class="stat stat--save"><span class="stat__k">Vous économisez</span><span class="stat__v" data-save>${eur(Math.max(0, b - a))}</span></div>
    </div>
    <div class="chart" data-chart></div>
    <details class="calc__table">
      <summary>Voir les chiffres en tableau</summary>
      <table>
        <thead><tr><th scope="col">Après</th><th scope="col">${esc(p.brand)}</th><th scope="col">Alternative</th></tr></thead>
        <tbody>${MILESTONES.map(
          (y) => `<tr><th scope="row">${y} an${y > 1 ? 's' : ''}</th><td>${eur(totalAt(p.cost, p.lifespan, y))}</td><td>${eur(totalAt(p.cheap.price, p.cheap.lifespan, y))}</td></tr>`
        ).join('')}</tbody>
      </table>
    </details>
    <p class="note">Estimations Patine, avec un usage et un entretien normaux. Les prix varient selon les marchands.</p>
  </section>

  ${
    inGuides.length
      ? `<section class="wrap section"><h2 class="h2">Cité dans nos guides</h2><div class="guides">${inGuides.map(guideCard).join('')}</div></section>`
      : ''
  }
  ${
    related.length
      ? `<section class="wrap section"><div class="section__head"><h2 class="h2">Dans le même rayon</h2><a class="more" href="${u(`/rayon/${p.category}/`)}">${esc(p.cat.name)} →</a></div><div class="grid grid--3">${related.map((r) => card(r)).join('')}</div></section>`
      : ''
  }
  <div class="buybar" data-buybar hidden><div class="wrap buybar__in"><span><b>${esc(p.brand)}</b> ${esc(p.name)} · <span class="hl">${eur(p.cpy)}/an</span></span>${offerButtons(p, 'btn--sm')}</div></div>
</article>`;
  page(
    p.url,
    {
      title: `${p.brand} ${p.name} : avis durabilité et coût par an`,
      description: `${p.verdict} Indice Patine ${nf1.format(p.indice)}/10, environ ${eur(p.cpy)} par année d'usage sur ${years(p.lifespan)}.`.slice(0, 160),
      body,
      type: 'article',
      bodyClass: 'is-object',
      image: ogFor(p.slug),
      jsonld: [
        crumbsLd(trail),
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: `${p.brand} ${p.name}`,
          brand: { '@type': 'Brand', name: p.brand },
          category: p.cat.name,
          description: p.summary,
          url: abs(p.url),
          ...(L?.image && /^https:/.test(L.image.url) ? { image: L.image.url } : ogDefault ? { image: ogDefault } : {}),
          ...(L?.offers.length
            ? {
                offers: {
                  '@type': 'AggregateOffer',
                  priceCurrency: 'EUR',
                  lowPrice: Math.min(...L.offers.map((o) => o.price)),
                  highPrice: Math.max(...L.offers.map((o) => o.price)),
                  offerCount: L.offers.length,
                  availability: L.best ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
                },
              }
            : {}),
          review: {
            '@type': 'Review',
            author: { '@type': 'Organization', name: cfg.name },
            reviewBody: p.verdict,
            reviewRating: { '@type': 'Rating', ratingValue: p.indice, bestRating: 10, worstRating: 0 },
            positiveNotes: { '@type': 'ItemList', itemListElement: p.pros.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x })) },
            negativeNotes: { '@type': 'ItemList', itemListElement: p.cons.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x })) },
          },
        },
      ],
    },
    0.8
  );
}

// Bons plans — 100 % automatique, recalculé à chaque passage du robot
{
  const stamp = [liveAw, liveAm].filter(Boolean).map((d) => d.fetchedAt).sort().pop();
  const body = `
<section class="wrap page-head">
  ${crumbs([['Accueil', '/'], ['Bons plans', '/bons-plans/']])}
  <p class="eyebrow">Mis à jour automatiquement${stamp ? ` · ${fmtStamp(stamp)}` : ''}</p>
  <h1 class="display display--m">Bons plans durables</h1>
  <p class="lead">Uniquement des objets du catalogue, quand leur prix baisse vraiment : au moins ${DEAL} % sous le prix barré du marchand ou sous leur prix habituel des 90 derniers jours. Pas de fausse promo.</p>
</section>
<section class="wrap">${
    deals.length
      ? `<div class="grid">${deals.map((p) => card(p, 'h2')).join('')}</div>`
      : `<p class="empty">Aucune baisse de prix significative en ce moment sur les objets du catalogue. Les prix sont vérifiés plusieurs fois par jour : repassez bientôt, ou parcourez le <a href="${u('/catalogue/')}">catalogue</a>.</p>`
  }</section>`;
  page('/bons-plans/', { title: 'Bons plans sur des objets durables', description: `Les vraies baisses de prix sur les objets durables sélectionnés par Patine, vérifiées automatiquement plusieurs fois par jour.`, body }, 0.8);
}

// Guides
{
  const body = `
<section class="wrap page-head">
  ${crumbs([['Accueil', '/'], ['Guides', '/guides/']])}
  <h1 class="display display--m">Guides</h1>
  <p class="lead">Pour choisir, entretenir et réparer. Pas de « top 10 des promos » : des explications qui restent vraies dans dix ans.</p>
</section>
<section class="wrap"><div class="guides guides--all">${guides.map(guideCard).join('')}</div></section>`;
  page('/guides/', { title: 'Guides pour acheter durable', description: 'Guides Patine : choisir, entretenir et réparer des objets durables. Coût par année d’usage, matériaux, garanties.', body }, 0.8);
}
for (const g of guides) {
  const trail = [['Accueil', '/'], ['Guides', '/guides/'], [g.title, g.url]];
  const body = `
<article class="guide">
  <header class="wrap guide__head">
    ${crumbs(trail)}
    <p class="eyebrow">Guide · ${fmtDate(g.date)} · ${g.minutes} min de lecture</p>
    <h1 class="display display--m">${esc(g.title)}</h1>
    <p class="lead">${esc(g.description)}</p>
  </header>
  <div class="wrap guide__layout">
    <nav class="toc" aria-label="Sommaire"><p class="toc__h">Sommaire</p><ol>${g.toc.map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join('')}</ol></nav>
    <div class="prose prose--guide">${g.html}${g.used.length ? DISCLOSURE : ''}</div>
  </div>
  <section class="wrap section"><h2 class="h2">À lire aussi</h2><div class="guides">${guides.filter((x) => x !== g).slice(0, 3).map(guideCard).join('')}</div></section>
</article>`;
  page(
    g.url,
    {
      title: g.title,
      description: g.description,
      body,
      type: 'article',
      jsonld: [
        crumbsLd(trail),
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: g.title,
          description: g.description,
          datePublished: g.date,
          dateModified: g.date,
          inLanguage: 'fr-FR',
          author: { '@type': 'Person', name: cfg.about.person, url: abs('/a-propos/') },
          publisher: { '@type': 'Organization', name: cfg.name, logo: { '@type': 'ImageObject', url: abs('/favicon.svg') } },
          mainEntityOfPage: abs(g.url),
          ...(ogDefault ? { image: ogDefault } : {}),
        },
      ],
    },
    0.7,
    g.date
  );
}

// Pages éditoriales
const simple = (pathname, title, description, html, priority = 0.4) =>
  page(
    pathname,
    {
      title,
      description,
      body: `<section class="wrap page-head">${crumbs([['Accueil', '/'], [title, pathname]])}<h1 class="display display--m">${esc(title)}</h1></section><section class="wrap"><div class="prose prose--page">${html}</div></section>`,
    },
    priority
  );

simple(
  '/methode/',
  'L’Indice Patine, notre méthode',
  'Comment Patine note la durabilité des objets : matériaux, réparabilité, garantie, intemporalité et valeur d’usage, chacun sur 10.',
  `<p class="lead">L’Indice Patine répond à une seule question : <strong>cet objet sera-t-il encore là, et encore utile, dans vingt ans ?</strong> Il est la moyenne de cinq critères notés de 0 à 10.</p>
  <div class="criteria">
    <div><h2>Matériaux</h2><p>Fonte, acier carbone, bois massif, verre trempé ou laine dense résistent à l’usure. Les revêtements fragiles, les plastiques fins et les collages font baisser la note.</p></div>
    <div><h2>Réparabilité</h2><p>Pièces détachées vendues au détail, assemblage vissé, possibilité de réparer soi-même ou chez un artisan. Un objet qu’on ne peut pas ouvrir est un objet jetable.</p></div>
    <div><h2>Garantie</h2><p>La garantie légale de deux ans est le minimum (5/10). Une garantie commerciale longue, ou à vie, montre que la marque s’engage sur la durée.</p></div>
    <div><h2>Intemporalité</h2><p>Un design inchangé depuis des décennies ne se démode pas. Nous valorisons les modèles produits sur la durée et les formes simples.</p></div>
    <div><h2>Valeur d’usage</h2><p>Le rapport entre ce que l’objet coûte et le service qu’il rend chaque jour. C’est là qu’intervient le coût par année.</p></div>
  </div>
  <h2>Le coût par année d’usage</h2>
  <p>Nous divisons un budget indicatif par une durée de service estimée, avec un usage et un entretien normaux. Ces durées sont des estimations prudentes, fondées sur la construction de l’objet, l’historique du modèle et les garanties du fabricant. Elles ne sont pas des promesses.</p>
  <h2>Ce que nous ne faisons pas</h2>
  <ul><li>Nous n’acceptons aucun paiement pour figurer dans le catalogue ou améliorer une note.</li><li>Nous ne recevons pas de produits en échange d’un avis favorable.</li><li>Nous n’affichons pas de « promos du jour » : un bon objet reste un bon objet au prix normal.</li></ul>
  <p>Une erreur, un objet à proposer ? Écrivez-nous : ${esc(cfg.editor.email)}.</p>`,
  0.6
);

simple(
  '/transparence/',
  'Transparence et affiliation',
  'Comment Patine se finance : liens partenaires, aucune publicité, aucun placement payé.',
  `<p class="lead">Patine est gratuit, sans publicité et sans cookie. Il se finance grâce à l’<strong>affiliation</strong>.</p>
  <h2>Comment ça marche</h2>
  <p>Certains liens « Voir chez… » sont des liens partenaires. Si vous achetez après avoir cliqué, le marchand nous reverse une petite commission. <strong>Vous ne payez pas un centime de plus.</strong></p>
  <p>Patine participe au Programme Partenaires d’Amazon EU, un programme d’affiliation conçu pour permettre à des sites de percevoir une rémunération grâce à la création de liens vers Amazon.fr. En tant que Partenaire Amazon, nous réalisons un bénéfice sur les achats remplissant les conditions requises. Nous pouvons aussi être affiliés à d’autres réseaux (Awin, etc.).</p>
  <h2>Notre engagement</h2>
  <ul><li>La commission ne change jamais une note ni un classement.</li><li>Quand le meilleur choix est un objet sans programme d’affiliation, nous le recommandons quand même.</li><li>Les liens partenaires sont marqués et signalés à côté de chaque bouton d’achat.</li></ul>
  <h2>Les prix</h2>
  <p>Les budgets affichés sont des ordres de grandeur du marché, utilisés pour le calcul du coût par année. Ils ne sont pas des prix de vente : vérifiez toujours le prix chez le marchand.</p>`
);

simple(
  '/mentions-legales/',
  'Mentions légales',
  'Mentions légales du site Patine.',
  `<h2>Éditeur</h2><p>${esc(cfg.editor.name)}<br>${esc(cfg.editor.address)}<br>Contact : ${esc(cfg.editor.email)}</p>
  <p>Directeur de la publication : ${esc(cfg.editor.director)}</p>${cfg.editor.registration ? `<p>Immatriculation : ${esc(cfg.editor.registration)}</p>` : ""}
  <h2>Hébergement</h2><p>${esc(cfg.host)}</p>
  <h2>Propriété intellectuelle</h2><p>Les textes et illustrations de Patine sont originaux. Les noms de marques cités appartiennent à leurs propriétaires respectifs et sont utilisés à des fins d’information.</p>
  <h2>Affiliation</h2><p>Voir la page <a href="${u('/transparence/')}">Transparence et affiliation</a>.</p>`,
  0.2
);

simple(
  '/confidentialite/',
  'Confidentialité',
  'Patine ne dépose aucun cookie et ne collecte aucune donnée personnelle.',
  `<p class="lead">Court et simple : <strong>nous ne déposons aucun cookie et ne collectons aucune donnée personnelle.</strong></p>
  <h2>Votre carnet</h2><p>Les objets que vous gardez dans « Mon carnet » et votre choix de thème sont enregistrés <em>uniquement dans votre navigateur</em> (stockage local). Ils ne nous sont jamais envoyés. Vous pouvez les effacer à tout moment depuis la page Carnet.</p>
  <h2>Mesure d’audience</h2><p>${
    cfg.goatcounter
      ? 'Nous utilisons GoatCounter, un outil de statistiques sans cookie qui ne collecte aucune donnée personnelle identifiable.'
      : 'Aucun outil de mesure d’audience n’est actif.'
  }</p>
  <h2>Liens marchands</h2><p>Quand vous cliquez sur un lien vers un marchand (Amazon, etc.), vous quittez Patine : la politique de confidentialité du marchand s’applique alors, y compris pour ses cookies d’affiliation.</p>`,
  0.2
);

// Carnet (rendu par le navigateur, à partir de search.json)
page(
  '/carnet/',
  {
    title: 'Mon carnet',
    description: 'Les objets que vous avez gardés, comparés côte à côte.',
    body: `<section class="wrap page-head">${crumbs([['Accueil', '/'], ['Mon carnet', '/carnet/']])}<h1 class="display display--m">Mon carnet</h1><p class="lead">Gardez des objets avec le signet <svg class="inline-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg> pour les comparer ici. Tout reste dans votre navigateur.</p></section>
<section class="wrap" data-carnet><p class="empty">Votre carnet est vide pour l’instant. <a href="${u('/catalogue/')}">Parcourir le catalogue →</a></p></section>`,
  },
  0.1
);
pages.pop(); // le carnet n'a rien à faire dans le sitemap
// noindex pour le carnet
{
  const f = path.join(OUT, 'carnet/index.html');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex">'));
}

// Qui sommes-nous
{
  const A = cfg.about;
  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: A.person,
    jobTitle: A.role,
    address: { '@type': 'PostalAddress', addressLocality: 'Antsiranana', addressCountry: 'MG' },
    sameAs: Object.values(A.links || {}),
    worksFor: { '@type': 'Organization', name: cfg.name, url: abs('/') },
  };
  const body = `<section class="wrap page-head">${crumbs([['Accueil', '/'], ['Qui sommes-nous', '/a-propos/']])}<p class="eyebrow">Qui sommes-nous</p><h1 class="display display--m">${esc(A.hook)}</h1></section>
<section class="wrap about">
  <aside class="about__card">
    <div class="about__mark">${LOGO}</div>
    <p class="about__name">${esc(A.person)}</p>
    <p class="about__role">${esc(A.role)}</p>
    <p class="about__loc">${esc(A.location)}</p>
    <ul class="about__links">${Object.entries(A.links || {}).map(([k, v]) => `<li><a href="${esc(v)}" rel="me noopener" target="_blank">${esc(k)} ↗</a></li>`).join('')}</ul>
  </aside>
  <div class="prose prose--page">
    ${A.bio.map((p, i) => `<p${i === 0 ? ' class="lead"' : ''}>${esc(p)}</p>`).join('')}
    <h2>Comment nous choisissons</h2>
    <p>Chaque objet est analysé selon les cinq critères de l’<a href="${u('/methode/')}">Indice Patine</a> : matériaux, réparabilité, garantie, intemporalité et valeur d’usage. Nous croisons les informations des fabricants, les conditions de garantie, la disponibilité des pièces détachées, l’historique des modèles et les retours d’utilisateurs.</p>
    <p>Les prix, les stocks et les avis clients des marchands sont relevés automatiquement plusieurs fois par jour. Les notes, elles, sont toujours attribuées à la main.</p>
    <h2>Notre indépendance</h2>
    <p>Aucune marque ne paie pour apparaître ici. Nous gagnons une commission quand vous achetez via certains liens, sans surcoût pour vous. Tous les détails sont sur la page <a href="${u('/transparence/')}">Transparence</a>.</p>
    <h2>Nous écrire</h2>
    <p>Une erreur, un objet qui mériterait sa place, une question ? <a href="${u('/contact/')}">Contactez-nous</a>.</p>
  </div>
</section>`;
  page('/a-propos/', { title: 'Qui sommes-nous', description: `${A.person}, ${A.role.toLowerCase()} basé à Madagascar : pourquoi Patine recommande des objets conçus pour durer, et comment le site est financé.`, body, type: 'profile', jsonld: [personLd, crumbsLd([['Accueil', '/'], ['Qui sommes-nous', '/a-propos/']])] }, 0.5);
}

// Contact
simple(
  '/contact/',
  'Contact',
  'Écrire à Patine : suggestion d’objet, correction, partenariat.',
  cfg.contactFormAction
    ? `<p class="lead">Une suggestion d’objet, une correction, une question ? Nous lisons tous les messages.</p>
  <form class="form" action="${esc(cfg.contactFormAction)}" method="POST">
    <label>Votre nom<input name="name" required autocomplete="name"></label>
    <label>Votre e-mail<input type="email" name="email" required autocomplete="email"></label>
    <label>Sujet<select name="subject"><option>Suggestion d’objet</option><option>Correction</option><option>Partenariat / marque</option><option>Autre</option></select></label>
    <label>Message<textarea name="message" rows="6" required></textarea></label>
    <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" class="sr" aria-hidden="true">
    <button class="btn btn--primary" type="submit">Envoyer</button>
    <p class="note">Votre e-mail sert uniquement à vous répondre.</p>
  </form>`
    : `<p class="lead">Une suggestion d’objet, une correction, une question ? Écrivez-nous à <a href="mailto:${esc(cfg.editor.email)}">${esc(cfg.editor.email)}</a>.</p>`,
  0.4
);

// Quiz
page(
  '/quiz/',
  {
    title: 'Quel objet vous durera toute une vie ?',
    description: 'Trois questions pour trouver l’objet durable qui vous correspond : rayon, budget et priorité (durée, réparabilité, garantie ou coût par an).',
    body: `<section class="wrap page-head">${crumbs([['Accueil', '/'], ['Le quiz', '/quiz/']])}<p class="eyebrow">Trois questions, trente secondes</p><h1 class="display display--m">Quel objet vous durera toute une vie ?</h1></section>
<section class="wrap">
  <form class="quiz" data-quiz>
    <fieldset><legend><span>I.</span> Pour quel usage ?</legend>
      <label><input type="radio" name="cat" value="" checked><span>Peu importe</span></label>
      ${categories.map((c) => `<label><input type="radio" name="cat" value="${c.slug}"><span>${esc(c.name)}</span></label>`).join('')}
    </fieldset>
    <fieldset><legend><span>II.</span> Votre budget ?</legend>
      <label><input type="radio" name="budget" value="30"><span>Moins de 30 €</span></label>
      <label><input type="radio" name="budget" value="100"><span>Moins de 100 €</span></label>
      <label><input type="radio" name="budget" value="300"><span>Moins de 300 €</span></label>
      <label><input type="radio" name="budget" value="" checked><span>Sans limite</span></label>
    </fieldset>
    <fieldset><legend><span>III.</span> Ce qui compte le plus pour vous ?</legend>
      <label><input type="radio" name="prio" value="life" checked><span>Qu’il dure le plus longtemps possible</span></label>
      <label><input type="radio" name="prio" value="cpy"><span>Le coût le plus bas par année</span></label>
      <label><input type="radio" name="prio" value="rep"><span>Pouvoir le réparer</span></label>
      <label><input type="radio" name="prio" value="gar"><span>Une garantie solide</span></label>
    </fieldset>
    <button class="btn btn--primary" type="submit">Voir mes objets</button>
  </form>
  <div class="quiz__out" data-quiz-out aria-live="polite"></div>
  <noscript><p>Le quiz nécessite JavaScript. Parcourez plutôt le <a href="${u('/catalogue/')}">catalogue</a>.</p></noscript>
</section>`,
  },
  0.6
);

// 404
page('/404.html', {
  title: 'Page introuvable',
  description: 'Cette page n’existe pas ou plus.',
  body: `<section class="wrap page-head notfound"><p class="eyebrow">Erreur 404</p><h1 class="display">Cet objet n’a pas survécu.</h1><p class="lead">C’est bien la seule chose ici qui n’a pas duré. Cherchez plutôt dans le <a href="${u('/catalogue/')}">catalogue</a> ou revenez à l’<a href="${u('/')}">accueil</a>.</p></section>`,
});

// ── fichiers techniques ──────────────────────────────────────
write(
  'search.json',
  JSON.stringify({
    products: products.map((p) => ({
      s: p.slug,
      n: p.name,
      b: p.brand,
      c: p.cat.name,
      no: p.no,
      i: p.indice,
      p: p.price,
      l: p.lifespan,
      y: Math.round(p.cpy * 100) / 100,
      u: u(p.url),
      cs: p.category,
      r: p.scores.reparabilite,
      g: p.scores.garantie,
      v: p.verdict,
      k: slugify(`${p.name} ${p.brand} ${p.cat.name} ${p.verdict}`),
    })),
    guides: guides.map((g) => ({ t: g.title, u: u(g.url), k: slugify(`${g.title} ${g.description}`) })),
  })
);

write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${p.loc}</loc><lastmod>${p.lastmod}</lastmod><priority>${p.priority}</priority></url>`).join('\n')}
</urlset>
`
);
if (cfg.verification?.indexnow) write(`${cfg.verification.indexnow}.txt`, cfg.verification.indexnow);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: ${u('/carnet/')}\n\nSitemap: ${abs('/sitemap.xml')}\n`);
write(
  'feed.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${cfg.name} — Guides</title>
<link>${abs('/')}</link>
<description>${esc(cfg.description)}</description>
<language>fr-fr</language>
<atom:link href="${abs('/feed.xml')}" rel="self" type="application/rss+xml"/>
${guides
  .map(
    (g) => `<item><title>${esc(g.title)}</title><link>${abs(g.url)}</link><guid>${abs(g.url)}</guid><pubDate>${new Date(g.date + 'T08:00:00Z').toUTCString()}</pubDate><description>${esc(g.description)}</description></item>`
  )
  .join('\n')}
</channel>
</rss>
`
);
write(
  'bons-plans/feed.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${cfg.name} — Bons plans durables</title>
<link>${abs('/bons-plans/')}</link>
<description>Les vraies baisses de prix sur les objets durables du catalogue Patine.</description>
<language>fr-fr</language>
<atom:link href="${abs('/bons-plans/feed.xml')}" rel="self" type="application/rss+xml"/>
${deals
  .map(
    (p) => `<item><title>${esc(`−${p.live.deal} % : ${p.brand} ${p.name} à ${eurx(p.live.best.price)}`)}</title><link>${abs(p.url)}</link><guid isPermaLink="false">${esc(`${p.slug}-${p.live.best.price}`)}</guid><pubDate>${new Date(p.live.best.at || Date.now()).toUTCString()}</pubDate><description>${esc(`${p.verdict} Chez ${p.live.best.merchant}.`)}</description></item>`
  )
  .join('\n')}
</channel>
</rss>
`
);
const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#B4582A"/><path fill="#00826A" d="M16 2a14 14 0 0 1 9.9 23.9A14 14 0 0 1 6 26c6 0 13-5 13-13 0-4-1.2-7.6-3-11z"/><circle cx="16" cy="16" r="14" fill="none" stroke="#1F1B16" stroke-width="2"/></svg>`;
write('favicon.svg', FAVICON);
write(
  'manifest.webmanifest',
  JSON.stringify({
    name: `${cfg.name} — ${cfg.tagline}`,
    short_name: cfg.name,
    start_url: u('/'),
    display: 'standalone',
    background_color: '#F3EEE3',
    theme_color: '#F3EEE3',
    lang: 'fr',
    icons: [{ src: u('/favicon.svg'), sizes: 'any', type: 'image/svg+xml' }],
  })
);
write('.nojekyll', '');
// En-têtes Cloudflare Pages : cache long des fichiers versionnés + sécurité
write(
  '_headers',
  `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  X-Frame-Options: SAMEORIGIN

/assets/patine.*
  Cache-Control: public, max-age=31536000, immutable

/assets/og/*
  Cache-Control: public, max-age=604800
`
);
if (cfg.domain) write('CNAME', cfg.domain + '\n');

// ── bilan ────────────────────────────────────────────────────
const warn = [];
if (!cfg.affiliates.amazonTag) warn.push('amazonTag vide : les liens Amazon ne rapportent rien tant que vous ne l’avez pas renseigné.');
if (cfg.editor.name.startsWith('[')) warn.push('Mentions légales à compléter dans site.config.js (editor).');
if (!ogDefault) warn.push('assets/og.png absent : lancez `npm run og` pour générer l’image de partage.');
console.log(`✓ ${pages.length + 2} pages générées dans dist/ (base "${BASE || '/'}", url ${SITE})`);
for (const w of warn) console.log(`  ⚠ ${w}`);
