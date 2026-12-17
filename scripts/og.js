// Génère assets/og.png (1200×630), l'image affichée quand on partage Patine
// sur les réseaux sociaux. Nécessite Google Chrome ou Chromium installé.
// Usage : npm run og
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { illustration } from '../src/illustrations.js';
import cfg from '../site.config.js';

const ROOT = path.resolve(import.meta.dirname, '..');
import { products } from '../content/catalogue.js';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'patine-og-'));
const force = process.argv.includes('--force');
const BINS = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const MARK = `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#B4582A"/><path fill="#00826A" d="M16 2a14 14 0 0 1 9.9 23.9A14 14 0 0 1 6 26c6 0 13-5 13-13 0-4-1.2-7.6-3-11z"/><circle cx="16" cy="16" r="14" fill="none" stroke="#1F1B16" stroke-width="2"/></svg>`;
const CSS = `body{margin:0;width:1200px;height:630px;background:#f3eee3;color:#1f1b16;font-family:'Iowan Old Style','Palatino Linotype',P052,Palatino,Georgia,serif;display:grid;grid-template-columns:1.15fr 1fr;align-items:center;gap:40px;padding:0 70px;box-sizing:border-box;border:14px solid #1f1b16}
h1{font-size:92px;line-height:.98;font-weight:500;letter-spacing:-.03em;margin:0 0 28px}h1.p{font-size:64px}
em{color:#00826a}p{font:24px/1.4 ui-sans-serif,system-ui,sans-serif;color:#554c41;margin:0}
.k{font:16px ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#554c41;margin-bottom:26px;display:flex;gap:14px;align-items:center}.k svg{width:44px;height:44px}
.s{display:flex;gap:34px;margin-top:30px;font:600 30px ui-monospace,monospace}.s small{display:block;font:15px ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#554c41;margin-bottom:6px}.s .v{color:#00826a}
.f{background:#ebe4d4;border:2px solid #1f1b16;box-shadow:10px 10px 0 #1f1b16;padding:50px}
.ill{fill:none;stroke:#1f1b16;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;overflow:visible}.ill .t{stroke-width:1.3;opacity:.7}.ill .f{fill:rgba(0,130,106,.2);stroke:none}`;

function shoot(html, out) {
  const f = path.join(tmp, 'og.html');
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${html}`);
  for (const bin of BINS) {
    try {
      execFileSync(bin, ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--window-size=1200,630', `--screenshot=${out}`, `file://${f}`], { stdio: 'ignore' });
      return true;
    } catch {}
  }
  return false;
}

// image générale du site
const general = path.join(ROOT, 'assets/og.png');
if (force || !fs.existsSync(general)) {
  if (!shoot(`<div><div class="k">${MARK}${cfg.name}</div><h1>Achetez ce qui <em>patine</em>.</h1><p>${esc(cfg.tagline)}. L’Indice Patine et le coût réel par année d’usage.</p></div><div class="f">${illustration('skillet')}</div>`, general)) {
    console.error('Chrome/Chromium introuvable : impossible de générer les images.');
    process.exit(1);
  }
  console.log('✓ assets/og.png');
}

// une image par objet
fs.mkdirSync(path.join(ROOT, 'assets/og'), { recursive: true });
let n = 0;
for (const p of products) {
  const out = path.join(ROOT, `assets/og/${p.slug}.png`);
  if (!force && fs.existsSync(out)) continue;
  const vals = Object.values(p.scores);
  const indice = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1).replace('.', ',');
  const cpy = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(p.price / p.lifespan);
  shoot(`<div><div class="k">${MARK}${cfg.name} · ${esc(p.brand)}</div><h1 class="p">${esc(p.name)}</h1><p>${esc(p.verdict)}</p>
    <div class="s"><div><small>Indice Patine</small>${indice}/10</div><div><small>Durée</small>${p.lifespan} ans</div><div class="v"><small>Par an</small>${cpy}</div></div></div>
    <div class="f">${illustration(p.kind)}</div>`, out);
  n++;
}
console.log(`✓ ${n} image(s) d’objet générée(s) dans assets/og/`);
