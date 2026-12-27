'use strict';
/* Aggiungi una gara: cerca nel calendario della federazione internazionale, nel catalogo italiano e nelle notizie,
   poi completa da sola palazzetto, paese, logo e scadenze. Se non trova niente si inserisce a mano. */
const FIG = 'https://www.gymnastics.sport/api/sportevents/';
const PAESI = Object.fromEntries('ITA:IT MAR:MA GER:DE FRA:FR ESP:ES POR:PT GBR:GB IRL:IE BEL:BE NED:NL LUX:LU SUI:CH AUT:AT SLO:SI CRO:HR SRB:RS BIH:BA MNE:ME MKD:MK ALB:AL GRE:GR CYP:CY MLT:MT BUL:BG ROU:RO HUN:HU SVK:SK CZE:CZ POL:PL LTU:LT LAT:LV EST:EE FIN:FI SWE:SE NOR:NO DEN:DK ISL:IS UKR:UA BLR:BY MDA:MD RUS:RU GEO:GE ARM:AM AZE:AZ TUR:TR ISR:IL KAZ:KZ UZB:UZ KGZ:KG CHN:CN JPN:JP KOR:KR PRK:KP TPE:TW HKG:HK MGL:MN IND:IN SRI:LK VIE:VN THA:TH MAS:MY SGP:SG INA:ID PHI:PH QAT:QA UAE:AE KSA:SA KUW:KW JOR:JO SYR:SY IRI:IR LBN:LB EGY:EG ALG:DZ TUN:TN LBA:LY RSA:ZA NAM:NA CMR:CM NGR:NG SEN:SN CIV:CI GHA:GH KEN:KE ANG:AO MRI:MU USA:US CAN:CA MEX:MX GUA:GT CRC:CR PAN:PA CUB:CU PUR:PR DOM:DO COL:CO VEN:VE ECU:EC PER:PE BOL:BO BRA:BR CHI:CL ARG:AR URU:UY PAR:PY AUS:AU NZL:NZ'.split(' ').map(x => x.split(':')));
const CITTA = { cairo: 'Il Cairo', paris: 'Parigi', london: 'Londra', berlin: 'Berlino', stuttgart: 'Stoccarda', koper: 'Capodistria', athens: 'Atene', istanbul: 'Istanbul', singapore: 'Singapore', luxembourg: 'Lussemburgo', budapest: 'Budapest', prague: 'Praga', warsaw: 'Varsavia', antwerp: 'Anversa', lisbon: 'Lisbona', zagreb: 'Zagabria', ljubljana: 'Lubiana', geneva: 'Ginevra', vienna: 'Vienna', moscow: 'Mosca', beijing: 'Pechino', yerevan: 'Erevan', montreal: 'Montréal', algiers: 'Algeri', tunis: 'Tunisi' };
const nomePaese = c => { try { return c ? new Intl.DisplayNames(['it'], { type: 'region' }).of(c) : ''; } catch { return ''; } };
const bandiera = c => /^[A-Z]{2}$/.test(c || '') ? String.fromCodePoint(...[...c].map(x => 127397 + x.charCodeAt())) : '';
const logoOk = l => /^data:image\/(png|jpeg);base64,/.test(l || '');
/* il segno accanto alla gara: il suo logo, poi la maglia, poi la bandiera del paese */
const stemmaGara = (g, c = '') => logoOk(g.logo) ? `<img class="stemma ${c}" src="${g.logo}" alt="" width="120" height="120">` : stemma(maglia(g), c) || `<span class="stemma band ${c}" aria-hidden="true">${bandiera(g.paese) || ic('road')}</span>`;

