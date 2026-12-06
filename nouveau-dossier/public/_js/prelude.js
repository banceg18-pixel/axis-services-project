// Local environment for the original site scripts.
window.lang = window.lang || "fr";
window.ajax_url = "/wp-admin/admin-ajax.php";
window.dataLayer = window.dataLayer || [];
// The cookie banner service is not loaded locally; keep its API callable.
window.CookieScript = window.CookieScript || { instance: { show: function () {} } };

// Links that point outside the "Vendre" section are kept for the visuals but do nothing.
document.addEventListener(
  "click",
  function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[data-off]");
    if (a) e.preventDefault();
  },
  true
);
