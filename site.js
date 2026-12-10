// Waitlist forms. Each .signup block carries data-list ("summit", "circle", "live"...). Each signup:
// (1) lead alert email to Rola via the convictioncode.com email system (Lovable Cloud),
// (2) GHL, only for lists that have their own webhook in GHL_WEBHOOKS (or a data-webhook on the block).
//     Lists without an entry send nothing to GHL, so one list never flows into another list's workflow.
(function () {
  var CONFIG = {
    GHL_WEBHOOKS: {
      live: "https://services.leadconnectorhq.com/hooks/lEqWwjtkibEh35SiVbMP/webhook-trigger/dc7d083d-9973-4ae2-9729-8179e7d9ff19",
      // Same GHL workflow ("Group Manifesting - sign-ups"). The live-register-dec8 tag sends the contact down the
      // "book the seat" branch: GHL books the Dec 8 session, which sends the confirmation and reminders. 2026-12-01.
      "live-register": "https://services.leadconnectorhq.com/hooks/lEqWwjtkibEh35SiVbMP/webhook-trigger/dc7d083d-9973-4ae2-9729-8179e7d9ff19",
      // GHL workflows "Summit / Certification / Conviction Code Waitlist (website)": create the contact
      // and tag it summit-waitlist, certification-waitlist or conviction-code-waitlist. Added 2026-11-24.
      summit: "https://services.leadconnectorhq.com/hooks/lEqWwjtkibEh35SiVbMP/webhook-trigger/IiSaMJXdkUMH7yfxpHHC",
      certification: "https://services.leadconnectorhq.com/hooks/lEqWwjtkibEh35SiVbMP/webhook-trigger/r9iv16c7F3WiXc5kL03S",
      "conviction-code": "https://services.leadconnectorhq.com/hooks/lEqWwjtkibEh35SiVbMP/webhook-trigger/JwCiLPwT6DBNWZeC9Oh8"
    },
    EMAIL_FUNCTION_URL: "https://zyonpiskcpoiwhkgxdjp.supabase.co/functions/v1/send-transactional-email",
    PUBLIC_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5b25waXNrY3BvaXdoa2d4ZGpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg2NTM0MDgsImV4cCI6MjA4NDIyOTQwOH0.2AdGgTflahS0Y_jO66BmH4b8n5PwDp-0wtQPtFPh_BI"
  };

  // Group Manifesting session schedule: each date takes registrations until its call ends (9 PM Dubai). Rola 2026-12-07.
  var GM_SESSIONS = [["2026-12-08T21:00:00+04:00", "dec8", "DEC 8"], ["2026-12-29T21:00:00+04:00", "dec29", "DEC 29"],
    ["2027-01-12T21:00:00+04:00", "jan12", "JAN 12"], ["2027-02-02T21:00:00+04:00", "feb2", "FEB 2"]];
  var GM_NOW = GM_SESSIONS.filter(function (x) { return Date.now() < Date.parse(x[0]); })[0] || ["", "next", "NEXT"]; // no date set yet
  var GM_TAG = "live-register-" + GM_NOW[1];
  var GM_LABEL = GM_NOW[2];

  var params = new URLSearchParams(location.search);
  var source = params.get("utm_source") || (document.referrer ? new URL(document.referrer).hostname : "direct");

  // Loose phone check: 7 to 15 digits, optional leading +, common separators.
  function validPhone(p) {
    if (!p || !/^\+?[\d\s().-]+$/.test(p)) return false;
    var d = p.replace(/\D/g, "").length;
    return d >= 7 && d <= 15;
  }

  function send(v, list, hook) {
    var jobs = [];
    jobs.push(fetch(CONFIG.EMAIL_FUNCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": CONFIG.PUBLIC_KEY, "Authorization": "Bearer " + CONFIG.PUBLIC_KEY },
      body: JSON.stringify({
        templateName: "application-submission",
        templateData: {
          name: v.first_name + " " + v.last_name, email: v.email, phone: v.phone, role: "Not given",
          message: (list === "live" ? "LIVE LIST" : list === "live-register" ? "GROUP MANIFESTING " + GM_LABEL + " REGISTRATION" : list.toUpperCase() + " WAITLIST") + " signup from businessmanifesting.com" + location.pathname + ". Source: " + source + "."
        }
      }),
      keepalive: true
    }).catch(function () {}));

    if (hook) {
      jobs.push(fetch(hook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ first_name: v.first_name, last_name: v.last_name, email: v.email, phone: v.phone, sms_consent: v.sms_consent ? "yes" : "no", list: list, utm_source: source, tags: list === "live" ? "manifesting-live" : list === "live-register" ? "manifesting-live," + GM_TAG : list + "-waitlist" }),
        keepalive: true
      }).catch(function () {}));
    }
    return Promise.race([Promise.all(jobs), new Promise(function (r) { setTimeout(r, 4000); })]);
  }

  // Bot filter. Flagged signups still see the success screen, but nothing is sent.
  var loadedAt = Date.now();
  function looksLikeBot(v, form) {
    if (form.website && form.website.value) return true;                 // hidden trap field filled
    if (Date.now() - loadedAt < 3000) return true;                        // submitted inhumanly fast
    // Split on anything but letters, so "O'Brien-LeBlanc" is checked as O, Brien, LeBlanc.
    // Random case mix only: "McDonald" and ALL-CAPS names pass, "OaVUampAcyq" does not.
    var names = (v.first_name + " " + v.last_name).split(/[^A-Za-z]+/);
    if (names.some(function (w) { return (w.slice(1).match(/[A-Z]/g) || []).length >= 3 && (w.match(/[a-z]/g) || []).length >= 3; })) return true;
    var parts = v.email.toLowerCase().split("@");
    if (/^(gmail|googlemail)\.com$/.test(parts[1]) && (parts[0].match(/\./g) || []).length >= 3) return true; // "si.z.i.q.eyu76@gmail.com"
    return false;
  }

  Array.prototype.forEach.call(document.querySelectorAll(".signup"), function (block) {
    var form = block.querySelector("form");
    var errorEl = block.querySelector(".error");
    var list = block.getAttribute("data-list");
    var hook = block.getAttribute("data-webhook") || CONFIG.GHL_WEBHOOKS[list] || "";

    var trap = document.createElement("input");
    trap.type = "text"; trap.name = "website"; trap.tabIndex = -1; trap.autocomplete = "off";
    trap.setAttribute("aria-hidden", "true");
    trap.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0;";
    form.appendChild(trap);

    // Mobile number (required on every signup, Rola 2026-12-10) and an optional SMS consent box.
    // Added here so every .signup form on the site gets them without editing each page.
    if (!form.phone) {
      var phone = document.createElement("input");
      phone.name = "phone"; phone.type = "tel"; phone.placeholder = "Mobile number";
      phone.autocomplete = "tel"; phone.inputMode = "tel"; phone.maxLength = 30; phone.required = true;
      phone.setAttribute("aria-label", "Mobile number");
      form.email.insertAdjacentElement("afterend", phone);
      form.querySelector(".line").classList.add("has-phone");
    }
    if (!form.sms_consent) {
      var sms = document.createElement("label");
      sms.className = "consent";
      sms.innerHTML = '<input name="sms_consent" type="checkbox"> Optional: text me reminders about calls and events I book with Rola Diab. Message frequency varies. Msg and data rates may apply. Reply STOP to opt out, HELP for help.';
      form.consent.closest("label").insertAdjacentElement("afterend", sms);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = { first_name: form.first_name.value.trim(), last_name: form.last_name.value.trim(), email: form.email.value.trim(), phone: form.phone.value.trim().slice(0, 30), sms_consent: form.sms_consent.checked };
      errorEl.textContent = "";
      if (!v.first_name) { errorEl.textContent = "Please add your first name."; return; }
      if (!v.last_name) { errorEl.textContent = "Please add your last name."; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) { errorEl.textContent = "Please add a valid email."; return; }
      if (!validPhone(v.phone)) { errorEl.textContent = "Please add your mobile number, with your country code."; return; }
      if (!form.consent.checked) { errorEl.textContent = "Please tick the box so we can send you updates."; return; }

      var btn = form.querySelector("button");
      btn.disabled = true;
      btn.textContent = "Saving your spot...";
      (looksLikeBot(v, form) ? Promise.resolve() : send(v, list, hook)).then(function () {
        block.querySelector(".done-name").textContent = v.first_name;
        form.hidden = true;
        block.querySelector(".done").hidden = false;
      });
    });
  });
})();
