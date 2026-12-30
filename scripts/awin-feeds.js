// Lecture des flux produits Awin (partagé par fetch-live.js et probe.js).
import zlib from 'node:zlib';
import { Readable } from 'node:stream';

export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export const num = (v) => {
  let t = String(v ?? '').replace(/[^\d.,-]/g, '');
  if (t.includes(',') && t.includes('.')) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else t = t.replace(',', '.');
  const n = parseFloat(t);
  return Number.isFinite(n) && n > 0 ? n : null;
};

// ── lecteur CSV en flux (gère guillemets, retours à la ligne, gros fichiers) ──
export async function* csvRecords(stream, delim = ',') {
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
export async function fetchStream(url) {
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
export const pick = (row, keys) => {
  for (const k of keys) {
    const v = row[k] ?? row[k.toLowerCase()] ?? row[k.toUpperCase()];
    if (v != null && String(v).trim() !== '') return String(v).trim();
  }
  return '';
};
export const F = {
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

// Liste des flux (adresse « Feed List Download »), filtrée par région.
export async function listFeeds(listUrl, regions = []) {
  const feeds = [];
  for await (const f of csvRecords(await fetchStream(listUrl))) {
    const status = norm(f['Membership Status']);
    const region = String(f['Primary Region'] || '').toUpperCase();
    if (regions.length && region && !regions.includes(region)) continue;
    // Rejoint → offres et prix. Non rejoint → veille seulement (ses liens ne rapportent rien).
    const joined = !/not|non/.test(status) && /active|joined/.test(status);
    if (f.URL) feeds.push({ id: f['Feed ID'], advertiserId: f['Advertiser ID'], name: f['Advertiser Name'], url: f.URL, joined });
  }
  return feeds;
}
