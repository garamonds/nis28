'use strict';
/* Controllo del mattino: un nucleo di particelle che reagisce alle risposte, poi entra nella Home. */
const PASSI = [
  { k: 's', d: 'Come hai dormito?', o: ['Male', 'Poco', 'Così così', 'Bene', 'Benissimo'] },
  { k: 'e', d: 'Quanta energia senti?', o: ['Zero', 'Poca', 'Media', 'Buona', 'Tanta'] },
  { k: 'd', d: 'Il corpo ti fa male?', o: ['Nessun dolore', 'Un fastidio', 'Dolore vero'] }
];
const ZONE = ['Caviglie', 'Ginocchia', 'Anche', 'Schiena', 'Spalle', 'Gomiti', 'Polsi', 'Altro'];
const TINTA = { verde: [61, 220, 151], giallo: [255, 194, 75], rosso: [255, 122, 122] };
const MT = { passo: 0, r: null, salta: '', anim: 0 };
/* da 10 a 100, sempre coerente con il semaforo */
function prontezza(m) {
  if (!m) return null; const t = m.s + m.e, c = semaforoDi(m)[0], lim = (x, a, b) => Math.round(Math.max(a, Math.min(b, x)));
  return c === 'verde' ? lim(70 + 30 * (t - 6) / 4, 70, 100) : c === 'giallo' ? lim(40 + 29 * (t - 4) / 6, 40, 69) : lim(10 + 29 * (t - 2) / 8, 10, 39);
}
const forseMattina = (h = new Date().getHours()) => { if (h >= 4 && h < 13 && !S.mattina[oggi()] && MT.salta !== oggi() && !$('#mattina') && !$('#pieno') && !$('#foglio').open) apriMattina(); };

