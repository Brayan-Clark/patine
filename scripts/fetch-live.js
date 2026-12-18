// ─────────────────────────────────────────────────────────────
//  Patine — collecte des données réelles (lancé par GitHub Actions)
//
//  Sources :
//   • Awin   : catalogues produits des marchands où vous êtes accepté
//              → photos, prix, prix barrés, stock, notes clients, liens traqués
//   • Amazon : Creators API (exige 10 ventes / 30 jours côté Amazon)
//              → photo, prix, disponibilité
//
//  Sorties (dossier data/) :
//   live.json          données Awin (versionnées)
//   prices.json        historique quotidien du meilleur prix (Awin)
//   live-amazon.json   données Amazon (NON versionnées : licence Amazon)
//   candidates.json/md nouveaux produits repérés pour validation
//
//  Secrets (variables d'environnement) :
//   AWIN_FEED_LIST_URL            adresse « Feed List Download » (Toolbox → Create-a-Feed)
//                                 (ou AWIN_FEED_KEY : la clé seule, l'adresse est reconstruite)
//   AMAZON_CREDENTIAL_ID / _SECRET identifiants Creators API
//   AMAZON_PARTNER_TAG            (sinon site.config.js → amazonTag)
//
//  Ne fait JAMAIS échouer le build : en cas d'erreur, l'ancien fichier reste.
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { Readable } from 'node:stream';
import cfg from '../site.config.js';
import { products } from '../content/catalogue.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = process.env.LIVE_DIR || path.join(ROOT, 'data');
const env = process.env;
const NOW = new Date();
const TODAY = NOW.toISOString().slice(0, 10);
fs.mkdirSync(DATA, { recursive: true });

