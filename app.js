'use strict';
/* NIS28. I dati personali restano solo su questo telefono (localStorage). Le gare ufficiali arrivano da dati/*.json. */

const $ = q => document.querySelector(q);
const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const num = (n, d = 2) => n == null || isNaN(n) ? '–' : Number(n).toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
const punti = n => n == null ? '–' : num(n, Math.abs(n * 100 - Math.round(n * 100)) > 0.001 ? 3 : 2);
const ini = s => s.charAt(0).toUpperCase() + s.slice(1);

/* date in ora locale */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dt = s => new Date(s + 'T12:00:00');
const oggi = () => iso(new Date());
const piu = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const fra = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const fmt = (s, o) => dt(s).toLocaleDateString('it-IT', o);
const lunga = s => ini(fmt(s, { weekday: 'long', day: 'numeric', month: 'long' }));
const corta = s => fmt(s, { day: 'numeric', month: 'short', year: 'numeric' });
const quando = s => { const n = fra(oggi(), s); return n === 0 ? 'oggi' : n === 1 ? 'domani' : n < 0 ? corta(s) : n < 60 ? `fra ${n} giorni` : `fra ${Math.round(n / 30.4)} mesi`; };
const intervallo = g => !g.dal ? 'Date da annunciare' : g.al && g.al !== g.dal ? (g.dal.slice(0, 7) === g.al.slice(0, 7) ? `${dt(g.dal).getDate()}–${corta(g.al)}` : `${fmt(g.dal, { day: 'numeric', month: 'short' })} – ${corta(g.al)}`) : corta(g.dal);

const LA28 = '2028-07-15', INIZIO = '2026-12-26';
const ATT = { VT: 'Volteggio', UB: 'Parallele', BB: 'Trave', FX: 'Corpo libero' };
const TIPI = { allenamento: 'Allenamenti', gara: 'Gare', extra: 'Extra', recupero: 'Recupero', sponsor: 'Sponsor' };
const STATI = { certa: 'Certa', stimata: 'Stimata', ipotizzata: 'Ipotizzata', obiettivo: 'Da conquistare' };
const GIORNI = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];

const SPUNTI = {
  VT: ['Yurchenko teso', 'Yurchenko con avvitamento', 'Tsukahara teso', 'Tsukahara con avvitamento', 'Ribaltata con salto avanti'],
  UB: ['Kippe e slancio in verticale', 'Gran volta indietro', 'Mezzo giro in verticale', 'Giro intero in verticale', 'Jaeger', 'Pak', 'Uscita doppio salto indietro'],
  BB: ['Serie acrobatica', 'Flic', 'Salto avanti', 'Ruota senza mani', 'Giro intero', 'Salto artistico', 'Uscita con avvitamento'],
  FX: ['Doppio raccolto', 'Doppio carpiato', 'Avvitamento e mezzo', 'Doppio avvitamento', 'Passaggio artistico', 'Giro doppio']
};
const EXTRA = [
  ['Caviglie forti', 12, 'Equilibrio su una gamba, elastico, sollevamenti sui polpacci lenti.'],
  ['Core', 15, 'Barchetta, tavola, sollevamenti gambe alla spalliera.'],
  ['Mobilità spalle e anche', 15, 'Aperture con bastone, affondi lunghi, spaccate attive.'],
  ['Potenza gambe', 20, 'Balzi, salti dal rialzo bassi, poche ripetizioni fatte bene.'],
  ['Verticali', 10, 'Al muro e libere: linea, spinta, tenuta.'],
  ['Presa e avambracci', 10, 'Sospensioni, polsi, elastico per le dita.'],
  ['Ripasso mentale', 8, 'Occhi chiusi: ogni esercizio dall\'inizio alla fine, con le tue parole.']
];
const RECUPERO = [
  ['Recupero attivo', 25, 'Camminata o bici facile: devi riuscire a parlare.'],
  ['Sauna', 15, 'Bevi prima e dopo. Mai il giorno prima o il giorno di una gara.'],
  ['Rullo e automassaggio', 10, 'Polpacci, cosce, schiena alta. Lento.'],
  ['Allungamento dolce', 15, 'Senza forzare, respiro lungo.'],
  ['Gambe in alto', 10, 'Schiena a terra, gambe al muro.'],
  ['Respirazione', 5, 'Quattro secondi dentro, sei fuori.'],
  ['Sonnellino', 20, 'Prima delle 16, con la sveglia.']
];
const RISCALDA = ['Acqua e spuntino', 'Paracalli, nastro, magnesio', 'Riscaldamento generale', 'Caviglie e polsi', 'Prove agli attrezzi', 'Ripasso a occhi chiusi', 'Tre respiri lunghi'];

/* memoria */
const CHIAVE = 'nis28.v1';
const VUOTO = { v: 1, pronta: false, settimana: { giorni: [1, 2, 3, 4, 5], ora: '16:00', fine: '19:00', focus: {} }, salta: {}, eventi: [], salti: [], sessioni: {}, mattina: {}, statoGare: {}, obiettivi: [], ambizione: {}, sponsor: [], ig: [], ris: [], parole: '', lista: {}, acqua: {}, diario: {}, preferite: [], presi: {}, evita: [], frasi: [], copia: null };
let S;
function unisci(o) {
  const s = structuredClone(VUOTO);
  if (o && typeof o === 'object') for (const k in s) if (o[k] != null && Array.isArray(o[k]) === Array.isArray(s[k]) && (s[k] === null || typeof o[k] === typeof s[k])) s[k] = o[k];
  s.settimana = { ...VUOTO.settimana, ...s.settimana };
  return s;
}
try { S = unisci(JSON.parse(localStorage.getItem(CHIAVE))); } catch { S = unisci(null); }
function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(S)); return true; } catch { avviso('Memoria piena: salva una copia dal profilo'); return false; } }

let D = { gare: { gare: [] }, ris: { risultati: [] }, q: null, ig: { storia: [], post: [] }, frasi: [], dieta: null };
const U = { tab: 'oggi', mese: oggi().slice(0, 7), giorno: oggi(), filtri: [], gare: 'tutte', perf: 'punteggi', punto: {}, tabella: false, anno: 'tutti', attr: 'VT', cibo: 'diario', cat: 'tutte', pasto: oggi() };

/* calcoli */
const gareTutte = () => [...D.gare.gare.map(g => ({ ...g, stato: S.statoGare[g.id] || g.stato })), ...S.eventi.filter(x => x.tipo === 'gara').map(x => ({ id: x.id, nome: x.titolo, dal: x.data, al: x.al || x.data, luogo: x.luogo, stato: x.stato || 'certa', tipo: x.genere || 'Inserita da te', nota: x.note, maglia: x.maglia || '', mia: true, ora: x.ora, logo: x.logo, paese: x.paese, fonte: x.fonte, fig: x.fig }))].filter(g => g.stato !== 'no').sort((a, b) => (a.dal || '9999').localeCompare(b.dal || '9999'));
const garaIl = d => gareTutte().filter(g => g.dal && g.dal <= d && (g.al || g.dal) >= d);
const miaGara = d => garaIl(d).filter(g => g.stato === 'certa' && !g.giorniDaConfermare);
const SQUADRE = { bv: ['Biancoverde Imola', 'icone/biancoverde.png'], mar: ['Marocco', 'icone/marocco.png'] };
const maglia = g => g.maglia ?? (g.mia ? '' : /ital|serie|assolut/i.test(g.tipo + ' ' + g.nome) ? 'bv' : 'mar');
const stemma = (k, c = '') => SQUADRE[k] ? `<img class="stemma ${c}" src="${SQUADRE[k][1]}" alt="${SQUADRE[k][0]}" width="120" height="120">` : '';
/* data di un risultato: per le gare vecchie puo esserci solo l'anno o il mese */
const dataR = r => r.prec === 'a' ? r.data.slice(0, 4) : r.prec === 'm' ? fmt(r.data, { month: 'long', year: 'numeric' }) : corta(r.data);
const prossimaGara = () => { const t = oggi(), f = gareTutte().filter(g => g.dal && (g.al || g.dal) >= t && g.id !== 'la28'); return f.find(g => g.stato === 'certa') || f[0]; };
const prossime = (n = 3) => { const t = oggi(), L = gareTutte().filter(g => g.dal && (g.al || g.dal) >= t && g.stato === 'certa' && g.id !== 'la28').slice(0, n), p = prossimaGara(); return L.length ? L : p ? [p] : []; };
const manca = g => { const n = fra(oggi(), g.dal); return n > 0 ? [n, n === 1 ? 'giorno' : 'giorni'] : ['Ora', 'in corso']; };
function eventi(d) {
  const w = S.settimana, g = dt(d).getDay(), out = [];
  if (S.pronta && d >= INIZIO && w.giorni.includes(g) && !S.salta[d] && !miaGara(d).length) out.push({ id: 'w' + d, tipo: 'allenamento', titolo: w.focus[g] || 'Allenamento', data: d, ora: w.ora, fine: w.fine, fisso: true });
  out.push(...S.eventi.filter(x => x.data === d && x.tipo !== 'gara'));
  S.sponsor.forEach(s => (s.consegne || []).forEach(c => { if (c.data === d) out.push({ id: c.id, tipo: 'sponsor', titolo: `${c.cosa}, ${s.nome}`, data: d, sponsor: s.id, fatto: c.fatto }); }));
  return out.sort((a, b) => (a.ora || '99').localeCompare(b.ora || '99'));
}
const risultati = () => [...D.ris.risultati, ...S.ris.map(r => ({ ...r, mio: true }))].sort((a, b) => b.data.localeCompare(a.data));
const ambizione = k => +(S.ambizione[k] || D.q?.ambizione?.[k] || 12.5);
const ambTot = () => Object.keys(ATT).reduce((a, k) => a + ambizione(k), 0);
function migliore(k, da = piu(oggi(), -365)) { return risultati().filter(r => r[k] && !r.fuori && r.data >= da).reduce((m, r) => !m || r[k] > m[k] ? r : m, null); }
const record = k => migliore(k, '2000-01-01');
function potenziale() { return Object.keys(ATT).reduce((a, k) => a + ((migliore(k) || record(k))?.[k] || 0), 0); }
const phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), p = .39894228 * Math.exp(-z * z / 2) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
/* fascia di probabilita: quanto spesso un punteggio cosi supera la linea bassa o alta, con 2,2 punti di incertezza */
const fascia = (tot, l) => [phi((tot - l.alta) / 2.2), phi((tot - l.bassa) / 2.2)].map(p => Math.max(1, Math.min(95, Math.round(p * 100))));
const semaforo = (d = oggi()) => S.mattina[d] ? semaforoDi(S.mattina[d]) : null;
function semaforoDi(m) {
  if (m.d >= 3 || m.s + m.e <= 3) return ['rosso', 'Oggi si protegge', 'Parla con la tua allenatrice o il fisio prima di iniziare. Recuperare è allenarsi.'];
  if (m.d === 2 || m.s <= 2 || m.e <= 2) return ['giallo', 'Oggi con testa', 'Qualità, meno ripetizioni e niente extra.'];
  return ['verde', 'Oggi si vola', 'Corpo pronto, testa leggera.'];
}
function extraOk(d) {
  const s = semaforo(d), g = gareTutte().find(x => x.dal && x.stato === 'certa' && fra(d, x.dal) >= 0 && fra(d, x.dal) <= 3);
  if (g) return [false, `${g.nome} è vicina: niente extra, arriva fresca.`];
  if (S.sessioni[d]?.carico >= 5) return [false, 'Allenamento già molto duro: meglio recuperare.'];
  if (d === oggi() && !s) return [null, 'Dimmi come stai per sapere se oggi ci sta un extra.'];
  if (s && s[0] !== 'verde') return [false, 'Oggi meglio il recupero.'];
  const n = eventi(d).filter(x => x.tipo === 'extra').length;
  return n >= 1 ? [false, 'Un extra al giorno basta.'] : [true, 'C\'è spazio per un extra breve, dopo l\'allenamento.'];
}

