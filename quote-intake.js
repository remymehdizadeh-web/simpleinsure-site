(function () {
  "use strict";
  var d = document;
  var shortForm = d.getElementById("quote-form");
  var intake = d.getElementById("building-intake");
  var intakeForm = d.getElementById("building-intake-form");
  var openBtn = d.getElementById("open-building-intake");
  var closeBtn = d.getElementById("close-building-intake");
  var buildingChip = d.getElementById("gq-line-building");
  if (!shortForm || !intake || !intakeForm) return;

  var started = false;
  var buildingLines = {
    building: 1,
    "commercial-property": 1,
    landlord: 1,
    "real-estate": 1,
    "mixed-use": 1,
    multifamily: 1,
    condo: 1,
    vacant: 1
  };

  function params() {
    try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(); }
  }

  function fillAttr() {
    var q = params();
    var keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"];
    keys.forEach(function (key) {
      var el = intakeForm.querySelector('[name="' + key + '"]');
      if (!el) return;
      var val = (q.get(key) || "").slice(0, 180);
      if (!val) {
        try {
          var stored = JSON.parse(sessionStorage.getItem("si_utm") || "null");
          if (stored && stored[key]) val = String(stored[key]).slice(0, 180);
        } catch (e) {}
      }
      if (val) el.value = val;
    });
    try {
      var bag = {};
      keys.forEach(function (key) {
        var el = intakeForm.querySelector('[name="' + key + '"]');
        if (el && el.value) bag[key] = el.value;
      });
      if (Object.keys(bag).length) sessionStorage.setItem("si_utm", JSON.stringify(bag));
    } catch (e2) {}
  }

  function showIntake(on, moveFocus) {
    intake.hidden = !on;
    shortForm.hidden = on;
    if (openBtn) openBtn.hidden = on;
    if (on) {
      fillAttr();
      var heading = intakeForm.querySelector("[data-step]:not([hidden]) [data-step-heading]");
      if (heading && moveFocus) setTimeout(function () { heading.focus(); }, 20);
    } else if (openBtn && moveFocus) {
      openBtn.focus();
    }
  }

  function track(name, extra) {
    if (typeof gtag !== "function") return;
    var payload = extra || {};
    payload.form_page = location.pathname;
    payload.transport_type = "beacon";
    gtag("event", name, payload);
  }

  function currentStep() {
    var panes = intakeForm.querySelectorAll("[data-step]");
    for (var i = 0; i < panes.length; i++) {
      if (!panes[i].hidden) return Number(panes[i].getAttribute("data-step")) || 1;
    }
    return 1;
  }

  function field(name) {
    var el = intakeForm.querySelector('[name="' + name + '"]');
    if (!el) return "";
    if (el.type === "radio") {
      var checked = intakeForm.querySelector('[name="' + name + '"]:checked');
      return checked ? String(checked.value || "").trim() : "";
    }
    return String(el.value || "").trim();
  }

  fillAttr();

  var line = (params().get("line") || params().get("type") || params().get("intake") || "").toLowerCase();
  if (buildingLines[line] || line === "building") showIntake(true);

  if (openBtn) openBtn.addEventListener("click", function () { showIntake(true, true); });
  if (closeBtn) closeBtn.addEventListener("click", function () { showIntake(false, true); });
  if (buildingChip) {
    // Arrow keys select a radio just by passing over it, so only a deliberate pick swaps the form.
    var arrowed = false;
    var chips = buildingChip.closest("fieldset") || shortForm;
    chips.addEventListener("keydown", function (e) {
      arrowed = /^Arrow/.test(e.key);
      if (e.target === buildingChip && buildingChip.checked && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        showIntake(true, true);
      }
    });
    chips.addEventListener("pointerdown", function () { arrowed = false; });
    buildingChip.addEventListener("change", function () {
      if (buildingChip.checked && !arrowed) showIntake(true, true);
    });
  }

  intakeForm.addEventListener("focusin", function (e) {
    if (started || e.target.hasAttribute("data-step-heading")) return;
    started = true;
    track("form_start", { form_name: "building_intake" });
  });

  intakeForm.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest && e.target.closest("[data-next]");
    if (!btn) return;
    var before = currentStep();
    setTimeout(function () {
      var after = currentStep();
      if (after > before) track("form_step_complete", { form_name: "building_intake", step_number: before });
    }, 0);
  });

  intakeForm.addEventListener("submit", function () {
    if (currentStep() !== 5) return;
    var type = field("property_type") || "Commercial building";
    var address = field("address") || "Address pending";
    var borough = field("borough_county") || "NY";
    var eff = field("effective_date") || "TBD";
    intakeForm.setAttribute(
      "data-subject",
      "[Quote-Ready Web Lead] " + type + " - " + address + ", " + borough + " (Eff " + eff + ")"
    );
  }, true);
})();
