// F-11: a plain (non-module) script that runs before the viewer. If the viewer never starts (a script that didn't
// load, a browser that can't run it, a content blocker), it says so on the page instead of leaving the static text,
// with the browser's own error so a friend can tell us what failed. Nothing is sent anywhere (WV-4).
(function () {
  "use strict";
  var errors = [];
  window.addEventListener("error", function (event) {
    var target = event.target;
    if (target && target !== window && target.src) errors.push("Couldn't load " + target.src.replace(location.origin, ""));
    else if (event.message) errors.push(event.message + (event.lineno ? " (line " + event.lineno + ")" : ""));
  }, true);
  window.addEventListener("unhandledrejection", function (event) {
    errors.push(String(event.reason && event.reason.message || event.reason));
  });

  window.addEventListener("load", function () {
    setTimeout(function () {
      if (document.documentElement.getAttribute("data-viewer") === "started") return;
      var main = document.getElementById("app");
      if (!main || !location.hash.slice(1)) return;
      function add(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        node.textContent = text;
        main.appendChild(node);
      }
      main.textContent = "";
      add("p", "eyebrow", "Tasting note");
      add("h1", "", "This browser couldn't open the note");
      add("p", "", "Try opening the link in BourbonSense, or in another browser. If a content blocker is on for this site, turn it off and reload.");
      add("p", "hint", "Details: " + (errors.length ? errors.join(" · ") : "the viewer didn't start") + " · " + navigator.userAgent);
    }, 0);
  });
})();
