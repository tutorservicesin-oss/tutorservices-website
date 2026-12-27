(function () {
  "use strict";
  var form = document.getElementById("pc-form");
  if (!form) return;
  var rowsBox = document.getElementById("pc-rows");
  var out = document.getElementById("pc-output");
  var classSel = document.getElementById("pc-class");

  var presets = {
    "10": ["English", "Hindi", "Mathematics", "Science", "Social Science", "Information Technology"],
    "12": ["English", "Physics", "Chemistry", "Mathematics", "Computer Science", "Physical Education"],
    "12c": ["English", "Accountancy", "Business Studies", "Economics", "Mathematics", "Physical Education"],
    "12h": ["English", "History", "Political Science", "Geography", "Economics", "Psychology"],
    "other": ["Subject 1", "Subject 2", "Subject 3", "Subject 4", "Subject 5"]
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function addRow(name, marks, max) {
    var i = rowsBox.children.length + 1;
    var row = document.createElement("div");
    row.className = "pc-row";
    row.innerHTML =
      '<label class="pc-field"><span>Subject ' + i + '</span><input type="text" class="form-control pc-name" maxlength="40" value="' + esc(name || "") + '"></label>' +
      '<label class="pc-field"><span>Marks obtained</span><input type="number" inputmode="decimal" class="form-control pc-marks" min="0" step="0.5" value="' + (marks === undefined ? "" : esc(marks)) + '"></label>' +
      '<label class="pc-field"><span>Out of</span><input type="number" inputmode="decimal" class="form-control pc-max" min="1" step="1" value="' + esc(max || 100) + '"></label>' +
      '<button type="button" class="pc-remove" aria-label="Remove subject ' + i + '">Remove</button>';
    row.querySelector(".pc-remove").addEventListener("click", function () {
      if (rowsBox.children.length > 1) { row.remove(); renumber(); }
    });
    rowsBox.appendChild(row);
  }

  function renumber() {
    Array.prototype.forEach.call(rowsBox.children, function (row, idx) {
      row.querySelector(".pc-field span").textContent = "Subject " + (idx + 1);
      row.querySelector(".pc-remove").setAttribute("aria-label", "Remove subject " + (idx + 1));
    });
  }

  function loadPreset() {
    rowsBox.innerHTML = "";
    (presets[classSel.value] || presets.other).forEach(function (n) { addRow(n); });
    out.innerHTML = "";
  }

  function fmt(n) {
    return String(Math.round(n * 100) / 100);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var subjects = [];
    var errors = [];
    Array.prototype.forEach.call(rowsBox.children, function (row, idx) {
      var name = row.querySelector(".pc-name").value.trim() || "Subject " + (idx + 1);
      var mRaw = row.querySelector(".pc-marks").value.trim();
      var xRaw = row.querySelector(".pc-max").value.trim();
      if (mRaw === "") return;
      var m = parseFloat(mRaw), x = parseFloat(xRaw);
      if (!(x > 0)) { errors.push(name + ": enter the maximum marks."); return; }
      if (!(m >= 0) || m > x) { errors.push(name + ": marks must be between 0 and " + x + "."); return; }
      subjects.push({ name: name, marks: m, max: x, pct: (m / x) * 100 });
    });
    if (!subjects.length) errors.push("Enter the marks for at least one subject.");
    if (errors.length) {
      out.innerHTML = '<p class="pc-error">' + errors.map(esc).join("<br>") + "</p>";
      return;
    }

    var totM = 0, totX = 0;
    subjects.forEach(function (s) { totM += s.marks; totX += s.max; });
    var allPct = (totM / totX) * 100;

    var html = '<div class="pc-result"><h3>Result</h3>';
    html += '<p class="pc-big"><strong>' + fmt(allPct) + "%</strong> across all " + subjects.length + " subject" + (subjects.length > 1 ? "s" : "") +
      " (" + fmt(totM) + " out of " + fmt(totX) + ")</p>";

    if (subjects.length > 5) {
      var sorted = subjects.slice().sort(function (a, b) { return b.pct - a.pct; });
      var best = sorted.slice(0, 5);
      var bM = 0, bX = 0;
      best.forEach(function (s) { bM += s.marks; bX += s.max; });
      html += '<p class="pc-big"><strong>' + fmt((bM / bX) * 100) + "%</strong> for the best five subjects (" + fmt(bM) + " out of " + fmt(bX) + ")</p>";
      html += '<p class="pc-note">Best five used here: ' + best.map(function (s) { return esc(s.name); }).join(", ") +
        ". Many colleges and schools insist that English or another language is one of the five, so check the admission rules before you quote this figure.</p>";

      var lang = /english|hindi|sanskrit|urdu|punjabi|bengali|tamil|telugu|marathi|gujarati|french|german|language/i;
      var hasLangInBest = best.some(function (s) { return lang.test(s.name); });
      var langSubs = sorted.filter(function (s) { return lang.test(s.name); });
      if (!hasLangInBest && langSubs.length) {
        var withLang = [langSubs[0]].concat(sorted.filter(function (s) { return s !== langSubs[0]; }).slice(0, 4));
        var lM = 0, lX = 0;
        withLang.forEach(function (s) { lM += s.marks; lX += s.max; });
        html += '<p class="pc-big"><strong>' + fmt((lM / lX) * 100) + "%</strong> for the best five with " + esc(langSubs[0].name) + " included</p>";
      }
    }

    html += '<table class="table pc-table"><thead><tr><th scope="col">Subject</th><th scope="col">Marks</th><th scope="col">Percentage</th></tr></thead><tbody>';
    subjects.forEach(function (s) {
      html += "<tr><td>" + esc(s.name) + "</td><td>" + fmt(s.marks) + " / " + fmt(s.max) + "</td><td>" + fmt(s.pct) + "%</td></tr>";
    });
    html += "</tbody></table>";

    var weakest = subjects.slice().sort(function (a, b) { return a.pct - b.pct; })[0];
    if (subjects.length > 1 && weakest.pct < allPct - 5) {
      html += '<p class="pc-note">' + esc(weakest.name) + " is the lowest at " + fmt(weakest.pct) +
        "%. If this is a mock or school exam, that subject is where extra practice will lift the overall figure most.</p>";
    }
    html += '<p class="pc-note">This is simple arithmetic on the marks you entered. CBSE does not award an overall percentage, division or aggregate; any calculation is done by the admitting institution or employer.</p>';
    html += '<div class="pc-actions"><button type="button" class="btn btn-outline-brand" id="pc-print">Print or save as PDF</button></div></div>';
    out.innerHTML = html;
    document.getElementById("pc-print").addEventListener("click", function () { window.print(); });
    out.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  document.getElementById("pc-add").addEventListener("click", function () {
    if (rowsBox.children.length < 12) addRow("");
  });
  classSel.addEventListener("change", loadPreset);
  loadPreset();
})();