/* pezzi */
const IC = {
  oggi: '<path d="M3 17c4-13 11-13 18-1"/><circle cx="9.5" cy="7.4" r="1.6" fill="currentColor"/>', cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4"/>',
  perf: '<path d="M4 19V11M9.5 19V5M15 19v-6M20.5 19V8"/>', cibo: '<path d="M6.5 3v7a2.500 2.500 0 0 0 5 0V3M9 3v18M17.500 21v-7M17.500 14c-2 0-2.800-2.500-2.800-5.500S16 3 17.500 3z"/>', road: '<path d="M5 21V4l13 3.6L5 12"/>', io: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-4.2 4-6 7.5-6s6.5 1.8 7.5 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', si: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', piu: '<path d="M12 5v14M5 12h14"/>', su: '<path d="M15 5l-7 7 7 7"/>', giu: '<path d="M9 5l7 7-7 7"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const bt = (a, t, v = '', c = '') => `<button class="bt ${c}" data-a="${a}" data-v="${e(v)}">${t}</button>`;
const lk = (a, t, v = '') => `<button class="link" data-a="${a}" data-v="${e(v)}">${t}</button>`;
const capo = (t, r = '') => `<div class="capo"><h2>${t}</h2>${r}</div>`;
const stato = s => `<span class="st"><i class="${s}"></i>${STATI[s] || s}</span>`;
const seg = (k, o) => `<div class="seg" role="tablist">${Object.entries(o).map(([v, t]) => `<button role="tab" aria-selected="${U[k] === v}" data-a="u" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
const spunta = (si, a, v, l) => `<button class="spunta ${si ? 'si' : ''}" data-a="${a}" data-v="${e(v)}" aria-pressed="${!!si}" aria-label="${e(l)}">${si ? ic('si') : ''}</button>`;
function rigaGara(g) {
  const d = g.dal && dt(g.dal);
  return `<li><button class="voce" data-a="gara" data-v="${e(g.id)}"><span class="sx">${d ? `<b>${d.getDate()}</b><span>${fmt(g.dal, { month: 'short' })}</span>` : '<b>?</b><span>data</span>'}</span>${stemmaGara(g, 'mini')}<span class="cresce"><h3>${e(g.nome)}</h3><p class="fumo pic">${e(g.luogo || '')}</p></span>${stato(g.stato)}</button></li>`;
}
const rigaEv = x => `<li><button class="voce" data-a="${x.tipo === 'allenamento' ? 'sessione' : x.sponsor ? 'sponsor' : 'evento'}" data-v="${e(x.tipo === 'allenamento' ? x.data + '|' + x.id : x.sponsor || x.id)}"><span class="sx"><b style="font-size:17px">${e(x.ora || '–')}</b></span><i class="pt ${x.tipo}"></i><span class="cresce"><h3>${e(x.titolo)}</h3><p class="fumo pic">${e([x.fine && 'fino alle ' + x.fine, x.luogo, x.fatto && 'fatto'].filter(Boolean).join(', ') || TIPI[x.tipo])}</p></span></button></li>`;

/* ---------- OGGI ---------- */
function eroe() {
  const A = [16, 176], B = [128, -96], C = [374, 150];
  const P = t => [0, 1].map(i => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * B[i] + t * t * C[i]);
  const p = P(.012);
  /* le prossime gare certe sono distribuite lungo l'arco: conta l'ordine, i giorni sono scritti */
  const G = prossime(), m = G.map((g, i) => { const k = (i + 1) / (G.length + 1), q = P(k), lato = k < .4 ? ['end', -13, -5] : k > .6 ? ['start', 13, -5] : ['middle', 0, -14], [x, u] = manca(g), c = (g.luogo || g.nome).split(',')[0], tx = q[0] + lato[1], ty = q[1] + lato[2]; return `<g data-a="gara" data-v="${e(g.id)}" role="button" aria-label="${e(g.nome)}, ${x} ${u}"><rect x="${lato[0] === 'end' ? tx - 72 : lato[0] === 'start' ? tx - 14 : tx - 43}" y="${ty - 34}" width="86" height="56" fill="transparent"/><circle cx="${q[0]}" cy="${q[1]}" r="6" fill="#000" stroke="#fff" stroke-width="2.5"/><text class="gg" x="${tx}" y="${ty - 15}" text-anchor="${lato[0]}">${x} ${u}</text><text x="${tx}" y="${ty}" text-anchor="${lato[0]}">${e(c.length > 14 ? c.slice(0, 13) + '…' : c)}</text></g>`; }).join('');
  const n = Math.max(0, fra(oggi(), LA28));
  return `<section class="eroe" aria-label="Mancano ${n} giorni a Los Angeles 2028"><svg viewBox="0 -26 390 238"><defs><linearGradient id="v" x1="0" x2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#2f6bff"/><stop offset="1" stop-color="#9cc7ff"/></linearGradient><filter id="b" x="-20%" y="-40%" width="140%" height="190%"><feGaussianBlur stdDeviation="9"/></filter><filter id="b2" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="8"/></filter></defs>
  <path d="M${A}Q${B} ${C}" fill="none" stroke="#2f6bff" stroke-width="7" filter="url(#b)" opacity=".85"/><path class="volo" pathLength="1" d="M${A}Q${B} ${C}" fill="none" stroke="url(#v)" stroke-width="4" stroke-linecap="round"/>${m}
  <circle cx="${p[0]}" cy="${p[1]}" r="15" fill="#9cc7ff" opacity=".45" filter="url(#b2)"/><circle cx="${p[0]}" cy="${p[1]}" r="8.500" fill="${{ verde: '#3ddc97', giallo: '#ffc24b', rosso: '#ff7a7a' }[semaforo()?.[0]] || '#fff'}"/><text x="374" y="178" text-anchor="end">Los Angeles</text><text x="${Math.max(8, p[0] - 8)}" y="${p[1] + 26}">Tu, oggi</text></svg>
  <div class="giorni"><b>${n}</b><span class="fumo">giorni a LA28</span></div></section>`;
}
function vOggi() {
  const t = oggi(), ev = eventi(t), s = semaforo(), inGara = miaGara(t)[0], m = S.mattina[t];
  const all = ev.find(x => x.tipo === 'allenamento'), ses = S.sessioni[t] || {};
  const obj = S.obiettivi.filter(o => !o.fatto);
  const dom = Array.from({ length: 14 }, (_, i) => piu(t, i + 1)).map(d => eventi(d).find(x => x.tipo === 'allenamento')).filter(Boolean).slice(0, 3);
  const scad = S.sponsor.flatMap(x => (x.consegne || []).filter(c => !c.fatto && c.data && fra(t, c.data) <= 14).map(c => ({ ...c, s: x }))).sort((a, b) => a.data.localeCompare(b.data));
  let h = `<header class="testa" style="display:block"><p class="fumo">${lunga(t)}</p><h1 class="frase">${e(fraseDi(t))}</h1>${lk('sfondo', 'Fanne uno sfondo')}</header>
  <div class="maglie">${Object.entries({ bv: 'Serie A2', mar: 'Nazionale' }).map(([k, x]) => `<div>${stemma(k)}<p><b>${SQUADRE[k][0]}</b><span class="fumo">${x}</span></p></div>`).join('')}</div>${eroe()}`;
  if (inGara) h += `<section class="pan forte"><h2 style="margin:0 0 6px">Oggi si gareggia</h2><p>${e(inGara.nome)}</p><div class="bottoni">${bt('modogara', 'Entra in modalità gara', inGara.id)}</div></section>`;
  h += `<div style="margin-top:12px">${pannelloMattina()}</div>`;
  if (!S.pronta) h += `<section class="pan" style="margin-top:12px"><h3>Imposta la tua settimana</h3><p class="fumo pic">Giorni e orari in palestra: calendario e consigli partono da qui.</p><div class="bottoni">${bt('settimana', 'Imposta')}</div></section>`;
  const dg = diario(t); h += `<section class="pan" style="margin-top:12px"><div class="riga tra"><button class="cresce" data-a="tab" data-v="cibo"><h3>Cosa hai mangiato?</h3><p class="fumo pic">${dg.length ? e(dg.map(x => x.cosa).join(', ')) : 'Oggi non hai ancora segnato niente.'}</p></button>${bt('mangiato', 'Segna', t, 'sec')}</div>${D.dieta?.integratori?.length ? `<button class="riga tra" style="width:100%;margin-top:14px;min-height:44px" data-a="tab" data-v="cibo"><span>Integratori</span><span class="n">${contaInt().join(' di ')}</span></button>` : ''}</section>`;
  h += capo('Allenamento di oggi', all ? lk('sessione', 'Apri', t + '|' + all.id) : lk('nuovo', 'Aggiungi', 'allenamento'));
  if (all) {
    const lista = (ses.salti || []).map(i => S.salti.find(x => x.id === i)).filter(Boolean);
    h += `<section class="pan"><div class="riga tra"><h3>${e(all.titolo)}</h3><span class="n" style="white-space:nowrap">${e(all.ora || '')}${all.fine ? '–' + e(all.fine) : ''}</span></div>` +
      (lista.length ? `<ul class="lista" style="margin-top:8px">${lista.map(x => `<li style="padding:12px 0"><div class="riga tra"><span>${e(x.nome)}</span><span class="fumo pic">${ATT[x.attr]}</span></div>${voti(t, x.id, ses.voti?.[x.id])}</li>`).join('')}</ul>` : `<p class="fumo pic" style="margin-top:6px">Scegli i salti di oggi: dopo ogni prova dai un voto da 1 a 10.</p>`) +
      `<div class="bottoni">${bt('scegliSalti', lista.length ? 'Cambia salti' : 'Scegli i salti', t, 'sec')}${bt('sessione', ses.fatta ? 'Rivedi il parere' : 'Com\'è andata?', t + '|' + all.id)}</div></section>`;
  } else h += `<p class="fumo">Nessun allenamento in programma. ${inGara ? '' : 'Recupera bene.'}</p>`;
  const altri = ev.filter(x => x !== all); if (altri.length) h += `<ul class="lista">${altri.map(rigaEv).join('')}</ul>`;
  if (dom.length) h += capo('Prossimi allenamenti', lk('tab', 'Calendario', 'cal')) + `<ul class="lista">${dom.map(a => `<li><button class="voce" data-a="sessione" data-v="${a.data}|${a.id}"><span class="sx"><b>${dt(a.data).getDate()}</b><span>${GIORNI[dt(a.data).getDay()]}</span></span><span class="cresce"><h3>${e(a.titolo)}</h3><p class="fumo pic">${e(a.ora || '')}</p></span></button></li>`).join('')}</ul>`;
  const PG = prossime().filter(x => x.id !== inGara?.id), gg = (x, c) => { const [n, u] = manca(x); return `<span class="${c}">${n}<small>${u}</small></span>`; };
  if (PG.length) h += capo(PG[0].stato === 'certa' ? 'Prossime gare certe' : 'Prossima gara', lk('tab', 'Tutte', 'road')) + PG.map((x, i) => i ? `<button class="voce filo" data-a="gara" data-v="${e(x.id)}">${stemmaGara(x)}<span class="cresce"><h3>${e(x.nome)}</h3><p class="fumo pic">${e([intervallo(x), x.luogo].filter(Boolean).join(', '))}</p></span>${gg(x, 'conto')}</button>` : `<button class="pan forte" style="width:100%;display:block;margin-bottom:6px" data-a="gara" data-v="${e(x.id)}"><span class="riga tra">${stemmaGara(x)}<span class="cresce"><h3 style="font-size:19px">${e(x.nome)}</h3><p>${e([intervallo(x), x.luogo].filter(Boolean).join(', '))}</p></span>${gg(x, 'conto grande')}</span></button>`).join('') + `<div class="bottoni">${bt('cercaGara', ic('piu') + 'Aggiungi una gara', '', 'sec')}</div>`;
  if (scad.length) h += capo('Scadenze sponsor') + `<ul class="lista">${scad.map(c => `<li class="riga" style="padding:12px 0">${spunta(false, 'consegna', c.s.id + '|' + c.id, 'Segna come fatto')}<div class="cresce"><h3>${e(c.cosa)}</h3><p class="fumo pic">${e(c.s.nome)}, ${quando(c.data)}</p></div></li>`).join('')}</ul>`;
  h += capo('I tuoi obiettivi', lk('obiettivo', 'Aggiungi'));
  h += obj.length ? `<ul class="lista">${obj.map(o => `<li class="riga" style="padding:12px 0">${spunta(false, 'raggiunto', o.id, 'Segna come raggiunto')}<button class="cresce" data-a="obiettivo" data-v="${o.id}"><h3>${e(o.testo)}</h3><p class="fumo pic">${o.data ? 'Entro il ' + corta(o.data) : 'Senza scadenza'}</p></button></li>`).join('')}</ul>` : `<p class="fumo">Scrivi il primo: qualcosa che vuoi vedere succedere questo mese.</p>`;
  const f = S.obiettivi.filter(o => o.fatto).length; if (f) h += `<p class="fumo pic" style="margin-top:10px">${f === 1 ? 'Un obiettivo già raggiunto' : f + ' obiettivi già raggiunti'}.</p>`;
  return h;
}
const voti = (d, id, v) => `<div class="voti" role="group" aria-label="Voto da 1 a 10">${Array.from({ length: 10 }, (_, i) => `<button class="${v === i + 1 ? 'sel' : v > i ? 'su' : ''}" aria-pressed="${v === i + 1}" data-a="voto" data-v="${d}|${id}|${i + 1}">${i + 1}</button>`).join('')}</div>`;

/* ---------- CALENDARIO ---------- */
function vCal() {
  const [a, m] = U.mese.split('-').map(Number), primo = new Date(a, m - 1, 1, 12), n = new Date(a, m, 0).getDate(), sfasa = (primo.getDay() + 6) % 7, F = U.filtri, ok = t => !F.length || F.includes(t);
  let c = ['L', 'M', 'M', 'G', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('') + '<i></i>'.repeat(sfasa);
  for (let i = 1; i <= n; i++) {
    const d = `${U.mese}-${String(i).padStart(2, '0')}`, g = ok('gara') ? garaIl(d) : [], ev = eventi(d).filter(x => ok(x.tipo));
    const p = [...new Set([...g.map(x => x.stato), ...ev.map(x => x.tipo)])].slice(0, 3);
    c += `<button class="g ${d === oggi() ? 'oggi' : ''}" aria-pressed="${d === U.giorno}" data-a="giorno" data-v="${d}" aria-label="${lunga(d)}${p.length ? ', ' + p.join(', ') : ''}">${i}<span class="punti">${p.map(x => `<i class="pt ${x}"></i>`).join('')}</span></button>`;
  }
  const gg = ok('gara') ? garaIl(U.giorno) : [], ev = eventi(U.giorno).filter(x => ok(x.tipo));
  const pros = gareTutte().filter(g => g.dal && g.dal > U.giorno).slice(0, 4);
  return `<header class="testa"><h1>Calendario</h1>${bt('nuovo', ic('piu') + 'Aggiungi')}</header>
  <div class="chips scorri" role="group" aria-label="Filtri">${Object.entries(TIPI).map(([k, t]) => `<button class="chip" aria-pressed="${F.includes(k)}" data-a="filtro" data-v="${k}"><i class="pt ${k === 'gara' ? 'certa' : k}"></i>${t}</button>`).join('')}</div>
  <div class="riga tra" style="margin-top:20px"><button class="chiudi" data-a="mese" data-v="-1" aria-label="Mese prima">${ic('su')}</button><h2 style="margin:0">${ini(fmt(U.mese + '-01', { month: 'long', year: 'numeric' }))}</h2><button class="chiudi" data-a="mese" data-v="1" aria-label="Mese dopo">${ic('giu')}</button></div>
  <div class="mese">${c}</div>
  ${capo(lunga(U.giorno), U.giorno !== oggi() ? lk('giorno', 'Oggi', oggi()) : '')}
  ${gg.length || ev.length ? `<ul class="lista">${gg.map(rigaGara).join('')}${ev.map(rigaEv).join('')}</ul>` : `<p class="fumo">Giorno libero.</p>`}
  <div class="bottoni">${bt('extra', 'Extra', U.giorno, 'sec')}${bt('recupero', 'Recupero', U.giorno, 'sec')}${bt('settimana', 'Settimana', '', 'sec')}</div>
  ${ok('gara') && pros.length ? capo('Gare in arrivo', lk('tab', 'Tutte', 'road')) + `<ul class="lista">${pros.map(rigaGara).join('')}</ul>` : ''}`;
}

/* ---------- PERFORMANCE ---------- */
function grafico(k) {
  const R = risultati().filter(r => r[k] && !r.fuori).reverse(), amb = ambizione(k), W = 340, H = 150, sx = 30, dx = 8, su = 14, giu = 22;
  if (!R.length) return '<p class="fumo">Ancora nessun punteggio.</p>';
  const v = [...R.map(r => r[k]), amb], lo = Math.floor(Math.min(...v)), hi = Math.ceil(Math.max(...v) + .1), a = dt(R[0].data), z = Math.max(dt(oggi()), dt(R.at(-1).data));
  const X = d => sx + (dt(d) - a) / Math.max(1, z - a) * (W - sx - dx), Y = n => su + (hi - n) / (hi - lo) * (H - su - giu);
  const sel = Math.min(U.punto[k] ?? R.length - 1, R.length - 1), r = R[sel], tick = [lo, Math.round((lo + hi) / 2), hi];
  const anni = [...new Set(R.map(x => x.data.slice(0, 4)))].filter((_, i, l) => l.length < 5 || i % 2 === 0);
  return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ATT[k]}, ${R.length} punteggi">${tick.map(t => `<path d="M${sx} ${Y(t)}H${W - dx}" stroke="#94a2c4" stroke-opacity=".16"/><text x="${sx - 7}" y="${Y(t) + 4}" text-anchor="end">${t}</text>`).join('')}
  ${anni.map(y => { const d = R.find(x => x.data.startsWith(y)).data; return `<text x="${Math.min(X(d), W - 26)}" y="${H - 4}">${y}</text>`; }).join('')}
  <path d="M${sx} ${Y(amb)}H${W - dx}" stroke="#f3f7ff" stroke-width="1.500" stroke-dasharray="4 5"/>
  <path d="M${R.map(x => X(x.data).toFixed(1) + ' ' + Y(x[k]).toFixed(1)).join('L')}" fill="none" stroke="#5b93ff" stroke-width="2" stroke-linejoin="round"/>
  ${R.map((x, i) => `<circle cx="${X(x.data)}" cy="${Y(x[k])}" r="${i === sel ? 6 : 4}" fill="${i === sel ? '#fff' : '#5b93ff'}" stroke="#000" stroke-width="2"/>`).join('')}
  ${R.map((x, i) => `<circle class="hit" cx="${X(x.data)}" cy="${Y(x[k])}" r="15" fill="transparent" data-a="punto" data-k="${k}" data-v="${i}"/>`).join('')}</svg>
  <p class="pic"><b class="n" style="font-size:17px">${punti(r[k])}</b> <span class="fumo">${e(r.gara)}, ${dataR(r)}${r.det?.[k] ? `. Difficoltà ${num(r.det[k].D, 1)}, esecuzione ${punti(r.det[k].E)}` : ''}</span></p>`;
}
function vPerf() {
  let h = `<header class="testa"><h1>Performance</h1>${bt('risultato', ic('piu') + 'Risultato')}</header>${seg('perf', { punteggi: 'Punteggi', salti: 'Salti', storico: 'Storico' })}`;
  if (U.perf === 'punteggi') {
    const pot = potenziale(), amb = ambTot();
    h += `<section style="margin-top:22px"><p class="fumo">I tuoi migliori attrezzi dell'ultimo anno, insieme</p><div class="riga" style="align-items:baseline"><span class="grosso" style="font-size:64px">${num(pot)}</span><span class="fumo">verso ${num(amb, 1)}</span></div><div class="barra"><i style="width:${Math.min(100, pot / amb * 100)}%"></i></div><div class="riga tra"><p class="fumo pic">Mancano ${num(Math.max(0, amb - pot))} punti, divisi su quattro attrezzi.</p>${lk('ambizione', 'Alza la meta')}</div></section>`;
    h += Object.keys(ATT).map(k => {
      const b = migliore(k), r = record(k), gap = ambizione(k) - (b?.[k] || 0);
      return `${capo(ATT[k])}<div class="duo"><div><p class="fumo pic">Com'è</p><p class="grosso">${punti(b?.[k])}</p></div><div><p class="fumo pic">Come sarà</p><p class="grosso" style="color:var(--ghiaccio)">${num(ambizione(k))}</p></div></div><p class="pic fumo" style="margin:8px 0">${gap > 0 ? `Da trovare: ${num(gap)}.` : 'Meta superata: alzala.'} Record ${punti(r?.[k])}${r ? ', ' + dataR(r) : ''}.</p>${grafico(k)}`;
    }).join('') + `<p class="fumo pic" style="margin-top:14px">La linea tratteggiata è la tua meta. Tocca un punto per i dettagli.</p>`;
  } else if (U.perf === 'salti') {
    h += `<div class="chips scorri" style="margin-top:16px">${Object.entries(ATT).map(([k, t]) => `<button class="chip" aria-pressed="${U.attr === k}" data-a="u" data-k="attr" data-v="${k}">${t}</button>`).join('')}</div>`;
    const L = S.salti.filter(x => x.attr === U.attr);
    h += L.length ? `<ul class="lista" style="margin-top:10px">${L.map(x => { const v = storiaVoti(x.id), md = v.slice(-5).reduce((a, b) => a + b[1], 0) / Math.min(5, v.length); return `<li><button class="voce" data-a="salto" data-v="${x.id}"><span class="cresce"><h3>${e(x.nome)}</h3><p class="fumo pic">${{ gara: 'In gara', costruzione: 'In costruzione', sogno: 'Da imparare' }[x.stato]}${x.D ? `, vale ${num(x.D, 1)}` : ''}</p></span>${scintilla(v)}<span class="n" style="font-size:23px;min-width:44px;text-align:right">${v.length ? num(md, 1) : '–'}</span></button></li>`; }).join('')}</ul><p class="fumo pic">Il numero è la media degli ultimi cinque voti.</p>` : `<p class="vuoto">Nessun salto di ${ATT[U.attr].toLowerCase()} ancora. Aggiungi quelli che porti in gara e quelli che stai costruendo.</p>`;
    h += `<div class="bottoni">${bt('nuovoSalto', 'Aggiungi un salto', U.attr)}</div><h3 style="margin:26px 0 10px">Aggiungi con un tocco</h3><div class="chips">${SPUNTI[U.attr].filter(n => !L.some(x => x.nome === n)).map(n => `<button class="chip" data-a="spunto" data-v="${e(n)}">${ic('piu')}${e(n)}</button>`).join('')}</div>`;
  } else {
    const T = risultati(), anni = [...new Set(T.map(r => r.data.slice(0, 4)))], R = T.filter(r => U.anno === 'tutti' || r.data.startsWith(U.anno));
    h += `<section class="pan" style="margin-top:16px"><h3>Hai gareggiato prima?</h3><p class="fumo pic">Aggiungi le gare vecchie: basta l'anno, anche con un solo punteggio.</p><div class="bottoni">${bt('vecchia', ic('piu') + 'Gara vecchia')}</div></section><div class="chips scorri" style="margin-top:16px">${['tutti', ...anni].map(y => `<button class="chip" aria-pressed="${U.anno === y}" data-a="u" data-k="anno" data-v="${y}">${ini(y)}</button>`).join('')}</div><div class="riga tra"><p class="fumo pic">${R.length} ${R.length === 1 ? 'gara' : 'gare'}, controllate il ${corta(D.ris.aggiornato || INIZIO)}</p>${lk('tabella', U.tabella ? 'Vedi elenco' : 'Vedi tabella')}</div>`;
    if (U.tabella) h += `<table><thead><tr><th>Gara</th>${['VT', 'UB', 'BB', 'FX'].map(k => `<th title="${ATT[k]}">${{ VT: 'Volt.', UB: 'Par.', BB: 'Trave', FX: 'Corpo' }[k]}</th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr><td>${e(r.gara)}<br><span class="fumo">${dataR(r)}</span></td>${Object.keys(ATT).map(k => `<td>${punti(r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    else h += `<ul class="lista">${R.map(r => `<li><button class="voce" data-a="ris" data-v="${e(r.id)}" style="align-items:flex-start"><span class="sx">${r.prec === 'a' ? `<b>${r.data.slice(0, 4)}</b>` : r.prec === 'm' ? `<b>${fmt(r.data, { month: 'short' })}</b><span>${r.data.slice(0, 4)}</span>` : `<b>${dt(r.data).getDate()}</b><span>${fmt(r.data, { month: 'short' })}<br>${r.data.slice(0, 4)}</span>`}</span><span class="cresce"><h3>${e(r.gara)}</h3><p class="fumo pic">${e([r.luogo, r.posizione].filter(Boolean).join(', '))}</p><p class="pic" style="margin-top:5px">${Object.keys(ATT).filter(k => r[k]).map(k => `<span style="white-space:nowrap;margin-right:12px"><span class="fumo">${ATT[k]}</span> <b class="n">${punti(r[k])}</b></span>`).join(' ')}${r.AA && !Object.keys(ATT).some(k => r[k]) ? `<span class="fumo">Totale</span> <b class="n">${punti(r.AA)}</b>` : ''}</p></span></button></li>`).join('')}</ul>`;
  }
  return h;
}
const storiaVoti = id => Object.entries(S.sessioni).filter(([, s]) => s.voti?.[id]).map(([d, s]) => [d, s.voti[id]]).sort((a, b) => a[0].localeCompare(b[0]));
function scintilla(v) { const l = v.slice(-10); if (l.length < 2) return ''; return `<svg width="64" height="28" viewBox="0 0 64 28" aria-hidden="true"><path d="M${l.map((p, i) => `${2 + i * 60 / (l.length - 1)} ${26 - p[1] * 2.4}`).join('L')}" fill="none" stroke="#5b93ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }

/* ---------- ROAD ---------- */
const scala = (f, t) => `<div class="riga tra"><span>${t}</span><b class="n" style="font-size:25px">${f[0] === f[1] ? f[0] : f[0] + '–' + f[1]}%</b></div><div class="scala" style="height:26px;margin:4px 0 12px"><div class="asse"></div><div class="fascia" style="left:${f[0]}%;width:${Math.max(2, f[1] - f[0])}%"></div></div>`;
function vRoad() {
  const G = gareTutte(), t = oggi(), F = U.gare, L = G.filter(g => (!g.dal || (g.al || g.dal) >= t) && (F === 'tutte' || g.stato === F || (F === 'mie' && g.mia)));
  const conf = G.filter(g => g.dal && g.stato === 'certa' && g.al >= t).flatMap(a => G.filter(b => b.id !== a.id && b.dal && b.stato !== 'certa' && b.dal <= a.al && (b.al || b.dal) >= a.dal).map(b => [a, b]));
  const pot = potenziale(), amb = ambTot(), q = D.q;
  let h = `<header class="testa"><h1>La strada per LA28</h1></header><ol class="tappe">
  <li><i class="pt certa"></i><h3>Serie A2 e Coppe del Mondo, primavera 2027</h3><p class="fumo pic">Serve ritmo di gara. Le prime otto della classifica di coppa per attrezzo vanno ai Mondiali.</p></li>
  <li><i class="pt ipotizzata"></i><h3>Campionati Africani 2027</h3><p class="fumo pic">È la porta principale per Chengdu. Le date sono da annunciare.</p></li>
  <li><i class="pt certa"></i><h3>Giochi Africani al Cairo, fine agosto 2027</h3><p class="fumo pic">Sicura, con la maglia del Marocco. L'ultima grande prova prima dei Mondiali.</p></li>
  <li><i class="pt obiettivo"></i><h3>Mondiali di Chengdu, 29 settembre 2027</h3><p class="fumo pic">Qui si vincono i primi posti individuali per Los Angeles: 14 nel concorso generale, uno per nazione, e le medaglie di attrezzo.</p></li>
  <li><i class="pt ipotizzata"></i><h3>Coppe del Mondo, febbraio–aprile 2028</h3><p class="fumo pic">Due posti per attrezzo. Contano i quattro risultati migliori su sei.</p></li>
  <li><i class="pt obiettivo"></i><h3>Campionati Africani 2028</h3><p class="fumo pic">Un posto olimpico nel concorso generale, per la migliore non ancora qualificata. È la tua strada più diretta.</p></li>
  <li><i class="pt certa"></i><h3>Los Angeles, 15 luglio 2028</h3><p class="fumo pic">Le iscrizioni chiudono il 26 giugno.</p></li></ol>`;
  if (q) h += `<h2>Quanto siamo vicine</h2><section class="pan"><h3>Posto a LA28 dagli Africani</h3><div style="margin-top:12px">${scala(fascia(pot, q.africa), 'Con i punteggi di oggi')}${scala(fascia(amb, q.africa), `Quando farai ${num(amb, 1)}`)}</div><h3 style="margin-top:8px">Posto ai Mondiali 2027</h3><div style="margin-top:12px">${scala(fascia(pot, q.mondiali), 'Con i punteggi di oggi')}${scala(fascia(amb, q.mondiali), `Quando farai ${num(amb, 1)}`)}</div>${lk('come', 'Come si calcola')}</section>
  <h3 style="margin:24px 0 4px">Cosa la sposta di più</h3><ul class="lista">${Object.keys(ATT).map(k => [k, ambizione(k) - (migliore(k)?.[k] || 0)]).sort((a, b) => b[1] - a[1]).map(([k, d]) => `<li class="riga tra" style="padding:12px 0"><span>${ATT[k]}</span><span class="n">${d > 0 ? '+' + num(d) : 'meta raggiunta'}</span></li>`).join('')}</ul><p class="fumo pic">Punti che separano il tuo migliore dell'ultimo anno dalla meta.</p>`;
  h += capo('Gare', bt('cercaGara', ic('piu') + 'Aggiungi')) + `<p class="fumo pic" style="margin:-4px 0 12px">Calendario ufficiale verificato il ${corta(D.gare.aggiornato || INIZIO)}. Ne manca una? Tocca Aggiungi e la cerco io.</p><div class="chips scorri">${Object.entries({ tutte: 'Tutte', ...STATI, mie: 'Inserite da te' }).map(([k, x]) => `<button class="chip" aria-pressed="${F === k}" data-a="u" data-k="gare" data-v="${k}">${x}</button>`).join('')}</div>`;
  h += conf.slice(0, 3).map(([a, b]) => `<p class="nota" style="margin-top:14px">${e(a.nome)} e ${e(b.nome)}: stessi giorni, dovrai scegliere.</p>`).join('');
  h += L.length ? `<ul class="lista" style="margin-top:8px">${L.map(rigaGara).join('')}</ul>` : `<p class="vuoto">Nessuna gara qui.</p>`;
  return h;
}

/* ---------- IO ---------- */
function vIo() {
  const st = [...(D.ig.storia || []), ...S.ig].sort((a, b) => a.data.localeCompare(b.data)), ult = st.at(-1), pri = st[0], P = D.ig.post || [], md = P.length ? P.reduce((a, p) => a + (p.like || 0) + (p.commenti || 0), 0) / P.length : 0, best = [...P].sort((a, b) => b.like - a.like)[0];
  const intl = risultati().filter(r => r.livello === 'internazionale').length;
  return `<header class="testa"><div><h1>Nisrine Hassanaine</h1></div><img src="icone/icona-180.png" alt="" width="64" height="64" style="border-radius:16px"></header>
  <div class="maglie grandi">${Object.entries({ bv: 'Il club, Serie A2 2027', mar: 'La nazionale' }).map(([k, x]) => `<div>${stemma(k)}<p><b>${SQUADRE[k][0]}</b><span class="fumo">${x}</span></p></div>`).join('')}</div>
  <div class="duo"><div><p class="fumo pic">Gare nello storico</p><p class="grosso">${risultati().length}</p></div><div><p class="fumo pic">Internazionali</p><p class="grosso">${intl}</p></div></div>
  <p style="margin-top:16px">Nata a Bologna nel 2001, in palestra da quando aveva quattro anni.</p>
  <h3 style="margin-top:20px">I tuoi record</h3><ul class="lista">${Object.keys(ATT).map(k => { const r = record(k); return `<li class="riga tra" style="padding:11px 0"><span>${ATT[k]}<br><span class="fumo pic">${r ? e(r.gara) + ', ' + dataR(r) : ''}</span></span><b class="n" style="font-size:22px">${punti(r?.[k])}</b></li>`; }).join('')}</ul>
  ${capo('Sponsor e contratti', lk('nuovoSponsor', 'Aggiungi'))}${S.sponsor.length ? `<ul class="lista">${S.sponsor.map(s => { const n = (s.consegne || []).filter(c => !c.fatto).length; return `<li><button class="voce" data-a="sponsor" data-v="${s.id}"><i class="pt sponsor"></i><span class="cresce"><h3>${e(s.nome)}</h3><p class="fumo pic">${e({ contatto: 'In contatto', trattativa: 'In trattativa', attivo: 'Attivo', chiuso: 'Concluso' }[s.stato] || '')}${s.fine ? ', scade ' + corta(s.fine) : ''}${n ? `, ${n} da consegnare` : ''}</p></span>${s.valore ? `<b class="n">${e(s.valore)}</b>` : ''}</button></li>`; }).join('')}</ul>` : `<p class="fumo">Tieni qui marchi, scadenze e contenuti da consegnare.</p>`}
  ${capo('Instagram', lk('igNuovo', 'Aggiorna'))}${ult ? `<div class="duo"><div><p class="fumo pic">Follower</p><p class="grosso">${Number(ult.follower).toLocaleString('it-IT', { useGrouping: 'always' })}</p></div><div><p class="fumo pic">Crescita</p><p class="grosso">${st.length > 1 ? (ult.follower >= pri.follower ? '+' : '') + (ult.follower - pri.follower).toLocaleString('it-IT', { useGrouping: 'always' }) : '–'}</p></div><div><p class="fumo pic">Interazioni medie a post</p><p class="grosso">${Math.round(md).toLocaleString('it-IT', { useGrouping: 'always' })}</p></div><div><p class="fumo pic">Copertura, 30 giorni</p><p class="grosso">${ult.copertura ? Number(ult.copertura).toLocaleString('it-IT', { useGrouping: 'always' }) : '–'}</p></div></div><p class="fumo pic" style="margin-top:10px">Misurato il ${corta(ult.data)}. La crescita parte dal ${corta(pri.data)}.</p>` : ''}
  ${best ? `<p class="nota" style="margin-top:14px">Il post più forte: “${e(best.titolo)}”, ${best.like.toLocaleString('it-IT', { useGrouping: 'always' })} mi piace. Le tue radici parlano a tante persone.</p>` : ''}
  <div class="riga" style="gap:18px">${lk('igPost', 'Ultimi post')}${lk('igPro', 'Account professionale')}</div>
  <h2>I tuoi dati</h2><p class="fumo">Voti, pasti, allenamenti e contratti restano solo su questo telefono. ${S.copia ? 'Ultima copia: ' + corta(S.copia) + '.' : 'Salva una copia ogni tanto.'}</p>
  <div class="bottoni">${bt('copia', 'Salva una copia', '', 'sec')}${bt('ripristina', 'Ripristina', '', 'sec')}</div>`;
}

/* ---------- fogli ---------- */
let F = null;
function foglio(t, corpo) { const d = $('#foglio'); document.body.append($('#avviso')); d.innerHTML = `<div class="fg"><div class="riga tra" style="align-items:flex-start;margin-bottom:12px"><h2 id="tf">${t}</h2><button class="chiudi" data-a="chiudi" aria-label="Chiudi">${ic('x')}</button></div>${corpo}</div>`; d.setAttribute('aria-labelledby', 'tf'); if (!d.open) d.showModal(); d.scrollTop = 0; }
const chiudi = () => { const d = $('#foglio'); if (d.open) d.close(); F = null; };
/* campi: [chiave, etichetta, tipo, valore, opzioni] */
function modulo(t, campi, ok, extra = '', bottone = 'Salva', ancora = '') {
  F = ok;
  foglio(t, `<form>${campi.map(([k, l, tp, v, o]) => {
    if (tp === 'html') return l; if (tp === 'apri') return `<details class="campo"><summary>${l}</summary>`; if (tp === 'chiudi') return '</details>';
    if (tp === 'select') return `<label class="campo"><span>${l}</span><select name="${k}">${Object.entries(o).map(([a, b]) => `<option value="${a}" ${a === String(v) ? 'selected' : ''}>${b}</option>`).join('')}</select></label>`;
    if (tp === 'testo') return `<label class="campo"><span>${l}</span><textarea name="${k}" maxlength="2000" ${o?.r ? 'required' : ''}>${e(v)}</textarea></label>`;
    if (tp === 'giorni') return `<fieldset class="campo"><legend>${l}</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(g => `<button type="button" class="chip" aria-pressed="${v.includes(g)}" data-a="tog" data-v="${g}" data-n="${k}">${GIORNI[g]}</button>`).join('')}</div></fieldset>`;
    const n = tp === 'num';
    return `<label class="campo"><span>${l}</span><input name="${k}" type="${n ? 'text' : tp}" ${n ? 'inputmode="decimal"' : ''} value="${e(n && v ? String(v).replace('.', ',') : v)}" ${o?.r ? 'required' : ''} maxlength="160" autocomplete="off" placeholder="${e(o?.p || '')}"></label>`;
  }).join('')}<p id="err" role="alert" style="color:var(--stop);margin-top:12px"></p><div class="bottoni"><button class="bt largo">${bottone}</button>${ancora ? `<button class="bt sec largo" name="_ancora" value="1">${ancora}</button>` : ''}</div></form>${extra}`);
}
const nv = (s, min = 0, max = 60) => { if (!s?.trim()) return null; const n = Number(s.trim().replace(',', '.')); if (isNaN(n) || n < min || n > max) throw Error(`Controlla il numero “${s}”: deve stare fra ${min} e ${max}.`); return n; };

function fEvento(tipo, x = {}) {
  if (tipo === 'gara') return x.id ? fGaraMia(x) : fCerca();
  const nuovo = !x.id;
  modulo(nuovo ? 'Aggiungi al calendario' : 'Modifica', [
    ...(nuovo ? [['', `<div class="bottoni" style="margin-top:4px">${bt('cercaGara', 'È una gara? Cercala', '', 'sec')}</div>`, 'html']] : []),
    ['tipo', 'Che cos\'è', 'select', x.tipo || tipo || 'allenamento', { allenamento: 'Allenamento', extra: 'Extra', recupero: 'Recupero', sponsor: 'Impegno sponsor' }],
    ['titolo', 'Titolo', 'text', x.titolo || '', { r: 1 }], ['data', 'Giorno', 'date', x.data || U.giorno || oggi(), { r: 1 }], ['ora', 'Inizio', 'time', x.ora || ''], ['fine', 'Fine', 'time', x.fine || ''], ['luogo', 'Dove', 'text', x.luogo || ''], ['note', 'Note', 'testo', x.note || '']
  ], v => { const o = { ...x, ...v, id: x.id || nid() }; S.eventi = [...S.eventi.filter(y => y.id !== o.id), o]; U.giorno = o.data; U.mese = o.data.slice(0, 7); return 'Salvato'; },
  nuovo ? '' : `<div class="bottoni">${bt('ics', 'Metti nel calendario iPhone', x.id, 'sec')}${bt('togli', 'Elimina', 'eventi|' + x.id, 'male')}</div>`);
}
function fSessione(d, id) {
  const s = S.sessioni[d] || {}, x = eventi(d).find(y => y.id === id), L = (s.salti || []).map(i => S.salti.find(y => y.id === i)).filter(Boolean);
  if (!x) return;
  modulo(lunga(d), [['carico', 'Quanto è stato duro', 'select', s.carico || '', { '': 'Scegli', 1: 'Leggero', 2: 'Facile', 3: 'Medio', 4: 'Duro', 5: 'Durissimo' }], ['bene', 'Una cosa andata bene', 'text', s.bene || '', { p: 'Anche piccola' }], ['parere', 'Com\'è andata', 'testo', s.parere || ''], ['coach', 'Cosa ha detto la tua allenatrice', 'testo', s.coach || '']],
    v => { S.sessioni[d] = { ...S.sessioni[d], ...v, carico: +v.carico || 0, fatta: !!(v.carico || v.bene || v.parere || v.coach) }; return 'Allenamento salvato'; },
    `<h3 style="margin-top:26px">Salti e voti</h3>${L.map(y => `<div style="margin-top:14px"><div class="riga tra"><span>${e(y.nome)}</span><span class="fumo pic">${ATT[y.attr]}</span></div>${voti(d, y.id, s.voti?.[y.id])}</div>`).join('') || '<p class="fumo pic">Nessun salto scelto per questo giorno.</p>'}
    <div class="bottoni">${bt('scegliSalti', 'Salti', d, 'sec')}${x.fisso ? bt('sposta', 'Orario', d, 'sec') + bt('salta', 'Non vado', d, 'male') : bt('evento', 'Cambia orario', id, 'sec')}</div>`);
}
function fScegli(d) {
  const s = S.sessioni[d]?.salti || [];
  foglio('Salti del giorno', S.salti.length ? Object.keys(ATT).map(k => { const l = S.salti.filter(x => x.attr === k); return l.length ? `<h3 style="margin:18px 0 10px">${ATT[k]}</h3><div class="chips">${l.map(x => `<button class="chip" aria-pressed="${s.includes(x.id)}" data-a="metti" data-v="${d}|${x.id}">${e(x.nome)}</button>`).join('')}</div>` : ''; }).join('') + `<div class="bottoni">${bt('nuovoSalto', 'Nuovo salto', U.attr, 'sec')}${bt('chiudi', 'Fatto')}</div>` : `<p class="fumo">Prima crea i tuoi salti: quelli di gara e quelli in costruzione.</p><div class="bottoni">${bt('vaiSalti', 'Crea i salti')}</div>`);
}
function fSalto(x = {}) {
  const v = x.id ? storiaVoti(x.id) : [];
  modulo(x.id ? e(x.nome) : 'Nuovo salto', [['nome', 'Nome', 'text', x.nome || '', { r: 1 }], ['attr', 'Attrezzo', 'select', x.attr || U.attr, ATT], ['stato', 'A che punto è', 'select', x.stato || 'costruzione', { gara: 'In gara', costruzione: 'In costruzione', sogno: 'Da imparare' }], ['D', 'Valore di difficoltà', 'num', x.D || '', { p: 'Per esempio 0,4' }], ['come', 'Com\'è adesso', 'testo', x.come || ''], ['deve', 'Come deve diventare', 'testo', x.deve || '']],
    o => { o.D = nv(o.D, 0, 7); const n = { ...x, ...o, id: x.id || nid() }; S.salti = x.id ? S.salti.map(y => y.id === x.id ? n : y) : [...S.salti, n]; U.attr = n.attr; return 'Salto salvato'; },
    x.id ? `${v.length ? `<h3 style="margin-top:24px">Ultimi voti</h3><p class="n" style="font-size:20px;margin-top:6px">${v.slice(-10).map(p => p[1]).join('  ')}</p>` : ''}<div class="bottoni">${bt('togli', 'Elimina', 'salti|' + x.id, 'male')}</div>` : '');
}
function fGara(id) {
  const g = gareTutte().find(x => x.id === id) || D.gare.gare.filter(x => x.id === id).map(x => ({ ...x, stato: S.statoGare[id] || x.stato }))[0]; if (!g) return;
  F = null;
  foglio(e(g.nome), `<div class="riga">${logoOk(g.logo) ? stemmaGara(g) + stemma(maglia(g)) : stemmaGara(g)}${stato(g.stato)}</div><p style="margin-top:14px"><b>${intervallo(g)}</b>${g.dal ? `, ${quando(g.dal)}` : ''}</p><p class="fumo">${e([g.luogo, g.tipo].filter(Boolean).join('. '))}</p>${g.qualifica ? `<p class="nota" style="margin-top:16px">${e(g.qualifica)}</p>` : ''}${g.nota ? `<p style="margin-top:14px">${e(g.nota)}</p>` : ''}
  ${!g.mia ? `<h3 style="margin:24px 0 10px">Per te questa gara è</h3><div class="chips">${Object.entries({ ...STATI, no: 'Non la faccio' }).map(([k, t]) => `<button class="chip" aria-pressed="${g.stato === k}" data-a="statogara" data-v="${e(id)}|${k}">${t}</button>`).join('')}</div>` : ''}
  <div class="bottoni">${g.dal ? bt('ics', 'Metti nel calendario iPhone', id, 'sec') : ''}${g.mia ? bt('modGara', 'Modifica', id, 'sec') : ''}${g.dal && fra(oggi(), g.dal) <= 7 ? bt('modogara', 'Modalità gara', id) : ''}</div>${/^https:\/\//.test(g.fonte || '') ? `<p class="pic" style="margin-top:16px"><a href="${e(g.fonte)}" target="_blank" rel="noopener">Apri la fonte</a></p>` : ''}`);
}
function fRis(x = {}) {
  modulo(x.id ? 'Modifica risultato' : 'Nuovo risultato', [['gara', 'Gara', 'text', x.gara || '', { r: 1 }], ['data', 'Giorno', 'date', x.data || oggi(), { r: 1 }], ...Object.entries(ATT).map(([k, t]) => [k, t, 'num', x[k] || '', { p: 'Se non hai fatto questo attrezzo, lascia vuoto' }]), ['posizione', 'Posizione', 'text', x.posizione || ''], ['nota', 'Cosa ti porti a casa', 'testo', x.nota || '']],
    v => { const o = { ...x, ...v, id: x.id || nid() }; delete o.mio; let n = 0, t = 0; for (const k in ATT) { o[k] = nv(v[k], 0, 17); if (o[k]) { n++; t += o[k]; } else delete o[k]; } if (!n) throw Error('Inserisci almeno un punteggio.'); if (n === 4) o.AA = +t.toFixed(3); else delete o.AA; const prima = Object.keys(ATT).filter(k => o[k] > (record(k)?.[k] || 0)); S.ris = [...S.ris.filter(y => y.id !== o.id), o]; return prima.length && !x.id ? `Nuovo record: ${prima.map(k => ATT[k].toLowerCase()).join(', ')}` : 'Risultato salvato'; },
    x.id ? `<div class="bottoni">${bt('togli', 'Elimina', 'ris|' + x.id, 'male')}</div>` : '');
}
const LIVELLI = { italia: 'In Italia', 'serie-a': 'Serie A', internazionale: 'Internazionale' };
const MESI = { '': 'Non ricordo', ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, ini(new Date(2026, i, 1, 12).toLocaleDateString('it-IT', { month: 'long' }))])) };
function fVecchia(x = {}) {
  const c = x.data?.split('-').map(Number) || [], anno = x.anno || c[0] || '';
  modulo(x.id ? 'Modifica gara vecchia' : 'Gara vecchia', [['gara', 'Gara', 'text', x.gara || '', { r: 1, p: 'Per esempio: Campionato regionale' }], ['anno', 'Anno', 'num', anno, { r: 1 }], ['mese', 'Mese', 'select', x.data && x.prec !== 'a' ? c[1] : '', MESI], ['giorno', 'Giorno', 'num', x.data && !x.prec ? c[2] : '', { p: 'Se lo ricordi' }], ['luogo', 'Dove', 'text', x.luogo || ''], ['livello', 'Che gara era', 'select', x.livello || 'italia', LIVELLI],
    ...Object.entries(ATT).map(([k, t]) => [k, t, 'num', x[k] || '', { p: 'Lascia vuoto se non lo sai' }]), ['AA', 'Totale', 'num', x.AA || '', { p: 'Se hai solo quello, basta' }], ['posizione', 'Posizione', 'text', x.posizione || '', { p: 'Per esempio: 3ª alle parallele' }],
    ['', 'Difficoltà ed esecuzione, se le hai', 'apri'], ...Object.entries(ATT).flatMap(([k, t]) => [['D' + k, `${t}, difficoltà`, 'num', x.det?.[k]?.D ?? ''], ['E' + k, `${t}, esecuzione`, 'num', x.det?.[k]?.E ?? '']]), ['', '', 'chiudi'],
    ['conta', 'Vale per i record e i grafici', 'select', x.fuori ? 'no' : 'si', { si: 'Sì', no: 'No, regole o categoria diverse' }], ['nota', 'Cosa ricordi', 'testo', x.nota || '']],
  v => {
    const a = nv(v.anno, 2005, +oggi().slice(0, 4)), g = nv(v.giorno, 1, 31), m = +v.mese; if (!Number.isInteger(a) || (g && !Number.isInteger(g))) throw Error('Anno e giorno devono essere numeri interi.');
    if (g && !m) throw Error('Hai messo il giorno: scegli anche il mese.'); if (m && g > new Date(a, m, 0).getDate()) throw Error('Questo giorno non esiste in quel mese.');
    let data = `${a}-${String(m || 7).padStart(2, '0')}-${String(g || (m ? 15 : 1)).padStart(2, '0')}`; if (data > oggi()) { if (g || (m && data.slice(0, 7) > oggi().slice(0, 7))) throw Error('Questa data deve ancora arrivare.'); data = m ? oggi() : `${a}-01-01`; }
    const o = { id: x.id || nid(), vecchia: true, gara: v.gara, data, luogo: v.luogo, livello: v.livello, posizione: v.posizione, nota: v.nota, fonte: 'Inserita da te' }; if (!m) o.prec = 'a'; else if (!g) o.prec = 'm'; if (v.conta === 'no') o.fuori = true;
    let n = 0, t = 0; const det = {}; for (const k in ATT) { const p = nv(v[k], 0, 30), D1 = nv(v['D' + k], 0, 20), E1 = nv(v['E' + k], 0, 20); if (p) { o[k] = p; n++; t += p; if (!o.fuori && p > 17) throw Error(`${ATT[k]} a ${v[k]}: con le regole di oggi non è possibile. Se era un'altra categoria, scegli “No” in “Vale per i record”.`); if (D1 != null && E1 != null) det[k] = { D: D1, E: E1 }; } else if (D1 != null || E1 != null) throw Error(`Manca il punteggio totale di ${ATT[k].toLowerCase()}.`); }
    if (Object.keys(det).length) o.det = det; o.AA = nv(v.AA, 0, 130) || (n === 4 ? +t.toFixed(3) : undefined); if (!n && !o.AA && !v.posizione) throw Error('Inserisci almeno un punteggio, il totale o la posizione.');
    S.ris = [...S.ris.filter(y => y.id !== o.id), o]; U.perf = 'storico'; U.anno = 'tutti'; return 'Aggiunta allo storico';
  }, x.id ? `<div class="bottoni">${bt('togli', 'Elimina', 'ris|' + x.id, 'male')}</div>` : '', 'Salva', x.id ? '' : 'Salva e aggiungine un\'altra');
}
function vediRis(id) {
  const r = risultati().find(x => x.id === id); if (!r) return; if (r.mio) { const x = S.ris.find(y => y.id === id); return x.vecchia ? fVecchia(x) : fRis(x); } F = null;
  foglio(e(r.gara), `<p class="fumo">${dataR(r)}${r.luogo ? ', ' + e(r.luogo) : ''}</p>${r.posizione ? `<p style="margin-top:8px"><b>${e(r.posizione)}</b></p>` : ''}<table style="margin-top:14px"><thead><tr><th>Attrezzo</th><th>Difficoltà</th><th>Esecuzione</th><th>Totale</th></tr></thead><tbody>${Object.keys(ATT).filter(k => r[k]).map(k => `<tr><td>${ATT[k]}</td><td>${r.det?.[k] ? num(r.det[k].D, 1) : '–'}</td><td>${r.det?.[k] ? punti(r.det[k].E) : '–'}</td><td><b>${punti(r[k])}</b></td></tr>`).join('')}${r.AA ? `<tr><td>Concorso generale</td><td></td><td></td><td><b>${punti(r.AA)}</b></td></tr>` : ''}</tbody></table>${r.nota ? `<p class="nota" style="margin-top:16px">${e(r.nota)}</p>` : ''}<p class="fumo pic" style="margin-top:16px">Fonte: ${e(r.fonte || '')}</p>`);
}
function fLibreria(tipo, d) {
  d = d || oggi(); F = null; const L = tipo === 'extra' ? EXTRA : RECUPERO, x = extraOk(d), vicina = gareTutte().some(g => g.stato === 'certa' && g.dal && fra(d, g.dal) <= 1 && g.al >= d);
  foglio(tipo === 'extra' ? 'Allenamento extra' : 'Recupero', `<p class="fumo">${lunga(d)}</p>${tipo === 'extra' ? `<p class="nota" style="margin-top:12px">${x[1]}</p>` : ''}<ul class="lista" style="margin-top:8px">${L.map((r, i) => { const no = r[0] === 'Sauna' && vicina; return `<li class="riga" style="padding:13px 0"><div class="cresce"><h3>${r[0]}, ${r[1]} minuti</h3><p class="fumo pic">${no ? 'Oggi no: la gara è troppo vicina.' : r[2]}</p></div>${no ? '' : bt('inserisci', 'Aggiungi', `${tipo}|${i}|${d}`, 'sec')}</li>`; }).join('')}</ul><p class="fumo pic">Prima di cambiare i carichi, senti la tua allenatrice.</p>`);
}
function fSponsor(x = {}) {
  modulo(x.id ? e(x.nome) : 'Nuovo sponsor', [['nome', 'Marchio', 'text', x.nome || '', { r: 1 }], ['stato', 'A che punto siete', 'select', x.stato || 'contatto', { contatto: 'In contatto', trattativa: 'In trattativa', attivo: 'Attivo', chiuso: 'Concluso' }], ['valore', 'Valore', 'text', x.valore || '', { p: 'Per esempio 1.000 € o materiale' }], ['inizio', 'Inizio', 'date', x.inizio || ''], ['fine', 'Fine', 'date', x.fine || ''], ['contatto', 'Persona di contatto', 'text', x.contatto || ''], ['note', 'Accordi', 'testo', x.note || '']],
    v => { const o = { consegne: [], ...x, ...v, id: x.id || nid() }; S.sponsor = [...S.sponsor.filter(y => y.id !== o.id), o]; return 'Sponsor salvato'; },
    x.id ? `<div class="capo"><h3>Da consegnare</h3>${lk('nuovaConsegna', 'Aggiungi', x.id)}</div><ul class="lista">${(x.consegne || []).map(c => `<li class="riga" style="padding:11px 0">${spunta(c.fatto, 'consegna', x.id + '|' + c.id, 'Fatto')}<span class="cresce">${e(c.cosa)}<br><span class="fumo pic">${c.data ? corta(c.data) : ''}</span></span></li>`).join('')}</ul><div class="bottoni">${bt('togli', 'Elimina', 'sponsor|' + x.id, 'male')}</div>` : '');
}
function fSettimana() {
  const w = S.settimana;
  modulo('La tua settimana', [['giorni', 'Giorni in palestra', 'giorni', w.giorni], ['ora', 'Inizio', 'time', w.ora, { r: 1 }], ['fine', 'Fine', 'time', w.fine, { r: 1 }], ...[1, 2, 3, 4, 5, 6, 0].map(g => ['f' + g, `Titolo del ${fmt(`2027-01-0${g === 0 ? 3 : g + 3}`, { weekday: 'long' })}`, 'text', w.focus[g] || '', { p: 'Per esempio: volteggio e trave' }])],
    v => { const gi = [...document.querySelectorAll('[data-n=giorni][aria-pressed=true]')].map(b => +b.dataset.v); if (!gi.length) throw Error('Scegli almeno un giorno.'); const focus = {}; for (let g = 0; g < 7; g++) if (v['f' + g]) focus[g] = v['f' + g]; S.settimana = { giorni: gi, ora: v.ora, fine: v.fine, focus }; S.pronta = true; return 'Settimana pronta'; });
}
function modoGara(id) {
  const g = gareTutte().find(x => x.id === id); if (!g) return; const L = S.lista[id] || {};
  $('#pieno')?.remove(); chiudi();
  document.body.insertAdjacentHTML('beforeend', `<section class="pieno gara" id="pieno" role="dialog" aria-modal="true" aria-label="Modalità gara"><div><div class="riga tra"><p class="fumo">${e(g.nome)}</p><button class="chiudi" data-a="fineGara" aria-label="Esci dalla modalità gara">${ic('x')}</button></div><p class="parole" style="margin:34px 0 8px">${e(S.parole || 'Respira. Spingi. Goditela.')}</p>${lk('parole', 'Cambia le tue parole', id)}<ul class="lista" style="margin-top:22px">${RISCALDA.map((r, i) => `<li class="riga" style="padding:12px 0">${spunta(L[i], 'riscalda', id + '|' + i, r)}<span style="font-size:18px">${r}</span></li>`).join('')}</ul></div><div class="giu" style="padding-top:28px">${bt('dopoGara', 'Inserisci i punteggi', g.nome, 'largo')}</div></section>`);
}
/* file */
async function condividi(nome, tipo, testo) {
  const f = new File([testo], nome, { type: tipo });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return true; } catch (x) { if (x.name === 'AbortError') return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
}
function ics(id) {
  const g = gareTutte().find(x => x.id === id), x = S.eventi.find(y => y.id === id), t = s => String(s || '').replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n'), dd = s => s.replaceAll('-', '');
  const o = g ? { n: g.nome, a: g.dal, b: g.al || g.dal, l: g.luogo } : x && { n: x.titolo, a: x.data, b: x.data, l: x.luogo, o: x.ora, f: x.fine }; if (!o) return;
  const tempo = o.o ? `DTSTART:${dd(o.a)}T${o.o.replace(':', '')}00\r\nDTEND:${dd(o.a)}T${(o.f > o.o ? o.f : o.o).replace(':', '')}00` : `DTSTART;VALUE=DATE:${dd(o.a)}\r\nDTEND;VALUE=DATE:${dd(piu(o.b, 1))}`;
  condividi('nis28.ics', 'text/calendar', `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//NIS28//IT\r\nBEGIN:VEVENT\r\nUID:${id}@nis28\r\nDTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}\r\n${tempo}\r\nSUMMARY:${t(o.n)}\r\nLOCATION:${t(o.l)}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`);
}
function ripristina() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
  i.onchange = async () => { try { const o = JSON.parse(await i.files[0].text()); if (o?.v !== 1 || !Array.isArray(o.eventi)) throw 0; if (!confirm('Sostituire tutto quello che c\'è ora con questa copia?')) return; S = unisci(o); salva(); disegna(); avviso('Copia ripristinata'); } catch { avviso('Questo file non è una copia di NIS28'); } };
  i.click();
}

