/* Service worker: เก็บเฉพาะตัวหน้าเว็บ/ไอคอนไว้เปิดเร็วและเปิดได้แม้สัญญาณอ่อน — ข้อมูลรายงานดึงจากเซิร์ฟเวอร์สดทุกครั้ง */
const V = 'dwr-v4';
const SHELL = ['./', 'index.html', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;          // API (script.google.com) และฟอนต์ ไม่แตะ
  if (r.mode === 'navigate') {                                            // หน้าเว็บ: เอาของใหม่ก่อน ถ้าออฟไลน์ใช้ของเก็บไว้
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put('index.html', cp)); return res; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })));
});
