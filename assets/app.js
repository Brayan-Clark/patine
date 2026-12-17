/* Patine — interactions. Vanilla JS, aucune dépendance, aucun cookie. */
(() => {
  'use strict';
  const d = document;
  const root = d.documentElement;
  root.classList.add('js');
  const BASE = d.body.dataset.base || '';
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const store = {
    get(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const eur = (n) =>
    new Intl.NumberFormat('fr-FR', {
      style: 'currency', currency: 'EUR',
      minimumFractionDigits: n < 10 && n % 1 ? 2 : 0,
      maximumFractionDigits: n < 10 ? 2 : 0,
    }).format(n);
  const nf1 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const escH = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  let indexP;
  const loadIndex = () => (indexP ??= fetch(BASE + '/search.json').then((r) => r.json()));

  /* ── thème ─────────────────────────────────────────────── */
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  $$('[data-theme-toggle]').forEach((b) =>
    b.addEventListener('click', () => {
      const t = isDark() ? 'light' : 'dark';
      root.dataset.theme = t;
      try { localStorage.setItem('patine:theme', t); } catch {}
      d.dispatchEvent(new Event('patine:theme'));
    })
  );

  /* ── carnet ────────────────────────────────────────────── */
  const KEY = 'patine:carnet';
  const getC = () => store.get(KEY, []);
  const syncCarnet = (bump) => {
    const list = getC();
    $$('[data-keep]').forEach((b) => b.setAttribute('aria-pressed', String(list.includes(b.dataset.keep))));
    $$('[data-count]').forEach((c) => {
      c.textContent = list.length;
      c.hidden = !list.length;
      if (bump) { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
    });
  };
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-keep]');
    if (!b) return;
    e.preventDefault();
    const s = b.dataset.keep;
    const list = getC();
    const i = list.indexOf(s);
    i < 0 ? list.push(s) : list.splice(i, 1);
    store.set(KEY, list);
    syncCarnet(true);
    if ($('[data-carnet]')) renderCarnet();
  });
  addEventListener('storage', (e) => e.key === KEY && syncCarnet());
  syncCarnet();

  /* ── catalogue : filtre, tri, recherche locale ─────────── */
  const grid = $('[data-grid]');
  if (grid) {
    const cards = $$('.spec', grid);
    const chips = $$('[data-filters] .chip');
    const q = $('[data-filter-q]');
    const sort = $('[data-sort]');
    const params = new URLSearchParams(location.search);
    let cat = params.get('rayon') || '';
    const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    const apply = () => {
      const term = norm(q.value);
      const key = sort.value;
      const val = (c) => ({ indice: -c.dataset.indice, cpy: +c.dataset.cpy, price: +c.dataset.price, life: -c.dataset.life })[key];
      cards.sort((a, b) => val(a) - val(b)).forEach((c) => grid.append(c));
      let n = 0;
      for (const c of cards) {
        const ok = (!cat || c.dataset.cat === cat) && (!term || term.split(/\s+/).every((t) => c.dataset.q.includes(t)));
        c.hidden = !ok;
        n += ok;
      }
      chips.forEach((ch) => ch.setAttribute('aria-pressed', String(ch.dataset.cat === cat)));
      $('[data-result-count]').textContent = `${n} objet${n > 1 ? 's' : ''}`;
      $('[data-empty]').hidden = n > 0;
      const u = new URL(location.href);
      cat ? u.searchParams.set('rayon', cat) : u.searchParams.delete('rayon');
      history.replaceState(null, '', u);
    };
    chips.forEach((ch) => ch.addEventListener('click', () => { cat = ch.dataset.cat; apply(); }));
    q.addEventListener('input', apply);
    sort.addEventListener('change', apply);
    apply();
  }

  /* ── recherche globale ─────────────────────────────────── */
  const dlg = $('#search');
  if (dlg) {
    const input = $('[data-search-input]', dlg);
    const out = $('[data-search-results]', dlg);
    let sel = 0;
    const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const open = () => { loadIndex(); dlg.showModal(); input.select(); run(); };
    const run = async () => {
      const idx = await loadIndex();
      const terms = norm(input.value).split(/[^a-z0-9]+/).filter(Boolean);
      const match = (k) => terms.every((t) => k.includes(t));
      const ps = idx.products.filter((p) => match(p.k)).sort((a, b) => b.i - a.i);
      const gs = idx.guides.filter((g) => match(g.k));
      const items = [
        ...ps.slice(0, 8).map((p) => `<li><a href="${p.u}"><span>${escH(p.n)} <small>· ${escH(p.b)}</small></span><small>${nf1.format(p.i)} · ${eur(p.y)}/an</small></a></li>`),
        ...gs.slice(0, 4).map((g) => `<li><a href="${g.u}"><span>${escH(g.t)}</span><small>Guide</small></a></li>`),
      ];
      out.innerHTML = items.join('') || `<li class="none">Rien trouvé pour « ${escH(input.value)} ».</li>`;
      sel = 0;
      mark();
    };
    const links = () => $$('a', out);
    const mark = () => links().forEach((a, i) => a.setAttribute('aria-selected', String(i === sel)));
    input.addEventListener('input', run);
    input.addEventListener('keydown', (e) => {
      const l = links();
      if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, l.length - 1); mark(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); mark(); e.preventDefault(); }
      if (e.key === 'Enter' && l[sel]) { e.preventDefault(); location.href = l[sel].href; }
    });
    dlg.addEventListener('click', (e) => e.target === dlg && dlg.close());
    $$('[data-search-open]').forEach((b) => b.addEventListener('click', open));
    d.addEventListener('keydown', (e) => {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(d.activeElement.tagName) && !dlg.open) { e.preventDefault(); open(); }
    });
  }

  /* ── simulateur : coût cumulé, rachats compris ─────────── */
  const calc = $('[data-calc]');
  if (calc) {
    const ds = calc.dataset;
    const A = { name: ds.aName, price: +ds.aPrice, life: +ds.aLife, cls: 'a' };
    const B = { name: 'Bas de gamme', price: +ds.bPrice, life: +ds.bLife, cls: 'b' };
    const total = (s, y) => Math.ceil(y / s.life - 1e-9) * s.price;
    const range = $('[data-horizon]', calc);
    const box = $('[data-chart]', calc);
    const NS = 'http://www.w3.org/2000/svg';
    const nice = (v) => {
      const p = 10 ** Math.floor(Math.log10(v));
      return [1, 2, 2.5, 5, 10].map((m) => m * p).find((m) => m >= v);
    };
    const stepPath = (s, H, x, y) => {
      let dd = `M${x(0)},${y(s.price)}`;
      let n = 1;
      for (let t = s.life; t < H - 1e-9; t += s.life) {
        n++;
        dd += `H${x(t)}V${y(n * s.price)}`;
      }
      return dd + `H${x(H)}`;
    };
    const draw = () => {
      const H = +range.value;
      const ta = total(A, H), tb = total(B, H);
      $('[data-horizon-out]', calc).textContent = H;
      $('[data-total-a]', calc).textContent = eur(ta);
      $('[data-total-b]', calc).textContent = eur(tb);
      $('[data-save]', calc).textContent = tb > ta ? eur(tb - ta) : '—';
      const W = box.clientWidth, Ht = box.clientHeight;
      const m = { l: 56, r: W < 520 ? 92 : 130, t: 14, b: 28 };
      const step = nice(Math.max(ta, tb) / 4);
      const maxY = step * Math.ceil((Math.max(ta, tb) * 1.04) / step);
      const x = (t) => m.l + (t / H) * (W - m.l - m.r);
      const y = (v) => Ht - m.b - (v / maxY) * (Ht - m.t - m.b);
      let g = '';
      for (let v = 0; v <= maxY + 1e-9; v += step)
        g += `<line class="grid-l" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="axis-t" x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${eur(v)}</text>`;
      const xs = nice(H / 6);
      for (let t = 0; t <= H; t += xs) g += `<text class="axis-t" x="${x(t)}" y="${Ht - 8}" text-anchor="middle">${t}${t ? ' a' : ''}</text>`;
      // étiquettes directes en bout de courbe, sans collision
      let la = y(ta), lb = y(tb);
      if (Math.abs(la - lb) < 18) { const mid = (la + lb) / 2; la = mid + (ta <= tb ? 9 : -9); lb = mid + (tb < ta ? 9 : -9); }
      const short = (s) => (s.length > 16 ? s.slice(0, 15) + '…' : s);
      box.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 ${W} ${Ht}" aria-hidden="true">${g}
        <path class="ser ser--b" d="${stepPath(B, H, x, y)}"/>
        <path class="ser ser--a" d="${stepPath(A, H, x, y)}"/>
        <text class="lab" x="${x(H) + 10}" y="${la + 4}">${escH(short(A.name))}</text>
        <text class="lab" x="${x(H) + 10}" y="${lb + 4}">${escH(B.name)}</text>
        <g data-hover hidden><line class="cross" y1="${m.t}" y2="${Ht - m.b}"/><circle class="dot dot--b" r="5"/><circle class="dot dot--a" r="5"/></g>
        <rect data-hit x="${m.l}" y="0" width="${Math.max(0, W - m.l - m.r)}" height="${Ht}" fill="transparent"/></svg><div class="tip" hidden></div>`;
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', `Coût cumulé sur ${H} ans : ${A.name} ${eur(ta)}, alternative bas de gamme ${eur(tb)}.`);
      const hov = $('[data-hover]', box), tip = $('.tip', box), hit = $('[data-hit]', box);
      const [cross, db, da] = hov.children;
      const move = (ev) => {
        const r = box.getBoundingClientRect();
        const px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
        const t = Math.max(1, Math.min(H, Math.round(((px - m.l) / (W - m.l - m.r)) * H)));
        const va = total(A, t), vb = total(B, t);
        hov.hidden = tip.hidden = false;
        cross.setAttribute('x1', x(t)); cross.setAttribute('x2', x(t));
        da.setAttribute('cx', x(t)); da.setAttribute('cy', y(va));
        db.setAttribute('cx', x(t)); db.setAttribute('cy', y(vb));
        tip.innerHTML = `Après <b>${t} an${t > 1 ? 's' : ''}</b><br><i class="sw sw--a"></i>${escH(A.name)} : <b>${eur(va)}</b><br><i class="sw sw--b"></i>Bas de gamme : <b>${eur(vb)}</b>`;
        tip.style.left = Math.min(Math.max(x(t), 90), W - 90) + 'px';
        tip.style.top = Math.min(y(va), y(vb)) + 'px';
      };
      const leave = () => { hov.hidden = tip.hidden = true; };
      hit.addEventListener('pointermove', move);
      hit.addEventListener('pointerdown', move);
      hit.addEventListener('pointerleave', leave);
    };
    range.addEventListener('input', draw);
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 120); });
    draw();
  }

  /* ── barre d'achat collante sur les fiches ─────────────── */
  const buy = $('.buy'), bar = $('[data-buybar]');
  if (buy && bar && 'IntersectionObserver' in window) {
    bar.hidden = false;
    new IntersectionObserver(([e]) => bar.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(buy);
  }

  /* ── sommaire actif dans les guides ────────────────────── */
  const toc = $$('.toc a');
  if (toc.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) toc.forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id));
    }, { rootMargin: '0px 0px -70% 0px' });
    toc.forEach((a) => { const h = d.getElementById(a.hash.slice(1)); h && io.observe(h); });
  }

  /* ── apparition douce au défilement ────────────────────── */
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { rootMargin: '0px 0px -40px 0px' });
    $$('.spec, .gcard, .aisle, .embed, .principle').forEach((el, i) => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal'); el.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(el); }
    });
  }


  /* ── suivi anonyme des clics sortants (GoatCounter, sans cookie) ── */
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-out]');
    if (!a || !window.goatcounter?.count) return;
    let host = '';
    try { host = new URL(a.href).hostname.replace(/^www\./, ''); } catch {}
    window.goatcounter.count({ path: `sortie/${a.dataset.out}/${host}`, title: a.textContent.trim(), event: true });
  });

  /* ── historique du meilleur prix (une série : pas de légende, le titre la nomme) ── */
  const hist = $('[data-history]');
  if (hist) {
    const pts = JSON.parse(hist.dataset.history).map(([dd, v]) => [Date.parse(dd + 'T12:00:00Z'), v]);
    const fmtD = (t) => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    const nice = (v) => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 2.5, 5, 10].map((m) => m * p).find((m) => m >= v); };
    const drawH = () => {
      const W = hist.clientWidth, H = hist.clientHeight, m = { l: 56, r: 16, t: 14, b: 28 };
      const vs = pts.map((p) => p[1]);
      const lo = Math.min(...vs), hi = Math.max(...vs);
      const step = nice(Math.max((hi - lo) / 3, hi * 0.02));
      const y0 = Math.max(0, Math.floor(lo / step) * step - step), y1 = Math.ceil(hi / step) * step + step;
      const t0 = pts[0][0], t1 = pts[pts.length - 1][0] || t0 + 1;
      const x = (t) => m.l + ((t - t0) / Math.max(1, t1 - t0)) * (W - m.l - m.r);
      const y = (v) => H - m.b - ((v - y0) / (y1 - y0)) * (H - m.t - m.b);
      let g = '';
      for (let v = y0; v <= y1 + 1e-9; v += step) g += `<line class="grid-l" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="axis-t" x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${eur(v)}</text>`;
      const n = Math.min(5, pts.length);
      for (let i = 0; i < n; i++) { const t = t0 + ((t1 - t0) * i) / Math.max(1, n - 1); g += `<text class="axis-t" x="${x(t)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${fmtD(t)}</text>`; }
      const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join('');
      const iMin = vs.indexOf(lo), last = pts[pts.length - 1];
      hist.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${g}<path class="ser ser--a" d="${line}"/>
        <circle class="dot dot--a" r="5" cx="${x(last[0])}" cy="${y(last[1])}"/>
        <text class="lab" x="${Math.min(x(pts[iMin][0]), W - 120)}" y="${y(lo) + 18}">plus bas : ${eur(lo)}</text>
        <g data-hover hidden><line class="cross" y1="${m.t}" y2="${H - m.b}"/><circle class="dot dot--a" r="5"/></g>
        <rect data-hit x="${m.l}" y="0" width="${W - m.l - m.r}" height="${H}" fill="transparent"/></svg><div class="tip" hidden></div>`;
      hist.setAttribute('role', 'img');
      hist.setAttribute('aria-label', `Historique du meilleur prix : de ${eur(lo)} à ${eur(hi)}, actuellement ${eur(last[1])}.`);
      const hov = $('[data-hover]', hist), tip = $('.tip', hist), [cr, dot] = hov.children;
      const hit = $('[data-hit]', hist);
      hit.addEventListener('pointermove', (ev) => {
        const px = ev.clientX - hist.getBoundingClientRect().left;
        let best = 0, bd = Infinity;
        pts.forEach((p, i) => { const dd = Math.abs(x(p[0]) - px); if (dd < bd) { bd = dd; best = i; } });
        const [t, v] = pts[best];
        hov.hidden = tip.hidden = false;
        cr.setAttribute('x1', x(t)); cr.setAttribute('x2', x(t));
        dot.setAttribute('cx', x(t)); dot.setAttribute('cy', y(v));
        tip.innerHTML = `${fmtD(t)}<br><b>${eur(v)}</b>`;
        tip.style.left = Math.min(Math.max(x(t), 60), W - 60) + 'px';
        tip.style.top = y(v) + 'px';
      });
      hit.addEventListener('pointerleave', () => { hov.hidden = tip.hidden = true; });
    };
    drawH();
    let rt2;
    addEventListener('resize', () => { clearTimeout(rt2); rt2 = setTimeout(drawH, 120); });
  }

  /* ── quiz ──────────────────────────────────────────────── */
  const quiz = $('[data-quiz]');
  if (quiz) {
    const out = $('[data-quiz-out]');
    quiz.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(quiz);
      const cat = f.get('cat'), budget = +f.get('budget') || Infinity, prio = f.get('prio');
      const { products } = await loadIndex();
      const key = { life: (p) => -p.l, cpy: (p) => p.y, rep: (p) => -p.r - p.i / 100, gar: (p) => -p.g - p.i / 100 }[prio];
      let list = products.filter((p) => (!cat || p.cs === cat) && p.p <= budget);
      const relaxed = !list.length;
      if (relaxed) list = products.filter((p) => !cat || p.cs === cat);
      list = list.sort((a, b) => key(a) - key(b)).slice(0, 3);
      out.innerHTML = `<h2 class="h2">${relaxed ? 'Rien dans ce budget, mais voici les plus proches' : 'Nos recommandations pour vous'}</h2>
        <ol class="quiz__list">${list.map((p, i) => `<li><span class="ranking__n">${i + 1}</span><div><a class="quiz__name" href="${p.u}">${escH(p.n)}</a><p>${escH(p.b)} · Indice ${nf1.format(p.i)}/10 · ${p.l} ans · <b>${eur(p.y)}/an</b></p><p class="note">${escH(p.v)}</p></div></li>`).join('')}</ol>
        <p><a class="more" href="${BASE}/catalogue/">Voir tout le catalogue →</a></p>`;
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ── page carnet ───────────────────────────────────────── */
  const carnet = $('[data-carnet]');
  async function renderCarnet() {
    const idx = await loadIndex();
    const shared = new URLSearchParams(location.search).get('o');
    const slugs = shared ? shared.split(',') : getC();
    const items = slugs.map((s) => idx.products.find((p) => p.s === s)).filter(Boolean);
    if (!items.length) {
      carnet.innerHTML = `<p class="empty">Votre carnet est vide pour l’instant. <a href="${BASE}/catalogue/">Parcourir le catalogue →</a></p>`;
      return;
    }
    const sumP = items.reduce((a, p) => a + p.p, 0);
    const sumY = items.reduce((a, p) => a + p.y, 0);
    carnet.innerHTML = `
      ${shared ? `<p class="note">Vous consultez un carnet partagé. <button class="btn btn--sm btn--primary" type="button" data-import>Copier dans mon carnet</button></p>` : ''}
      <div class="table-scroll"><table class="carnet-table">
        <thead><tr><th scope="col">Objet</th><th scope="col">Indice</th><th scope="col">Budget</th><th scope="col">Durée</th><th scope="col">Par an</th>${shared ? '' : '<th scope="col"><span class="sr">Retirer</span></th>'}</tr></thead>
        <tbody>${items.map((p) => `<tr><td><a href="${p.u}">${escH(p.n)}</a><small>N° ${p.no} · ${escH(p.b)} · ${escH(p.c)}</small></td><td>${nf1.format(p.i)}</td><td>${eur(p.p)}</td><td>${p.l} ans</td><td class="hl">${eur(p.y)}</td>${shared ? '' : `<td>${`<button class="keep" type="button" data-keep="${p.s}" aria-pressed="true" title="Retirer du carnet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span class="sr">Retirer ${escH(p.n)}</span></button>`}</td>`}</tr>`).join('')}</tbody>
        <tfoot><tr><td>${items.length} objet${items.length > 1 ? 's' : ''}</td><td></td><td>${eur(sumP)}</td><td></td><td class="hl">${eur(sumY)}</td>${shared ? '' : '<td></td>'}</tr></tfoot>
      </table></div>
      <p class="note">Ensemble, ces objets vous reviennent à environ <strong>${eur(sumY)} par an</strong>, soit ${eur(sumY / 12)} par mois.</p>
      ${shared ? '' : `<div class="carnet-actions"><button class="btn btn--primary btn--sm" type="button" data-share>Partager mon carnet</button><button class="btn btn--ghost btn--sm" type="button" data-clear>Vider le carnet</button></div>`}`;
    $('[data-share]', carnet)?.addEventListener('click', async (e) => {
      const url = `${location.origin}${BASE}/carnet/?o=${getC().join(',')}`;
      try {
        if (navigator.share) await navigator.share({ title: 'Mon carnet Patine', url });
        else { await navigator.clipboard.writeText(url); e.target.textContent = 'Lien copié ✓'; }
      } catch {}
    });
    $('[data-clear]', carnet)?.addEventListener('click', () => {
      if (confirm('Vider votre carnet ?')) { store.set(KEY, []); syncCarnet(true); renderCarnet(); }
    });
    $('[data-import]', carnet)?.addEventListener('click', () => {
      store.set(KEY, [...new Set([...getC(), ...slugs])]);
      history.replaceState(null, '', location.pathname);
      syncCarnet(true);
      renderCarnet();
    });
  }
  if (carnet) renderCarnet();
})();
