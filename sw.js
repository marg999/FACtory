// Permet de jouer sans connexion après une première partie en ligne.
const CACHE = 'factory-1';
const BASE = ['./', 'index.html', 'accueil.jpg', 'manifest.json', 'icone-192.png', 'icone-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('factory-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const ici = new URL(e.request.url).origin === location.origin;
  const garder = r => { if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return r; };
  // Les fichiers du jeu : d'abord la dernière version en ligne. Les bibliothèques et polices : d'abord la copie gardée.
  e.respondWith(ici
    ? fetch(e.request).then(garder).catch(() => caches.match(e.request, { ignoreSearch: true }))
    : caches.match(e.request).then(r => r || fetch(e.request).then(garder)));
});
