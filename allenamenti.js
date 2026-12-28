'use strict';
/* Diario degli allenamenti: un feedback preciso per ogni giorno, esercizio per esercizio. Si salva da solo a ogni tocco.
   Chiave: il giorno, oppure giorno#2 per il secondo allenamento della stessa giornata. */
const FB = { k: null, id: null, attr: 'VT', tutti: 20 };
const SCALE = { carico: ['Quanto è stato duro', ['Leggero', 'Facile', 'Medio', 'Duro', 'Durissimo']], energia: ['Energia', ['A terra', 'Bassa', 'Normale', 'Buona', 'Al massimo']], testa: ['Testa', ['Altrove', 'Distratta', 'Presente', 'Lucida', 'Tutta lì']] };
const ZONEFB = ['Caviglia', 'Ginocchio', 'Anca', 'Schiena', 'Spalla', 'Gomito', 'Polso', 'Mani', 'Piede', 'Coscia', 'Polpaccio', 'Collo'], MALE = ['', 'Poco', 'Medio', 'Forte'];
const TESTI = { bene: ['Cosa è andato bene', 'Per esempio: arrivi fermi al volteggio'], parere: ['Cosa devo sistemare', 'Per esempio: braccia più tese in verticale'], coach: ['Cosa ha detto la tua allenatrice', ''], prossima: ['La prossima volta parto da', ''] };
const DURATE = Object.fromEntries([['', 'Scegli'], ...Array.from({ length: 12 }, (_, i) => (i + 1) * 30).map(m => [m, ore(m)])]);
function ore(m) { const h = Math.floor(m / 60), r = m % 60; return [h && (h === 1 ? '1 ora' : h + ' ore'), r && r + ' min'].filter(Boolean).join(' e '); }
const giornoDi = k => k.slice(0, 10);
const pieno = o => Object.values(o || {}).some(x => x && (typeof x !== 'object' || Object.values(x).some(Boolean)));
const conFeedback = s => !!(s && (s.carico || s.energia || s.testa || s.durata || s.bene || s.parere || s.coach || s.prossima || pieno(s.dolori) || pieno(s.voti) || pieno(s.prove) || pieno(s.note)));
const ses = () => S.sessioni[FB.k] || {};
function scrivi(f) { const s = S.sessioni[FB.k] ||= {}; f(s); s.fatta = conFeedback(s); if (!s.fatta && !s.salti?.length) delete S.sessioni[FB.k]; if (salva()) { const x = $('#fbOk'); if (x) x.textContent = s.fatta ? 'Salvato' : 'Si salva da solo'; } }
const diarioAll = () => Object.keys(S.sessioni).filter(k => conFeedback(S.sessioni[k]) && giornoDi(k) <= oggi()).sort().reverse();
function riuscita(id, da = piu(oggi(), -30)) { const L = Object.entries(S.sessioni).filter(([k, s]) => giornoDi(k) >= da && s.prove?.[id]).map(([, s]) => s.prove[id]); return [L.reduce((a, p) => a + (p.r || 0), 0), L.reduce((a, p) => a + (p.p || 0), 0)]; }