/* disegno */
const VISTE = { oggi: vOggi, cal: vCal, perf: vPerf, cibo: vCibo, road: vRoad, io: vIo };
function disegna(su) {
  $('#vista').innerHTML = VISTE[U.tab]();
  $('#barra').innerHTML = Object.entries({ oggi: 'Oggi', cal: 'Calendario', perf: 'Performance', cibo: 'Cibo', road: 'LA28', io: 'Io' }).map(([k, t]) => `<button data-a="tab" data-v="${k}" ${U.tab === k ? 'aria-current="page"' : ''}>${ic(k)}${t}</button>`).join('');
  $('#vista').classList.toggle('entra', !!su); if (su) scrollTo(0, 0);
}
let ta; function avviso(t) { const a = $('#avviso'), d = $('#foglio'); (d.open ? d : document.body).append(a); a.textContent = t; a.classList.add('su'); clearTimeout(ta); ta = setTimeout(() => a.classList.remove('su'), 2600); }
const fatto = t => { salva(); disegna(); if (t) avviso(t); };

const A = {
  tab: v => { chiudi(); U.tab = v; disegna(true); }, chiudi, u: (v, b) => { U[b.dataset.k] = v; disegna(); },
  giorno: v => { U.giorno = v; U.mese = v.slice(0, 7); disegna(); }, mese: v => { const [a, m] = U.mese.split('-').map(Number); U.mese = iso(new Date(a, m - 1 + +v, 1, 12)).slice(0, 7); disegna(); },
  filtro: v => { U.filtri = U.filtri.includes(v) ? U.filtri.filter(x => x !== v) : [...U.filtri, v]; disegna(); },
  punto: (v, b) => { U.punto[b.dataset.k] = +v; disegna(); }, tabella: () => { U.tabella = !U.tabella; disegna(); },
  nuovo: v => fEvento(v), evento: v => { const x = S.eventi.find(y => y.id === v); if (x) fEvento(x.tipo, x); }, sessione: v => fSessione(...v.split('|')), scegliSalti: v => fScegli(v),
  metti: v => { const [d, i] = v.split('|'), s = S.sessioni[d] ||= {}; s.salti = (s.salti || []).includes(i) ? s.salti.filter(x => x !== i) : [...(s.salti || []), i]; fatto(); fScegli(d); },
  voto: (v, b) => { const [d, i, n] = v.split('|'), s = S.sessioni[d] ||= {}; s.voti ||= {}; if (s.voti[i] === +n) delete s.voti[i]; else s.voti[i] = +n; const inF = b.closest('dialog'); if (inF) b.closest('.voti').outerHTML = voti(d, i, s.voti[i]); fatto(); },
  salta: v => { S.salta[v] = true; chiudi(); fatto('Giorno saltato'); },
  sposta: d => { const x = eventi(d).find(y => y.fisso); chiudi(); if (!x) return; fEvento('allenamento', { titolo: x.titolo, data: d, ora: x.ora, fine: x.fine }); const ok = F; F = v => { const r = ok(v); S.salta[d] = true; return r; }; },
  nuovoSalto: v => { U.attr = v || U.attr; fSalto(); }, salto: v => fSalto(S.salti.find(x => x.id === v)), vaiSalti: () => { chiudi(); U.tab = 'perf'; U.perf = 'salti'; disegna(true); },
  spunto: v => { S.salti.push({ id: nid(), nome: v, attr: U.attr, stato: 'costruzione' }); fatto('Aggiunto: ' + v); },
  gara: v => fGara(v), statogara: v => { const [i, s] = v.split('|'); S.statoGare[i] = s; fatto(s === 'no' ? 'Tolta dal calendario' : 'Aggiornata'); s === 'no' ? chiudi() : fGara(i); },
  risultato: () => fRis(), ris: v => vediRis(v), extra: v => fLibreria('extra', v), recupero: v => fLibreria('recupero', v),
  inserisci: v => { const [t, i, d] = v.split('|'), r = (t === 'extra' ? EXTRA : RECUPERO)[i], a = eventi(d).find(x => x.tipo === 'allenamento'); const p = x => { const [h, m] = x.split(':').map(Number); return h * 60 + m; }, f = n => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`, q = a?.fine ? p(a.fine) + 15 : 18 * 60; fEvento(t, { tipo: t, titolo: r[0], data: d, ora: f(q), fine: f(q + r[1]), note: r[2] }); },
  obiettivo: v => { const x = S.obiettivi.find(o => o.id === v) || {}; modulo(x.id ? 'Obiettivo' : 'Nuovo obiettivo', [['testo', 'Cosa vuoi raggiungere', 'text', x.testo || '', { r: 1 }], ['data', 'Entro quando', 'date', x.data || '']], o => { const n = { ...x, ...o, id: x.id || nid() }; S.obiettivi = [...S.obiettivi.filter(y => y.id !== n.id), n]; return 'Obiettivo salvato'; }, x.id ? `<div class="bottoni">${bt('togli', 'Elimina', 'obiettivi|' + x.id, 'male')}</div>` : ''); },
  raggiunto: v => { S.obiettivi.find(o => o.id === v).fatto = oggi(); fatto('Raggiunto. Brava, Nis.'); },
  ambizione: () => modulo('Alza la meta', Object.entries(ATT).map(([k, t]) => [k, t, 'num', ambizione(k), { r: 1 }]), v => { for (const k in ATT) S.ambizione[k] = nv(v[k], 8, 17); return `Nuova meta: ${num(ambTot(), 1)}`; }, `<p class="fumo pic" style="margin-top:14px">${e(D.q?.ambizione?.spiega || '')}</p>`),
  come: () => foglio('Come si calcola', `<p>È una stima dell'app, non un dato ufficiale. Somma i tuoi migliori quattro attrezzi dell'ultimo anno e guarda quanto spesso un punteggio così supererebbe la linea da battere, lasciando 2,2 punti di incertezza.</p><p style="margin-top:14px"><b>Per LA28:</b> da ${num(D.q.africa.bassa, 3)} a ${num(D.q.africa.alta, 3)}. ${e(D.q.africa.spiega)}</p><p style="margin-top:14px"><b>Per i Mondiali:</b> da ${num(D.q.mondiali.bassa, 3)} a ${num(D.q.mondiali.alta, 3)}. ${e(D.q.mondiali.spiega)}</p><p class="nota" style="margin-top:16px">Si muove da sola quando arriva un risultato nuovo. Le regole di qualifica sono quelle della federazione internazionale.</p>`),
  vecchia: () => fVecchia(), acqua: () => { S.acqua[oggi()] = (S.acqua[oggi()] || 0) + 1; fatto(); }, settimana: () => fSettimana(),
  nuovoSponsor: () => fSponsor(), sponsor: v => fSponsor(S.sponsor.find(x => x.id === v)),
  nuovaConsegna: v => modulo('Da consegnare', [['cosa', 'Che cosa', 'text', '', { r: 1, p: 'Per esempio: un reel in palestra' }], ['data', 'Entro il', 'date', '', { r: 1 }]], o => { (S.sponsor.find(x => x.id === v).consegne ||= []).push({ ...o, id: nid(), fatto: false }); return 'Aggiunto al calendario'; }),
  consegna: (v, b) => { const [s, c] = v.split('|'), x = S.sponsor.find(y => y.id === s), k = x.consegne.find(y => y.id === c); k.fatto = !k.fatto; const inF = b.closest('dialog'); fatto(k.fatto ? 'Consegnato' : ''); if (inF) fSponsor(x); },
  igNuovo: () => modulo('Aggiorna Instagram', [['data', 'Giorno', 'date', oggi(), { r: 1 }], ['follower', 'Follower', 'num', '', { r: 1 }], ['copertura', 'Copertura degli ultimi 30 giorni', 'num', '', { p: 'La trovi negli Insight' }]], v => { S.ig = [...S.ig.filter(x => x.data !== v.data), { data: v.data, follower: nv(v.follower.replace(/\./g, ''), 0, 1e9), copertura: nv(v.copertura.replace(/\./g, ''), 0, 1e10) }]; return 'Instagram aggiornato'; }),
  igPost: () => foglio('Ultimi post', `<ul class="lista">${D.ig.post.map(p => `<li style="padding:13px 0"><h3>${e(p.titolo)}</h3><p class="fumo pic">${corta(p.data)}, ${p.like.toLocaleString('it-IT', { useGrouping: 'always' })} mi piace, ${p.commenti} commenti${p.visual ? `, ${p.visual.toLocaleString('it-IT', { useGrouping: 'always' })} visualizzazioni` : ''}</p></li>`).join('')}</ul>`),
  igPro: () => foglio('Account professionale', `<p>Gratis, due minuti. Ti fa vedere copertura, salvataggi e chi ti segue: è quello che chiedono gli sponsor.</p><ol style="padding-left:20px;margin-top:14px"><li>Apri il tuo profilo e tocca le tre righe in alto.</li><li>Cerca “Tipo di account e strumenti”.</li><li>Tocca “Passa a un account professionale”.</li><li>Scegli la categoria Atleta e poi Creator.</li></ol><p style="margin-top:14px">Poi torna qui e tocca Aggiorna per segnare la copertura.</p>`),
  togli: v => { const [k, i] = v.split('|'); if (!confirm('Eliminare per sempre?')) return; S[k] = S[k].filter(x => x.id !== i); if (k === 'salti') Object.values(S.sessioni).forEach(s => { s.salti = s.salti?.filter(x => x !== i); if (s.voti) delete s.voti[i]; }); chiudi(); fatto('Eliminato'); },
  tog: (v, b) => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'), ics,
  modogara: v => modoGara(v), fineGara: () => $('#pieno').remove(), riscalda: v => { const [i, n] = v.split('|'); (S.lista[i] ||= {})[n] = !S.lista[i][n]; salva(); modoGara(i); },
  parole: v => { $('#pieno').remove(); modulo('Le tue parole', [['p', 'Tre parole prima di salire', 'text', S.parole, { r: 1 }]], o => { S.parole = o.p; setTimeout(() => modoGara(v)); return ''; }); },
  dopoGara: v => { $('#pieno').remove(); fRis({ gara: v }); },
  copia: async () => { if (await condividi(`nis28-${oggi()}.json`, 'application/json', JSON.stringify({ ...S, copia: oggi() }))) { S.copia = oggi(); fatto('Copia pronta'); } }, ripristina, ...AZIONI_CIBO, ...AZIONI_GARE, ...AZIONI_FRASI, ...AZIONI_MATTINA
};
document.addEventListener('click', ev => {
  const d = $('#foglio'); if (ev.target === d) return chiudi();
  const b = ev.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset.v, b);
});
document.addEventListener('submit', ev => {
  ev.preventDefault(); if (ev.target.id === 'cercaF') return cercaOra(); if (!F) return; const f = F;
  try { const v = Object.fromEntries([...new FormData(ev.target)].map(([k, x]) => [k, x.trim()])); const t = f(v); chiudi(); fatto(t); if (ev.submitter?.name === '_ancora') fVecchia({ anno: v.anno, livello: v.livello }); } catch (x) { $('#err').textContent = x.message; $('#err').scrollIntoView({ block: 'center' }); }
});
$('#foglio').addEventListener('close', () => { if ($('#foglio').open) return; document.body.append($('#avviso')); F = null; });

async function carica() {
  const g = n => fetch(`dati/${n}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
  const [a, b, c, d, f, h] = await Promise.all(['gare', 'risultati', 'qualifica', 'instagram', 'frasi', 'dieta'].map(g));
  D = { gare: a || D.gare, ris: b || D.ris, q: c || D.q, ig: d || D.ig, frasi: f?.frasi || D.frasi, dieta: h || D.dieta };
}
addEventListener('scroll', () => document.body.classList.toggle('giu', scrollY > 10), { passive: true });
let giorno = oggi();
document.addEventListener('visibilitychange', async () => { if (document.hidden) return; await carica(); if (giorno !== oggi()) { giorno = U.giorno = oggi(); U.mese = giorno.slice(0, 7); } if (!$('#foglio').open) disegna(); forseMattina(); });
carica().then(() => { disegna(true); forseMattina(); });
navigator.storage?.persist?.().catch(() => { });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
