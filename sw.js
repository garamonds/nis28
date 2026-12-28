// Rete prima, copia salvata se manca la connessione: l'app si apre anche in palestra senza campo.
const CACHE = 'nis28-v7';
const BASE = ['./', 'index.html', 'stile.css', 'app.js', 'cibo.js', 'frasi.js', 'mattina.js', 'gare.js', 'allenamenti.js', 'manifest.webmanifest', 'font/saira-500.woff2', 'font/saira-700.woff2',
  'icone/icona.svg', 'icone/icona-180.png', 'icone/icona-192.png', 'icone/biancoverde.png', 'icone/marocco.png', 'dati/frasi.json', 'dati/dieta.json', 'dati/catalogo.json', 'dati/gare.json', 'dati/risultati.json', 'dati/qualifica.json', 'dati/instagram.json'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('nis28-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const salvata = await c.match(e.request, { ignoreSearch: true });
    const rete = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!salvata) return rete;
    const attesa = new Promise(ok => setTimeout(() => ok(salvata), 2500));
    return Promise.race([rete.catch(() => salvata), attesa]);
  })());
});
