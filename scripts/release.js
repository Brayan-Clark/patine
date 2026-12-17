// Met le site en PRODUCTION, volontairement et en une seule commande.
// Usage : npm run release
//  1. vérifie qu'on est sur main, sans modification en cours
//  2. construit et vérifie le site
//  3. envoie main sur GitHub, puis met à jour la branche « production »
//     → le workflow « Production » publie le site.
import { execSync } from 'node:child_process';

const sh = (cmd, opts = {}) => execSync(cmd, { stdio: 'pipe', encoding: 'utf8', ...opts }).trim();
const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
const fail = (msg) => { console.error(`\n✗ ${msg}\n`); process.exit(1); };

const branch = sh('git rev-parse --abbrev-ref HEAD');
if (branch !== 'main') fail(`Vous êtes sur « ${branch} ». Passez sur main : git switch main`);
if (sh('git status --porcelain')) fail('Des modifications ne sont pas commitées. Faites d’abord : git add -A && git commit -m "…"');

console.log('→ Construction et vérification…');
run('node src/build.js');
run('node scripts/check.js');

const sha = sh('git rev-parse --short HEAD');
const msg = sh('git log -1 --pretty=%s');
console.log(`\n→ Mise en production de ${sha} « ${msg} »`);
run('git push origin main');
run('git push origin main:production');
console.log('\n✓ Envoyé. Suivez la publication dans l’onglet Actions → « Production » du dépôt GitHub.');
