// Nur die App-Dateien, nie die Spardaten (die liegen in localStorage und IndexedDB).
// Netz zuerst (höchstens 3 Sekunden), sonst aus dem Speicher: So läuft das Sparheft auch offline.
const CACHE = 'sparheft-1';
const DATEIEN = ['./', 'stil.css', 'app.js', 'daten.js', 'inhalte.js', 'grandstander.woff2', 'manifest.json', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('sparheft-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const alt = () => caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true, ignoreVary: true }));
  const netz = fetch(e.request);
  e.respondWith(
    Promise.race([netz, new Promise((_, nein) => setTimeout(nein, 3000))])
      .then((r) => (r.ok ? r : alt().then((a) => a || r)))
      .catch(() => alt().then((a) => a || netz)),
  );
});