/* pezzi del foglio */
const scalaFb = k => `<fieldset class="campo" data-scala="${k}"><legend>${SCALE[k][0]}</legend><div class="cinque" role="radiogroup" aria-label="${SCALE[k][0]}">${SCALE[k][1].map((t, i) => `<button type="button" role="radio" aria-checked="${ses()[k] === i + 1}" data-a="fbScala" data-v="${k}|${i + 1}">${t}</button>`).join('')}</div></fieldset>`;
const passo = (id, c, t, n) => `<div class="passo"><span class="fumo pic">${t}</span><span class="riga" style="gap:4px"><button data-a="fbConta" data-v="${id}|${c}|-1" aria-label="${t}, togli uno">−</button><b class="n" aria-live="polite">${n || 0}</b><button data-a="fbConta" data-v="${id}|${c}|1" aria-label="${t}, aggiungi uno">+</button></span></div>`;
function esFb() {
  const s = ses(), L = (s.salti || []).map(i => S.salti.find(x => x.id === i)).filter(Boolean);
  const altri = S.salti.filter(x => x.attr === FB.attr && !(s.salti || []).includes(x.id)), nuovi = ['Esercizio intero', ...SPUNTI[FB.attr]].filter(n => !S.salti.some(x => x.attr === FB.attr && x.nome === n));
  return L.map(x => { const p = s.prove?.[x.id] || {}; return `<section class="pan" style="margin-top:12px"><div class="riga tra"><div><h3>${e(x.nome)}</h3><p class="fumo pic">${ATT[x.attr]}</p></div><button class="link" data-a="fbTogli" data-v="${x.id}">Togli</button></div>
  <p class="fumo pic" style="margin-top:12px">Voto</p>${voti(FB.k, x.id, s.voti?.[x.id])}<div class="passi3">${passo(x.id, 'p', 'Prove', p.p)}${passo(x.id, 'r', 'Riuscite', p.r)}${passo(x.id, 'c', 'Cadute', p.c)}</div>
  <label class="campo"><span>Cosa hai sentito</span><input type="text" data-fb="note|${x.id}" maxlength="300" autocomplete="off" value="${e(s.note?.[x.id] || '')}" placeholder="Per esempio: stacco in ritardo"></label></section>`; }).join('') +
  `<section class="pan" style="margin-top:12px"><h3>${L.length ? 'Aggiungi un altro esercizio' : 'Quali esercizi hai fatto?'}</h3><div class="chips" style="margin-top:12px">${Object.entries(ATT).map(([k, t]) => `<button class="chip" aria-pressed="${FB.attr === k}" data-a="fbAttr" data-v="${k}">${t}</button>`).join('')}</div>
  <div class="chips" style="margin-top:14px">${altri.map(x => `<button class="chip pronta" data-a="fbMetti" data-v="${x.id}">${ic('piu')}${e(x.nome)}</button>`).join('')}${nuovi.map(n => `<button class="chip" data-a="fbNuovo" data-v="${e(n)}">${ic('piu')}${e(n)}</button>`).join('')}</div>
  <div class="riga" style="margin-top:14px"><input type="text" id="fbNome" maxlength="80" autocomplete="off" aria-label="Nome di un altro esercizio" placeholder="Oppure scrivilo tu"><button class="bt sec" data-a="fbNuovo" data-v="">Aggiungi</button></div></section>`;
}
function dolFb() {
  const d = ses().dolori || {}, forte = Object.values(d).includes(3);
  return `<div class="chips">${ZONEFB.map(z => `<button class="chip" aria-pressed="${!!d[z]}" data-a="fbDolore" data-v="${z}">${z}${d[z] ? `, ${MALE[d[z]].toLowerCase()}` : ''}</button>`).join('')}</div><p class="fumo pic" style="margin-top:10px">Tocca una zona più volte: poco, medio, forte, niente.</p>${forte ? '<p class="nota" style="margin-top:10px">Un dolore forte va detto oggi alla tua allenatrice o al fisio, prima del prossimo allenamento.</p>' : ''}`;
}
/* il foglio del feedback */
function fFeedback(k, id) {
  F = null; const d = giornoDi(k), due = k.endsWith('#2'), x = id && eventi(d).find(y => y.id === id) || eventi(d).find(y => y.tipo === 'allenamento'); FB.k = k; FB.id = x?.id || null;
  const s = ses(), orari = x ? `<div class="bottoni">${x.fisso ? bt('sposta', 'Cambia orario', d, 'sec') + bt('salta', 'Non vado', d, 'male') : bt('evento', 'Cambia orario', x.id, 'sec')}</div>` : '';
  if (d > oggi()) {
    const L = (s.salti || []).map(i => S.salti.find(y => y.id === i)).filter(Boolean);
    return foglio(lunga(d), `<p class="fumo">${e([x?.titolo, x?.ora && `${x.ora}${x.fine ? '–' + x.fine : ''}`].filter(Boolean).join(', '))}</p><h3 style="margin-top:20px">Esercizi previsti</h3>${L.length ? `<ul class="punti">${L.map(y => `<li>${e(y.nome)}, ${ATT[y.attr].toLowerCase()}</li>`).join('')}</ul>` : '<p class="fumo pic">Nessuno ancora.</p>'}<div class="bottoni">${bt('scegliSalti', 'Scegli gli esercizi', d)}</div>${orari}<p class="fumo pic" style="margin-top:16px">Il feedback si apre il giorno dell'allenamento.</p>`);
  }
  foglio('Com\'è andata?', `<div class="riga"><label class="cresce"><span class="sr">Giorno</span><input type="date" id="fbGiorno" max="${oggi()}" value="${d}"></label><span class="fumo pic" id="fbOk" role="status" style="min-width:76px;text-align:right">${s.fatta ? 'Salvato' : 'Si salva da solo'}</span></div>
  <div class="seg" style="margin-top:12px"><button aria-selected="${!due}" role="tab" data-a="feedback" data-v="${d}">Allenamento</button><button aria-selected="${due}" role="tab" data-a="feedback" data-v="${d}#2">Secondo della giornata</button></div>
  ${scalaFb('carico')}${scalaFb('energia')}${scalaFb('testa')}
  <label class="campo"><span>Quanto è durato</span><select data-fb="durata">${Object.entries(DURATE).sort((a, b) => a[0] - b[0]).map(([m, t]) => `<option value="${m}" ${String(s.durata || '') === m ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <h2 style="font-size:21px;margin-top:28px">Esercizio per esercizio</h2><div id="fbEs">${esFb()}</div>
  <h2 style="font-size:21px;margin:28px 0 12px">Hai sentito dolore?</h2><div id="fbDol">${dolFb()}</div>
  <h2 style="font-size:21px;margin-top:28px">Con parole tue</h2>${Object.entries(TESTI).map(([n, [t, p]]) => `<label class="campo"><span>${t}</span><textarea data-fb="${n}" maxlength="2000" placeholder="${e(p)}">${e(s[n] || '')}</textarea></label>`).join('')}
  <div class="bottoni">${bt('fbFatto', 'Fatto', '', 'largo')}</div>${due ? '' : orari}${s.fatta ? `<div class="bottoni">${bt('fbElimina', 'Elimina questo feedback', '', 'male')}</div>` : ''}`);
}
document.addEventListener('input', ev => {
  const c = ev.target.dataset?.fb; if (!c || !FB.k) return; const [n, id] = c.split('|'), v = ev.target.value;
  scrivi(s => { if (id) { const t = v.trim(); if (t) (s[n] ||= {})[id] = v; else if (s[n]) delete s[n][id]; } else if (n === 'durata') s.durata = +v || 0; else s[n] = v.trim() ? v : ''; });
});
document.addEventListener('change', ev => { if (ev.target.id === 'fbGiorno' && ev.target.value) { const v = ev.target.value; fFeedback(v > oggi() ? oggi() : v); } });

/* elenco e riepilogo */
function riassunto(s) {
  const P = Object.values(s.prove || {}), p = P.reduce((a, x) => a + (x.p || 0), 0), r = P.reduce((a, x) => a + (x.r || 0), 0), n = (s.salti || []).length, d = Object.entries(s.dolori || {}).filter(x => x[1]);
  return [s.carico && SCALE.carico[1][s.carico - 1], s.durata && ore(s.durata), n && `${n} ${n === 1 ? 'esercizio' : 'esercizi'}`, p && `${r} riuscite su ${p}`, d.length && 'dolore: ' + d.map(x => x[0].toLowerCase()).join(', ')].filter(Boolean).join(', ');
}
function vDiarioAll() {
  const K = diarioAll(), W = K.filter(k => giornoDi(k) > piu(oggi(), -7)).map(k => S.sessioni[k]), somma = f => W.reduce((a, s) => a + f(s), 0), m = somma(s => s.durata || 0), C = W.filter(s => s.carico), P = W.flatMap(s => Object.values(s.prove || {})), p = P.reduce((a, x) => a + (x.p || 0), 0), r = P.reduce((a, x) => a + (x.r || 0), 0);
  let h = `<div class="duo" style="margin-top:22px"><div><p class="fumo pic">Allenamenti, 7 giorni</p><p class="grosso">${W.length}</p></div><div><p class="fumo pic">Ore, 7 giorni</p><p class="grosso">${m ? num(m / 60, 1) : '–'}</p></div><div><p class="fumo pic">Fatica media, su 5</p><p class="grosso">${C.length ? num(C.reduce((a, s) => a + s.carico, 0) / C.length, 1) : '–'}</p></div><div><p class="fumo pic">Prove riuscite</p><p class="grosso">${p ? Math.round(r / p * 100) + '%' : '–'}</p></div></div>`;
  h += K.length ? `<h2>Tutti i feedback</h2><ul class="lista">${K.slice(0, FB.tutti).map(k => { const s = S.sessioni[k], d = giornoDi(k), t = s.bene || s.parere || s.coach || s.prossima; return `<li><button class="voce" data-a="feedback" data-v="${k}"><span class="sx"><b>${dt(d).getDate()}</b><span>${fmt(d, { month: 'short' })}</span></span><span class="cresce"><h3>${ini(fmt(d, { weekday: 'long' }))}${k.endsWith('#2') ? ', secondo' : ''}</h3><p class="fumo pic">${e(riassunto(s))}</p>${t ? `<p class="pic taglia">${e(t)}</p>` : ''}</span>${ic('giu')}</button></li>`; }).join('')}</ul>${K.length > FB.tutti ? `<div class="bottoni">${bt('fbAltri', 'Vedi i precedenti', '', 'sec')}</div>` : ''}<div class="bottoni">${bt('mandaAll', 'Manda la settimana', '', 'sec')}</div><p class="fumo pic" style="margin-top:8px">Un testo con i feedback degli ultimi 7 giorni, per la tua allenatrice.</p>` : `<p class="vuoto">Ancora nessun feedback. Dopo l'allenamento tocca “Segna” qui in alto: bastano pochi tocchi, le parole sono facoltative.</p>`;
  return h;
}
function testoAll(k) {
  const s = S.sessioni[k], R = [`${lunga(giornoDi(k))}${k.endsWith('#2') ? ', secondo allenamento' : ''}`]; const g = [s.durata && ore(s.durata), ...Object.keys(SCALE).map(c => s[c] && `${c === 'carico' ? 'fatica' : c} ${s[c]} su 5`)].filter(Boolean).join(', '); if (g) R.push(ini(g));
  (s.salti || []).forEach(i => { const x = S.salti.find(y => y.id === i), p = s.prove?.[i]; if (x) R.push(`- ${x.nome} (${ATT[x.attr].toLowerCase()})${[s.voti?.[i] && `voto ${s.voti[i]}`, p?.p && `${p.r || 0} riuscite su ${p.p}`, p?.c && `${p.c} ${p.c === 1 ? 'caduta' : 'cadute'}`, s.note?.[i]].filter(Boolean).map((y, n) => (n ? ', ' : ': ') + y).join('')}`); });
  const d = Object.entries(s.dolori || {}).filter(x => x[1]); if (d.length) R.push('Dolore: ' + d.map(x => `${x[0].toLowerCase()} ${MALE[x[1]].toLowerCase()}`).join(', '));
  for (const [n, [t]] of Object.entries(TESTI)) if (s[n]) R.push(`${t}: ${s[n]}`); return R.join('\n');
}
async function mandaTesto(t) { try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); avviso('Testo copiato'); } } catch (x) { if (x.name !== 'AbortError') avviso('Non riesco a mandarlo da qui'); } }
const rifai = q => { const b = $(q); if (b) b.innerHTML = q === '#fbEs' ? esFb() : dolFb(); };
function aggiungiEs(id) { scrivi(s => { s.salti = [...new Set([...(s.salti || []), id])]; }); rifai('#fbEs'); }
const AZIONI_ALL = {
  feedback: v => fFeedback(v || oggi()),
  fbScala: (v, b) => { const [k, n] = v.split('|'); scrivi(s => { s[k] = s[k] === +n ? 0 : +n; }); b.closest('[data-scala]').outerHTML = scalaFb(k); },
  fbAttr: v => { FB.attr = v; rifai('#fbEs'); }, fbMetti: v => aggiungiEs(v),
  fbNuovo: v => { const n = (v || $('#fbNome').value).trim(); if (!n) return $('#fbNome').focus(); let x = S.salti.find(y => y.attr === FB.attr && y.nome.toLowerCase() === n.toLowerCase()); if (!x) S.salti.push(x = { id: nid(), nome: n, attr: FB.attr, stato: 'costruzione' }); aggiungiEs(x.id); },
  fbTogli: v => { const s = ses(); if ((s.voti?.[v] || s.prove?.[v] || s.note?.[v]) && !confirm('Togliere questo esercizio e quello che hai segnato?')) return; scrivi(y => { y.salti = y.salti.filter(i => i !== v); ['voti', 'prove', 'note'].forEach(c => { if (y[c]) delete y[c][v]; }); }); rifai('#fbEs'); },
  fbConta: (v, b) => { const [i, c, n] = v.split('|'); scrivi(s => { const p = (s.prove ||= {})[i] ||= { p: 0, r: 0, c: 0 }; p[c] = Math.max(0, Math.min(200, (p[c] || 0) + +n)); if (c === 'p') { p.r = Math.min(p.r || 0, p.p); p.c = Math.min(p.c || 0, p.p - p.r); } else { if (c === 'r') p.p = Math.max(p.p || 0, p.r + (p.c || 0)); else p.p = Math.max(p.p || 0, p.c + (p.r || 0)); } if (!p.p) delete s.prove[i]; }); const p = ses().prove?.[i] || {}; b.closest('.passi3').querySelectorAll('b').forEach((x, j) => { x.textContent = p['prc'[j]] || 0; }); },
  fbDolore: v => { scrivi(s => { const d = s.dolori ||= {}; d[v] = ((d[v] || 0) + 1) % 4; if (!d[v]) delete d[v]; }); rifai('#fbDol'); },
  fbFatto: () => { const n = $('#fbNome')?.value.trim(); if (n) AZIONI_ALL.fbNuovo(n); const f = ses().fatta; chiudi(); fatto(f ? 'Feedback salvato' : ''); },
  fbElimina: () => { if (!confirm('Eliminare questo feedback per sempre?')) return; delete S.sessioni[FB.k]; chiudi(); fatto('Eliminato'); },
  fbAltri: () => { FB.tutti += 30; disegna(); },
  mandaAll: () => { const K = diarioAll().filter(k => giornoDi(k) > piu(oggi(), -7)).reverse(); return K.length ? mandaTesto(K.map(testoAll).join('\n\n')) : avviso('Negli ultimi 7 giorni non ci sono feedback'); }
};
