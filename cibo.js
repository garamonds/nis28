'use strict';
/* Cibo: diario di cosa mangia, ricette, piano personale (caricato da file, resta sul telefono). Niente calorie, peso o voti. */
const EVITA = { uova: 'Uova', latte: 'Latticini', noci: 'Frutta secca', pesce: 'Pesce', carne: 'Carne' };
const PASTI = { colazione: 'Colazione', pranzo: 'Pranzo', cena: 'Cena', altro: 'Altro' };
const DOPO = { '': 'Non lo so ancora', piena: 'Piena di energia', normale: 'Normale', scarica: 'Scarica' };
const CATEG = { tutte: 'Tutte', colazione: 'Colazione', piatto: 'Piatti', zuppa: 'Zuppe', insalata: 'Insalate', dolce: 'Dolci' };
/* [nome, categoria, minuti, contiene, ingredienti, passi] */
const RICETTE = [
  ['Uova strapazzate, avocado e limone', 'colazione', 8, 'uova', '3 uova|mezzo avocado|olio d\'oliva|limone', 'Sbatti le uova con un pizzico di sale.|Cuocile a fuoco basso con un filo d\'olio, mescolando piano.|Spegni quando sono ancora morbide.|Servile con l\'avocado a fette e il limone.'],
  ['Omelette ai funghi e prezzemolo', 'colazione', 12, 'uova latte', '3 uova|150 g di funghi|una noce di burro|prezzemolo, aglio', 'Rosola i funghi con poco aglio finché perdono l\'acqua.|Versa le uova sbattute sul burro caldo.|Metti i funghi su una metà e richiudi.|Finisci con il prezzemolo.'],
  ['Shakshuka agli spinaci', 'colazione', 18, 'uova', '3 uova|300 g di spinaci|1 cipollotto|cumino, olio d\'oliva', 'Appassisci il cipollotto con olio e cumino.|Aggiungi gli spinaci e falli asciugare bene.|Apri tre buchi e rompici le uova.|Copri quattro minuti: il tuorlo resta morbido.'],
  ['Melanzane al limone, come zaalouk', 'colazione', 30, '', '1 melanzana grande|1 limone|aglio, cumino, prezzemolo|olio d\'oliva', 'Arrostisci la melanzana intera finché cede.|Togli la buccia e schiaccia la polpa.|Scaldala in padella con aglio, cumino e olio.|Spegni e aggiungi limone e prezzemolo.'],
  ['Yogurt greco, fragole e noci', 'colazione', 4, 'latte noci', '200 g di yogurt greco bianco|una manciata di fragole|noci|cannella', 'Taglia le fragole.|Mettile sullo yogurt con le noci spezzate.|Finisci con la cannella.'],
  ['Pollo alla curcuma e limone', 'piatto', 30, 'carne', 'cosce di pollo disossate|1 limone|curcuma, aglio|broccoli', 'Massaggia il pollo con curcuma, aglio, limone e olio.|Lascialo riposare dieci minuti.|Griglialo sei minuti per lato.|Servilo con i broccoli al vapore.'],
  ['Tajine di pollo, carciofi e limone', 'piatto', 50, 'carne', 'cosce di pollo|4 carciofi|2 cipollotti|curcuma, prezzemolo, limone', 'Metti il pollo in pentola con curcuma e cipollotti.|Copri d\'acqua e falla bollire piano venti minuti.|Aggiungi i carciofi a spicchi.|Altri venti minuti, poi limone e prezzemolo.'],
  ['Salmone in crosta di noci', 'piatto', 20, 'pesce noci', '1 filetto di salmone|noci tritate|aneto, limone|zucchine', 'Premi noci e aneto sul salmone.|Forno a 200 gradi per dodici minuti.|Intanto griglia le zucchine a nastri.|Condisci tutto con limone e olio.'],
  ['Orata al forno con zucchine', 'piatto', 35, 'pesce', '1 orata pulita|2 zucchine|1 limone|olio d\'oliva', 'Affetta le zucchine sottili e fanne un letto.|Appoggia l\'orata con il limone dentro.|Forno a 190 gradi per venticinque minuti.|Controlla che la carne si stacchi dalla lisca.'],
  ['Gamberi, zucchine e aglio', 'piatto', 15, 'pesce', '250 g di gamberi|2 zucchine|aglio, prezzemolo|olio d\'oliva', 'Taglia le zucchine a spaghetti con il pelapatate.|Scotta i gamberi due minuti per lato.|Toglili e salta le zucchine nella stessa padella.|Unisci tutto con il prezzemolo.'],
  ['Kefta di manzo e melanzane', 'piatto', 30, 'carne', '300 g di macinato di manzo|1 melanzana|cumino, cannella|prezzemolo, cipollotto', 'Impasta la carne con spezie, cipollotto e prezzemolo.|Forma delle polpette allungate.|Griglia prima le melanzane, poi la kefta.|Servi insieme con un filo d\'olio.'],
  ['Straccetti di manzo e rucola', 'piatto', 12, 'carne', '200 g di manzo a fettine|rucola|carciofi o funghi|aceto di mele', 'Scalda bene la griglia.|Cuoci la carne un minuto per lato.|Condiscila con olio e poco aceto di mele.|Mettila sulla rucola con i carciofi.'],
  ['Cavolfiore saltato con uova e cipollotto', 'piatto', 15, 'uova', 'mezzo cavolfiore|2 uova|2 cipollotti|olio di sesamo', 'Trita il cavolfiore fino a farlo sembrare riso.|Saltalo cinque minuti con olio di sesamo.|Fai spazio e strapazza le uova al centro.|Unisci tutto con il cipollotto.'],
  ['Vellutata di broccoli', 'zuppa', 25, '', '1 broccolo|1 cipollotto|brodo di pollo|olio d\'oliva', 'Rosola il cipollotto.|Aggiungi il broccolo e copri di brodo.|Cuoci quindici minuti e frulla.|Olio a crudo.'],
  ['Crema di funghi e prezzemolo', 'zuppa', 25, 'latte', '400 g di funghi|aglio, prezzemolo|brodo|una noce di burro', 'Rosola i funghi nel burro con aglio e prezzemolo.|Tieni da parte qualche fetta.|Copri di brodo, cuoci quindici minuti e frulla.|Servi con le fette intere sopra.'],
  ['Brodo di pollo, aneto e carote', 'zuppa', 75, 'carne', 'cosce di pollo con l\'osso|2 carote|2 cipollotti|aneto', 'Metti tutto in acqua fredda tranne l\'aneto.|Cuoci piano un\'ora, togliendo la schiuma.|Sfilaccia il pollo e rimettilo nel brodo.|Aneto alla fine. Si conserva tre giorni in frigo.'],
  ['Zuppa di pesce alla curcuma', 'zuppa', 35, 'pesce', 'pesce bianco a pezzi|cozze o gamberi|curcuma, aglio|prezzemolo', 'Scalda aglio e olio, poi due mestoli d\'acqua e la curcuma.|Aggiungi il pesce bianco e cuoci otto minuti.|Unisci cozze o gamberi e copri quattro minuti.|Butta le cozze rimaste chiuse. Prezzemolo e limone.'],
  ['Insalata di avocado, cetrioli e uova', 'insalata', 12, 'uova', '2 uova sode|1 avocado|1 cetriolo|lattuga, aneto', 'Cuoci le uova nove minuti.|Taglia cetriolo e avocado a pezzi grandi.|Condisci con olio e aceto di mele.|Uova e aneto sopra.'],
  ['Insalata di carciofi, rucola e noci', 'insalata', 12, 'noci', '3 carciofi teneri|rucola|noci|limone, olio d\'oliva', 'Affetta i carciofi sottilissimi e mettili nel limone.|Scolali e uniscili alla rucola.|Aggiungi noci e olio.|Buona anche con pollo o uova.'],
  ['Melanzane grigliate, yogurt e aneto', 'insalata', 20, 'latte', '1 melanzana|yogurt greco bianco|aneto, aglio|olio d\'oliva', 'Griglia la melanzana a fette.|Mescola yogurt, poco aglio e aneto.|Versa la salsa sulle fette tiepide.|Finisci con l\'olio.'],
  ['Pancake di mandorle e frutti di bosco', 'dolce', 15, 'uova noci', '2 uova|80 g di farina di mandorle|cannella|frutti di bosco', 'Sbatti uova, farina di mandorle e cannella.|Cuoci piccoli dischi a fuoco basso.|Girali quando i bordi sono sodi.|Servi con i frutti di bosco schiacciati.'],
  ['Mousse di avocado e fragole', 'dolce', 8, '', '1 avocado maturo|una manciata di fragole|cannella|limone', 'Frulla tutto finché diventa liscio.|Assaggia: più fragole se la vuoi dolce.|Mezz\'ora in frigo.'],
  ['Fragole tiepide, yogurt e mandorle', 'dolce', 8, 'latte noci', 'fragole|yogurt greco bianco|mandorle a lamelle|cannella', 'Scalda le fragole tre minuti in padella.|Tosta le mandorle.|Versa tutto sullo yogurt con la cannella.']
].map((r, i) => ({ i, nome: r[0], cat: r[1], min: r[2], tag: r[3].split(' ').filter(Boolean), ing: r[4].split('|'), passi: r[5].split('|') }));
const ricetteOk = () => RICETTE.filter(r => !r.tag.some(t => S.evita.includes(t)));
const ricettaDi = d => { const L = ricetteOk(); return L.length ? L[(Math.max(0, fra(INIZIO, d)) * 7) % L.length] : null; };
const BORSA = ['Borraccia piena', 'Il pasto che hai già provato', 'Contenitore termico e posate', 'Qualcosa per subito dopo'];
const ultimi = n => Array.from({ length: n }, (_, i) => piu(oggi(), i - n + 1));
const diario = d => [...(S.diario[d] || [])].sort((a, b) => (a.ora || '').localeCompare(b.ora || ''));
const adesso = () => new Date().toTimeString().slice(0, 5);
const pastoOra = () => { const h = new Date().getHours(); return h < 11 ? 'colazione' : h < 16 ? 'pranzo' : h < 19 ? 'altro' : 'cena'; };
/* energia bassa ripetuta: dal mattino o dopo i pasti */
function energiaBassa() {
  const g = ultimi(7), m = g.filter(d => S.mattina[d]?.e <= 2).length, p = g.flatMap(d => S.diario[d] || []).filter(x => x.dopo === 'scarica').length;
  return m >= 3 || p >= 3;
}
const notaEnergia = () => energiaBassa() ? `<p class="nota" style="margin-top:14px">Questa settimana ti sei sentita scarica più volte. Dillo al tuo medico: spesso il corpo sta chiedendo più cibo o più riposo.</p>` : '';

