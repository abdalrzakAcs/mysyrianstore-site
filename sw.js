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
 * - (1 ك1 2026، بلاغ فؤاد «بتضل عالسبلاش») الغلاف المحفوظ بينحفظ بس مع ملفات JS/CSS تبعو،
 *   فإذا انخدم من الكاش على نت عالق بيشتغل التطبيق كامل بدل ما يستنى ملفات ما بتوصل.
 *   وإذا السيرفر رجّع 5xx (متل «usage exceeded» تبع Netlify) ومعنا غلاف: منخدم الغلاف،
 *   لأن البيانات جاية من Supabase مباشرة والمتجر بيشتغل بلا الاستضافة.
 */
const VERSION = "v5-202612012324";
const SHELL_CACHE = "mystore-shell-" + VERSION;
const ASSET_CACHE = "mystore-assets-" + VERSION;
const IMG_CACHE = "mystore-img-" + VERSION;
const IMG_LIMIT = 260;
const SHELL_KEY = "/__spa_shell__";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    fetch("/")
      .then(function (res) {
        // مهلة قبل جلب الأصول: الصفحة المفتوحة عم تجيبهن هلق، فبعدها بيجو من كاش المتصفح بلا تحميل تاني
        if (res && res.ok && isHtml(res)) return cacheShellWithAssets(res, 10000);
      })
      .catch(function () {})
  );
});

/** ملفات البناء اللي بيطلبها الغلاف (assets/ بأسماء hash) */
function shellAssets(html) {
  const out = [];
  const re = /(?:src|href)="(\/assets\/[^"]+)"/g;
  let m;
  while ((m = re.exec(html))) if (out.indexOf(m[1]) === -1) out.push(m[1]);
  return out;
}

/**
 * حفظ الغلاف مع أصولو، أو ولا شي: غلاف بلا ملفاتو بيعلّق الزبون عالسبلاش.
 * waitMs: مهلة قبل فحص الناقص (بالتنقل العادي الصفحة بتجيب الملفات بنفسها وبتنخزّن).
 */
function cacheShellWithAssets(res, waitMs) {
  return res
    .text()
    .then(function (html) {
      const urls = shellAssets(html);
      if (!urls.length) return;
      return new Promise(function (r) {
        setTimeout(r, waitMs || 0);
      })
        .then(function () {
          return caches.open(ASSET_CACHE);
        })
        .then(function (cache) {
          return Promise.all(
            urls.map(function (u) {
              return cache.match(u).then(function (hit) {
                if (hit) return true;
                return fetch(u)
                  .then(function (r) {
                    if (!r || !r.ok || isHtml(r)) return false;
                    return cache.put(u, r).then(function () {
                      return true;
                    });
                  })
                  .catch(function () {
                    return false;
                  });
              });
            })
          );
        })
        .then(function (oks) {
          if (oks.indexOf(false) !== -1) return; // ناقص ملف ← منخلّي الغلاف القديم (أو ولا غلاف)
          return caches.open(SHELL_CACHE).then(function (cache) {
            return cache.put(
              SHELL_KEY,
              new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=UTF-8" } })
            );
          });
        });
    })
    .catch(function () {});
}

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
 * - السيرفر رجّع 5xx ومعنا غلاف: الغلاف (البيانات من Supabase، فالمتجر بيشتغل).
 * - bg(p): شغل الخلفية (حفظ الغلاف مع أصولو) لحتى يضل الـ SW صاحي لحد ما يخلص.
 */
function networkFirstNav(request, bg) {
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
        // نحدّث الغلاف حتى لو سبقنا بالمهلة (نسخة أحدث للزيارة القادمة) — بس مع ملفاتو
        if (res && res.ok && isHtml(res)) {
          bg(cacheShellWithAssets(res.clone(), 15000));
        } else bg(Promise.resolve());
        if (res && res.status >= 500 && !fresh) {
          shell().then(function (hit) {
            finish(hit ? hit.clone() : res);
          });
          return;
        }
        finish(res);
      })
      .catch(function () {
        if (timer) clearTimeout(timer);
        bg(Promise.resolve());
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
      let release;
      const alive = new Promise(function (r) {
        release = r;
        setTimeout(r, 90000); // سقف أمان
      });
      event.waitUntil(alive);
      event.respondWith(
        networkFirstNav(req, function (p) {
          p.then(release, release);
        })
      );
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
