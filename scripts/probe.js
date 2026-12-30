// Explore les catalogues Awin des marchands REJOINTS : marques les plus présentes
// et produits contenant des mots-clés. N'écrit rien, affiche seulement.
// Usage : PROBE_MERCHANT="trek" PROBE_TERMS="kanken,darn tough,opinel" node scripts/probe.js
// (lancé à la main via Actions → « Explorer un marchand »)
import { norm, num, csvRecords, fetchStream, pick, F, listFeeds } from './awin-feeds.js';

const env = process.env;
const pub = env.AWIN_PUBLISHER_ID || '3191991';
const listUrl = env.AWIN_FEED_LIST_URL || (env.AWIN_FEED_KEY && `https://ui.awin.com/productdata-darwin-download/publisher/${pub}/${env.AWIN_FEED_KEY}/1/feedList`);
if (!listUrl) { console.error('✗ AWIN_FEED_LIST_URL manquant'); process.exit(1); }
const who = norm(env.PROBE_MERCHANT || '');
const terms = (env.PROBE_TERMS || '').split(',').map(norm).filter(Boolean);
const max = Number(env.PROBE_MAX || 15);

const feeds = (await listFeeds(listUrl, (env.AWIN_REGIONS || 'FR').split(',').map((s) => s.trim().toUpperCase())))
  .filter((f) => f.joined && (!who || norm(f.name).includes(who)));
if (!feeds.length) { console.log(`Aucun marchand rejoint ne correspond à « ${env.PROBE_MERCHANT || '*'} ».`); process.exit(0); }

for (const feed of feeds) {
  const brands = new Map();
  const hits = Object.fromEntries(terms.map((t) => [t, []]));
  let rows = 0;
  try {
    for await (const r of csvRecords(await fetchStream(feed.url))) {
      rows++;
      const name = pick(r, F.name), brand = pick(r, F.brand);
      if (brand) brands.set(brand, (brands.get(brand) || 0) + 1);
      const text = norm(`${brand} ${name}`);
      for (const t of terms) if (text.includes(t) && hits[t].length < max) hits[t].push(`${name} — ${num(pick(r, F.price)) ?? '?'} €`);
    }
  } catch (e) { console.log(`✗ ${feed.name} : ${e.message.replace(/https?:\/\/\S+/g, '[url]')}`); continue; }
  console.log(`\n══ ${feed.name} (awinMid ${feed.advertiserId}) — ${rows} produits, ${brands.size} marques`);
  console.log('Marques principales : ' + [...brands].sort((a, b) => b[1] - a[1]).slice(0, 60).map(([b, n]) => `${b} (${n})`).join(', '));
  for (const t of terms) {
    console.log(`\n— « ${t} » : ${hits[t].length ? '' : 'aucun produit'}`);
    for (const h of hits[t]) console.log('  · ' + h);
  }
}
