// BourbonSense home page: example cards, step picker, signature overlay, the typed line and the theme button.
// No network requests and nothing stored but the theme choice (localStorage "bs-theme"). The page reads fine
// without this script: the first card, step and overlay are already in the HTML.
(function () {
  "use strict";

  var FAMILIES = ["sweet", "fruit", "grain", "spice", "wood", "nut and roast", "floral and herbal", "mouthfeel"];
  var SHORT = ["sweet", "fruit", "grain", "spice", "wood", "nut and roast", "floral", "mouthfeel"];
  var LEVEL = ["", "a hint", "clear", "dominant"];

  // Example pours (palate signatures, 0 to 5 per family). The same values are written into index.html.
  var POURS = [
    { name: "Eagle Rare 10 Year", lot: "0412", date: "Dec 6, 2026", proof: "90 proof, 4.5 stars", verdict: "BUNKER",
      nose: [["Caramel", 2], ["Cherry", 2], ["Leather", 1]],
      palate: [["Toffee", 3], ["Dark cherry", 2], ["Orange peel", 2], ["Toasted oak", 2], ["Almond", 1], ["Silky", 1]],
      note: "Opened at the Hendersons. Better than the last bottle.",
      v: [4.0, 2.9, 0.2, 0.8, 1.9, 1.3, 0.2, 1.1] },
    { name: "Booker's", lot: "0398", date: "Nov 21, 2026", proof: "125 proof, 4 stars", verdict: "BUY",
      nose: [["Dusty rickhouse", 2], ["Vanilla", 2], ["Roasted peanut", 2]],
      palate: [["Charred oak", 3], ["Rye spice", 2], ["Black pepper", 2], ["Pecan", 2], ["Brown sugar", 2], ["Warming", 3]],
      note: "Needs a few drops of water. The peanut is there.",
      v: [3.0, 1.2, 1.0, 3.4, 3.6, 2.6, 0.3, 3.2] },
    { name: "Weller Special Reserve", lot: "0377", date: "Nov 2, 2026", proof: "90 proof, 4 stars", verdict: "BUY",
      nose: [["Vanilla", 2], ["Cornbread", 1], ["Honeysuckle", 1]],
      palate: [["Honey", 3], ["Caramel", 2], ["Bread dough", 2], ["Baked apple", 2], ["Creamy", 1]],
      note: "Easy pour for a newcomer. Wheat shows.",
      v: [3.8, 2.0, 2.2, 0.5, 1.0, 1.4, 0.8, 1.6] }
  ];
  var OVERS = [
    { who: "Sam", label: "Sam's Eagle Rare 10", v: [3.6, 3.4, 0.4, 1.0, 1.4, 0.9, 0.6, 1.3] },
    { who: "Booker's", label: "your Booker's", v: POURS[1].v },
    { who: "Weller", label: "your Weller Special Reserve", v: POURS[2].v }
  ];
  var STEPS = [
    { img: "wheel", alt: "The nose step: the color in the glass, then a flavor wheel of seven families." },
    { img: "flavors", alt: "The fruit family opened: apple, pear, cherry and more, each with three dots for its strength." },
    { img: "palate", alt: "A tasting of Eagle Rare 10 with its palate signature drawn as a radar." }
  ];

  function points(v, cx, cy, r) {
    return v.map(function (x, i) {
      var a = (-90 + i * 45) * Math.PI / 180;
      return (cx + r * (x / 5) * Math.cos(a)).toFixed(1) + "," + (cy + r * (x / 5) * Math.sin(a)).toFixed(1);
    }).join(" ");
  }
  function summary(name, v) {
    return "Palate signature of " + name + ": " + v.map(function (x, i) { return FAMILIES[i] + " " + x.toFixed(1); }).join(", ") + " out of 5.";
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function flavorList(ul, items) {
    ul.textContent = "";
    items.forEach(function (f) {
      var li = el("li", null, f[0]);
      var dots = el("span", "dots");
      dots.setAttribute("role", "img");
      dots.setAttribute("aria-label", LEVEL[f[1]]);
      for (var k = 1; k <= 3; k++) dots.appendChild(el("i", k <= f[1] ? "on" : null));
      li.appendChild(dots);
      ul.appendChild(li);
    });
  }

  // Example cards behind file tabs (WAI-ARIA tabs: arrow keys move between them).
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var card = document.getElementById("pour-card");
  function showPour(i, focus) {
    var p = POURS[i];
    tabs.forEach(function (t, j) {
      t.setAttribute("aria-selected", String(j === i));
      t.tabIndex = j === i ? 0 : -1;
    });
    if (focus) tabs[i].focus();
    card.setAttribute("aria-labelledby", tabs[i].id);
    card.querySelector('[data-f="lot"]').textContent = "No. " + p.lot;
    card.querySelector('[data-f="date"]').textContent = p.date;
    card.querySelector('[data-f="name"]').textContent = p.name;
    card.querySelector('[data-f="proof"]').textContent = p.proof;
    card.querySelector('[data-f="verdict"]').textContent = p.verdict;
    card.querySelector('[data-f="note"]').textContent = p.note;
    flavorList(card.querySelector('[data-f="nose"]'), p.nose);
    flavorList(card.querySelector('[data-f="palate"]'), p.palate);
    var pts = points(p.v, 200, 168, 120);
    ["hero-wash", "hero-line"].forEach(function (id) {
      var poly = document.getElementById(id);
      poly.setAttribute("points", pts);
      poly.classList.remove("draw");
    });
    document.getElementById("hero-radar-label").textContent = summary(p.name, p.v);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { showPour(i, false); });
    t.addEventListener("keydown", function (e) {
      var n = tabs.length, j = null;
      if (e.key === "ArrowRight") j = (i + 1) % n;
      else if (e.key === "ArrowLeft") j = (i + n - 1) % n;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = n - 1;
      if (j !== null) { e.preventDefault(); showPour(j, true); }
    });
  });

  // How it works: the screenshot follows the step you pick.
  var steps = Array.prototype.slice.call(document.querySelectorAll(".step"));
  var stepImg = document.getElementById("step-img");
  var stepDark = document.getElementById("step-dark");
  steps.forEach(function (b, i) {
    b.addEventListener("click", function () {
      steps.forEach(function (s, j) { s.setAttribute("aria-pressed", String(j === i)); });
      stepImg.src = "images/" + STEPS[i].img + "-light.jpg";
      stepImg.alt = STEPS[i].alt;
      stepDark.srcset = "images/" + STEPS[i].img + "-dark.jpg";
    });
  });

  // Compare: lay another signature over your Eagle Rare 10 and list the three biggest differences.
  var mine = POURS[0].v;
  function showOver(i) {
    var o = OVERS[i];
    document.getElementById("cmp-over").setAttribute("points", points(o.v, 270, 232, 168));
    var diffs = mine.map(function (x, k) { return { k: k, d: o.v[k] - x }; })
      .sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); }).slice(0, 3);
    var ul = document.getElementById("parts");
    ul.textContent = "";
    diffs.forEach(function (x) {
      ul.appendChild(el("li", null, o.who + ": " + (x.d > 0 ? "more " : "less ") + SHORT[x.k] + " (" + (x.d > 0 ? "+" : "") + x.d.toFixed(1) + ")"));
    });
    document.getElementById("cmp-label").textContent = "Your Eagle Rare 10 signature with " + o.label + " laid over it. " +
      diffs.map(function (x, j) { var w = x.d > 0 ? "more " : "less "; return (j === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w) + SHORT[x.k] + " by " + Math.abs(x.d).toFixed(1); }).join(", ") + ".";
  }
  Array.prototype.forEach.call(document.querySelectorAll('input[name="over"]'), function (r) {
    r.addEventListener("change", function () { if (r.checked) showOver(Number(r.value)); });
  });

  // "Two pours. One table." strikes in letter by letter when it scrolls into view (skipped with reduced motion).
  var strike = document.getElementById("strike");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (strike && !reduce && "IntersectionObserver" in window) {
    var keys = strike.querySelectorAll(".k");
    var top = strike.getBoundingClientRect().top;
    if (top > window.innerHeight * 0.6) {
      strike.classList.add("armed");
      var io = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        io.disconnect();
        var n = 0;
        var timer = setInterval(function () {
          if (n < keys.length) keys[n].classList.add("on");
          n += 1;
          if (n >= keys.length) { clearInterval(timer); strike.classList.remove("armed"); }
        }, 55);
      }, { threshold: 0.6 });
      io.observe(strike);
    }
  }

  // Theme: follows the device until the visitor picks one with the button; the pick is kept in this browser.
  var root = document.documentElement;
  var toggle = document.getElementById("theme-toggle");
  var systemDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t === "dark") return true;
    if (t === "light") return false;
    return !!(systemDark && systemDark.matches);
  }
  function syncTheme() {
    var t = root.getAttribute("data-theme");
    // Screenshots in <picture> follow the media query; point them at the chosen theme.
    Array.prototype.forEach.call(document.querySelectorAll("source[data-dark]"), function (s) {
      s.media = t === "dark" ? "all" : t === "light" ? "not all" : "(prefers-color-scheme: dark)";
    });
    var label = isDark() ? "Switch to light theme" : "Switch to dark theme";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
  }
  toggle.addEventListener("click", function () {
    var next = isDark() ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("bs-theme", next); } catch (e) { /* private mode: the choice lasts for this visit */ }
    syncTheme();
  });
  if (systemDark && systemDark.addEventListener) systemDark.addEventListener("change", syncTheme);
  syncTheme();
})();
