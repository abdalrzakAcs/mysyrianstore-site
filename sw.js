/* Service Worker — تسريع الزيارات المتكررة على النت الضعيف.
 * - أصول البناء (assets/ بأسماء hash) والخطوط: cache-first (لا تتغير أبداً)
 *   مع رفض تخزين أي استجابة HTML (حماية من تسميم الكاش).
 * - صور المنتجات: cache-first مع سقف عدد — نخزّن الاستجابات السليمة (200) فقط.
 *   <Img> يطلب صور Supabase بـ crossorigin فتكون الحالة مقروءة؛ الاستجابات
 *   المبهمة (opaque) لا تُخزَّن أبداً حتى لا يعلق خطأ 429/5xx عند الزبون.
 * - تنقلات صفحات الـ SPA فقط (بدون /download و/privacy و/delete-account):
 *   network-first بمهلة، وإلا آخر نسخة محفوظة من الغلاف (وإن لم يوجد غلاف
 *   ننتظر الشبكة بدل صفحة خطأ).
 * - لا نلمس طلبات REST/RPC إطلاقاً (البيانات الحية لها كاش خاص بالتطبيق).
 * - VERSION تُختم تلقائياً بتاريخ البناء عند التغليف (tools/package-upload.sh)
 *   فتُحذف أصول النسخ القديمة وأي صورة مخزّنة سابقاً بعد كل نشر.
 */
const VERSION = "v5-202611301703";
const SHELL_CACHE = "mystore-shell-" + VERSION;
const ASSET_CACHE = "mystore-assets-" + VERSION;
const IMG_CACHE = "mystore-img-" + VERSION;
const IMG_LIMIT = 260;
const SHELL_KEY = "/__spa_shell__";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      return fetch("/")
        .then(function (res) {
          if (res && res.ok && isHtml(res)) return cache.put(SHELL_KEY, res);
        })
        .catch(function () {});
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys
            .filter(function (k) {
              return k.indexOf("mystore-") === 0 && k.indexOf(VERSION) === -1;
            })
            .map(function (k) {
              return caches.delete(k);
            })
        );
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

function isHtml(res) {
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  return ct.indexOf("text/html") !== -1;
}

function trimCache(name, limit) {
  return caches
    .open(name)
    .then(function (cache) {
      return cache.keys().then(function (keys) {
        if (keys.length <= limit) return;
        let p = Promise.resolve();
        for (let i = 0; i < keys.length - limit; i++) {
          const key = keys[i];
          p = p.then(function () {
            return cache.delete(key);
          });
        }
        return p;
      });
    })
    .catch(function () {});
}

/** أصول نفس الأصل: نخزّن فقط الاستجابات السليمة غير الـ HTML */
function cacheFirstAsset(request) {
  return caches.open(ASSET_CACHE).then(function (cache) {
    return cache.match(request).then(function (hit) {
      if (hit) return hit;
      return fetch(request).then(function (res) {
        if (res && res.ok && !isHtml(res)) {
          const copy = res.clone();
          cache.put(request, copy).catch(function () {});
        }
        return res;
      });
    });
  });
}

/** صور عبر النطاقات: نخزّن الناجحة فقط (المبهمة قد تكون 429/خطأ مخفي) */
function cacheFirstImage(request) {
  return caches.open(IMG_CACHE).then(function (cache) {
    return cache.match(request).then(function (hit) {
      // نسخة مبهمة لا تصلح لطلب CORS (كانت تُخزَّن قبل v5) — نتجاهلها
      if (hit && !(hit.type === "opaque" && request.mode === "cors")) return hit;
      return fetch(request).then(function (res) {
        if (res && res.ok && res.type !== "opaque") {
          const copy = res.clone();
          cache.put(request, copy).then(function () {
            return trimCache(IMG_CACHE, IMG_LIMIT);
          }).catch(function () {});
        }
        return res;
      });
    });
  });
}

/**
 * تنقلات SPA: الشبكة أولاً بمهلة 8 ثوان، وإلا آخر غلاف محفوظ.
 * - انتهاء المهلة بلا غلاف محفوظ: نكمل انتظار الشبكة (لا صفحة خطأ للمتصفح).
 * - فشل الشبكة فعلياً بلا غلاف: عندها فقط Response.error (أوفلاين).
 * - صفحة تطلب ?fresh=… (استرداد بعد نشر جديد): شبكة فقط بلا غلاف قديم.
 */
function networkFirstNav(request) {
  const fresh = new URL(request.url).searchParams.has("fresh");
  return new Promise(function (resolve) {
    let done = false;
    const finish = function (res) {
      if (!done) {
        done = true;
        resolve(res);
      }
    };
    const shell = function () {
      return caches
        .open(SHELL_CACHE)
        .then(function (cache) {
          return cache.match(SHELL_KEY);
        })
        .catch(function () {
          return undefined;
        });
    };
    const timer = fresh
      ? null
      : setTimeout(function () {
          if (done) return;
          shell().then(function (hit) {
            if (hit) finish(hit.clone());
            // لا غلاف محفوظ: لا نفعل شيئاً — الشبكة ستُنهي الطلب بنفسها
          });
        }, 8000);
    fetch(request)
      .then(function (res) {
        if (timer) clearTimeout(timer);
        // نحدّث الغلاف حتى لو سبقنا بالمهلة (نسخة أحدث للزيارة القادمة)
        if (res && res.ok && isHtml(res)) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then(function (cache) {
            cache.put(SHELL_KEY, copy).catch(function () {});
          });
        }
        finish(res);
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        if (fresh) {
          finish(Response.error());
          return;
        }
        shell().then(function (hit) {
          finish(hit ? hit.clone() : Response.error());
        });
      });
  });
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // تنقلات صفحات الـ SPA — الصفحات الثابتة المستقلة (/download، /privacy،
  // /delete-account، robots/sitemap) ولوحة الإدارة /admin (إلها SW لحالها) لا نتدخل فيها (الغلاف القديم ليس بديلاً عنها)
  if (req.mode === "navigate") {
    if (
      url.origin === self.location.origin &&
      url.pathname.indexOf("/download") !== 0 &&
      url.pathname.indexOf("/privacy") !== 0 &&
      url.pathname.indexOf("/delete-account") !== 0 &&
      url.pathname.indexOf("/admin") !== 0 &&
      url.pathname.indexOf(".") === -1
    ) {
      event.respondWith(networkFirstNav(req));
    }
    return;
  }

  // أصول البناء والخطوط والشعار — نفس الأصل
  if (url.origin === self.location.origin) {
    if (
      url.pathname.indexOf("/assets/") === 0 ||
      url.pathname.indexOf("/fonts/") === 0 ||
      url.pathname === "/logo.png" ||
      url.pathname === "/logo-192.png"
    ) {
      event.respondWith(cacheFirstAsset(req));
    }
    return;
  }

  // صور Supabase المحوّلة/الأصلية — cache-first بسقف
  if (
    url.hostname.indexOf("supabase.co") !== -1 &&
    (url.pathname.indexOf("/storage/v1/render/image/") === 0 ||
      url.pathname.indexOf("/storage/v1/object/public/") === 0)
  ) {
    event.respondWith(cacheFirstImage(req));
  }
});
