/* Keeps a copy of the app itself for offline use. Your entries are never stored here. */
const NAME = 'burgundy-journal-__VERSION__'
const FILES = [/* files */]

const find = (r, o) => caches.open(NAME).then(c => c.match(r, o)).then(hit => hit || caches.match(r, o))

self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()))
})
self.addEventListener('activate', e => {
  // The newest older copy is kept so a page that is still open can finish loading its parts.
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('burgundy-journal-') && k !== NAME).slice(0, -1).map(k => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).catch(() => find('./').then(r => r || Response.error())))
    return
  }
  e.respondWith(find(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); void caches.open(NAME).then(c => c.put(e.request, copy)) }
    return r
  })))
})
self.addEventListener('notificationclick', e => {
  e.notification.close()
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => (l[0] ? l[0].focus() : self.clients.openWindow('./'))))
})
