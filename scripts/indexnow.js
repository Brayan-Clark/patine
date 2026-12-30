// Prévient les moteurs IndexNow (Bing, Yandex, Seznam, Naver…) des pages du site.
// Lancé par le workflow « Production » après une mise en ligne volontaire.
// Ne fait jamais échouer la publication.
import fs from 'node:fs';
import path from 'node:path';
import cfg from '../site.config.js';

const key = cfg.verification?.indexnow;
const site = process.env.SITE_URL;
if (!key || !site) { console.log('IndexNow : clé ou SITE_URL absente, ignoré.'); process.exit(0); }
const sitemap = fs.readFileSync(path.resolve(import.meta.dirname, '../dist/sitemap.xml'), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const host = new URL(site).host;
try {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation: `${site}/${key}.txt`, urlList }),
  });
  console.log(`IndexNow : ${urlList.length} URL envoyées → HTTP ${res.status}${res.ok ? ' ✓' : ` (${(await res.text()).slice(0, 200)})`}`);
} catch (e) {
  console.log(`IndexNow : échec (${e.message}), sans conséquence.`);
}
