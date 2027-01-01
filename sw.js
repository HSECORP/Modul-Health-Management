// Menyimpan aplikasi di HP agar bisa dibuka tanpa sinyal. Naikkan VERSI setiap update.
const VERSI = 'sims-health-0.10.0-dev';
const BERKAS = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => Promise.allSettled(BERKAS.map(f => c.add(f)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith('sims-health-') && n !== VERSI).map(n => caches.delete(n))))
  .then(() => self.clients.claim())));
// jaringan dulu (agar update cepat masuk), jika lambat/tidak ada pakai simpanan
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSI);
    const simpanan = await c.match(e.request, { ignoreSearch: true });
    const jaringan = fetch(e.request).then(r => { if (r.ok && !u.search) c.put(e.request, r.clone()); return r; });
    if (!simpanan) return jaringan;
    return Promise.race([jaringan.then(r => r.ok ? r : simpanan).catch(() => simpanan),
      new Promise(ok => setTimeout(() => ok(simpanan), 3000))]);
  })());
});
