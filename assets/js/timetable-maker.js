/* TutorServices study timetable maker. Runs only in the browser: nothing is stored or sent. */
(function () {
  "use strict";
  var form = document.getElementById("tt-form");
  if (!form) return;
  var list = document.getElementById("tt-subjects");
  var out = document.getElementById("tt-output");
  var addBtn = document.getElementById("tt-add");
  var MAX_SUBJECTS = 8;
  var MAX_DAYS = 120;
  var DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var BLOCK_BY_CLASS = { "6-8": 30, "9-10": 40, "11-12": 45 };
  var WEIGHT = { weak: 3, ok: 2, strong: 1 };

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) return null;
    var p = s.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return isNaN(d.getTime()) ? null : d;
  }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function daysBetween(a, b) { return Math.round((b - a) / 86400000); }
  function label(d) { return DAY_NAMES[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()]; }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function subjectRow(name, level) {
    var n = list.children.length + 1;
    var row = el("div", "tt-subject");
    row.innerHTML =
      '<label class="tt-field"><span>Subject ' + n + '</span><input type="text" class="form-control tt-name" maxlength="40" placeholder="e.g. Mathematics"></label>' +
      '<label class="tt-field"><span>Exam date (optional)</span><input type="date" class="form-control tt-date"></label>' +
      '<label class="tt-field"><span>How confident?</span><select class="form-select tt-level"><option value="weak">Needs work</option><option value="ok" selected>Okay</option><option value="strong">Strong</option></select></label>' +
      '<button type="button" class="tt-remove" aria-label="Remove subject ' + n + '">Remove</button>';
    if (name) row.querySelector(".tt-name").value = name;
    if (level) row.querySelector(".tt-level").value = level;
    row.querySelector(".tt-remove").addEventListener("click", function () {
      if (list.children.length > 1) { row.remove(); renumber(); }
    });
    list.appendChild(row);
    addBtn.disabled = list.children.length >= MAX_SUBJECTS;
  }
  function renumber() {
    Array.prototype.forEach.call(list.children, function (row, i) {
      row.querySelector(".tt-field span").textContent = "Subject " + (i + 1);
      row.querySelector(".tt-remove").setAttribute("aria-label", "Remove subject " + (i + 1));
    });
    addBtn.disabled = list.children.length >= MAX_SUBJECTS;
  }

  function phase(daysToExam) {
    if (daysToExam == null) return "practise questions and fix mistakes";
    if (daysToExam <= 7) return "revise notes, formulas and past mistakes";
    if (daysToExam <= 21) return "timed sample paper or past paper, then check errors";
    return "finish and practise one chapter";
  }

  function build(e) {
    if (e) e.preventDefault();
    var errors = [];
    var start = parse(form.querySelector("#tt-start").value) || new Date();
    start = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    var cls = form.querySelector("#tt-class").value;
    var block = BLOCK_BY_CLASS[cls] || 40;
    var weekday = Math.max(30, Math.min(360, +form.querySelector("#tt-weekday").value || 90));
    var weekend = Math.max(30, Math.min(480, +form.querySelector("#tt-weekend").value || 150));
    var restDay = +form.querySelector("#tt-rest").value;

    var subjects = [];
    Array.prototype.forEach.call(list.children, function (row) {
      var name = row.querySelector(".tt-name").value.trim();
      if (!name) return;
      var date = parse(row.querySelector(".tt-date").value);
      if (date && daysBetween(start, date) < 0) { errors.push(name + ": the exam date is before the start date."); date = null; }
      subjects.push({ name: name, exam: date, weight: WEIGHT[row.querySelector(".tt-level").value] || 2, given: 0 });
    });
    if (!subjects.length) errors.push("Add at least one subject.");

    out.innerHTML = "";
    if (errors.length && !subjects.length) {
      var p = el("p", "tt-error", errors.join(" ")); p.setAttribute("role", "alert"); out.appendChild(p); return;
    }

    var last = null;
    subjects.forEach(function (s) { if (s.exam && (!last || s.exam > last)) last = s.exam; });
    var end = last ? addDays(last, -1) : addDays(start, 27);
    var total = Math.min(daysBetween(start, end) + 1, MAX_DAYS);
    if (total < 1) total = 1;

    var days = [];
    for (var i = 0; i < total; i++) {
      var d = addDays(start, i);
      var weekendDay = d.getDay() === 0 || d.getDay() === 6;
      var minutes = weekendDay ? weekend : weekday;
      var light = d.getDay() === restDay;
      if (light) minutes = Math.min(minutes, block);
      var blocks = Math.max(1, Math.floor(minutes / (block + 10)));
      var examToday = subjects.filter(function (s) { return s.exam && daysBetween(d, s.exam) === 0; });
      var tomorrow = subjects.filter(function (s) { return s.exam && daysBetween(d, s.exam) === 1; });
      var live = subjects.filter(function (s) { return !s.exam || daysBetween(d, s.exam) > 0; });
      var tasks = [];
      if (tomorrow.length) {
        tomorrow.forEach(function (s) {
          tasks.push({ s: s.name, t: "final revision: summary notes, formulas, diagrams; sleep on time" });
        });
      } else if (live.length) {
        var picked = {};
        for (var b = 0; b < blocks; b++) {
          var best = null, bestScore = -Infinity;
          live.forEach(function (s) {
            var dte = s.exam ? daysBetween(d, s.exam) : null;
            var urgency = dte == null ? 1 : dte <= 7 ? 3 : dte <= 21 ? 2 : 1.2;
            var score = (s.weight * urgency) / (1 + s.given) - (picked[s.name] ? 2 : 0);
            if (score > bestScore) { bestScore = score; best = s; }
          });
          best.given += 1;
          picked[best.name] = (picked[best.name] || 0) + 1;
          tasks.push({ s: best.name, t: phase(best.exam ? daysBetween(d, best.exam) : null) });
        }
      }
      days.push({ d: d, tasks: tasks, light: light, exams: examToday, review: d.getDay() === 0 });
    }

    if (errors.length) { var w = el("p", "tt-error", errors.join(" ")); w.setAttribute("role", "alert"); out.appendChild(w); }
    var head = el("div", "tt-summary");
    head.appendChild(el("h3", null, "Your plan: " + label(start) + " to " + label(addDays(start, total - 1))));
    head.appendChild(el("p", null, total + " days, blocks of " + block + " minutes with a 10 minute break after each. " +
      "Subjects you marked \u201cNeeds work\u201d get more blocks, and each subject gets more time as its exam gets closer." +
      (daysBetween(start, end) + 1 > MAX_DAYS ? " Only the first " + MAX_DAYS + " days are shown; make a new plan later for the rest." : "")));
    var actions = el("div", "tt-actions");
    var printBtn = el("button", "btn btn-outline-brand", "Print or save as PDF");
    printBtn.type = "button";
    printBtn.addEventListener("click", function () { window.print(); });
    actions.appendChild(printBtn);
    head.appendChild(actions);
    out.appendChild(head);

    var wrap = el("div", "table-responsive");
    var table = el("table", "table tt-table");
    var thead = el("thead");
    var hr = el("tr");
    ["Day", "Study blocks"].forEach(function (h) { var th = el("th", null, h); th.scope = "col"; hr.appendChild(th); });
    thead.appendChild(hr); table.appendChild(thead);
    var tbody = el("tbody");
    days.forEach(function (day) {
      var tr = el("tr", day.light ? "tt-light" : "");
      var th = el("th", null, label(day.d)); th.scope = "row"; tr.appendChild(th);
      var td = el("td");
      var ol = el("ol", "tt-blocks");
      var merged = [];
      day.tasks.forEach(function (t) {
        var prev = merged[merged.length - 1];
        if (prev && prev.s === t.s && prev.t === t.t) prev.n += 1; else merged.push({ s: t.s, t: t.t, n: 1 });
      });
      merged.forEach(function (t) {
        var li = el("li");
        li.appendChild(el("strong", null, t.s + (t.n > 1 ? " (" + t.n + " blocks)" : "") + ": "));
        li.appendChild(document.createTextNode(t.t));
        ol.appendChild(li);
      });
      if (day.exams.length) td.appendChild(el("p", "tt-exam", "Exam today: " + day.exams.map(function (s) { return s.name; }).join(", ") + ". Keep any study after it short."));
      td.appendChild(ol);
      if (day.light) td.appendChild(el("p", "tt-note", "Light day: one block only, then rest."));
      if (day.review) td.appendChild(el("p", "tt-note", "10 minutes: review the week. What got done, what took longer, what is coming next week?"));
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody); wrap.appendChild(table); out.appendChild(wrap);
    out.setAttribute("tabindex", "-1");
    out.focus({ preventScroll: false });
  }

  addBtn.addEventListener("click", function () { if (list.children.length < MAX_SUBJECTS) subjectRow(); });
  form.addEventListener("submit", build);
  form.querySelector("#tt-start").value = iso(new Date());
  subjectRow("Mathematics", "weak");
  subjectRow("Science", "ok");
  subjectRow("English", "strong");
})();