function apriMattina() {
  chiudi(); $('#mattina')?.remove(); const v = S.mattina[oggi()]; MT.passo = 0; MT.r = { s: v?.s || 3, e: v?.e || 3, d: v?.d || 1, z: [...(v?.z || [])] };
  document.body.insertAdjacentHTML('beforeend', `<section id="mattina" class="mt" role="dialog" aria-modal="true" aria-label="Controllo del mattino"><header class="riga tra"><span class="fumo">${lunga(oggi())}</span><button class="link" data-a="mtSalta">Più tardi</button></header><div class="nucleo"><canvas aria-hidden="true"></canvas><div class="centro" aria-live="polite"></div></div><div class="mtgiu"></div></section>`);
  ['#vista', '#barra'].forEach(x => { $(x).inert = true; }); document.documentElement.style.overflow = 'hidden'; accendi(); passoMattina();
}
function esciMattina(poi) {
  const m = $('#mattina'); if (!m) return; m.classList.add('via'); ['#vista', '#barra'].forEach(x => { $(x).inert = false; }); document.documentElement.style.overflow = '';
  setTimeout(() => { m.remove(); poi?.(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 480);
}
function passoMattina() {
  const p = PASSI[MT.passo], v = MT.r[p.k];
  $('#mattina .centro').innerHTML = `<b class="parola">${p.o[v - 1]}</b>`;
  $('#mattina .mtgiu').innerHTML = `<div class="trattini" aria-hidden="true">${PASSI.map((_, i) => `<i class="${i <= MT.passo ? 'si' : ''}"></i>`).join('')}</div><h1>${p.d}</h1><input class="cursore" type="range" min="1" max="${p.o.length}" step="1" value="${v}" aria-label="${p.d}" aria-valuetext="${p.o[v - 1]}"><div class="riga tra fumo pic" aria-hidden="true"><span>${p.o[0]}</span><span>${p.o.at(-1)}</span></div><div class="zone"></div><div class="bottoni">${MT.passo ? bt('mtIndietro', 'Indietro', '', 'sec') : ''}${bt('mtAvanti', MT.passo === 2 ? 'Leggi' : 'Avanti')}</div>`;
  const c = $('#mattina .cursore'), riempi = () => c.style.setProperty('--p', (c.value - 1) / (c.max - 1) * 100 + '%'); riempi(); zoneMattina();
  c.addEventListener('input', () => { MT.r[p.k] = +c.value; riempi(); const t = p.o[c.value - 1]; c.setAttribute('aria-valuetext', t); $('#mattina .parola').textContent = t; MT.colpo = 1; zoneMattina(); if (fermo()) MT.disegna?.(0); });
}
const fermo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function zoneMattina() { const z = $('#mattina .zone'); if (z) z.innerHTML = PASSI[MT.passo].k === 'd' && MT.r.d > 1 ? `<p class="fumo pic" style="margin:14px 0 8px">Dove?</p><div class="chips">${ZONE.map(x => `<button class="chip" aria-pressed="${MT.r.z.includes(x)}" data-a="mtZona" data-v="${x}">${x}</button>`).join('')}</div>` : ''; }
function leggiMattina() {
  const r = MT.r; if (r.d === 1) r.z = []; S.mattina[oggi()] = { ...r }; salva(); disegna(); MT.passo = 3; MT.colpo = 1.6;
  const n = prontezza(r), s = semaforo(), a = eventi(oggi()).find(x => x.tipo === 'allenamento'), g = miaGara(oggi())[0];
  $('#mattina .centro').innerHTML = `<b class="conta" aria-label="Prontezza ${n} su 100">0</b><span class="fumo">prontezza</span>`; $('#mattina header button').textContent = 'Chiudi';
  const el = $('#mattina .conta'), t0 = performance.now(), sali = t => { if (!el.isConnected) return; const q = Math.min(1, Math.max(0, (t - t0) / 1300)); el.textContent = Math.round(n * (1 - (1 - q) ** 3)); if (q < 1) requestAnimationFrame(sali); }; if (fermo()) el.textContent = n; else { requestAnimationFrame(sali); setTimeout(() => { if (el.isConnected) el.textContent = n; }, 1600); }
  $('#mattina .mtgiu').innerHTML = `<div class="esito"><h1>${s[1]}</h1><p style="margin-top:10px;font-size:17px">${s[2]}</p><ul class="lista" style="margin-top:14px">${g ? `<li class="riga tra" style="padding:12px 0"><span class="fumo">Oggi</span><b>${e(g.nome)}</b></li>` : a ? `<li class="riga tra" style="padding:12px 0"><span class="fumo">${e(a.ora || 'Oggi')}</span><b>${e(a.titolo)}</b></li>` : `<li class="riga tra" style="padding:12px 0"><span class="fumo">Oggi</span><b>Nessun allenamento</b></li>`}${r.z.length ? `<li class="riga tra" style="padding:12px 0"><span class="fumo">Proteggi</span><b style="text-align:right">${e(r.z.join(', '))}</b></li>` : ''}</ul></div><div class="bottoni">${bt('mtFine', 'Inizia la giornata', '', 'largo')}</div>`;
  if (fermo()) MT.disegna?.(0);
}
function accendi() {
  const cv = $('#mattina canvas'), c = cv.getContext('2d'), N = 1100, P = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r, (i * 7919 % 997) / 997]; });
  const st = { v: .5, col: [91, 147, 255], amp: .1, giro: 0, arco: 0 }; let pr = performance.now(); MT.colpo = 1;
  const disegnaN = t => {
    if (!cv.isConnected) return; const q = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
    const dtm = Math.min(50, t - pr) / 1000; pr = t; const r = MT.r, fine = MT.passo === 3, col = fine ? TINTA[semaforoDi(r)[0]] : r.d === 3 ? TINTA.rosso : r.d === 2 ? TINTA.giallo : [91, 147, 255], k = fermo() ? 1 : Math.min(1, dtm * 4);
    st.v += (r.e / 5 - st.v) * k; st.amp += ((r.d - 1) * .11 + (5 - r.s) * .02 + .03 - st.amp) * k; st.col = st.col.map((x, i) => x + (col[i] - x) * k); st.arco += ((fine ? prontezza(r) / 100 : 0) - st.arco) * Math.min(1, k * .7); MT.colpo *= Math.exp(-dtm * 3.2); st.giro += dtm * (.12 + st.v * .75);
    c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h); const R = Math.min(w, h) * .345, cx = w / 2, cy = h / 2, rgb = st.col.map(Math.round).join(','), T = t / 1000;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 1.45); g.addColorStop(0, `rgba(${rgb},${.16 + st.v * .2})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const s1 = Math.sin(st.giro), c1 = Math.cos(st.giro), s2 = Math.sin(.42), c2 = Math.cos(.42), densi = .45 + r.s * .11;
    for (const [x, y, z, u] of P) {
      if (u > densi) continue; const on = Math.sin(x * 4 + T * 1.7) * Math.cos(y * 5 - T * 1.3) + Math.sin(z * 6 + T * 2.1) * .5, ra = R * (1 + on * st.amp + MT.colpo * .16 * u + Math.sin(T * 1.1) * .012);
      const X = x * c1 + z * s1, Z = z * c1 - x * s1, Y = y * c2 - Z * s2, ZZ = y * s2 + Z * c2, pp = 1 / (1.9 - ZZ * .55), al = (ZZ + 1.25) / 2.25; c.globalAlpha = Math.min(1, al * (.5 + st.v * .6)); c.fillStyle = u < .16 ? '#fff' : `rgb(${rgb})`; c.beginPath(); c.arc(cx + X * ra * pp * 1.75, cy + Y * ra * pp * 1.75, (.5 + u * 1.5) * pp * 1.7, 0, 7); c.fill();
    }
    c.globalAlpha = 1; c.lineCap = 'round'; const RA = R * 1.36; c.lineWidth = 3; c.strokeStyle = 'rgba(143,185,255,.14)'; c.beginPath(); c.arc(cx, cy, RA, 0, 7); c.stroke();
    if (fine) { c.lineWidth = 6; c.strokeStyle = `rgb(${rgb})`; c.shadowColor = `rgb(${rgb})`; c.shadowBlur = 18; c.beginPath(); c.arc(cx, cy, RA, -Math.PI / 2, -Math.PI / 2 + 6.2832 * st.arco); c.stroke(); c.shadowBlur = 0; }
    else for (let i = 0; i < 3; i++) { const a = T * (.5 + st.v) + i * 2.094; c.strokeStyle = `rgba(${rgb},.8)`; c.beginPath(); c.arc(cx, cy, RA, a, a + .5); c.stroke(); }
    c.fillStyle = 'rgba(0,0,0,.34)'; const o = c.createRadialGradient(cx, cy, 0, cx, cy, R * .95); o.addColorStop(0, 'rgba(0,0,0,.72)'); o.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = o; c.fillRect(0, 0, w, h);
  };
  MT.disegna = disegnaN; const giro = t => { if (!cv.isConnected) return; disegnaN(t); if (!fermo()) requestAnimationFrame(giro); }; requestAnimationFrame(giro);
}
/* il risultato dentro la Home */
function pannelloMattina() {
  const t = oggi(), m = S.mattina[t], s = semaforo();
  if (!s) return `<button class="pan forte riga" style="width:100%;gap:16px" data-a="mattina"><span class="bolla" aria-hidden="true"></span><span class="cresce"><h3 style="font-size:19px">Come stai oggi?</h3><span class="pic">Tre risposte e la giornata si adatta a te.</span></span>${ic('giu')}</button>`;
  const n = prontezza(m), G = ultimi(7), x = extraOk(t), gara = miaGara(t).length;
  return `<section class="pan stato ${s[0]}"><div class="riga" style="gap:16px"><svg class="anello" viewBox="0 0 80 80" role="img" aria-label="Prontezza ${n} su 100"><circle cx="40" cy="40" r="34" pathLength="100"/><circle class="v" cx="40" cy="40" r="34" pathLength="100" stroke-dasharray="${n} 100"/><text x="40" y="49" text-anchor="middle">${n}</text></svg><div class="cresce"><h3 style="font-size:20px">${s[1]}</h3><p class="fumo pic" style="margin-top:3px">${s[2]}</p></div></div>
  ${m.z?.length ? `<p style="margin-top:14px"><b>Proteggi:</b> ${e(m.z.join(', ').toLowerCase())}. Dillo prima di iniziare.</p>` : ''}
  <div class="settimana7">${G.map(d => { const p = prontezza(S.mattina[d]); return `<span><i class="${p ? semaforoDi(S.mattina[d])[0] : ''}" style="height:${p ? 6 + p * .34 : 4}px"></i><small>${GIORNI[dt(d).getDay()][0]}</small></span>`; }).join('')}</div><p class="sr">${G.filter(d => S.mattina[d]).map(d => `${lunga(d)}: ${prontezza(S.mattina[d])}`).join(', ')}</p>
  ${gara ? '' : `<p class="pic fumo" style="margin-top:12px">${x[1]}</p>`}<div class="bottoni">${gara ? '' : bt(x[0] ? 'extra' : 'recupero', x[0] ? 'Scegli l\'extra' : 'Scegli il recupero')}${bt('mattina', 'Aggiorna', '', 'sec')}</div></section>${notaEnergia()}`;
}
const AZIONI_MATTINA = {
  mattina: () => apriMattina(), mtSalta: () => { MT.salta = oggi(); esciMattina(); }, mtIndietro: () => { MT.passo--; passoMattina(); }, mtAvanti: () => { MT.colpo = 1; if (MT.passo < 2) { MT.passo++; passoMattina(); } else leggiMattina(); },
  mtZona: v => { MT.r.z = MT.r.z.includes(v) ? MT.r.z.filter(x => x !== v) : [...MT.r.z, v]; zoneMattina(); }, mtFine: () => { U.tab = 'oggi'; disegna(true); esciMattina(); }
};