const log = (...a) => console.log('[live]', ...a);
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const num = (v) => {
  let t = String(v ?? '').replace(/[^\d.,-]/g, '');
  if (t.includes(',') && t.includes('.')) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else t = t.replace(',', '.');
  const n = parseFloat(t);
  return Number.isFinite(n) && n > 0 ? n : null;
};
const httpsUrl = (u) => {
  if (!u) return null;
  const s = String(u).trim().replace(/^http:\/\//, 'https://');
  try { return new URL(s).protocol === 'https:' ? s : null; } catch { return null; }
};
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')); } catch { return d; } };
const writeJson = (f, v) => fs.writeFileSync(path.join(DATA, f), JSON.stringify(v, null, 1) + '\n');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ── règles de correspondance ─────────────────────────────────
const rules = products
  .filter((p) => p.match)
  .map((p) => ({ slug: p.slug, price: p.price, all: (p.match.all || []).map(norm), any: (p.match.any || []).map(norm), none: (p.match.none || []).map(norm) }));
function matchProduct(text, price) {
  for (const r of rules) {
    if (!r.all.every((t) => text.includes(t))) continue;
    if (r.any.length && !r.any.some((t) => text.includes(t))) continue;
    if (r.none.some((t) => text.includes(t))) continue;
    if (price < r.price * 0.4 || price > r.price * 2.5) continue; // garde-fou anti-accessoire / anti-lot
    return r.slug;
  }
  return null;
}
const watchBrands = (cfg.live?.watchBrands || []).map(norm);
const watchKw = (cfg.live?.watchKeywords || []).map(norm);
const ignoreKw = (cfg.live?.ignoreWords || []).map(norm);

// ── lecteur CSV en flux (gère guillemets, retours à la ligne, gros fichiers) ──
async function* csvRecords(stream, delim = ',') {
  const dec = new TextDecoder('utf-8');
  let field = '', row = [], inQ = false, afterQ = false, header = null;
  const emit = function* () {
    row.push(field); field = '';
    if (!header) header = row.map((h) => h.trim());
    else if (row.length > 1 || row[0] !== '') yield Object.fromEntries(header.map((h, i) => [h, row[i] ?? '']));
    row = [];
  };
  for await (const buf of stream) {
    const chunk = typeof buf === 'string' ? buf : dec.decode(buf, { stream: true });
    for (let i = 0; i < chunk.length; i++) {
      const c = chunk[i];
      if (inQ) {
        if (c === '"') { inQ = false; afterQ = true; } else field += c;
        continue;
      }
      if (c === '"') { if (afterQ) field += '"'; inQ = true; afterQ = false; continue; }
      afterQ = false;
      if (c === delim) { row.push(field); field = ''; }
      else if (c === '\n') yield* emit();
      else if (c !== '\r') field += c;
    }
  }
  if (field || row.length) yield* emit();
}
async function fetchStream(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'patine-site-builder' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} sur ${url.replace(/apikey\/[^/]+/, 'apikey/***')}`);
  const body = Readable.fromWeb(res.body);
  // détecte le gzip aux octets magiques, quel que soit l'en-tête
  const it = body[Symbol.asyncIterator]();
  const first = await it.next();
  const head = first.value ? Buffer.from(first.value) : Buffer.alloc(0);
  const rest = Readable.from((async function* () { if (head.length) yield head; for (let r = await it.next(); !r.done; r = await it.next()) yield r.value; })());
  return head[0] === 0x1f && head[1] === 0x8b ? rest.pipe(zlib.createGunzip()) : rest;
}
// Les flux existent en deux formats : « Awin » (product_name, search_price…)
// et « Google » (title, price « 12.99 EUR », image_link…). On lit les deux,
// sans tenir compte de la casse des en-têtes.
const pick = (row, keys) => {
  for (const k of keys) {
    const v = row[k] ?? row[k.toLowerCase()] ?? row[k.toUpperCase()];
    if (v != null && String(v).trim() !== '') return String(v).trim();
  }
  return '';
};
const F = {
  name: ['product_name', 'title'],
  brand: ['brand_name', 'brand'],
  price: ['search_price', 'store_price', 'display_price', 'sale_price', 'price'],
  rrp: ['rrp_price', 'base_price', 'product_price_old', 'price'],
  stock: ['in_stock', 'stock_status', 'is_for_sale', 'availability'],
  merchant: ['merchant_name'],
  url: ['aw_deep_link', 'link', 'merchant_deep_link'],
  delivery: ['delivery_cost', 'shipping'],
  rating: ['average_rating', 'rating', 'product_rating'],
  reviews: ['reviews', 'number_of_reviews', 'product_review_count'],
  image: ['large_image', 'merchant_image_url', 'aw_image_url', 'image_link'],
  ean: ['ean', 'product_GTIN', 'gtin'],
  description: ['description', 'product_short_description'],
};
// Lien traqué : on garde un lien awin1.com tel quel, sinon on l'enveloppe.
const PUB = env.AWIN_PUBLISHER_ID || cfg.affiliates.awinPublisherId;
const tracked = (url, advertiserId) => {
  if (!url) return null;
  if (/^https:\/\/(www\.)?awin1\.com\//.test(url)) return url;
  return PUB && advertiserId ? `https://www.awin1.com/cread.php?awinmid=${advertiserId}&awinaffid=${PUB}&ued=${encodeURIComponent(url)}` : null;
};

