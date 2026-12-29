// Membuat situs tetap terbuka tanpa internet. Berkas ini diisi dan disalin ke dist/sw.js saat build.
const CACHE = 'raku-__VERSI__';
const FONTS = 'raku-huruf';
const FILES = __BERKAS__;
const WAIT = 4000;

// Versi baru menunggu sampai semua tab ditutup, supaya halaman yang sedang dipakai tidak kehilangan berkasnya.
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('raku-') && key !== CACHE && key !== FONTS) await caches.delete(key);
  await self.clients.claim();
})()));

// Halaman: ambil yang terbaru, lalu pakai simpanan bila internet mati atau terlalu lambat.
async function page(request) {
  const saved = await (await caches.open(CACHE)).match('./');
  const fresh = fetch(request).then(r => r.ok ? r : saved ?? r);
  if (!saved) return fresh;
  return Promise.race([fresh.catch(() => saved), new Promise(done => setTimeout(() => done(saved), WAIT))]);
}

const file = async request => (await caches.match(request, { ignoreSearch: true })) ?? fetch(request);

// Huruf dari Google Fonts disimpan setelah pertama kali dipakai.
async function font(request) {
  const cache = await caches.open(FONTS);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok || response.type === 'opaque') await cache.put(request, response.clone());
  return response;
}

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)) return e.respondWith(font(request));
  if (!url.href.startsWith(self.registration.scope)) return;
  e.respondWith(request.mode === 'navigate' ? page(request) : file(request));
});
