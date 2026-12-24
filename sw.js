const CACHE = 'yes-or-no-b65422a85a';
const FICHIERS = ['./', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
const ATTENTE = 2000;

addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FICHIERS.map(f => new Request(f, { cache: 'no-cache' })));
  await skipWaiting();
})()));

addEventListener('activate', e => e.waitUntil((async () => {
  for (const cle of await caches.keys()) if (cle.startsWith('yes-or-no-') && cle !== CACHE) await caches.delete(cle);
  await clients.claim();
})()));

async function ouvrir(e) {
  const cache = await caches.open(CACHE);
  const gardee = await cache.match('./');
  const fraiche = fetch('./', { cache: 'no-cache' }).then(async r => {
    if (!r.ok || r.redirected) throw new Error('page indisponible');
    await cache.put('./', r.clone());
    return r;
  });
  if (!gardee) return fraiche;
  e.waitUntil(fraiche.catch(() => {}));
  return Promise.race([fraiche.catch(() => gardee), new Promise(ok => setTimeout(ok, ATTENTE, gardee))]);
}

addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(registration.scope)) return;
  if (request.mode === 'navigate') e.respondWith(ouvrir(e));
  else e.respondWith(caches.match(request).then(r => r || fetch(request)));
});
