(function () {
  "use strict";
  // Application for working with Rola (rebuilt 2026-12-01, approved flow in the ReLearn podcast session).
  // Five screens. Routes:
  //   call with Rola = $150K+ (any format except "On my own", any timing; Rola 2026-12-03)
  //   call with Liv  = $150K+ who chose "On my own for now, with guided practices" (Rola 2026-12-23)
  //   Founders Group = under $150K who chose 1:1, group or either, any timing (Rola 2026-12-03): Founders Group call invite
  //                    (calendar OCjut..., Rola 2026-12-04), then Ground & Clear + Group Manifesting Live, then the Founders Group emails.
  //   own pace      = under $150K who chose "On my own" -> Ground & Clear + Group Manifesting Live
  // Every application: alert email to Rola + GHL "Coaching Applications" webhook with route and source tags.
  var CONFIG = {
    EMAIL_FUNCTION_URL: "https://zyonpiskcpoiwhkgxdjp.supabase.co/functions/v1/send-transactional-email",
    EVENTS_URL: "https://zyonpiskcpoiwhkgxdjp.supabase.co/rest/v1/quiz_events",
    PUBLIC_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5b25waXNrY3BvaXdoa2d4ZGpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg2NTM0MDgsImV4cCI6MjA4NDIyOTQwOH0.2AdGgTflahS0Y_jO66BmH4b8n5PwDp-0wtQPtFPh_BI",
    // GHL "Coaching Applications" workflow: saves the contact, Application Answers and tags.
    GHL_APPLY_WEBHOOK_URL: "https://services.leadconnectorhq.com/hooks/lEqWwjtkibEh35SiVbMP/webhook-trigger/633d54ae-a15e-4aad-8d4c-8012b2ca2626",
    // GHL "Group Manifesting - sign-ups" workflow. SEAT_TAGS sends the contact down its "book the seat" branch.
    // One-click booking only runs until SEAT_BOOKING_ENDS. After that the button opens /live/, so nobody is booked
    // into a past session. When a new date is added, update SEAT_TAGS and SEAT_BOOKING_ENDS together with site.js.
    GHL_SEAT_WEBHOOK_URL: "https://services.leadconnectorhq.com/hooks/lEqWwjtkibEh35SiVbMP/webhook-trigger/dc7d083d-9973-4ae2-9729-8179e7d9ff19",
    SEAT_TAGS: "manifesting-live,live-register-" + ([["2026-12-08T21:00:00+04:00","dec8"],["2026-12-29T21:00:00+04:00","dec29"],["2027-01-21T21:00:00+04:00","jan19"],["2027-02-02T21:00:00+04:00","feb2"]].filter(function (x) { return Date.now() < Date.parse(x[0]); })[0] || [0,"next"])[1], // next Group Manifesting session (Rola 2026-12-07)
    SEAT_BOOKING_ENDS: "2027-02-02T21:00:00+04:00",
    LIVE_URL: "/live/",
    PRIVATE_BOOKING_URL: "https://api.leadconnectorhq.com/widget/booking/T5FW8VnbAbvoi3C1zAuA",
    // $150K+ who chose "On my own ... guided practices" get Liv's calendar, not Rola's (Rola 2026-12-23).
    LIV_BOOKING_URL: "https://api.leadconnectorhq.com/widget/booking/g5iAYzRSxAPP5qpDPmKf",
    // Founders Group call = round-robin "Founders Call (Renas or Liv)" (77aDO..., 30 min), replacing
    // "Founders Call (Team Rola Diab)" (Rola 2026-12-13).
    // Under $150K come here; $150K+ go to Rola's Discovery Call (PRIVATE_BOOKING_URL).
    GROUP_BOOKING_URL: "https://api.leadconnectorhq.com/widget/booking/77aDOa6laOGj0KqpmsLO",
    GROUND_CLEAR_URL: "/products/ground-and-clear/"
  };

  // Local previews never send anything: posts are logged to the console instead.
  var DRY_RUN = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var sent = window.__applySent = [];

  var root = document.getElementById("apply");
  var params = new URLSearchParams(location.search);
  var utm = {
    utm_source: (params.get("utm_source") || "").slice(0, 60),
    utm_medium: (params.get("utm_medium") || "").slice(0, 60),
    utm_campaign: (params.get("utm_campaign") || "").slice(0, 60)
  };
  var source = "businessmanifesting.com" + (utm.utm_source ? " / " + utm.utm_source : "");

  function track(event) {
    if (DRY_RUN) { sent.push({ track: event }); return; }
    try {
      fetch(CONFIG.EVENTS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "apikey": CONFIG.PUBLIC_KEY, "Authorization": "Bearer " + CONFIG.PUBLIC_KEY, "Prefer": "return=minimal" },
        body: JSON.stringify({ event: event, source: source.slice(0, 100) }),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  var Q = [  // default set (1:1 coaching)
    { key: "contact", title: "First, where should Rola reach you?", type: "contact" },
    { key: "goals", title: "What are your top three challenges right now?", help: "Please share all three.", type: "goals" },
    { key: "win", title: "What one win would make this year feel like a success for you?", type: "text", ph: "e.g. Hire a leader so I can step out of operations" },
    { key: "revenue", title: "Your annual business revenue, or personal net worth if higher (USD)", opts: ["Under $150K", "$150K to $500K", "$500K to $1M", "$1M to $10M", "$10M to $50M", "$50M+"] },
    { key: "format", title: "How would you like to work with Rola?", opts: ["Privately, one to one", "In a group with other founders", "I'm open to either", "On my own for now, with guided practices"] },
    { key: "start", title: "If it's the right fit, when would you like to begin?", opts: ["Now", "Within 30 days", "In 1 to 3 months", "Later this year", "I'm exploring for now"] },
    { key: "heard", title: "How did you hear about Rola?", opts: ["Podcast", "YouTube", "Instagram", "LinkedIn", "Mindvalley", "Referral", "Website", "Google search", "Other"] }
  ];

  // Founders page "Book a call" (utm_source=founders) gets a longer qualifying set (Rola 2026-12-07).
  var FOUNDERS = utm.utm_source.toLowerCase() === "founders";
  if (FOUNDERS) Q = [
    { key: "contact", title: "First, where should we reach you?", type: "contact" },
    { key: "role", title: "What's your role?", opts: ["Founder / CEO", "Co-founder", "Executive", "Solo business owner", "Other"] },
    { key: "business", title: "What does your business do?", help: "One line is enough.", type: "text", ph: "e.g. B2B software for logistics companies" },
    { key: "years", title: "How long have you been in business?", opts: ["Under 1 year", "1 to 3 years", "3 to 10 years", "10+ years"] },
    { key: "team", title: "How big is your team?", opts: ["Just me", "2 to 10", "11 to 50", "50+"] },
    { key: "revenue", title: "Your annual business revenue (USD)", opts: ["Under $150K", "$150K to $500K", "$500K to $1M", "$1M to $10M", "$10M+"] },
    { key: "income", title: "Your personal annual income (USD)", opts: ["Under $100K", "$100K to $250K", "$250K to $500K", "$500K to $1M", "$1M+"] },
    { key: "goals", title: "What are your top three challenges right now?", help: "Please share all three.", type: "goals" },
    { key: "win", title: "What one win would make this year feel like a success for you?", type: "text", ph: "e.g. Hire a leader so I can step out of operations" },
    { key: "coached", title: "Have you invested in coaching before?", opts: ["No", "Yes, under $5K", "Yes, $5K to $20K", "Yes, $20K+"] },
    { key: "ready", title: "If it's the right fit, are you ready to invest $3,500 to $5,500 in the next 30 days?", opts: ["Yes", "I'd need to talk to my partner first", "Not right now"] },
    { key: "heard", title: "How did you hear about Rola?", opts: ["Podcast", "YouTube", "Instagram", "LinkedIn", "Mindvalley", "Referral", "Website", "Google search", "Other"] }
  ];

  var trapped = false; // the hidden "Website" field lives on screen 1, so remember it when that screen closes
  var v = { first_name: "", last_name: "", title: "", email: "", phone: "", goals: ["", "", ""], win: "", business: "" };
  // Someone who booked a call without applying gets an email linking here with ?booked=1 and their details.
  // They finish the application, keep their call, and get no route emails or second calendar (Rola 2026-12-02).
  var BOOKED = params.get("booked") === "1";
  ["first_name", "last_name", "email"].forEach(function (k) { var x = params.get(k); if (k === "email" && x) x = x.replace(/ /g, "+"); if (x && x.indexOf("{{") < 0) v[k] = x.trim().slice(0, k === "email" ? 120 : 60); });
  var step = 0;
  var shownAt = Date.now();

  function esc(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // Bot filter (same rules as before): hidden field, too fast, random-case names, dotted Gmail.
  function gibberish(text) {
    return String(text).split(/[^A-Za-z]+/).some(function (w) {
      return (w.slice(1).match(/[A-Z]/g) || []).length >= 3 && (w.match(/[a-z]/g) || []).length >= 3;
    });
  }
  function looksLikeBot() {
    if (trapped) return true;
    if (Date.now() - shownAt < 8000) return true;
    if (gibberish(v.first_name + " " + v.last_name)) return true;
    if (v.goals.filter(gibberish).length >= 2) return true;
    var parts = v.email.split("@");
    if (/^(gmail|googlemail)\.com$/.test(parts[1] || "") && (parts[0].match(/\./g) || []).length >= 3) return true;
    return false;
  }

  function top(pct) {
    return '<div class="q-top"><span class="mark">Business <span>Manifesting</span></span><span>' + (pct === null ? "" : Math.round(pct) + "%") + '</span></div>' +
      (pct === null ? "" : '<div class="bar"><i style="width:' + pct + '%"></i></div>');
  }

  function intro() {
    step = 0;
    root.innerHTML = '<div class="q-inner">' + top(null) +
      '<div class="hero-intro" style="margin-top:48px">' +
        '<p class="q-step">' + (FOUNDERS ? 'The Founders Group' : 'Apply to work with Rola') + '</p>' +
        '<h1>Make success <span class="gold">inevitable.</span></h1>' +
        '<p class="lede">' + Q.length + ' quick questions. If it\'s a fit, you\'ll book your call right away.</p>' +
        '<button class="go" id="start" type="button">Start</button>' +
        '<p class="small">Takes about ' + (FOUNDERS ? 4 : 3) + ' minutes.</p>' +
      '</div></div>';
    document.getElementById("start").onclick = function () { shownAt = Date.now(); step = 1; render(); track("apply_start"); };
  }

  function render(err) {
    var q = Q[step - 1];
    var pct = ((step - 1) / Q.length) * 100 + 4;
    var body = "";
    if (q.type === "contact") {
      body =
        '<div class="two"><label class="fld">First name<input id="first_name" autocomplete="given-name" maxlength="60" value="' + esc(v.first_name) + '"></label>' +
        '<label class="fld">Last name<input id="last_name" autocomplete="family-name" maxlength="60" value="' + esc(v.last_name) + '"></label></div>' +
        '<label class="fld">Title and company<input id="title" autocomplete="organization-title" maxlength="120" placeholder="e.g. Founder &amp; CEO, Atlas Group" value="' + esc(v.title) + '"></label>' +
        '<label class="fld">Email<input id="email" type="email" autocomplete="email" maxlength="255" value="' + esc(v.email) + '"></label>' +
        '<label class="fld">Phone<input id="phone" type="tel" autocomplete="tel" maxlength="40" value="' + esc(v.phone) + '"></label>' +
        '<div aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;"><label>Website<input id="website" type="text" tabindex="-1" autocomplete="off"></label></div>' +
        '<div class="nav-row"><button class="go" id="next" type="button">Continue</button></div>' +
        '<p class="small">Used only to reply to you. See our <a href="/privacy/" target="_blank" rel="noopener">Privacy Policy</a>.</p>';
    } else if (q.type === "goals") {
      body = [0, 1, 2].map(function (i) {
        return '<label class="fld">' + (i + 1) + '<input id="g' + i + '" maxlength="300" value="' + esc(v.goals[i]) + '"' + (i ? '' : ' placeholder="e.g. Every decision still runs through me"') + '></label>';
      }).join("") +
        '<div class="nav-row"><button class="back" id="back" type="button">Back</button><button class="go" id="next" type="button">Continue</button></div>';
    } else if (q.type === "text") {
      body = '<label class="fld">' + (q.key === "win" ? "Your one win" : "Your answer") + '<input id="txt" maxlength="300" placeholder="' + esc(q.ph || "") + '" value="' + esc(v[q.key]) + '"></label>' +
        '<div class="nav-row"><button class="back" id="back" type="button">Back</button><button class="go" id="next" type="button">Continue</button></div>';
    } else {
      body = q.opts.map(function (o, i) { return '<button class="choice' + (v[q.key] === o ? " on" : "") + '" type="button" data-i="' + i + '">' + esc(o) + '</button>'; }).join("") +
        '<div class="nav-row"><button class="back" id="back" type="button">Back</button></div>';
    }
    root.innerHTML = '<div class="q-inner">' + top(pct) +
      '<p class="q-step">Question ' + step + ' of ' + Q.length + '</p>' +
      '<h2 class="q-title">' + esc(q.title) + '</h2>' +
      (q.help ? '<p class="q-help">' + esc(q.help) + '</p>' : '<div style="height:16px"></div>') +
      body + '<p class="err" role="alert">' + esc(err || "") + '</p></div>';

    var back = document.getElementById("back");
    if (back) back.onclick = function () { step -= 1; if (step === 0) intro(); else render(); };
    Array.prototype.forEach.call(root.querySelectorAll(".choice"), function (b) {
      b.onclick = function () { v[q.key] = q.opts[+b.getAttribute("data-i")]; next(); };
    });
    var nx = document.getElementById("next");
    if (nx) nx.onclick = function () {
      if (q.type === "contact") {
        v.first_name = document.getElementById("first_name").value.trim().slice(0, 60);
        if (document.getElementById("website").value) trapped = true;
        v.last_name = document.getElementById("last_name").value.trim().slice(0, 60);
        v.title = document.getElementById("title").value.trim().slice(0, 120);
        v.email = document.getElementById("email").value.trim().toLowerCase().slice(0, 255);
        v.phone = document.getElementById("phone").value.trim().slice(0, 40);
        if (!v.first_name) return render("Please add your first name.");
        if (!v.last_name) return render("Please add your last name.");
        if (!v.title) return render("Please add your title and company.");
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return render("Please add a valid email.");
        if ((v.phone.match(/\d/g) || []).length < 7) return render("Please add your phone number, with your country code.");
      } else if (q.type === "text") {
        v[q.key] = document.getElementById("txt").value.trim().slice(0, 300);
        if (!v[q.key]) return render(q.key === "win" ? "Please share your one win." : "Please add a short answer.");
      } else {
        v.goals = [0, 1, 2].map(function (i) { return document.getElementById("g" + i).value.trim().slice(0, 300); });
        if (v.goals.filter(Boolean).length < 3) return render("Please share all three.");
      }
      next();
    };
    var firstInput = root.querySelector("input");
    if (firstInput && !err) firstInput.focus();
  }

  function next() { if (step < Q.length) { step += 1; render(); window.scrollTo(0, 0); } else { finish(); } }

  function decide() {
    var opts = function (k) { var q = Q.filter(function (q) { return q.key === k; })[0]; return q ? q.opts : []; };
    var rev = opts("revenue").indexOf(v.revenue), fmt = opts("format").indexOf(v.format), when = opts("start").indexOf(v.start);
    var qualified = rev >= 1; // $150K+ gets a call whatever the timing, "exploring" included (Rola 2026-12-03)
    if (qualified) return fmt === 3 ? "liv" : "private"; // "On my own" goes to Liv (Rola 2026-12-23)
    if (fmt === 3) return "own-pace"; // only "On my own"; anyone who asked to work with Rola goes to the group (Rola 2026-12-03)
    return "group";                                 // everyone else is invited to Founders Group (Founders call: Renas first, Rola if he is full)
  }

  function summary(route) {
    return [
      "APPLICATION from businessmanifesting.com",
      BOOKED ? "ALREADY BOOKED A CALL. The form alone would have routed them to:" : null,
      "ROUTE: " + (route === "liv" ? "Call with Liv (shown Liv's calendar). Wants: " + v.format : route === "private" ? "Call with Rola (shown the calendar)." + (v.format ? " Wants: " + v.format : "") : route === "group" ? "Founders Group (shown the Founders Group call calendar + Founders Group emails)" : "Own pace (Ground & Clear + Group Manifesting Live)"),
      "",
      "Title and company: " + v.title,
      FOUNDERS ? "FROM THE FOUNDERS PAGE" : null,
      FOUNDERS ? "Role: " + v.role : null,
      FOUNDERS ? "Business: " + v.business : null,
      FOUNDERS ? "In business: " + v.years : null,
      FOUNDERS ? "Team size: " + v.team : null,
      (FOUNDERS ? "Business revenue: " : "Revenue or net worth: ") + v.revenue,
      FOUNDERS ? "Personal income: " + v.income : null,
      FOUNDERS ? "Coaching invested before: " + v.coached : null,
      FOUNDERS ? "Ready to invest $3,500 to $5,500 in 30 days: " + v.ready : null,
      FOUNDERS ? null : "Wants to work: " + v.format,
      FOUNDERS ? null : "Wants to begin: " + v.start,
      "",
      "Top three challenges:",
      "1. " + v.goals[0], "2. " + v.goals[1], "3. " + v.goals[2],
      "",
      "One win this year: " + v.win,
      "Heard about Rola: " + v.heard,
      "",
      "Source: " + source + (utm.utm_campaign ? " / " + utm.utm_campaign : "")
    ].filter(function (l) { return l !== null; }).join("\n");
  }

  function post(url, payload, headers) {
    if (DRY_RUN) { sent.push({ url: url, payload: payload }); console.log("DRY RUN post", url, payload); return Promise.resolve(); }
    return fetch(url, { method: "POST", headers: headers || { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true }).catch(function () {});
  }

  function finish() {
    var route = decide();
    if (looksLikeBot()) { track("apply_blocked"); return result(route, true); }
    track("apply_submit"); track("apply_route_" + route);
    // "apply-group" is NOT used: it would fire the old "Application reply - group" waitlist email.
    var tags = BOOKED ? ["applied", "applied-after-booking"] : ["applied", route === "group" ? "apply-group-call" : "apply-" + route];
    if (route === "private" && !BOOKED) tags.push("apply-qualified");   // keeps the existing "Application reply - qualified" email
    if (utm.utm_source) tags.push("src-" + utm.utm_source.toLowerCase().replace(/[^a-z0-9-]/g, ""));
    var text = summary(route);
    var jobs = [
      post(CONFIG.EMAIL_FUNCTION_URL, {
        templateName: "application-submission",
        templateData: { name: v.first_name + " " + v.last_name, email: v.email, phone: v.phone, role: v.title, message: text }
      }, { "Content-Type": "application/json", "Authorization": "Bearer " + CONFIG.PUBLIC_KEY, "apikey": CONFIG.PUBLIC_KEY }),
      post(CONFIG.GHL_APPLY_WEBHOOK_URL, {
        first_name: v.first_name, last_name: v.last_name, email: v.email, phone: v.phone, title_company: v.title,
        qualified: BOOKED ? "booked" : route === "own-pace" ? "no" : route, route: BOOKED ? "booked" : route,
        revenue: v.revenue, format: v.format || "", start: v.start || "",
        role: v.role || "", business: v.business || "", years_in_business: v.years || "", team_size: v.team || "",
        personal_income: v.income || "", coaching_invested: v.coached || "", ready_to_invest: v.ready || "",
        goal_1: v.goals[0], goal_2: v.goals[1], goal_3: v.goals[2], one_win: v.win, heard_from: v.heard,
        application_summary: text, result_url: "",
        utm_source: utm.utm_source || "direct", utm_medium: utm.utm_medium, utm_campaign: utm.utm_campaign,
        tags: tags.join(",")
      })
    ];
    var btns = root.querySelectorAll("button");
    Array.prototype.forEach.call(btns, function (b) { b.disabled = true; });
    Promise.race([Promise.all(jobs), new Promise(function (r) { setTimeout(r, 4000); })]).then(function () { result(route, false); });
  }

  function result(route, isBot) {
    var name = esc(v.first_name);
    var html = top(100);
    if (BOOKED && !isBot) {
      html += '<p class="q-step">Application received</p>' +
        '<h2 class="q-title">Thank you, ' + name + '.</h2>' +
        '<p class="q-help">Your call is still booked. Rola will read your answers before you speak, so your time together goes straight to what you want to create.</p>' +
        '<p class="small">Your link to join is in your calendar confirmation. To move the time, simply reply to that email.</p>';
      root.innerHTML = '<div class="q-inner">' + html + '</div>'; window.scrollTo(0, 0); return;
    }
    if (route === "private") {
      html += '<p class="q-step">Application received</p>' +
        '<h2 class="q-title">You\'re a fit, ' + name + '.</h2>' +
        '<p class="q-help">Choose a time for your call with Rola. 30 minutes, by video. We&rsquo;ll look at what you want to create and the best way to work together.</p>' +
        '<div class="cal live"><iframe src="' + withYou(CONFIG.PRIVATE_BOOKING_URL) + '" title="Book your call with Rola" loading="lazy"></iframe></div>' +
        '<p class="small">Calendar not loading? <a href="' + withYou(CONFIG.PRIVATE_BOOKING_URL) + '" target="_blank" rel="noopener">Open it in a new tab</a>. If you don\'t book today, Rola will follow up by email.</p>';
    } else if (route === "liv") {
      html += '<p class="q-step">Application received</p>' +
        '<h2 class="q-title">You\'re a fit, ' + name + '.</h2>' +
        '<p class="q-help">Choose a time for your call with Liv, from Rola\'s team. 30 minutes, by video. You&rsquo;ll talk about what you want to create and the best way to begin.</p>' +
        '<div class="cal live"><iframe src="' + withYou(CONFIG.LIV_BOOKING_URL) + '" title="Book your call with Liv" loading="lazy"></iframe></div>' +
        '<p class="small">Calendar not loading? <a href="' + withYou(CONFIG.LIV_BOOKING_URL) + '" target="_blank" rel="noopener">Open it in a new tab</a>.</p>';
    } else {
      html += '<p class="q-step">Application received</p>' +
        '<h2 class="q-title">Thank you, ' + name + '.</h2>' +
        (route === "group"
          ? '<p class="q-help">You\'re invited to a short call about the Founders Group.</p>' +
            '<div class="card"><p class="eyebrow">Your invitation</p><h3>The Founders Group</h3><p>Twelve weeks of live coaching with Rola, with a small group of founders.</p><p>Choose a time for a 30-minute call with Rola\'s team to see if it\'s right for you.</p><a class="btn" id="group-call" href="' + withYou(CONFIG.GROUP_BOOKING_URL) + '" target="_blank" rel="noopener">Choose your time</a></div>' +
            '<p class="q-help">While you wait, here\'s a beautiful place to begin.</p>'
          : '<p class="q-help">Here\'s a beautiful place to begin, at your own pace.</p>') +
        '<div class="card"><p class="eyebrow">Begin today</p><h3>Ground &amp; Clear</h3><p>A 15-minute guided practice to ground your energy and clear the energy that may not be serving you.</p><a class="btn" href="' + CONFIG.GROUND_CLEAR_URL + '?utm_source=apply">See Ground &amp; Clear</a></div>' +
        '<div class="card"><p class="eyebrow">' + (route === "group" ? 'Also for you' : 'Your invitation') + '</p><h3>Group Manifesting Live</h3><p>Join Rola live, with your group, as she holds the vision with you.' + (route === "group" ? ' Rola will also share what\'s coming next for founders.' : '') + '</p>' + (seatOpen() ? '<button class="btn ghost" id="seat" type="button">Save my seat</button>' : '<a class="btn ghost" href="' + CONFIG.LIVE_URL + '?utm_source=apply">Save my seat</a>') + '<p id="seat-done" class="small" hidden>Your seat is saved for the next session. <a href="/live/seat/">See your Zoom link</a>. It is also on its way by email.</p></div>' +
        '<p class="small">You\'ll hear from Rola by email over the next few days. If your situation is different from what you shared, simply reply to that email. Rola reads every one.</p>';
    }
    root.innerHTML = '<div class="q-inner">' + html + '</div>';
    var gc = document.getElementById("group-call");
    if (gc) gc.onclick = function () { if (!isBot) track("apply_group_call"); };
    var seat = document.getElementById("seat");
    if (seat) seat.onclick = function () {
      seat.disabled = true;
      var done = function () { seat.hidden = true; document.getElementById("seat-done").hidden = false; };
      if (isBot) return done();
      track("apply_seat");
      post(CONFIG.GHL_SEAT_WEBHOOK_URL, { first_name: v.first_name, last_name: v.last_name, email: v.email, list: "live-register", utm_source: utm.utm_source || "apply", tags: CONFIG.SEAT_TAGS }).then(done);
    };
    window.scrollTo(0, 0);
  }

  // Pre-fills the booking form with what they already typed, so they only pick a time.
  function withYou(url) {
    return url + "?" + new URLSearchParams({ first_name: v.first_name, last_name: v.last_name, email: v.email, phone: v.phone }).toString();
  }
  function seatOpen() { return Date.now() < Date.parse(CONFIG.SEAT_BOOKING_ENDS); }

  track("apply_view");
  intro();
})();
