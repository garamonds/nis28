'use strict';
/* Alimentazione: orari calcolati sugli allenamenti, idee da scegliere, lista della spesa. Niente calorie, niente peso. */
const EVITA = { carne: 'Carne', pesce: 'Pesce', latte: 'Latticini', uova: 'Uova', glutine: 'Glutine', noci: 'Frutta secca', legumi: 'Legumi' };
/* [nome, contiene, spesa] */
const PIATTI = {
  colazione: [
    ['Yogurt greco, avena, frutti di bosco e miele', 'latte glutine', 'yogurt greco,avena,frutti di bosco,miele'],
    ['Pane tostato, uova strapazzate e un\'arancia', 'glutine uova', 'pane,uova,arance'],
    ['Porridge con banana e mandorle', 'latte glutine noci', 'avena,latte,banane,mandorle'],
    ['Msemen con miele, yogurt e frutta', 'glutine latte', 'msemen,miele,yogurt,frutta di stagione'],
    ['Pane, ricotta, marmellata e una pera', 'glutine latte', 'pane,ricotta,marmellata,pere'],
    ['Gallette di riso, hummus e un kiwi', 'legumi', 'gallette di riso,hummus,kiwi'],
    ['Gallette di riso, marmellata, uova sode e frutta', 'uova', 'gallette di riso,marmellata,uova,frutta di stagione'],
    ['Budino di riso con bevanda vegetale e banana', '', 'riso,bevanda vegetale,banane']],
  pranzo: [
    ['Pasta al pomodoro, tonno e insalata', 'glutine pesce', 'pasta,passata di pomodoro,tonno,insalata'],
    ['Riso basmati, pollo e zucchine', 'carne', 'riso basmati,petto di pollo,zucchine'],
    ['Cuscus con ceci e verdure', 'glutine legumi', 'cuscus,ceci,carote,zucchine'],
    ['Piadina con bresaola, squacquerone e rucola, più frutta', 'glutine carne latte', 'piadine,bresaola,squacquerone,rucola,frutta di stagione'],
    ['Farro con feta, pomodorini e cetrioli', 'glutine latte', 'farro,feta,pomodorini,cetrioli'],
    ['Riso con salmone e avocado', 'pesce', 'riso,salmone,avocado'],
    ['Patate, uova e fagiolini', 'uova', 'patate,uova,fagiolini'],
    ['Pasta di riso con verdure e tofu', 'legumi', 'pasta di riso,verdure miste,tofu'],
    ['Riso con zucca, olive e semi', '', 'riso,zucca,olive,semi di zucca']],
  prima: [
    ['Una banana', '', 'banane'], ['Pane e miele', 'glutine', 'pane,miele'], ['Datteri e qualche galletta', '', 'datteri,gallette di riso'],
    ['Pane e marmellata', 'glutine', 'pane,marmellata'], ['Barretta di avena', 'glutine', 'barrette di avena'], ['Gallette di riso e miele', '', 'gallette di riso,miele']],
  dopo: [
    ['Yogurt da bere e una banana', 'latte', 'yogurt da bere,banane'], ['Latte e cacao con pane', 'latte glutine', 'latte,cacao,pane'],
    ['Panino con tacchino', 'glutine carne', 'pane,fesa di tacchino'], ['Frullato di frutta e yogurt greco', 'latte', 'yogurt greco,frutta di stagione'],
    ['Panino con hummus', 'glutine legumi', 'pane,hummus'], ['Gallette, uova sode e frutta', 'uova', 'gallette di riso,uova,frutta di stagione'],
    ['Frullato di banana e bevanda vegetale, con gallette', '', 'banane,bevanda vegetale,gallette di riso']],
  merenda: [
    ['Frutta secca e un frutto', 'noci', 'frutta secca,frutta di stagione'], ['Yogurt e miele', 'latte', 'yogurt,miele'],
    ['Pane e olio con pomodoro', 'glutine', 'pane,olio extravergine,pomodorini'], ['Hummus e carote', 'legumi', 'hummus,carote'],
    ['Tè alla menta, datteri e un frutto', '', 'tè verde,menta,datteri,frutta di stagione']],
  cena: [
    ['Salmone al forno, patate e broccoli', 'pesce', 'salmone,patate,broccoli'],
    ['Tajine di pollo con limone e olive, più pane', 'carne glutine', 'cosce di pollo,limoni,olive,pane'],
    ['Harira con pane', 'legumi glutine', 'lenticchie,ceci,passata di pomodoro,sedano,pane'],
    ['Frittata di verdure, pane e insalata', 'uova glutine', 'uova,verdure miste,pane,insalata'],
    ['Orata, riso e spinaci', 'pesce', 'orata,riso,spinaci'],
    ['Polpette di manzo, purè e carote', 'carne latte uova', 'macinato di manzo,patate,latte,uova,carote'],
    ['Pasta e fagioli con verdure', 'glutine legumi', 'pasta,fagioli,verdure miste'],
    ['Tacchino, polenta e verdure al forno', 'carne', 'fesa di tacchino,polenta,verdure miste'],
    ['Riso, tofu e verdure saltate', 'legumi', 'riso,tofu,verdure miste'],
    ['Polenta con funghi e verdure al forno', '', 'polenta,funghi,verdure miste']],
  garaPasto: [
    ['Riso in bianco, olio e pollo', 'carne', 'riso,olio extravergine,petto di pollo'], ['Pasta al pomodoro leggera e tacchino', 'glutine carne', 'pasta,passata di pomodoro,fesa di tacchino'],
    ['Pane, miele e yogurt', 'glutine latte', 'pane,miele,yogurt'], ['Riso, olio e una patata lessa', '', 'riso,olio extravergine,patate']],
  garaFra: [['Sorsi d\'acqua e mezza banana', '', 'banane'], ['Sorsi d\'acqua e un dattero', '', 'datteri'], ['Sorsi d\'acqua e una galletta', '', 'gallette di riso']]
};
const CIBOTIPO = {
  allenamento: ['Giorno di allenamento', 'Energia prima, proteine dopo. Il pasto grande sta lontano dagli attrezzi.'],
  riposo: ['Giorno di riposo', 'Oggi il corpo costruisce: mangia con regolarità, non di meno.'],
  gara: ['Giorno di gara', 'Niente di nuovo: solo cose già provate in allenamento.']
};
const BORSA = ['Borraccia piena', 'Due banane o datteri', 'Gallette o pane e miele', 'Panino per il dopo', 'Tovagliolo e sacchetto'];
const inMin = x => { const [h, m] = x.split(':').map(Number); return h * 60 + m; };
const inOra = n => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(Math.round(n) % 60).padStart(2, '0')}`;

/* pasti del giorno: [posto, etichetta, ora] */
function pasti(d) {
  const g = miaGara(d)[0], T = eventi(d).filter(x => x.tipo === 'allenamento' && x.ora).map(x => { const a = inMin(x.ora), f = x.fine ? inMin(x.fine) : a + 180; return [a, f > a ? f : a + 180]; }).sort((a, b) => a[0] - b[0]);
  if (g) {
    const o = g.ora ? inMin(g.ora) : null, t = n => o == null ? null : Math.max(0, o + n);
    return ['gara', [['garaPasto', 'Tre ore prima', t(-180)], ['prima', 'Un\'ora prima', t(-60)], ['garaFra', 'Fra un attrezzo e l\'altro', null], ['dopo', 'Appena finito', null], ['cena', 'Cena', 1200]]];
  }
  if (!T.length) return [eventi(d).some(x => x.tipo === 'allenamento') ? 'allenamento' : 'riposo', [['colazione', 'Colazione', 510], ['pranzo', 'Pranzo', 780], ['merenda', 'Merenda', 990], ['cena', 'Cena', 1200]]];
  const m = T.filter(x => x[0] < 780), p = T.filter(x => x[0] >= 780), R = [];
  const fm = m.length ? Math.max(...m.map(x => x[1])) : 0;
  R.push(['colazione', 'Colazione', m.length ? Math.max(360, m[0][0] - 120) : 480]);
  const pr = m.length ? Math.max(750, fm + 45) : Math.max(720, Math.min(810, p[0][0] - 180));
  if (m.length && pr - fm > 75) R.push(['dopo', 'Appena finito', fm + 20]);
  R.push(['pranzo', 'Pranzo', pr]);
  if (p.length) {
    const fp = Math.max(...p.map(x => x[1]));
    if (p[0][0] - 60 >= pr + 90) R.push(['prima', 'Un\'ora prima', p[0][0] - 60]);
    const ce = Math.min(1350, Math.max(1170, fp + 75)); if (ce - fp > 45) R.push(['dopo', 'Appena finito', fp + 15]); R.push(['cena', 'Cena', ce]);
  } else R.push(['merenda', 'Merenda', Math.max(990, pr + 150)], ['cena', 'Cena', 1200]);
  return ['allenamento', R];
}
/* i piatti senza tag nei pasti principali sono poveri di proteine: servono solo se resta poca scelta */
const scelte = k => { const L = PIATTI[k].filter(p => !S.evita.some(x => p[1].split(' ').includes(x))), P = L.filter(p => p[1]); return ['colazione', 'pranzo', 'dopo', 'cena'].includes(k) && P.length > 1 ? P : L; };
function piatto(d, k) {
  const L = scelte(k), n = S.menu[d]?.[k], sc = L.find(p => p[0] === n); if (sc) return sc;
  const g = Math.max(0, fra('2025-12-29', d)), sett = Math.floor(g / 7), gs = g % 7;
  /* colazioni e spuntini: due idee a settimana, cosi la spesa resta corta. Pranzo e cena: quattro */
  return L[(['pranzo', 'cena'].includes(k) ? sett * 4 + gs % 4 : sett * 2 + gs % 2) % L.length];
}
const settimanaCibo = () => Array.from({ length: 7 }, (_, i) => piu(oggi(), i));
function spesa() {
  const m = {}; settimanaCibo().forEach(d => pasti(d)[1].forEach(([k]) => piatto(d, k)[2].split(',').forEach(x => { m[x] = (m[x] || 0) + 1; })));
  return Object.entries(m).sort((a, b) => a[0].localeCompare(b[0], 'it'));
}
function prossimoPasto() {
  const t = oggi(), o = new Date(), n = o.getHours() * 60 + o.getMinutes(), x = pasti(t)[1].find(p => p[2] != null && p[2] >= n - 20);
  return x && { nome: x[1], ora: inOra(x[2]), cosa: piatto(t, x[0])[0] };
}
function vCibo() {
  const G = settimanaCibo(); if (!G.includes(U.pasto)) U.pasto = oggi();
  let h = `<header class="testa"><h1>Alimentazione</h1></header>${seg('cibo', { giorno: 'Pasti', spesa: 'Spesa', guida: 'Gara e viaggi' })}`;
  if (U.cibo === 'giorno') {
    const d = U.pasto, [tp, P] = pasti(d), c = CIBOTIPO[tp], pros = d === oggi() && P.findIndex(p => p[2] != null && p[2] >= new Date().getHours() * 60 + new Date().getMinutes() - 20);
    h += `<div class="chips scorri" style="margin-top:16px">${G.map((x, i) => `<button class="chip" aria-pressed="${x === d}" data-a="pasto" data-v="${x}">${i === 0 ? 'Oggi' : i === 1 ? 'Domani' : GIORNI[dt(x).getDay()] + ' ' + dt(x).getDate()}</button>`).join('')}</div>
    <h2 style="margin-top:24px">${c[0]}</h2><p class="fumo">${c[1]}</p><ol class="pasti">${P.map(([k, n, o], i) => `<li class="${pros === i ? 'ora' : ''}"><span class="n">${o == null ? '–' : inOra(o)}</span><div class="cresce"><p class="fumo pic">${n}</p><h3>${e(piatto(d, k)[0])}</h3></div>${scelte(k).length > 1 ? lk('cambiaPasto', 'Cambia', d + '|' + k) : ''}</li>`).join('')}</ol>
    <section class="pan"><div class="riga tra"><div><h3>Acqua di oggi</h3><p class="fumo pic">Un bicchiere a ogni pasto, sorsi durante l'allenamento.</p></div><span class="grosso" aria-label="${S.acqua[oggi()] || 0} bicchieri">${S.acqua[oggi()] || 0}</span></div><div class="bottoni">${bt('acquaMeno', 'Togli', '', 'sec')}${bt('acqua', 'Aggiungi un bicchiere')}</div></section>
    ${capo('Cosa non mangi')}<div class="chips">${Object.entries(EVITA).map(([k, t]) => `<button class="chip" aria-pressed="${S.evita.includes(k)}" data-a="evita" data-v="${k}">${t}</button>`).join('')}</div><p class="fumo pic" style="margin-top:10px">Tocca quello che eviti: sparisce dalle idee e dalla spesa. Se hai un'allergia, controlla sempre le etichette.</p>
    <p class="nota" style="margin-top:22px">Sono idee generali: falle confermare a chi segue la tua alimentazione. Le porzioni le decide la tua fame, e nei giorni duri è normale averne di più.</p>`;
  } else if (U.cibo === 'spesa') {
    const L = spesa(), si = S.spesa.si, n = L.filter(x => !si[x[0]]).length + S.spesa.mie.filter(x => !x.si).length;
    const r = (ok, v, t, q) => `<li class="riga" style="padding:11px 0">${spunta(ok, 'compra', v, t)}<span class="cresce" style="${ok ? 'text-decoration:line-through;color:var(--fumo)' : ''}">${e(ini(t))}</span>${q > 1 ? `<span class="fumo pic">${q} volte</span>` : ''}</li>`;
    h += `<div class="capo"><h2>${n ? `${n} cose da prendere` : 'Spesa finita'}</h2>${lk('mandaSpesa', 'Manda')}</div><p class="fumo pic">Nasce dai pasti dei prossimi sette giorni. Se cambi un piatto, cambia anche qui.</p>
    <div class="bottoni">${bt('miaSpesa', ic('piu') + 'Aggiungi', '', 'sec')}${bt('spesaNuova', 'Ricomincia', '', 'sec')}</div><ul class="lista" style="margin-top:10px">${S.spesa.mie.map(x => r(x.si, 'm|' + x.id, x.t, 1)).join('')}${L.map(([x, q]) => r(si[x], 'l|' + x, x, q)).join('')}</ul>`;
  } else {
    h += `<h2>Borsa della gara</h2><ul class="lista">${BORSA.map((x, i) => `<li class="riga" style="padding:12px 0">${spunta(S.lista.borsa?.[i], 'borsa', i, x)}<span>${x}</span></li>`).join('')}</ul>${lk('borsaVuota', 'Svuota la borsa')}
    <h2>La settimana della gara</h2><ul class="lista">${[['Sette giorni prima', 'Prova in allenamento lo stesso pasto e lo stesso spuntino che userai in gara.'], ['Il giorno prima', 'Pasti semplici e regolari, un po\' più di pasta, riso o pane. Meno fibre e meno piccante.'], ['La mattina', 'Se l\'ansia chiude lo stomaco, vanno bene cose liquide: frullato, yogurt da bere.'], ['Dopo', 'Mangia entro un\'ora, anche se è andata storta.']].map(x => `<li style="padding:13px 0"><h3>${x[0]}</h3><p class="fumo pic">${x[1]}</p></li>`).join('')}</ul>
    <h2>In viaggio</h2><ul class="lista">${[['Acqua', 'Dove non sei sicura, solo bottiglie sigillate. Niente ghiaccio, anche per lavarti i denti usa la bottiglia.'], ['Cibo', 'Cotto e servito caldo. Frutta che sbucci tu. Evita insalate crude e buffet tiepidi.'], ['Valigia', 'Porta da casa gallette, barrette e quello che mangi prima di gareggiare.'], ['Fuso orario', 'Mangia agli orari del posto già dal primo giorno.']].map(x => `<li style="padding:13px 0"><h3>${x[0]}</h3><p class="fumo pic">${x[1]}</p></li>`).join('')}</ul>
    <h2>Integratori e farmaci</h2><p class="nota">Prima di prendere qualsiasi cosa, anche da banco o “naturale”, chiedi al medico della squadra. In gara rispondi tu di quello che ti trovano ai controlli antidoping, e gli integratori possono essere contaminati.</p>`;
  }
  return h;
}
const AZIONI_CIBO = {
  pasto: v => { U.pasto = v; disegna(); },
  cambiaPasto: v => { const [d, k] = v.split('|'), c = piatto(d, k)[0]; foglio('Scegli', `<ul class="lista">${scelte(k).map(p => `<li><button class="voce" data-a="scegliPasto" data-v="${e(v + '|' + p[0])}"><span class="cresce"><h3>${e(p[0])}</h3></span>${p[0] === c ? ic('si') : ''}</button></li>`).join('')}</ul>`); },
  scegliPasto: v => { const [d, k, n] = v.split('|'); (S.menu[d] ||= {})[k] = n; for (const x in S.menu) if (x < piu(oggi(), -30)) delete S.menu[x]; chiudi(); fatto('Cambiato, anche nella spesa'); },
  evita: v => { S.evita = S.evita.includes(v) ? S.evita.filter(x => x !== v) : [...S.evita, v]; fatto(); },
  acquaMeno: () => { S.acqua[oggi()] = Math.max(0, (S.acqua[oggi()] || 0) - 1); fatto(); },
  compra: v => { const t = v.slice(0, 1), k = v.slice(2); if (t === 'm') { const x = S.spesa.mie.find(y => y.id === k); x.si = !x.si; } else if (S.spesa.si[k]) delete S.spesa.si[k]; else S.spesa.si[k] = true; fatto(); },
  miaSpesa: () => modulo('Aggiungi alla spesa', [['t', 'Che cosa', 'text', '', { r: 1 }]], v => { S.spesa.mie.push({ id: nid(), t: v.t, si: false }); return 'Aggiunto'; }),
  spesaNuova: () => { S.spesa = { si: {}, mie: S.spesa.mie.filter(x => !x.si) }; fatto('Lista nuova'); },
  mandaSpesa: async () => { const t = 'Spesa\n' + [...S.spesa.mie.filter(x => !x.si).map(x => x.t), ...spesa().map(x => x[0]).filter(x => !S.spesa.si[x])].map(x => '- ' + x).join('\n'); try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); avviso('Lista copiata'); } } catch (x) { if (x.name !== 'AbortError') avviso('Non riesco a mandarla da qui'); } },
  borsa: v => { (S.lista.borsa ||= {})[v] = !S.lista.borsa[v]; fatto(); }, borsaVuota: () => { delete S.lista.borsa; fatto(); }
};
