// Génère des épingles Pinterest verticales (1000×1500) dans marque/pins/ :
// une par objet du catalogue et une par guide. Nécessite Chrome/Chromium.
// Usage : npm run pins   (ajoutez --force pour tout régénérer)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { illustration } from '../src/illustrations.js';
import { products } from '../content/catalogue.js';
import cfg from '../site.config.js';

const ROOT = path.resolve(import.meta.dirname, '..');
const OUT = path.join(ROOT, 'marque/pins');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'patine-pins-'));
const force = process.argv.includes('--force');
const BINS = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const host = (process.env.SITE_URL || 'https://patine.clarco.workers.dev').replace(/^https?:\/\//, '');
fs.mkdirSync(OUT, { recursive: true });

const CSS = `body{margin:0;width:1000px;height:1500px;background:#f3eee3;color:#1f1b16;font-family:'Iowan Old Style','Palatino Linotype',P052,Palatino,Georgia,serif;box-sizing:border-box;border:16px solid #1f1b16;padding:80px 78px;display:flex;flex-direction:column}
.k{font:22px ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase;color:#554c41;display:flex;gap:16px;align-items:center}.k svg{width:54px;height:54px}
h1{font-size:84px;line-height:1.02;font-weight:500;letter-spacing:-.03em;margin:46px 0 26px}
p.v{font:italic 38px/1.35 'Iowan Old Style',P052,Georgia,serif;color:#554c41;margin:0;border-left:6px solid #b4582a;padding-left:28px;margin-bottom:44px}
.f{margin:auto 0;background:#ebe4d4;border:3px solid #1f1b16;box-shadow:14px 14px 0 #1f1b16;padding:60px 70px}
.ill{width:100%;fill:none;stroke:#1f1b16;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;overflow:visible}.ill .t{stroke-width:1.3;opacity:.7}.ill .f{fill:rgba(0,130,106,.22);stroke:none}
.s{display:flex;justify-content:space-between;border-top:3px solid #1f1b16;padding-top:30px;font:700 46px ui-monospace,monospace}.s small{display:block;font:22px ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:#554c41;margin-bottom:8px}.s .g{color:#00826a}
.u{margin-top:34px;font:26px ui-monospace,monospace;color:#554c41;text-align:center}`;
const MARK = `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#B4582A"/><path fill="#00826A" d="M16 2a14 14 0 0 1 9.9 23.9A14 14 0 0 1 6 26c6 0 13-5 13-13 0-4-1.2-7.6-3-11z"/><circle cx="16" cy="16" r="14" fill="none" stroke="#1F1B16" stroke-width="2"/></svg>`;

function shoot(html, out) {
  const f = path.join(tmp, 'pin.html');
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${html}`);
  for (const bin of BINS) {
    try {
      execFileSync(bin, ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--window-size=1000,1500', `--screenshot=${out}`, `file://${f}`], { stdio: 'ignore' });
      return true;
    } catch {}
  }
  console.error('Chrome/Chromium introuvable.');
  process.exit(1);
}

let n = 0;
for (const p of products) {
  const out = path.join(OUT, `objet-${p.slug}.png`);
  if (!force && fs.existsSync(out)) continue;
  const vals = Object.values(p.scores);
  const indice = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1).replace('.', ',');
  const cpy = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(p.price / p.lifespan);
  shoot(
    `<div class="k">${MARK}${cfg.name} · ${esc(p.brand)}</div><h1>${esc(p.name)}</h1><p class="v">${esc(p.verdict)}</p>
     <div class="f">${illustration(p.kind)}</div>
     <div class="s"><div><small>Indice Patine</small>${indice}/10</div><div><small>Durée</small>${p.lifespan} ans</div><div class="g"><small>Par an</small>${cpy}</div></div>
     <p class="u">${esc(host)}</p>`,
    out
  );
  n++;
}
const gdir = path.join(ROOT, 'content/guides');
for (const f of fs.readdirSync(gdir).filter((x) => x.endsWith('.md'))) {
  const out = path.join(OUT, `guide-${f.replace(/\.md$/, '')}.png`);
  if (!force && fs.existsSync(out)) continue;
  const src = fs.readFileSync(path.join(gdir, f), 'utf8');
  const fm = (k) => (src.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, 'm')) || [])[1] || '';
  shoot(
    `<div class="k">${MARK}${cfg.name} · Guide</div><h1>${esc(fm('title'))}</h1><p class="v">${esc(fm('description'))}</p>
     <div class="f">${illustration(fm('kind') || 'skillet')}</div>
     <p class="u">Le guide complet sur ${esc(host)}</p>`,
    out
  );
  n++;
}
console.log(`✓ ${n} épingle(s) générée(s) dans marque/pins/`);