function vCibo() {
  let h = `<header class="testa"><h1>Alimentazione</h1>${U.cibo === 'diario' ? bt('mangiato', ic('piu') + 'Segna', U.pasto) : ''}</header>${seg('cibo', { diario: 'Diario', ricette: 'Ricette', piano: 'La mia dieta' })}`;
  if (U.cibo === 'diario') {
    const G = ultimi(7); if (!G.includes(U.pasto)) U.pasto = oggi(); const d = U.pasto, L = diario(d);
    const rec = [...new Set(ultimi(14).reverse().flatMap(x => diario(x).map(y => y.cosa)))].slice(0, 6);
    h += `<div class="settecibo">${G.map(x => { const n = Math.min(4, diario(x).length); return `<button aria-pressed="${x === d}" data-a="pasto" data-v="${x}" aria-label="${lunga(x)}, ${n} pasti segnati"><span class="fumo pic">${GIORNI[dt(x).getDay()]}</span><b class="n">${dt(x).getDate()}</b><span class="tacche">${'<i></i>'.repeat(n)}</span></button>`; }).join('')}</div>
    <h2>${d === oggi() ? 'Oggi hai mangiato' : lunga(d)}</h2>${L.length ? `<ol class="pasti">${L.map(x => `<li><button class="riga" style="width:100%;gap:14px" data-a="modPasto" data-v="${d}|${x.id}"><span class="n">${e(x.ora || '–')}</span><span class="cresce"><span class="fumo pic">${PASTI[x.pasto]}${x.dopo ? ', dopo: ' + DOPO[x.dopo].toLowerCase() : ''}</span><h3>${e(x.cosa)}</h3>${x.nota ? `<span class="fumo pic">${e(x.nota)}</span>` : ''}</span></button></li>`).join('')}</ol>` : `<p class="fumo">Ancora niente. Bastano due parole: “uova e avocado”.</p>`}
    ${rec.length ? `<h3 style="margin:22px 0 10px">Di nuovo questo</h3><div class="chips">${rec.map(x => `<button class="chip" style="max-width:100%;overflow:hidden" data-a="ripeti" data-v="${e(x)}">${ic('piu')}<span style="overflow:hidden;text-overflow:ellipsis">${e(x)}</span></button>`).join('')}</div>` : ''}
    ${integratoriOggi()}${notaEnergia()}
    <section class="pan" style="margin-top:24px"><div class="riga tra"><div><h3>Acqua di oggi</h3><p class="fumo pic">Un po' alla volta, tutto il giorno.</p></div><span class="grosso" aria-label="${S.acqua[oggi()] || 0} bicchieri">${S.acqua[oggi()] || 0}</span></div><div class="bottoni">${bt('acquaMeno', 'Togli', '', 'sec')}${bt('acqua', 'Aggiungi un bicchiere')}</div></section>
    <div class="bottoni">${bt('mandaDiario', 'Manda la settimana', '', 'sec')}</div><p class="fumo pic" style="margin-top:8px">Un testo con i tuoi pasti, per chi segue la tua alimentazione.</p>`;
  } else if (U.cibo === 'ricette') {
    const L = ricetteOk(), og = ricettaDi(oggi()), F = U.cat, V = L.filter(r => F === 'tutte' || (F === 'mie' ? S.preferite.includes(r.nome) : r.cat === F));
    if (og) h += `<button class="pan forte" style="width:100%;margin-top:16px" data-a="ricetta" data-v="${og.i}"><span class="pic">La ricetta di oggi</span><h2 style="margin:4px 0 6px">${e(og.nome)}</h2><span class="pic">${og.min} minuti</span></button>`;
    h += `<div class="chips scorri" style="margin-top:18px">${Object.entries({ ...CATEG, mie: 'Preferite' }).map(([k, t]) => `<button class="chip" aria-pressed="${F === k}" data-a="u" data-k="cat" data-v="${k}">${t}</button>`).join('')}</div>
    ${V.length ? `<ul class="lista" style="margin-top:8px">${V.map(r => `<li><button class="voce" data-a="ricetta" data-v="${r.i}"><span class="cresce"><h3>${e(r.nome)}</h3><p class="fumo pic">${r.min} minuti${S.preferite.includes(r.nome) ? ', preferita' : ''}</p></span>${ic('giu')}</button></li>`).join('')}</ul>` : `<p class="vuoto">${F === 'mie' ? 'Apri una ricetta e tocca “Preferita” per ritrovarla qui.' : 'Nessuna ricetta con questi filtri.'}</p>`}
    <h3 style="margin:26px 0 10px">Nascondi le ricette con</h3><div class="chips">${Object.entries(EVITA).map(([k, t]) => `<button class="chip" aria-pressed="${S.evita.includes(k)}" data-a="evita" data-v="${k}">${t}</button>`).join('')}</div>`;
  } else {
    const p = S.piano;
    const u = x => `<ul class="punti">${x.map(y => `<li>${e(y)}</li>`).join('')}</ul>`;
    h += p ? `<h2>${e(p.titolo || 'Il mio piano')}</h2>${integratoriOggi()}${(p.sezioni || []).map(([t, v]) => `<h3 style="margin-top:24px">${e(t)}</h3>${u(v)}`).join('')}${p.no?.length ? `<section class="pan" style="margin-top:26px"><h3>Da evitare</h3>${u(p.no)}</section>` : ''}
      <div class="bottoni">${bt('caricaPiano', 'Cambia dieta', '', 'sec')}${bt('togliPiano', 'Togli', '', 'male')}</div>` : `<section class="pan" style="margin-top:18px"><h3>La tua dieta</h3><p class="fumo pic" style="margin-top:4px">Carica il file della dieta. Resta solo su questo telefono.</p><div class="bottoni">${bt('caricaPiano', 'Carica la dieta')}</div></section>`;
    h += `<h2>Borsa della gara</h2><ul class="lista">${BORSA.map((x, i) => `<li class="riga" style="padding:12px 0">${spunta(S.lista.borsa?.[i], 'borsa', i, x)}<span>${x}</span></li>`).join('')}</ul><p class="fumo pic">In gara solo cose già provate in allenamento, almeno una settimana prima.</p>
    <h2>In viaggio</h2><ul class="lista">${[['Acqua', 'Dove non sei sicura, solo bottiglie sigillate, anche per i denti. Niente ghiaccio.'], ['Cibo', 'Cotto e servito caldo. Frutta che sbucci tu. Evita insalate crude e buffet tiepidi.'], ['Valigia', 'Porta da casa quello che mangi prima di gareggiare.']].map(x => `<li style="padding:13px 0"><h3>${x[0]}</h3><p class="fumo pic">${x[1]}</p></li>`).join('')}</ul>
    <h2>Integratori e farmaci</h2><p class="nota">Prima di prendere qualsiasi cosa, anche naturale, chiedi al medico della squadra. Gli integratori possono essere contaminati, e ai controlli antidoping rispondi tu.</p>`;
  }
  return h;
}
function fPasto(d, x = {}) {
  modulo(x.id ? 'Modifica pasto' : 'Cosa hai mangiato', [['cosa', 'Che cosa', 'testo', x.cosa || '', { r: 1 }], ['pasto', 'Quando', 'select', x.pasto || (d === oggi() ? pastoOra() : 'pranzo'), PASTI], ['ora', 'Ora', 'time', x.ora ?? (d === oggi() ? adesso() : '')], ['dopo', 'Come ti sei sentita dopo', 'select', x.dopo || '', DOPO], ['nota', 'Note', 'text', x.nota || '']],
    v => { if (!v.cosa) throw Error('Scrivi cosa hai mangiato.'); const o = { ...x, ...v, id: x.id || nid() }; S.diario[d] = [...(S.diario[d] || []).filter(y => y.id !== o.id), o]; return 'Segnato'; },
    x.id ? `<div class="bottoni">${bt('togliPasto', 'Elimina', d + '|' + x.id, 'male')}</div>` : '');
}
function fRicetta(i) {
  F = null; const r = RICETTE[i], pr = S.preferite.includes(r.nome);
  foglio(e(r.nome), `<p class="fumo">${CATEG[r.cat]}, ${r.min} minuti</p><h3 style="margin-top:20px">Ti serve</h3><ul class="punti">${r.ing.map(x => `<li>${e(x)}</li>`).join('')}</ul><h3 style="margin-top:20px">Come si fa</h3><ol class="passi">${r.passi.map(x => `<li>${e(x)}</li>`).join('')}</ol><div class="bottoni">${bt('preferita', pr ? 'Togli dalle preferite' : 'Preferita', i, 'sec')}${bt('mangiata', 'L\'ho mangiata', i)}</div>`);
}
const AZIONI_CIBO = {
  pasto: v => { U.pasto = v; disegna(); }, mangiato: v => fPasto(v || oggi()), modPasto: v => { const [d, i] = v.split('|'); fPasto(d, S.diario[d].find(x => x.id === i)); },
  togliPasto: v => { const [d, i] = v.split('|'); S.diario[d] = S.diario[d].filter(x => x.id !== i); if (!S.diario[d].length) delete S.diario[d]; chiudi(); fatto('Eliminato'); },
  ripeti: v => { const d = U.pasto; (S.diario[d] ||= []).push({ id: nid(), cosa: v, pasto: d === oggi() ? pastoOra() : 'altro', ora: d === oggi() ? adesso() : '', dopo: '', nota: '' }); fatto('Segnato'); },
  ricetta: v => fRicetta(+v), preferita: v => { const n = RICETTE[v].nome; S.preferite = S.preferite.includes(n) ? S.preferite.filter(x => x !== n) : [...S.preferite, n]; fatto(); fRicetta(+v); },
  mangiata: v => { const r = RICETTE[v]; (S.diario[oggi()] ||= []).push({ id: nid(), cosa: r.nome, pasto: pastoOra(), ora: adesso(), dopo: '', nota: '' }); chiudi(); fatto('Segnata nel diario di oggi'); },
  evita: v => { S.evita = S.evita.includes(v) ? S.evita.filter(x => x !== v) : [...S.evita, v]; fatto(); },
  acquaMeno: () => { S.acqua[oggi()] = Math.max(0, (S.acqua[oggi()] || 0) - 1); fatto(); }, borsa: v => { (S.lista.borsa ||= {})[v] = !S.lista.borsa[v]; fatto(); },
  preso: v => { const x = S.piano.integratori[v], k = chiaveInt(x), d = presoIl(x); if (d && d !== oggi() && !confirm('Questa è settimanale e l\'hai già segnata. Vuoi togliere il segno?')) return; if (d) delete S.presi[d][k]; else (S.presi[oggi()] ||= {})[k] = true; fatto(); },
  mandaDiario: async () => {
    const t = ultimi(7).filter(d => diario(d).length).map(d => `${lunga(d)}\n${diario(d).map(x => `- ${x.ora ? x.ora + ' ' : ''}${PASTI[x.pasto]}: ${x.cosa}${x.dopo ? ` (dopo: ${DOPO[x.dopo].toLowerCase()})` : ''}`).join('\n')}`).join('\n\n'); if (!t) return avviso('Questa settimana non hai ancora segnato pasti');
    try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); avviso('Settimana copiata'); } } catch (x) { if (x.name !== 'AbortError') avviso('Non riesco a mandarla da qui'); }
  },
  togliPiano: () => { if (confirm('Togliere la dieta da questo telefono?')) { S.piano = null; fatto('Dieta tolta'); } },
  caricaPiano: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json'; i.onchange = async () => { try { prendiPiano(JSON.parse(await i.files[0].text())); fatto('Dieta caricata'); } catch { avviso('Questo file non è una dieta di NIS28'); } }; i.click(); }
};
function prendiPiano(o) {
  const l = x => Array.isArray(x) ? x.filter(y => typeof y === 'string') : []; if (o?.tipo !== 'piano-nis28' || !Array.isArray(o.sezioni)) throw Error('piano');
  S.piano = { titolo: String(o.titolo || ''), sezioni: o.sezioni.filter(x => Array.isArray(x) && Array.isArray(x[1])).map(x => [String(x[0]), l(x[1])]), no: l(o.no), integratori: (Array.isArray(o.integratori) ? o.integratori : []).filter(x => x?.nome).map(x => ({ nome: String(x.nome), dose: String(x.dose || ''), quando: String(x.quando || ''), ogni: x.ogni === 'settimana' ? 'settimana' : 'giorno' })) };
}
/* integratori: quelli settimanali restano segnati per sette giorni, cosi non si prendono due volte */
const chiaveInt = x => `${x.nome}|${x.quando}`;
const presoIl = x => (x.ogni === 'settimana' ? ultimi(7).reverse() : [oggi()]).find(d => S.presi[d]?.[chiaveInt(x)]);
const contaInt = () => { const L = S.piano?.integratori || [], n = L.filter(x => x.ogni !== 'settimana' || !presoIl(x) || presoIl(x) === oggi()); return [n.filter(presoIl).length, n.length]; };
function integratoriOggi() {
  const L = S.piano?.integratori || []; if (!L.length) return ''; const [a, b] = contaInt();
  return `<section class="pan" style="margin-top:20px"><div class="riga tra"><h3>Integratori di oggi</h3><span class="n">${a} di ${b}</span></div>${[...new Set(L.map(x => x.quando))].map(q => `<p class="fumo pic" style="margin-top:14px">${e(q)}</p>${L.map((x, i) => [x, i]).filter(([x]) => x.quando === q).map(([x, i]) => { const d = presoIl(x), s = x.ogni === 'settimana'; return `<div class="riga" style="padding:8px 0">${spunta(d, 'preso', i, `${x.nome}, ${q}`)}<span class="cresce"><b>${e(x.nome)}</b><br><span class="fumo pic">${e(x.dose)}${s ? `. Una volta a settimana${d ? `: presa ${d === oggi() ? 'oggi' : 'il ' + fmt(d, { day: 'numeric', month: 'long' })}, la prossima dal ${fmt(piu(d, 7), { day: 'numeric', month: 'long' })}` : ''}` : ''}</span></span></div>`; }).join('')}`).join('')}</section>`;
}