// ── AWIN ─────────────────────────────────────────────────────
async function awin() {
  // Adresse « Feed List Download » (Toolbox → Create-a-Feed, en haut de page).
  const listUrl =
    env.AWIN_FEED_LIST_URL ||
    (env.AWIN_FEED_KEY && PUB && `https://ui.awin.com/productdata-darwin-download/publisher/${PUB}/${env.AWIN_FEED_KEY}/1/feedList`);
  if (!listUrl) { log('Awin : pas de AWIN_FEED_LIST_URL, ignoré.'); return null; }
  const regions = (env.AWIN_REGIONS || 'FR').split(',').map((s) => s.trim().toUpperCase());
  // politesse demandée par Awin : ne pas taper pile à l'heure
  if (!env.AWIN_NO_DELAY) await sleep(10_000 + Math.random() * 50_000);
  const feeds = [];
  for await (const f of csvRecords(await fetchStream(listUrl))) {
    const status = norm(f['Membership Status']);
    const region = String(f['Primary Region'] || '').toUpperCase();
    if (regions.length && region && !regions.includes(region)) continue;
    // Rejoint → offres et prix. Non rejoint → veille seulement (ses liens ne rapportent rien).
    const joined = !/not|non/.test(status) && /active|joined/.test(status);
    if (f.URL) feeds.push({ id: f['Feed ID'], advertiserId: f['Advertiser ID'], name: f['Advertiser Name'], url: f.URL, joined });
  }
  log(`Awin : ${feeds.filter((f) => f.joined).length} flux de marchands rejoints, ${feeds.filter((f) => !f.joined).length} en veille.`);
  const found = {}; // slug → merchant → offre
  const candidates = new Map();
  let rows = 0;
  for (const feed of feeds) {
    try {
      for await (const r of csvRecords(await fetchStream(feed.url))) {
        rows++;
        const name = pick(r, F.name);
        const brand = pick(r, F.brand);
        const price = num(pick(r, F.price));
        if (!name || !price) continue;
        const text = norm(`${brand} ${name}`);
        const stockRaw = norm(pick(r, F.stock)).replace(/_/g, ' ');
        const inStock = stockRaw === '' ? true : /^(1|yes|true|oui|in stock|en stock|instock|available|disponible)$/.test(stockRaw);
        const rrp = num(pick(r, F.rrp));
        const offer = {
          merchant: pick(r, F.merchant) || feed.name,
          title: name,
          price,
          rrp: rrp && rrp > price ? rrp : null,
          currency: pick(r, ['currency']) || 'EUR',
          url: httpsUrl(tracked(pick(r, F.url), feed.advertiserId)),
          inStock,
          delivery: num(pick(r, F.delivery)),
          rating: num(pick(r, F.rating)),
          reviews: num(pick(r, F.reviews)),
          image: httpsUrl(pick(r, F.image)),
          ean: pick(r, F.ean),
          advertiserId: feed.advertiserId,
          source: 'awin',
        };
        if (!offer.url) continue;
        if (offer.rating && offer.rating > 5) offer.rating = Math.round((offer.rating / 20) * 10) / 10; // notes sur 100
        const slug = feed.joined ? matchProduct(text, price) : null;
        if (slug) {
          const byM = (found[slug] ??= {});
          const prev = byM[offer.merchant];
          if (!prev || (offer.inStock && !prev.inStock) || (offer.inStock === prev.inStock && offer.price < prev.price)) byM[offer.merchant] = offer;
          continue;
        }
        if (matchProduct(text, price)) continue; // déjà au catalogue (chez un marchand non rejoint)
        // veille : produit d'une marque/thème surveillé, absent du catalogue
        const b = norm(brand);
        const brandHit = watchBrands.some((w) => b === w || text.startsWith(w + ' '));
        const kwHit = watchKw.some((k) => text.includes(k) || norm(pick(r, F.description)).includes(k));
        if ((brandHit || kwHit) && offer.image && offer.inStock && !ignoreKw.some((k) => text.includes(k))) {
          const key = text.slice(0, 80);
          const score = (brandHit ? 2 : 0) + (kwHit ? 1 : 0) + (offer.rating ? offer.rating / 5 : 0) + Math.min(offer.reviews || 0, 500) / 500 + (feed.joined ? 1 : 0);
          const prev = candidates.get(key);
          if (!prev || prev.price > offer.price) candidates.set(key, { ...offer, brand, score, joined: feed.joined });
        }
      }
    } catch (e) {
      log(`Awin : flux « ${feed.name} » en échec (${e.message}).`);
    }
  }
  log(`Awin : ${rows} lignes lues, ${Object.keys(found).length} objets du catalogue retrouvés.`);
  const out = {};
  for (const [slug, byM] of Object.entries(found)) {
    const offers = Object.values(byM).sort((a, b) => (b.inStock - a.inStock) || a.price - b.price);
    const withImg = offers.find((o) => o.image);
    out[slug] = { image: withImg ? { url: withImg.image, source: withImg.merchant } : null, offers };
  }
  return { products: out, candidates: [...candidates.values()].sort((a, b) => b.score - a.score).slice(0, cfg.live?.maxCandidates || 25) };
}

