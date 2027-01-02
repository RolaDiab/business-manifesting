// Waitlist forms. Each .signup block carries data-list ("summit", "circle", "live"...). Each signup:
// (1) GHL contact (below). No alert email to Rola for list signups: they are mailing list joins, not
//     applications (Rola 2026-12-11). The alert email is only a backup for a list with no GHL webhook.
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
      certification: "https://services.leadconnectorhq.com/hooks/lEqWwjtkibEh35SiVbMP/webhook-trigger/JCii2HvfuyKnglZYaxj4",
      "conviction-code": "https://services.leadconnectorhq.com/hooks/lEqWwjtkibEh35SiVbMP/webhook-trigger/JwCiLPwT6DBNWZeC9Oh8"
    },
    EMAIL_FUNCTION_URL: "https://zyonpiskcpoiwhkgxdjp.supabase.co/functions/v1/send-transactional-email",
    PUBLIC_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5b25waXNrY3BvaXdoa2d4ZGpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg2NTM0MDgsImV4cCI6MjA4NDIyOTQwOH0.2AdGgTflahS0Y_jO66BmH4b8n5PwDp-0wtQPtFPh_BI"
  };

  // Group Manifesting session schedule: each date takes registrations until its call ends (9 PM Dubai). Rola 2026-12-07. The January session moved from Jan 19 to Thu Jan 21 (Rola 2027-01-02); its tag stays live-register-jan19, the key the GHL flow triggers on.
  var GM_SESSIONS = [["2026-12-08T21:00:00+04:00", "dec8", "DEC 8"], ["2026-12-29T21:00:00+04:00", "dec29", "DEC 29"],
    ["2027-01-21T21:00:00+04:00", "jan19", "JAN 21", "aHR0cHM6Ly91czAyd2ViLnpvb20udXMvai84OTAwMjU1NzMyNj9wd2Q9bko4YlJEdm9zR2dGRU1iSUZ4RFQwR21acVZXTm9QLjE="],
    ["2027-02-02T21:00:00+04:00", "feb2", "FEB 2", "aHR0cHM6Ly91czAyd2ViLnpvb20udXMvai84MjQ1ODY4OTg0ND9wd2Q9VnplajlHcnIzYlprWnFSM2hXYzlZcVRnQThoMUYzLjE="]];
  var GM_NOW = GM_SESSIONS.filter(function (x) { return Date.now() < Date.parse(x[0]); })[0] || ["", "next", "NEXT"]; // no date set yet
  var GM_TAG = "live-register-" + GM_NOW[1];
  var GM_LABEL = GM_NOW[2];
  // The session's Zoom link, shown on the success screen so nobody depends on the email arriving (Rola 2026-12-31:
  // people had trouble getting in). Add it (base64) with each new date, matching the GHL flow's "Join on Zoom" link.
  var GM_ZOOM = GM_NOW[3] ? atob(GM_NOW[3]) : "";

  function showZoom(done) {
    function add(tag, text, style) {
      var el = document.createElement(tag);
      el.textContent = text;
      el.style.cssText = style;
      done.appendChild(el);
      return el;
    }
    var line = "color:#fff;max-width:520px;margin:16px auto 0;line-height:1.5;";
    add("p", "Here is your Zoom link. Save it now, so you have it on the day.", line);
    var btn = add("a", "Join on Zoom", "margin-top:16px;");
    btn.className = "btn btn-gold-cta"; btn.href = GM_ZOOM; btn.target = "_blank"; btn.rel = "noopener";
    var p = add("p", "", line + "word-break:break-all;font-size:14px;");
    var a = document.createElement("a");
    a.href = GM_ZOOM; a.textContent = GM_ZOOM; a.target = "_blank"; a.rel = "noopener";
    a.style.cssText = "color:#fff;text-decoration:underline;";
    p.appendChild(a);
    add("p", "Please keep your camera on for the whole session. It's how we connect as a group. If your camera is off, we'll have to remove you, and we'd much rather have you with us.", line);
  }

  // /live/seat/: the "Join on Zoom" buttons in emails land here and go straight on to the next session's Zoom
  // meeting (Rola 2027-01-01: "the link should be to directly come to Zoom"). The link stays on the page in case
  // the browser holds the redirect.
  var seatNow = document.getElementById("seat-now");
  if (seatNow) {
    var seatDate = document.getElementById("seat-date");
    if (GM_ZOOM) {
      seatDate.textContent = new Date(GM_NOW[0]).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "Asia/Dubai" });
      showZoom(seatNow);
      saveSeatThenGo();
    } else {
      seatDate.textContent = "Next date coming soon";
      seatDate.nextElementSibling.textContent = "Your link arrives by email as soon as the date is set.";
    }
  }

  // An email button can pass the reader's address as /live/seat/#e=their@email. Tapping it then saves their seat,
  // so the reminders reach them, before going on to Zoom. The address stays after the # (never sent to the web
  // server) and is taken out of the address bar at once. Without it, the page just goes to Zoom.
  function saveSeatThenGo() {
    var match = /(?:^#|&)e=([^&]*)/.exec(window.location.hash);
    var email = "";
    if (match) {
      try { email = decodeURIComponent(match[1]).trim(); } catch (e) {} // decodeURIComponent keeps "+" in addresses
      window.history.replaceState(null, "", location.pathname + location.search);
    }
    var gone = false;
    function go() { if (!gone) { gone = true; window.location.replace(GM_ZOOM); } }
    if (!/^[^\s@{}]+@[^\s@{}]+\.[^\s@{}]+$/.test(email)) { go(); return; }
    setTimeout(go, 2500); // never keep anyone from the meeting
    post(CONFIG.GHL_WEBHOOKS["live-register"], { "Content-Type": "application/json" },
      JSON.stringify({ email: email, list: "live-register", utm_source: "email-join", tags: "manifesting-live," + GM_TAG }), true)
      .then(go, go);
  }

  var params = new URLSearchParams(location.search);
  var source = params.get("utm_source") || (document.referrer ? new URL(document.referrer).hostname : "direct");

  // POST that resolves true only when the server answered 2xx. A blocked, failed or timed out request is false.
  function post(url, headers, body, keepalive) {
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl && setTimeout(function () { ctl.abort(); }, 8000);
    return fetch(url, { method: "POST", headers: headers, body: body, keepalive: keepalive, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(timer); return r.ok; }, function () { clearTimeout(timer); return false; });
  }

  function emailTeam(v, message) {
    return post(CONFIG.EMAIL_FUNCTION_URL,
      { "Content-Type": "application/json", "apikey": CONFIG.PUBLIC_KEY, "Authorization": "Bearer " + CONFIG.PUBLIC_KEY },
      JSON.stringify({
        templateName: "application-submission",
        templateData: { name: v.first_name + " " + v.last_name, email: v.email, phone: v.phone || "", role: "Not given", message: message }
      }), true);
  }

  // Resolves true only when the sign-up is confirmed received. Success is never shown otherwise (Rola 2026-12-29:
  // people saw "You're registered" and got nothing).
  function send(v, list, hook) {
    var what = (list === "live" ? "LIVE LIST" : list === "live-register" ? "GROUP MANIFESTING " + GM_LABEL + " REGISTRATION" : list.toUpperCase() + " WAITLIST") + " signup from businessmanifesting.com" + location.pathname + ". Source: " + source + ".";
    if (!hook) return emailTeam(v, what);
    var headers = { "Content-Type": "application/json" };
    var body = JSON.stringify({ first_name: v.first_name, last_name: v.last_name, email: v.email, phone: v.phone, list: list, utm_source: source, tags: list === "live" ? "manifesting-live" : list === "live-register" ? "manifesting-live," + GM_TAG : list + "-waitlist" });
    // Second try without keepalive, for browsers that refuse it.
    return post(hook, headers, body, true)
      .then(function (ok) { return ok || post(hook, headers, body, false); })
      .then(function (ok) {
        // Backup copy of a sign-up that did not save, so it can be added by hand and sent its link.
        if (!ok) emailTeam(v, "SIGN-UP DID NOT SAVE. Add this person and send their link. " + what);
        return ok;
      });
  }

  function showProblem(errorEl, list) {
    var seat = list === "live-register";
    errorEl.textContent = (seat ? "Your seat isn't saved yet." : "Your sign-up isn't saved yet.") + " Please tap the button again. Still stuck? Email ";
    var a = document.createElement("a");
    a.href = "mailto:support@roladiab.com"; a.textContent = "support@roladiab.com";
    a.style.color = "inherit"; a.style.textDecoration = "underline";
    errorEl.appendChild(a);
    errorEl.appendChild(document.createTextNode(seat ? " and we'll send your link." : " and we'll add you."));
  }

  // Bot filter. Flagged signups are not sent and never see the success screen.
  var loadedAt = Date.now();
  function looksLikeBot(v, form) {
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
    // A meaningless name and ignore flags, so autofill and password managers leave it empty.
    trap.type = "text"; trap.name = "bm_hp"; trap.tabIndex = -1; trap.autocomplete = "off";
    trap.setAttribute("data-1p-ignore", ""); trap.setAttribute("data-lpignore", "true"); trap.setAttribute("data-bwignore", "");
    trap.setAttribute("aria-hidden", "true");
    trap.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0;";
    form.appendChild(trap);
    var trapped = false;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = { first_name: form.first_name.value.trim(), last_name: form.last_name.value.trim(), email: form.email.value.trim(), phone: form.phone ? form.phone.value.trim().slice(0, 40) : "" };
      errorEl.textContent = "";
      if (!v.first_name) { errorEl.textContent = "Please add your first name."; return; }
      if (!v.last_name) { errorEl.textContent = "Please add your last name."; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) { errorEl.textContent = "Please add a valid email."; return; }
      // Phone is required on any form that can lead to a call with the team (Rola 2026-12-14). Lists without a phone box skip this.
      if (form.phone && (v.phone.match(/\d/g) || []).length < 7) { errorEl.textContent = "Please add your phone number, with your country code."; return; }
      if (!form.consent.checked) { errorEl.textContent = "Please tick the box so we can send you updates."; return; }

      // Hidden trap filled: stop once and empty it, so a person whose browser filled it gets through on the next tap.
      if (trap.value) {
        trap.value = "";
        if (!trapped) { trapped = true; showProblem(errorEl, list); return; }
      }
      if (looksLikeBot(v, form)) { showProblem(errorEl, list); return; }

      var btn = form.querySelector("button");
      var label = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Saving your spot...";
      send(v, list, hook).then(function (ok) {
        if (!ok) { btn.disabled = false; btn.textContent = label; showProblem(errorEl, list); return; }
        block.querySelector(".done-name").textContent = v.first_name;
        form.hidden = true;
        var done = block.querySelector(".done");
        done.hidden = false;
        if ((list === "live-register" || list === "live") && GM_ZOOM) showZoom(done);
      });
    });
  });
})();
