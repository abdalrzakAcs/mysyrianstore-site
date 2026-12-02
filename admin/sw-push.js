/* MyStore — إشعارات Web Push
   يُحمَّل داخل الـ Service Worker المولَّد (Workbox) عبر importScripts.
   - استقبال إشعارات Web Push وعرضها على الجهاز
   - التعامل مع النقر على الإشعار
   - عرض إشعارات بطلب من الصفحة (للعمل في الخلفية)
*/

/* ---------- مسار اللوحة ----------
   "/" عالنطاق المستقل (Netlify)، "/admin/" على دومين المتجر، "/mystore-admin-site/" على Pages.
   هالملف ثابت وما بيمرق على Vite، فكل رابط وأيقونة بينحسبو من نطاق الـ SW نفسو.
   (29 ت2: لوحة على www.mysyrianstore.com/admin — "/orders" كانت رح تفتح المتجر) */
const SCOPE_URL = new URL(self.registration.scope);
const SCOPE_PATH = SCOPE_URL.pathname; // بينتهي بـ "/"
const ICON = new URL("logo-192.png", SCOPE_URL).href;
function inScope(url) {
  try {
    const u = new URL(url, SCOPE_URL);
    if (u.origin !== SCOPE_URL.origin || u.pathname.indexOf(SCOPE_PATH) === 0) return u.href;
    // مسار مطلق من الخادم ("/orders") ← تحت مسار اللوحة ("/admin/orders")
    return new URL(u.pathname.replace(/^\/+/, "") + u.search + u.hash, SCOPE_URL).href;
  } catch {
    return SCOPE_URL.href;
  }
}

/* ---------- تنظيف كاش النسخة اليدوية القديمة (mystore-*-v2) ----------
   بس لما اللوحة مالكة الأصل كلو: تحت /admin/ هالأسماء هي كاش المتجر نفسو (sw.js تبع المتجر) */
self.addEventListener("activate", (event) => {
  if (SCOPE_PATH !== "/") return;
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => /^mystore-(shell|assets|fonts)-/.test(k))
          .map((k) => caches.delete(k))
      );
    })()
  );
});

/* ---------- إشعارات Web Push (عند تفعيل الخادم) ---------- */
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "طلب جديد";
  const options = {
    body: data.body || "وصلك طلب جديد",
    icon: ICON,
    badge: ICON,
    dir: "rtl",
    lang: "ar",
    tag: data.tag || "mystore-order",
    renotify: true,
    requireInteraction: true, // يضل ظاهر لحدّ ما تضغطه
    silent: false, // صوت النظام
    vibrate: [120, 60, 120, 60, 120],
    data: { url: inScope(data.url || "/orders") },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = inScope((event.notification.data && event.notification.data.url) || "/orders");
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      // بس نوافذ اللوحة: على دومين المتجر في تابات للمتجر من نفس الأصل
      for (const client of all.filter((c) => (c.url || "").indexOf(SCOPE_URL.href) === 0)) {
        if ("focus" in client) {
          try {
            if ("navigate" in client) await client.navigate(targetUrl);
          } catch {
            /* ignore */
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
    })()
  );
});

/* ---------- رسائل من الصفحة ---------- */
self.addEventListener("message", (event) => {
  const msg = event.data || {};
  if (msg.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
  if (msg.type === "SHOW_NOTIFICATION") {
    const title = msg.title || "طلب جديد";
    const options = msg.options || {};
    self.registration.showNotification(title, {
      icon: ICON,
      badge: ICON,
      dir: "rtl",
      lang: "ar",
      ...options,
    });
  }
});
