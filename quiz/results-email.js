/* Quiz results email, sent by GoHighLevel from rola@roladiab.com.
   The quiz builds the finished HTML here and posts it to the GHL webhook as
   results_html / results_subject; the GHL email step only prints those two fields.
   Same content as the old Lovable "quiz-results" template. One sentence per paragraph. */
(function () {
  var SITE = "https://businessmanifesting.com";
  var NAVY = "#12335C", TEXT_NAVY = "#0F2544", GOLD = "#F2C75C", GOLD_TEXT = "#9A7B35";
  var INK = "#1D1D1F", MUTED = "#6E6E73", LINE = "#D2D2D7", SOFT = "#F5F5F7";
  var FONT = "Inter,-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif";
  var HEAD = "Archivo,Inter,-apple-system,'Helvetica Neue',Arial,sans-serif";

  var INSIGHTS = {
    Intention: ["A goal tells your brain what. An if-then plan tells it when. Across 94 studies, people who wrote \"If it's 9am Monday, then I open the proposal\" followed through far more often than people who only set the goal.",
      "Turn the goal you keep circling into one sentence: \"If [time and place], then I [first ten-minute action].\""],
    Identity: ["Brain-imaging research found we think about our future self the way we think about a stranger, and nobody sacrifices for a stranger. That's why \"someday\" goals slide.",
      "Write three present-tense lines as the you of one year from now. Read them before your first meeting each morning."],
    Meaning: ["Fundraising callers who spent five minutes with one student their work had helped raised 171% more money a month later. Meaning isn't a feeling you summon. It comes from contact with the person the work is for.",
      "Before the task you keep avoiding, write the name of one real person it helps."],
    Practice: ["New habits took a median of 66 days to feel automatic, not 21, and missing a single day didn't set anyone back. One missed day doesn't reset you. The story you tell about it does.",
      "Attach one practice to something you already do every day, and adopt one rule: never miss twice."],
    Alignment: ["Traders who were better at sensing their own heartbeat made more money and lasted longer in the job. That pull in your gut before a yes isn't weakness. It's information.",
      "Before your next yes, take 30 seconds. Notice where it feels tight, and name the belief sitting under it."],
    Communication: ["People who coached themselves by their own name before a stressful speech felt less anxious and were rated as giving better speeches. Talking to yourself by name lets you coach yourself like a friend.",
      "Before your next hard conversation, give yourself three sentences of advice that start with your own name."],
    Trust: ["Before high-pressure tasks, people who said \"I am excited\" performed better than people who said \"I am calm.\" You can't calm a racing heart on command, but you can decide in advance what it means.",
      "Pick your phrase now and the exact moment you'll use it this week."]
  };

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function sentences(s) { return s.split(/(?<=[.!?]["”]?)\s+(?=[A-Z"“])/).filter(Boolean); }
  function p(text, style) { return '<p style="margin:0 0 16px;font-family:' + FONT + ';font-size:16px;line-height:1.6;color:' + INK + ';' + (style || "") + '">' + text + "</p>"; }
  function h(text, size) { return '<p style="margin:0 0 12px;font-family:' + HEAD + ';font-size:' + (size || 20) + 'px;font-weight:800;line-height:1.3;color:' + NAVY + ';">' + text + "</p>"; }
  function hr() { return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid ' + LINE + ';font-size:0;line-height:0;height:1px;padding:0;margin:0;">&nbsp;</td></tr></table><div style="height:24px;line-height:24px;font-size:0;">&nbsp;</div>'; }
  function ps(text) { return '<p style="margin:0 0 12px;font-family:' + FONT + ';font-size:14px;line-height:1.6;color:' + MUTED + ';">' + text + "</p>"; }

  // d: { firstName, overall, tier, blocks:[{name,pct}], pillars:[{name,pct}], strong, resultUrl }
  window.QUIZ_RESULTS_EMAIL = function (d) {
    var first = (d.blocks[0] && d.blocks[0].name) || "your top block";
    var missing = Math.max(0, 100 - d.overall);
    var ins = INSIGHTS[first];
    var code = (d.resultUrl || "").split("#r=")[1];
    var applyUrl = SITE + "/quiz/apply/" + (code ? "?r=" + code : "");
    var name = d.firstName ? esc(d.firstName) : "there";
    var b = "";

    b += '<p style="margin:0 0 20px;font-family:' + FONT + ';font-size:12px;letter-spacing:1.5px;font-weight:600;color:' + GOLD_TEXT + ';">THE PERFORMANCE BLOCKS ASSESSMENT</p>';
    b += p("Hi " + name + ",");
    b += p("Your results are in.");
    b += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 26px;"><tr><td align="center" bgcolor="' + NAVY + '" style="background:' + NAVY + ';border-radius:12px;padding:24px;">' +
      '<p style="margin:0;font-family:' + FONT + ';font-size:13px;font-weight:600;color:' + GOLD + ';">Your Performance Score</p>' +
      '<p style="margin:8px 0;font-family:' + HEAD + ';font-size:52px;font-weight:800;line-height:1;color:#ffffff;">' + esc(d.overall) + "%</p>" +
      '<p style="margin:0;font-family:' + HEAD + ';font-size:18px;font-weight:700;color:' + GOLD + ';">' + esc(d.tier) + "</p></td></tr></table>";
    b += h(d.strong ? "Your top 3 Growth Edges" : "Your top 3 Performance Blocks&trade;");
    d.blocks.forEach(function (x, i) {
      b += '<p style="margin:6px 0;font-family:' + FONT + ';font-size:16px;color:' + INK + ';">' + (i + 1) + ". <strong>" + esc(x.name) + "</strong> (" + esc(x.pct) + "%)</p>";
    });
    b += p("Start with " + esc(first) + ".", "margin-top:16px;");
    b += p(d.strong ? "You're already strong across the board, so this is where your missing " + missing + "% lives."
                    : "That's where most of your missing " + missing + "% is hiding.");
    b += '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0;"><tr><td align="center">' +
      '<a href="' + esc(d.resultUrl) + '" style="display:inline-block;text-decoration:none;border-radius:999px;background:' + GOLD + ';">' +
      '<img src="' + SITE + '/email/brand/btn-full-results.png" width="240" height="50" alt="See your full results" style="display:block;width:240px;height:50px;border:0;border-radius:999px;font-family:' + FONT + ';font-size:15px;font-weight:700;color:' + NAVY + ';line-height:50px;text-align:center;"></a></td></tr></table>';
    b += '<div style="height:16px;line-height:16px;font-size:0;">&nbsp;</div>' + hr();
    b += h("All 7 pillars", 16);
    d.pillars.forEach(function (x) {
      b += '<p style="margin:4px 0;font-family:' + FONT + ';font-size:15px;color:' + INK + ';">' + esc(x.name) + ': <strong style="color:' + NAVY + ';">' + esc(x.pct) + "%</strong></p>";
    });
    b += '<div style="height:20px;line-height:20px;font-size:0;">&nbsp;</div>' + hr();
    if (ins) {
      b += h("What to know about " + esc(first));
      sentences(ins[0]).forEach(function (s) { b += p(esc(s)); });
      b += p("This week, try this:");
      sentences(ins[1]).forEach(function (s) { b += p(esc(s)); });
    }
    b += p('If you\'d like to learn how to clear your energy, <a href="' + SITE + '/products/ground-and-clear/" style="color:' + NAVY + ';font-weight:bold;text-decoration:underline;">click here for Ground &amp; Clear</a>.');
    b += '<p style="margin:30px 0 0;font-family:Georgia,\'Times New Roman\',serif;font-size:19px;color:' + NAVY + ';">Make success inevitable,</p>';
    b += '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:12px 0 0;"><tr>' +
      '<td width="78" valign="middle" style="padding:0 14px 0 0;width:64px;"><img src="https://files.leadconnectorhq.com/file/6b2182b508b5b4cd19a5a501/rola-round-photo.jpg" width="64" height="64" alt="Rola Diab" style="display:block;width:64px;height:64px;border:0;border-radius:50%;"></td>' +
      '<td valign="middle" style="font-family:Arial,Helvetica,sans-serif;"><p style="margin:0;font-family:Georgia,\'Times New Roman\',serif;font-size:17px;font-weight:bold;color:' + NAVY + ';">Rola Diab</p>' +
      '<p style="margin:3px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#555555;">Advisor to Founders and Leaders</p>' +
      '<p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:' + NAVY + ';"><a href="https://roladiab.com" style="color:' + NAVY + ';text-decoration:none;">roladiab.com</a> <span style="color:' + GOLD + ';">|</span> <a href="' + SITE + '" style="color:' + NAVY + ';text-decoration:none;">BusinessManifesting.com</a></p></td></tr></table>';
    b += '<div style="height:24px;line-height:24px;font-size:0;">&nbsp;</div>';
    b += ps("P.S. Save this email.");
    b += ps("Your results link is the only copy of your results.");
    b += ps("If you already know you want to work on this with me, you can apply for a strategy session here:");
    b += ps('<a href="' + esc(applyUrl) + '" style="color:' + NAVY + ';font-weight:700;">Apply for a strategy session</a>');

    var html = '<div style="background:' + SOFT + ';margin:0;padding:24px 0;">' +
      '<table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;margin:0 auto;"><tr><td>' +
      '<img src="' + SITE + '/email/brand/header-band.png" width="560" alt="Business Manifesting" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:12px 12px 0 0;">' +
      '</td></tr><tr><td bgcolor="#ffffff" style="background:#ffffff;padding:28px;border-radius:0 0 12px 12px;">' + b + "</td></tr>" +
      '<tr><td style="padding:14px 0 0;text-align:center;font-family:' + FONT + ';font-size:12px;color:' + MUTED + ';">Business Manifesting by Rola Diab<br><a href="' + SITE + '" style="color:' + MUTED + ';">businessmanifesting.com</a></td></tr>' +
      "</table></div>";
    var subject = (d.firstName || "Your results") + ", your Performance Score is " + d.overall + "%";
    return { subject: subject, html: html };
  };
})();
