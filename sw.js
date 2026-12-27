// Service Worker — حزمة PWA محلية (مسودة، لم تُنشر ولم تُختبر في متصفح)
// المشروع: whatsapp-chat-viewer | الكاش مُصدَّر: whatsapp-chat-viewer-pwa-v2-6b9993af
// الدمج: انسخ ملفات الحزمة إلى جذر المستودع بجوار index.html ثم سجّل sw.js (انظر install.js)
const CACHE = 'whatsapp-chat-viewer-pwa-v7-a1ddb3cf-a1';
const PREFIX = 'whatsapp-chat-viewer-';
function isOwnCache(k) { return k.startsWith(PREFIX) && k !== CACHE; }
const CORE = ["./", "./index.html", "./offline.html", "./manifest.json", "./icon.svg", "./install.js"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter(isOwnCache).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() => caches.match('./offline.html').then((r) => r || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
      return res;
    }).catch(() => hit))
  );
});


/* update: activate the new SW immediately so fixes reach installed clients */
self.addEventListener("install", function () { self.skipWaiting(); });
