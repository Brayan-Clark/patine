// Vérifie le site généré : liens internes, JSON-LD, un seul <h1> par page.
// Usage : npm run check   (construit puis vérifie)
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(import.meta.dirname, '../dist');
const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p);
  }
})(DIST);

const problems = [];
for (const f of files) {
  const rel = path.relative(DIST, f);
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    let target = m[1];
    if (BASE && target.startsWith(BASE)) target = target.slice(BASE.length) || '/';
    let file = path.join(DIST, target);
    if (target.endsWith('/')) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) problems.push(`${rel} : lien cassé ${m[1]}`);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { problems.push(`${rel} : JSON-LD invalide`); }
  }
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) problems.push(`${rel} : ${h1} balises <h1>`);
}
if (problems.length) {
  console.error(`✗ ${problems.length} problème(s) :\n  ` + problems.join('\n  '));
  process.exit(1);
}
console.log(`✓ ${files.length} pages vérifiées, aucun problème.`);
