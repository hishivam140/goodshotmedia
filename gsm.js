/* GOOD SHOT MEDIA: shared interactions */
(function () {
  "use strict";
  var WHATSAPP = "919702390894";
  var MESSAGE = "Hi Good Shot Media! I'd like to book a discovery call.";
  var root = document.documentElement;
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var clamp = function (n) { return Math.min(1, Math.max(0, n)); };
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canWatch = "IntersectionObserver" in window;

  // WhatsApp links with a pre-filled message
  all("[data-wa]").forEach(function (a) {
    a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(a.getAttribute("data-wa") || MESSAGE);
    a.target = "_blank";
    a.rel = "noopener";
  });
  all("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Mobile menu
  var menu = document.querySelector(".menu");
  function setMenu(open) {
    root.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.textContent = open ? "Close" : "Menu";
  }
  if (menu) {
    menu.addEventListener("click", function () { setMenu(!root.classList.contains("open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("open")) { setMenu(false); menu.focus(); }
    });
    window.matchMedia("(min-width: 961px)").addEventListener("change", function () { setMenu(false); });
  }

  // Split headlines into words
  function split(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 1) { walk(child); return; }
        if (child.nodeType !== 3) return;
        var out = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { out.appendChild(document.createTextNode(" ")); return; }
          var word = document.createElement("span"), inner = document.createElement("span");
          word.className = "w";
          inner.textContent = part;
          inner.style.setProperty("--i", i++);
          word.appendChild(inner);
          out.appendChild(word);
        });
        node.replaceChild(out, child);
      });
    })(el);
    el.classList.add("watch");
  }

  if (!calm && canWatch) {
    root.classList.add("motion");
    all("main h2:not(.belief), .chap h3").forEach(split);
    all(".chap").forEach(function (el) { el.classList.add("watch"); });

    // Scroll-driven moments
    var shot = document.querySelector(".shot");
    var next = document.querySelector(".shot-next");
    var burst = document.querySelector(".shot .burst");
    var rows = all(".rows a");
    var queued = false;

    var aim = function () {
      if (!shot) return;
      var stage = next.getBoundingClientRect(), b = burst.getBoundingClientRect();
      next.style.setProperty("--x", (b.left + b.width / 2 - stage.left) + "px");
      next.style.setProperty("--y", (b.top + b.height / 2 - stage.top) + "px");
    };
    var draw = function () {
      queued = false;
      if (shot) {
        var r = shot.getBoundingClientRect();
        var done = clamp((84 - r.top) / (r.height - (innerHeight - 84)));
        var open = clamp((done - .05) / .5);
        next.style.setProperty("--p", (open * open).toFixed(4));
        next.style.setProperty("--q", clamp((done - .4) / .35).toFixed(4));
      }
      rows.forEach(function (row, i) {
        var top = row.parentElement.getBoundingClientRect().top + row.offsetTop - row.parentElement.offsetTop;
        var left = 1 - clamp((innerHeight - top) / (innerHeight * .5));
        row.style.setProperty("--shift", (left * (i % 2 ? 22 : -22)).toFixed(2) + "vw");
      });
    };
    var ask = function () { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", function () { aim(); ask(); });
    if (document.fonts) document.fonts.ready.then(aim);
    aim();
    draw();
  }

  // One-time reveals
  var watched = all(".watch");
  var wa = document.querySelector(".wa");
  if (!canWatch) {
    watched.forEach(function (el) { el.classList.add("in"); });
    if (wa) wa.classList.add("show");
    return;
  }
  var once = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); once.unobserve(e.target); }
    });
  }, { threshold: 0.2 });
  watched.forEach(function (el) { once.observe(el); });

  // WhatsApp button hides where a call to action is already on screen
  if (wa) {
    var visible = new Set();
    var zones = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.isIntersecting ? visible.add(e.target) : visible.delete(e.target); });
      wa.classList.toggle("show", visible.size === 0);

      /* Cost per customer calculator */
(function () {
  "use strict";
  if (!document.getElementById("calc")) return;
  var get = function (id) { return document.getElementById(id); };
  var spend = get("c-spend"), leads = get("c-leads"), cust = get("c-cust");
  var num = function (n) { return Math.round(n).toLocaleString("en-IN"); };
  function update() {
    cust.max = Math.min(200, +leads.value);
    var s = +spend.value, l = +leads.value, c = +cust.value;
    var rate = Math.round(c / l * 1000) / 10;
    get("o-spend").textContent = "₹" + num(s);
    get("o-leads").textContent = num(l);
    get("o-cust").textContent = num(c);
    get("r-cust").textContent = "₹" + num(s / c);
    get("r-lead").textContent = "₹" + num(s / l);
    get("r-rate").textContent = rate + "%";
    get("r-link").href = "https://wa.me/919702390894?text=" + encodeURIComponent(
      "Hi Good Shot Media! We spend ₹" + num(s) + " a month on ads and get " + num(l) + " leads and " + num(c) + " customers. I'd like to discuss these numbers.");
  }
  [spend, leads, cust].forEach(function (el) { el.addEventListener("input", update); });
  update();
})();
    });
    all("#hero, #cta, #foot").forEach(function (el) { zones.observe(el); });
  }
})();
