/* حشوات صغيرة للأجهزة القديمة (Chrome 61-75 / iOS 12) — تُحمَّل قبل التطبيق */
(function () {
  // globalThis (Chrome < 71) — supabase-js يحتاجه
  if (typeof window.globalThis === "undefined") {
    window.globalThis = window;
  }
  // Promise.allSettled (Chrome < 76)
  if (typeof Promise !== "undefined" && !Promise.allSettled) {
    Promise.allSettled = function (promises) {
      return Promise.all(
        Array.prototype.map.call(promises, function (p) {
          return Promise.resolve(p).then(
            function (value) {
              return { status: "fulfilled", value: value };
            },
            function (reason) {
              return { status: "rejected", reason: reason };
            }
          );
        })
      );
    };
  }
})();
