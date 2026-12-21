// si-track.js: GA4 tracking helpers for simpleinsure.co. Added Dec 16, 2026.
// 1) Records a GA4 phone_click event on real taps of tel: links. Reporting only:
//    it is not a key event and not a conversion. Phone taps are never counted as leads.
// 2) Records a GA4 form_submit event when site.js fires the Google Ads form conversion on a
//    form page. That happens only in the handoff case (the visitor opened the email or phone
//    fallback and the send then went through). The normal path records form_submit on
//    /thank-you/ in that page's own tag snippet.
// The hostname guard that keeps preview and local builds out of GA4 lives in each page's
// tag snippet, so no Google tag loads off www.simpleinsure.co or simpleinsure.co.
(function () {
  var d = document;
  var h = String(location.hostname || "").toLowerCase();
  if (h !== "www.simpleinsure.co" && h !== "simpleinsure.co") return;
  var FORM_CONVERSION = "AW-18528347675/PTnLCK3M2aodEJvMgINF";

  d.addEventListener("click", function (e) {
    if (!e.isTrusted) return;
    var link = e.target && e.target.closest && e.target.closest('a[href^="tel:"]');
    if (!link || typeof gtag !== "function") return;
    gtag("event", "phone_click", {
      link_url: link.getAttribute("href") || "",
      page_path: location.pathname,
      transport_type: "beacon"
    });
  }, true);

  var onThankYou = /^\/thank-you\/?$/.test(location.pathname);
  if (onThankYou || typeof window.gtag !== "function" || window.gtag.__siTrack) return;
  var orig = window.gtag;
  var wrapped = function () {
    try {
      var a = arguments;
      if (a[0] === "event" && a[1] === "conversion" && a[2] && a[2].send_to === FORM_CONVERSION) {
        orig.call(window, "event", "form_submit", {
          form_page: location.pathname,
          lead_path: "handoff",
          transport_type: "beacon"
        });
        orig.call(window, "event", "generate_lead", {
          form_page: location.pathname,
          lead_path: "handoff",
          transport_type: "beacon"
        });
      }
    } catch (err) {}
    return orig.apply(this, arguments);
  };
  wrapped.__siTrack = true;
  window.gtag = wrapped;
})();
