// BourbonSense theme button, on every page. Light and dark follow the device until the visitor picks one;
// the pick is kept in this browser (localStorage "bs-theme") and applied before paint by each page's inline head script.
(function () {
  "use strict";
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