/* parole: italiano e inglese ridotti alla stessa forma */
const UGUALI = { coppa: 'cup', mondo: 'world', mondiale: 'worldchampionships', mondiali: 'worldchampionships', europei: 'european', europeo: 'european', africani: 'african', campionato: 'championships', campionati: 'championships', trofeo: 'trophy', torneo: 'tournament', giochi: 'games', internazionale: 'international', olimpiadi: 'olympiad', universiadi: 'university', stoccarda: 'stuttgart', parigi: 'paris', capodistria: 'koper', atene: 'athens', lussemburgo: 'luxembourg', erevan: 'yerevan', assoluti: 'assoluti' };
const GENERICHE = new Set(['cup', 'world', 'championships', 'trophy', 'tournament', 'games', 'international', 'open', 'city', 'citta']);
const VUOTE = new Set(['di', 'del', 'della', 'dei', 'delle', 'il', 'la', 'le', 'lo', 'al', 'alla', 'in', 'of', 'the', 'and', 'per', 'gara', 'gare', 'ginnastica', 'artistica', 'gymnastics', 'artistic', 'femminile']);
const parole = s => String(s || '').toLowerCase().replace('world championships', 'worldchampionships').normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(x => x.length > 1 && !VUOTE.has(x)).map(x => UGUALI[x] || x);
function punteggio(q, testo) {
  const T = parole(q).filter(x => !/^20\d\d$/.test(x)), P = parole(testo); if (!T.length) return 1;
  const h = T.filter(t => P.some(p => p.startsWith(t) || (t.length > 5 && t.startsWith(p) && p.length > 4))), vere = T.filter(t => !GENERICHE.has(t));
  return h.length >= Math.ceil(T.length * .6) && (!vere.length || vere.some(t => h.includes(t))) ? h.length / T.length : 0;
}
const prendi = async (u, ms = 9000) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw Error(r.status); return await r.json(); } finally { clearTimeout(t); } };

const BZ = { q: '', trovate: [], giro: 0, fig: null, cat: null, x: null };
const maiusc = s => String(s || '').toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
function daFig(x) {
  const paese = PAESI[x.city?.country?.code] || '', c = x.city?.name || '', citta = CITTA[c.toLowerCase()] || maiusc(c);
  const t = x.title.trim(), nome = /apparatus world cup/i.test(t) ? `Coppa del Mondo di ${citta}` : /world challenge cup/i.test(t) ? `World Challenge Cup di ${citta}` : /artistic gymnastics world championships/i.test(t) ? `Mondiali di ${citta}` : /world university games/i.test(t) ? `Universiadi di ${citta}` : t.replace(/\s+20\d\d$/, '').replace(/^20\d\d\s+/, '');
  return { fig: x.id, nome: nome.replace('di Il Cairo', 'del Cairo'), orig: t, dal: x.startevent, al: x.endevent, citta, paese, luogo: [citta, nomePaese(paese)].filter((y, i, l) => y && l.indexOf(y) === i).join(', '), cerca: `${t} ${c} ${citta} ${nome} ${nomePaese(paese)}`, da: 'Federazione internazionale' };
}
async function calendarioFig() {
  if (BZ.fig) return BZ.fig;
  const d = await prendi(`${FIG}?from=${oggi()}&to=${piu(oggi(), 1000)}`, 12000);
  return BZ.fig = d.data.filter(x => x.startevent && x.disciplines.some(y => y.code === 'WAG') && !/junior|youth|olympiad/i.test(x.title) && x.startevent < '2028-12-31').map(daFig);
}
const catalogo = async () => BZ.cat ||= (await prendi('dati/catalogo.json')).gare.filter(g => g.al >= oggi()).map(g => ({ ...g, cerca: `${g.nome} ${g.luogo} ${g.genere} italiani italia`, da: 'Calendario italiano' }));

