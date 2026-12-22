/* GOOD SHOT MEDIA: shared interactions */
(function () {
  "use strict";
  var WHATSAPP = "919702390894";
  var MESSAGE = "Hi Good Shot Media! I'd like to book a discovery call.";
  var root = document.documentElement;
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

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

  // One-time scroll moments
  var watched = all(".watch");
  var wa = document.querySelector(".wa");
  if (!("IntersectionObserver" in window)) {
    watched.forEach(function (el) { el.classList.add("in"); });
    if (wa) wa.classList.add("show");
    return;
  }
  var once = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("in"); once.unobserve(e.target); }
    });
  }, { threshold: 0.25 });
  watched.forEach(function (el) { once.observe(el); });

  // Hide the WhatsApp button where a call to action is already on screen
  if (wa) {
    var visible = new Set();
    var zones = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.isIntersecting ? visible.add(e.target) : visible.delete(e.target); });
      wa.classList.toggle("show", visible.size === 0);
    });
    all("#hero, #cta, #foot").forEach(function (el) { zones.observe(el); });
  }
})();
