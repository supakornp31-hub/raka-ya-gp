// ทำให้แอปเปิดได้แม้ไม่มีเน็ต: หน้าแอปใช้ของในเครื่องก่อน ข้อมูลราคาดึงใหม่ก่อน ถ้าไม่มีเน็ตใช้ชุดล่าสุดที่เก็บไว้
const V = 'raka-20261222062434';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/logo.png', 'qrcode.js', 'data.json', 'cat.json', 'img.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  if (r.url.includes('version.json')) return;   // เช็คเวอร์ชันต้องถามเซิร์ฟเวอร์ทุกครั้ง ไม่เก็บลงแคช
  const u = new URL(r.url), fresh = u.origin === location.origin && /\.(json|html)$|\/$/.test(u.pathname);
  const put = res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; };
  e.respondWith(fresh
    ? fetch(r).then(put).catch(() => caches.match(r, { ignoreSearch: true }))
    : caches.match(r).then(hit => hit || fetch(r).then(put)));
});
