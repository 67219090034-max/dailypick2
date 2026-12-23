/* Daily Pick service worker: เปิดได้แม้ไม่มีอินเทอร์เน็ต
   - หน้าแอป (index.html): ลองโหลดใหม่จากเน็ตก่อน ถ้าไม่มีเน็ตใช้ของที่เก็บไว้ (ได้เวอร์ชันล่าสุดเสมอเมื่อออนไลน์)
   - ไฟล์อื่น (ไอคอน คำแปล ฟอนต์ โมเดลกล้อง รูปท่า): ใช้ของที่เก็บไว้ทันที แล้วอัปเดตเบื้องหลัง */
const SHELL = 'dailypick-shell-v6';
const RUNTIME = 'dailypick-runtime-v6';
const SHELL_FILES = ['./', './index.html', './style.css', './app.js', './manifest.webmanifest', './exercises-th.json',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => Promise.all(SHELL_FILES.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== SHELL && k !== RUNTIME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // คำขอแปลภาษาและบริการที่เปลี่ยนตลอด ไม่เก็บ
  if (url.hostname.includes('translate.googleapis.com')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      // เก็บเฉพาะหน้าแอปจริง ไม่เก็บหน้า 404 หรือหน้าล็อกอิน Wi-Fi ที่ถูก redirect มา
      if (res.ok && !res.redirected && res.type === 'basic' && /\/(index\.html)?$/.test(url.pathname)) { const copy = res.clone(); caches.open(SHELL).then(c => c.put('./index.html', copy)); }
      return res;
    })
      .catch(() => caches.match('./index.html').then(r => r || caches.match('./'))));
    return;
  }
  // โค้ดและหน้าตาแอป (app.js, style.css) เอาตัวใหม่จากเว็บก่อน ให้ตรงกับ index.html เสมอ ออฟไลน์ค่อยใช้สำเนา
  if (url.origin === self.location.origin && /\/(app\.js|style\.css)$/.test(url.pathname)) {
    e.respondWith(fetch(req).then(res => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(SHELL).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req)));
    return;
  }
  // ดูสำเนาที่อัปเดตล่าสุด (RUNTIME) ก่อน แล้วค่อยใช้สำเนาตอนติดตั้ง
  e.respondWith(caches.open(RUNTIME).then(c => c.match(req)).then(h => h || caches.match(req)).then(hit => {
    const net = fetch(req).then(res => {
      // ไม่เก็บคำตอบแบบ opaque เพราะดูไม่ได้ว่าสำเร็จไหม และกินพื้นที่มาก
      if (res && res.ok) { const copy = res.clone(); caches.open(RUNTIME).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