// ── AMAZON CREATORS API ──────────────────────────────────────
async function amazon() {
  const id = env.AMAZON_CREDENTIAL_ID, secret = env.AMAZON_CREDENTIAL_SECRET;
  const tag = env.AMAZON_PARTNER_TAG || cfg.affiliates.amazonTag;
  if (!id || !secret || !tag) { log('Amazon : identifiants Creators API absents, ignoré.'); return null; }
  const asins = products.flatMap((p) => p.offers.filter((o) => o.merchant === 'amazon' && o.asin).map((o) => [p.slug, o.asin]));
  if (!asins.length) { log('Amazon : aucun ASIN renseigné dans le catalogue.'); return null; }
  const tokenRes = await fetch(env.AMAZON_TOKEN_URL || 'https://api.amazon.co.uk/auth/o2/token', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ grant_type: 'client_credentials', client_id: id, client_secret: secret, scope: 'creatorsapi::default' }),
  });
  if (!tokenRes.ok) throw new Error(`jeton refusé (HTTP ${tokenRes.status})`);
  const { access_token } = await tokenRes.json();
  const out = {};
  for (let i = 0; i < asins.length; i += 10) {
    const batch = asins.slice(i, i + 10);
    const res = await fetch(env.AMAZON_API_URL || 'https://creatorsapi.amazon/catalog/v1/getItems', {
      method: 'POST',
      headers: { authorization: `Bearer ${access_token}`, 'content-type': 'application/json', 'x-marketplace': 'www.amazon.fr' },
      body: JSON.stringify({
        itemIds: batch.map((b) => b[1]),
        itemIdType: 'ASIN',
        partnerTag: tag,
        marketplace: 'www.amazon.fr',
        resources: ['images.primary.large', 'itemInfo.title', 'offersV2.listings.price', 'offersV2.listings.availability'],
      }),
    });
    if (!res.ok) { log(`Amazon : HTTP ${res.status} — ${(await res.text()).slice(0, 200)}`); continue; }
    const j = await res.json();
    for (const e of j.errors || []) log(`Amazon : ${e.code} ${e.message}`);
    for (const it of (j.itemResults || j.itemsResult || {}).items || []) {
      const slug = batch.find((b) => b[1] === it.asin)?.[0];
      if (!slug) continue;
      const l = it.offersV2?.listings?.[0];
      const money = l?.price?.money || l?.price || {};
      const img = it.images?.primary?.large;
      out[slug] = {
        image: img?.url ? { url: httpsUrl(img.url), width: img.width, height: img.height, source: 'Amazon' } : null,
        offers: [{
          merchant: 'Amazon',
          title: it.itemInfo?.title?.displayValue,
          price: num(money.amount),
          currency: money.currency || 'EUR',
          url: httpsUrl(it.detailPageURL),
          inStock: !/out|indisponible|unavailable/i.test(l?.availability?.type || l?.availability?.message || ''),
          source: 'amazon',
        }].filter((o) => o.url && o.price),
      };
    }
    await sleep(1100); // 1 requête / seconde au départ
  }
  log(`Amazon : ${Object.keys(out).length} objets mis à jour.`);
  return { products: out };
}

// ── exécution ────────────────────────────────────────────────
const run = async (name, fn) => { try { return await fn(); } catch (e) { log(`${name} : échec (${e.message}). Les données précédentes sont conservées.`); return null; } };

const aw = await run('Awin', awin);
if (aw) {
  writeJson('live.json', { fetchedAt: NOW.toISOString(), products: aw.products });
  // historique du meilleur prix en stock, un point par jour
  const hist = readJson('prices.json', {});
  for (const [slug, d] of Object.entries(aw.products)) {
    const best = d.offers.find((o) => o.inStock)?.price;
    if (!best) continue;
    const h = (hist[slug] ||= []).filter((x) => x[0] !== TODAY);
    h.push([TODAY, best]);
    hist[slug] = h.slice(-400);
  }
  writeJson('prices.json', hist);
  writeJson('candidates.json', aw.candidates);
  const md = aw.candidates.length
    ? `Le robot a repéré **${aw.candidates.length} produits** de marques ou thèmes surveillés, absents du catalogue (mise à jour du ${TODAY}).\n\nPour en ajouter un : copiez une fiche dans \`content/catalogue.js\`, remplissez notes et durée, puis ajoutez une règle \`match\`.\n\n| | Produit | Marchand | Prix | Note |\n|---|---|---|---|---|\n` +
      aw.candidates.map((c) => `| <img src="${c.image}" width="60"> | **${c.title.replace(/\|/g, '/')}**<br>${c.brand || ''} | ${c.merchant}${c.joined ? ' ✅' : ' *(à rejoindre)*'} | ${c.price.toFixed(2)} €${c.rrp && c.rrp > c.price ? ` ~~${c.rrp.toFixed(2)} €~~` : ''} | ${c.rating ? `${c.rating}/5 (${c.reviews || '?'} avis)` : '—'} |`).join('\n')
    : '';
  fs.writeFileSync(path.join(DATA, 'candidates.md'), md);
}
const am = await run('Amazon', amazon);
if (am) writeJson('live-amazon.json', { fetchedAt: NOW.toISOString(), products: am.products });
log('terminé.');
