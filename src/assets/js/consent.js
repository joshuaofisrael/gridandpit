/* Grid and Pit cookie banner for Google Analytics (Consent Mode v2).
   Conservative default: the Google tag is downloaded only after Accept.
   Reject, no choice, withdraw, and Sec-GPC: 1 do not load gtag.js.
   Choice is kept in localStorage. data-consent-open reopens the banner.
   page_location is stripped of query strings before GA config. */
(function () {
  var KEY = "mtm-analytics-consent";
  function read() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
  }
  function gpcDenied() {
    try {
      if (typeof navigator !== "undefined" && navigator.globalPrivacyControl === true) return true;
    } catch (e) {}
    return false;
  }
  function gtagSafe() {
    if (typeof window.gtag === "function") window.gtag.apply(null, arguments);
  }
  function cleanPageLocation() {
    try {
      return location.origin + location.pathname;
    } catch (e) {
      return undefined;
    }
  }
  function loadGa() {
    if (window.__gpGaLoaded) return;
    var id = window.__gpGaId;
    if (!id) return;
    window.__gpGaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("set", "ads_data_redaction", true);
    window.gtag("set", "url_passthrough", false);
    window.gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    var cfg = {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      anonymize_ip: true
    };
    var pageLocation = cleanPageLocation();
    if (pageLocation) cfg.page_location = pageLocation;
    window.gtag("config", id, cfg);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(s);
  }
  function clearGaCookies() {
    var host = location.hostname.replace(/^www\./, "");
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (name === "_ga" || name.indexOf("_ga_") === 0) {
        ["", "; domain=." + host, "; domain=" + host].forEach(function (d) {
          document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
        });
      }
    });
  }
  function close() {
    var el = document.getElementById("mtm-consent");
    if (el) el.parentNode.removeChild(el);
  }
  function choose(v) {
    if (v === "granted" && gpcDenied()) v = "denied";
    save(v);
    if (v === "granted") loadGa();
    else {
      gtagSafe("consent", "update", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
      });
      clearGaCookies();
      window.__gpGaLoaded = false;
    }
    close();
  }
  function show(focus) {
    if (document.getElementById("mtm-consent")) return;
    var box = document.createElement("div");
    box.id = "mtm-consent";
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", "Cookie choices");
    box.innerHTML =
      '<div class="in"><p>We use Google Analytics cookies to count visits, only if you accept. ' +
      'The Google script loads only after Accept. Reject is equally available. ' +
      'A Global Privacy Control (GPC) signal is treated as Reject. ' +
      '<a href="/privacy/#google-analytics">Privacy Policy</a></p>' +
      '<div class="b"><button type="button" class="acc">Accept</button>' +
      '<button type="button" class="rej">Reject</button></div></div>';
    box.querySelector(".acc").addEventListener("click", function () { choose("granted"); });
    box.querySelector(".rej").addEventListener("click", function () { choose("denied"); });
    document.body.appendChild(box);
    if (focus) box.querySelector(focus === "reject" ? ".rej" : ".acc").focus();
  }
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-consent-open]") : null;
    if (t) { e.preventDefault(); show(true); }
  });
  function init() {
    if (gpcDenied()) {
      save("denied");
      clearGaCookies();
      return;
    }
    var v = read();
    if (v === "granted") loadGa();
    else if (v !== "denied") show(false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