const MM = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const DATA = new RegExp(`(?:(\\d{1,2})[°º]?(?:\\s+(${MM.join('|')}))?\\s*(?:-|–|all?['’\\s]|e(?:\\s+(?:il\\s+|l['’])?)?)\\s*)?(\\d{1,2})[°º]?\\s+(${MM.join('|')})(?:\\s+(20\\d\\d))?`, 'i');
function leggiData(t, dopo) {
  const m = t.match(DATA); if (!m) return null; const [, g1, m1, g2, m2, a] = m, k = n => String(n).padStart(2, '0'), M2 = MM.indexOf(m2.toLowerCase()) + 1, M1 = m1 ? MM.indexOf(m1.toLowerCase()) + 1 : M2;
  let y = +(a || dopo.slice(0, 4)); if (!a && `${y}-${k(M2)}-${k(g2)}` < dopo) y++;
  const al = `${y}-${k(M2)}-${k(g2)}`, dal = g1 ? `${M1 > M2 ? y - 1 : y}-${k(M1)}-${k(g1)}` : al; if (iso(dt(al)) !== al || iso(dt(dal)) !== dal || dal > al || fra(dal, al) > 20) return null; return { dal, al };
}
/* notizie: solo paragrafi che parlano proprio di quella gara e contengono una data futura */
async function notizie(q) {
  const P = await prendi(`https://ginnasticando.it/wp-json/wp/v2/posts?search=${encodeURIComponent(q)}&after=${piu(oggi(), -300)}T00:00:00&per_page=5&_fields=title,link,date,content`), out = [];
  for (const p of P) {
    const doc = new DOMParser().parseFromString(p.content.rendered, 'text/html'); let capo = '';
    for (const n of doc.querySelectorAll('h1,h2,h3,h4,p,li')) {
      const t = n.textContent.replace(/\s+/g, ' ').trim(); if (/^H/.test(n.tagName)) { capo = t; continue; } if (t.length > 700) continue;
      const amb = /artistica|ritmica|trampolino|aerobica|acrobatica/i.test(t) ? t : capo; if (/ritmica|trampolino|aerobica|acrobatica/i.test(amb) && !/artistica/i.test(amb)) continue;
      if ((t.match(new RegExp(DATA.source, 'gi')) || []).length !== 1) continue; /* piu date nello stesso paragrafo: non si sa quale vale */
      const d = leggiData(t, p.date.slice(0, 10)); if (!d || d.al < oggi() || punteggio(q, t + ' ' + capo) < .75) continue;
      const v = t.match(/presso (?:il |la |lo |l['’])?((?:[A-ZÀ-Ü][\wÀ-ü'’]*\s?)+?)\s+d[ia]\s+([A-ZÀ-Ü][\wÀ-ü'’]+)/), c = t.match(/(?:\b[aA]d?|citt[àa] di)\s+([A-ZÀ-Ü][\wÀ-ü'’]+(?:\s[A-ZÀ-Ü][\wÀ-ü'’]+)*)/);
      out.push({ nome: ini(q.replace(/\s*20\d\d\s*/, ' ').trim()), ...d, luogo: v ? `${v[2]}, ${v[1].trim()}` : c ? c[1] : '', da: 'Da una notizia, controlla la data', fonte: p.link });
    }
  }
  return out.slice(0, 4);
}

/* completa: palazzetto e scadenze, paese dalla mappa, logo da Wikipedia */
async function posto(q) { const f = (await prendi(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=1&lang=en`, 6000)).features[0]?.properties; return f ? { paese: f.countrycode || '', citta: f.city || f.name || '' } : null; }
function quadra(sorgente) {
  return new Promise((ok, no) => {
    const i = new Image(), u = URL.createObjectURL(sorgente);
    i.onload = () => { const c = document.createElement('canvas'), n = 144, w = i.naturalWidth || n, h = i.naturalHeight || n, s = Math.min((n - 14) / w, (n - 14) / h), x = c.getContext('2d'); c.width = c.height = n; x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.drawImage(i, (n - w * s) / 2, (n - h * s) / 2, w * s, h * s); URL.revokeObjectURL(u); ok(c.toDataURL('image/png')); };
    i.onerror = () => { URL.revokeObjectURL(u); no(Error('immagine')); }; i.src = u;
  });
}
async function cercaLogo(nome, orig) {
  const cerca = async (l, n) => {
    const d = await prendi(`https://${l}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(n)}&gsrlimit=4&prop=pageimages&piprop=thumbnail|name&pilicense=any&pithumbsize=240&format=json&origin=*`, 6000), Q = new Set(parole(n));
    return Object.values(d.query?.pages || {}).sort((a, b) => a.index - b.index).find(p => { const T = parole(p.title).filter(x => !/^(20\d\d|[ivxl]+)$/.test(x)); return p.thumbnail && /logo|emblem|stemma/i.test(p.pageimage || '') && T.length && T.every(x => Q.has(x)); });
  };
  for (const [l, n] of [['en', orig], ['it', nome]]) { if (!n) continue; try { const p = await cerca(l, n); if (p) { const r = await fetch(p.thumbnail.source); if (r.ok) return await quadra(await r.blob()); } } catch { } }
  return '';
}
async function completa(r) {
  const x = { titolo: r.nome, data: r.dal || '', al: r.al && r.al !== r.dal ? r.al : '', luogo: r.luogo || '', paese: r.paese || '', stato: 'certa', genere: r.genere || '', fonte: r.fonte || '', fig: r.fig, note: r.nota || '' };
  const [d, logo, p] = await Promise.all([r.fig ? prendi(`${FIG}${r.fig}/`).then(y => y.data).catch(() => null) : null, cercaLogo(r.nome, r.orig).catch(() => ''), !x.paese && x.luogo ? posto(x.luogo).catch(() => null) : null]);
  if (logo) x.logo = logo; if (p?.paese) x.paese = p.paese;
  if (d) {
    x.fonte = `https://www.gymnastics.sport/site/events/detail.php?id=${r.fig}`; x.genere = { 'World Cup': 'Coppa del Mondo di attrezzo', 'International Tournaments': 'Torneo internazionale', 'Continental Games': 'Giochi continentali', 'Continental Championships': 'Campionato continentale', 'World Challenge Cup': 'World Challenge Cup' }[d.level?.name] || d.level?.name || 'Gara internazionale';
    if (d.venue) x.luogo = `${r.citta}, ${d.venue.trim().split(/ - |, |\n/)[0].slice(0, 45)}`;
    const F1 = (d.apparatusSuppliers || []).map(y => y.name).filter(y => y && !/known|tb[ac]/i.test(y)); x.note = [F1.length && `Attrezzi ${F1.join(' e ')}.`, d.definitiveDeadline && `Iscrizione definitiva entro il ${corta(d.definitiveDeadline.slice(0, 10))}.`, d.nominativeDeadline && `Nomi delle atlete entro il ${corta(d.nominativeDeadline.slice(0, 10))}.`].filter(Boolean).join(' ');
  }
  x.maglia = x.paese === 'IT' && !r.fig ? 'bv' : x.paese ? 'mar' : '';
  return x;
}
/* dopo un inserimento a mano, senza farla aspettare */
async function arricchisci(id) {
  const x = S.eventi.find(y => y.id === id); if (!x) return; const [p, l] = await Promise.all([!x.paese && x.luogo ? posto(x.luogo).catch(() => null) : null, logoOk(x.logo) ? '' : cercaLogo(x.titolo).catch(() => '')]), y = S.eventi.find(z => z.id === id);
  if (!y || (!p?.paese && !l)) return; if (p?.paese) y.paese = p.paese; if (l) y.logo = l; salva(); if (!$('#foglio').open) disegna();
}

/* fogli */
const rigaTrovata = (g, i) => `<li><button class="voce" data-a="scegliGara" data-v="${i}"><span class="sx"><b>${g.dal ? dt(g.dal).getDate() : '?'}</b><span>${g.dal ? fmt(g.dal, { month: 'short' }) : 'data'}</span></span>${stemmaGara({ ...g, maglia: g.id ? g.maglia : '', tipo: g.tipo || '' }, 'mini')}<span class="cresce"><h3>${e(g.nome)}</h3><p class="fumo pic">${e([intervallo(g), g.luogo].filter(Boolean).join(', '))}</p><p class="pic" style="color:var(--ghiaccio)">${g.id ? 'Già nel tuo calendario' : e(g.da)}</p></span>${ic('giu')}</button></li>`;
function fCerca() {
  F = null; foglio('Aggiungi una gara', `<form id="cercaF"><label class="campo"><span>Che gara è? Bastano nome o città</span><input type="search" id="cercaQ" enterkeyhint="search" autocomplete="off" maxlength="80" placeholder="Per esempio: Trofeo di Jesolo" value="${e(BZ.q)}"></label><div class="bottoni"><button class="bt largo">Cerca</button></div></form><div id="esiti" aria-live="polite"></div><div class="bottoni">${bt('aMano', 'Inserisci a mano', '', 'sec')}</div>`);
  cercaOra(BZ.q);
}
async function cercaOra(q = $('#cercaQ').value.trim()) {
  BZ.q = q; const giro = ++BZ.giro, box = () => giro === BZ.giro && $('#esiti'); if (q) $('#cercaQ').blur();
  $('#esiti').innerHTML = `<p class="fumo attesa" style="margin-top:22px">${q ? 'Cerco nei calendari ufficiali e nelle notizie' : 'Apro il calendario internazionale'}</p>`;
  const [a, b, c] = await Promise.allSettled([calendarioFig(), catalogo(), q ? notizie(q) : []]); if (!box()) return;
  const v = x => x.status === 'fulfilled' ? x.value : [], anno = q.match(/20\d\d/)?.[0], mie = gareTutte().filter(g => (g.al || g.dal || '9') >= oggi()), usa = new Set();
  const gia = g => mie.find(m => (g.fig && m.fig === g.fig) || (m.dal && m.dal <= g.al && (m.al || m.dal) >= g.dal && punteggio(g.nome, `${m.nome} ${m.luogo}`) >= .6));
  const T = [...v(b), ...v(a)].map(g => [g, q ? punteggio(q, g.cerca) : /european/i.test(g.nome) ? 0 : 1]).filter(([g, p]) => p && (!anno || g.dal.startsWith(anno))).map(([g, p]) => [gia(g) || g, p]);
  if (q) mie.forEach(g => { const p = punteggio(q, `${g.nome} ${g.luogo} ${g.tipo}`); if (p && (!anno || !g.dal || g.dal.startsWith(anno))) T.push([g, p]); });
  const L = T.filter(([g]) => { const k = g.id || g.fig || g.nome + g.dal; if (usa.has(k) || (!q && g.id)) return false; usa.add(k); return true; }).sort((x, y) => y[1] - x[1] || (x[0].dal || '9').localeCompare(y[0].dal || '9')).map(x => x[0]);
  if (!L.length) v(c).forEach(n => { if (!L.some(g => g.dal === n.dal || g.dal <= n.al && g.al >= n.dal && punteggio(n.nome, `${g.nome} ${g.luogo}`))) L.push(n); });
  BZ.trovate = L.slice(0, 40); const muto = a.status === 'rejected';
  box().innerHTML = `${muto ? '<p class="nota" style="margin-top:20px">Il calendario internazionale non risponde. Riprova fra poco o inseriscila a mano.</p>' : ''}${BZ.trovate.length ? `<h3 style="margin:24px 0 4px">${q ? 'Trovate' : 'Gare che non hai ancora'}</h3><ul class="lista">${BZ.trovate.map(rigaTrovata).join('')}</ul>` : q ? '<p class="fumo" style="margin-top:22px">Non è ancora in nessun calendario. Prova con la sola città, oppure inseriscila a mano: logo e paese li cerco io.</p>' : ''}`;
}
function fGaraMia(x = {}) {
  x = { maglia: '', ...x }; BZ.x = { ...x }; const nuova = !x.id;
  modulo(nuova ? 'Controlla e aggiungi' : 'Modifica gara', [
    ['', `<div class="riga" style="margin-top:4px"><span id="logoG">${stemmaGara(x)}</span><span class="cresce"><p class="fumo pic">${logoOk(x.logo) ? 'Logo trovato' : x.paese ? 'Nessun logo ufficiale: uso maglia o bandiera' : 'Il logo lo cerco quando salvi'}</p></span>${lk('logoGara', 'Cambia logo')}</div>`, 'html'],
    ['titolo', 'Nome della gara', 'text', x.titolo || '', { r: 1 }], ['data', 'Primo giorno', 'date', x.data || '', { r: 1 }], ['al', 'Ultimo giorno, se dura di più', 'date', x.al || ''], ['luogo', 'Dove', 'text', x.luogo || '', { p: 'Città, palazzetto' }],
    ['stato', 'Quanto è sicura', 'select', x.stato || 'certa', STATI], ['maglia', 'Con chi gareggi', 'select', x.maglia || '', { '': 'Non indicato', bv: 'Biancoverde Imola', mar: 'Marocco' }], ['ora', 'Ora di inizio, se la sai', 'time', x.ora || ''], ['note', 'Note', 'testo', x.note || '']
  ], v => {
    if (v.al && v.al < v.data) throw Error('L\'ultimo giorno viene prima del primo.');
    const o = { ...BZ.x, ...v, tipo: 'gara', id: x.id || nid() }; if (v.luogo !== (x.luogo || '') && !o.fig) o.paese = ''; if (o.al === o.data) o.al = '';
    S.eventi = [...S.eventi.filter(y => y.id !== o.id), o]; U.giorno = o.data; U.mese = o.data.slice(0, 7); BZ.q = ''; setTimeout(() => arricchisci(o.id)); return nuova ? 'Gara aggiunta' : 'Salvato';
  }, nuova ? '' : `<div class="bottoni">${bt('togli', 'Elimina', 'eventi|' + x.id, 'male')}</div>`, nuova ? 'Aggiungi al calendario' : 'Salva');
}
const AZIONI_GARE = {
  cercaGara: () => { BZ.q = ''; fCerca(); }, aMano: () => fGaraMia({ titolo: ini($('#cercaQ')?.value.trim() || '') }), modGara: v => fGaraMia(S.eventi.find(x => x.id === v)),
  scegliGara: async v => { const g = BZ.trovate[v]; if (!g) return; if (g.id) return fGara(g.id); const giro = ++BZ.giro; F = null; foglio(e(g.nome), '<p class="fumo attesa">Completo palazzetto, logo e scadenze</p>'); const x = await completa(g); if (giro === BZ.giro && $('#foglio').open) fGaraMia(x); },
  logoGara: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => { try { BZ.x.logo = await quadra(i.files[0]); $('#logoG').innerHTML = stemmaGara(BZ.x); } catch { avviso('Questa immagine non si apre'); } }; i.click(); }
};
