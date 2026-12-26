'use strict';
/* Frase del giorno e sfondo per il telefono. */
const SFONDI = { volo: 'Volo', magnesio: 'Magnesio', marocco: 'Marocco', imola: 'Biancoverde' };
const FR = { testo: '', stile: 'volo', blob: null, url: '', giro: 0 };
const fraseDi = d => { const L = D.frasi; return L.length ? L[((fra(INIZIO, d) % L.length) + L.length) % L.length] : 'Los Angeles comincia dal tappeto che hai davanti.'; };

function dipingi(cv, testo, stile) {
  const W = cv.width = 1290, H = cv.height = 2796, c = cv.getContext('2d'); let s = 7; const caso = () => (s = s * 16807 % 2147483647) / 2147483647;
  const luce = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); col.forEach(([p, k]) => g.addColorStop(p, k)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const T = { volo: ['#1c4fe0', '#071a55', '#2f6bff', '#9cc7ff'], magnesio: ['#0b2366', '#040d2b', '#5b93ff', '#ffffff'], marocco: ['#a51420', '#3a060c', '#0e9a55', '#7be0ae'], imola: ['#0f8f1c', '#04300a', '#1fb52a', '#c9ffce'] }[stile];
  luce(W * .7, H * 1.04, H * .62, [[0, T[0]], [.45, T[1]], [1, 'transparent']]);
  if (stile === 'magnesio') {
    luce(W * .5, H * .36, W * .75, [[0, 'rgba(156,199,255,.26)'], [1, 'transparent']]);
    for (let i = 0; i < 2600; i++) { const a = caso() * 6.283, r = Math.pow(caso(), .62) * W * .72, x = W * .5 + Math.cos(a) * r * 1.05, y = H * .36 + Math.sin(a) * r * .8 - r * .1; c.globalAlpha = (1 - r / (W * .75)) * (.25 + caso() * .75); c.fillStyle = caso() > .3 ? '#fff' : '#9cc7ff'; c.beginPath(); c.arc(x, y, .8 + Math.pow(caso(), 5) * 9, 0, 7); c.fill(); }
    c.globalAlpha = 1;
  } else if (stile === 'marocco') {
    const R = W * .4, x = W * .5, y = H * .375; c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R, y + Math.sin(a) * R); } c.closePath(); c.lineJoin = 'round';
    c.shadowColor = T[2]; c.shadowBlur = 90; c.strokeStyle = T[2]; c.lineWidth = 16; c.stroke(); c.shadowBlur = 0; c.strokeStyle = T[3]; c.lineWidth = 5; c.stroke();
  } else {
    const p = () => { c.beginPath(); c.moveTo(-60, H * .56); c.quadraticCurveTo(W * .42, H * .1, W * .86, H * .42); };
    const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'transparent'); g.addColorStop(.35, T[2]); g.addColorStop(1, '#fff'); c.lineCap = 'round';
    c.shadowColor = T[2]; c.shadowBlur = 110; c.strokeStyle = g; c.lineWidth = 20; p(); c.stroke(); c.shadowBlur = 0; c.lineWidth = 9; p(); c.stroke();
    c.shadowColor = T[3]; c.shadowBlur = 120; c.fillStyle = '#fff'; c.beginPath(); c.arc(W * .86, H * .42, 27, 0, 7); c.fill(); c.shadowBlur = 0;
  }
  /* testo: sotto l'orologio, sopra i pulsanti della schermata di blocco */
  const largo = W - 220, righe = f => { c.font = `700 ${f}px Saira, sans-serif`; const R = []; let r = ''; testo.split(/\s+/).forEach(w => { const t = r ? r + ' ' + w : w; if (r && c.measureText(t).width > largo) { R.push(r); r = w; } else r = t; }); return [...R, r]; };
  let f = 134, R = righe(f); while ((R.length * f * 1.08 > H * .27 || R.some(x => c.measureText(x).width > largo)) && f > 40) R = righe(f -= 4);
  c.fillStyle = '#f3f7ff'; c.textBaseline = 'alphabetic'; const y0 = H * .84 - (R.length - 1) * f * 1.08; R.forEach((x, i) => c.fillText(x, 110, y0 + i * f * 1.08));
}
async function fSfondo() {
  const giro = ++FR.giro; FR.blob = null; F = null; const tua = S.frasi.includes(FR.testo);
  foglio('Il tuo sfondo', `<div class="sfondo" id="anteprima" role="img" aria-label="Anteprima dello sfondo: ${e(FR.testo)}"></div><div class="chips" style="justify-content:center;margin-top:16px">${Object.entries(SFONDI).map(([k, t]) => `<button class="chip" aria-pressed="${FR.stile === k}" data-a="stileSfondo" data-v="${k}">${t}</button>`).join('')}</div>
  <div class="bottoni">${bt('salvaSfondo', 'Salva lo sfondo', '', 'largo')}</div><div class="bottoni" style="margin-top:10px">${bt('tieniFrase', tua ? 'Togli dalle tue' : 'Tieni la frase', '', 'sec')}${bt('miaFrase', 'Scrivi la tua', '', 'sec')}</div>
  ${S.frasi.length ? `<h3 style="margin-top:24px">Le tue frasi</h3><ul class="lista">${S.frasi.map((x, i) => `<li><button class="voce" data-a="usaFrase" data-v="${i}"><span class="cresce">${e(x)}</span></button></li>`).join('')}</ul>` : ''}
  <p class="nota" style="margin-top:20px">Tocca “Salva lo sfondo” e poi “Salva immagine”. Dall'app Foto apri l'immagine, tocca Condividi e scegli “Usa come sfondo”.</p>`);
  await Promise.race([document.fonts.load('700 100px Saira', FR.testo), new Promise(r => setTimeout(r, 1500))]).catch(() => { });
  const cv = document.createElement('canvas'); dipingi(cv, FR.testo, FR.stile);
  const b = await new Promise(r => cv.toBlob(r, 'image/png')); if (giro !== FR.giro) return;
  FR.blob = b; URL.revokeObjectURL(FR.url); FR.url = URL.createObjectURL(b); const a = $('#anteprima'); if (a) a.innerHTML = `<img src="${FR.url}" alt="">`;
}
const AZIONI_FRASI = {
  sfondo: () => { FR.testo = fraseDi(oggi()); fSfondo(); }, stileSfondo: v => { FR.stile = v; fSfondo(); }, usaFrase: v => { FR.testo = S.frasi[v]; fSfondo(); },
  tieniFrase: () => { S.frasi = S.frasi.includes(FR.testo) ? S.frasi.filter(x => x !== FR.testo) : [FR.testo, ...S.frasi]; salva(); fSfondo(); },
  miaFrase: () => modulo('Scrivi la tua frase', [['t', 'Parole tue', 'testo', '', { r: 1 }]], v => { const t = v.t.replace(/\s+/g, ' ').slice(0, 140); if (!t) throw Error('Scrivi almeno una parola.'); FR.testo = t; S.frasi = [t, ...S.frasi.filter(x => x !== t)]; setTimeout(fSfondo); return ''; }, '', 'Crea lo sfondo'),
  salvaSfondo: async () => { if (!FR.blob) return avviso('Un attimo, lo sto disegnando'); await condividi('sfondo-nis28.png', 'image/png', FR.blob); }
};
