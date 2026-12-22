/* =========================================================
   GOOD SHOT MEDIA — Shared interactions
   No dependencies. Works on GitHub Pages as-is.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Config: edit these in one place ---------- */
  var CONFIG = {
    whatsapp: "919702390894",          // country code + number, no "+" or spaces
    email: "goodshotmedia.in@gmail.com",
    defaultMessage: "Hi Good Shot Media! I'd like to book a discovery call."
  };

  var doc = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  function waLink(message) {
    return "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(message || CONFIG.defaultMessage);
  }

  /* ---------- 1. Page ready + curtain transitions ---------- */
  function ready() {
    requestAnimationFrame(function () { body.classList.add("is-ready"); });
  }
  if (document.readyState === "complete") ready();
  else window.addEventListener("load", ready);
  // Safety net in case "load" is slow (fonts/images)
  setTimeout(ready, 1600);

  window.addEventListener("pageshow", function (e) {
    if (e.persisted) { body.classList.remove("is-leaving"); body.classList.add("is-ready"); }
  });

  if (!reduceMotion) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || a.target === "_blank" || a.hasAttribute("download")) return;
      if (/^(mailto:|tel:|https?:|\/\/)/i.test(href) && a.host !== location.host) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      // same page link
      if (a.pathname === location.pathname && a.hash) return;
      e.preventDefault();
      body.classList.remove("is-ready");
      body.classList.add("is-leaving");
      setTimeout(function () { window.location.href = a.href; }, 600);
    });
  }

  /* ---------- 2. WhatsApp links ---------- */
  $$("[data-wa]").forEach(function (el) {
    var msg = el.getAttribute("data-wa") || CONFIG.defaultMessage;
    el.setAttribute("href", waLink(msg));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });

  /* ---------- 3. Footer year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- 4. Header behaviour + scroll progress ---------- */
  var header = $("[data-header]");
  var progress = $(".scroll-progress");
  var waFloat = $(".wa-float");
  var lastY = window.scrollY;

  function onScrollHeader() {
    var y = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", y > 20);
      var menuOpen = body.classList.contains("menu-open");
      if (!menuOpen && y > 300 && y > lastY + 4) header.classList.add("is-hidden");
      else if (y < lastY - 4 || y < 300) header.classList.remove("is-hidden");
    }
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
    }
    if (waFloat) waFloat.classList.toggle("is-visible", y > window.innerHeight * 0.5);
    lastY = y;
  }

  /* ---------- 5. Mobile menu ---------- */
  var toggle = $(".menu-toggle");
  var menu = $("#mobile-menu");
  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    if (menu) menu.setAttribute("aria-hidden", String(!open));
    body.style.overflow = open ? "hidden" : "";
    if (open && header) header.classList.remove("is-hidden");
  }
  if (toggle) toggle.addEventListener("click", function () { setMenu(!body.classList.contains("menu-open")); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && body.classList.contains("menu-open")) setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 900 && body.classList.contains("menu-open")) setMenu(false); });

  /* ---------- 6. Split headings into words ---------- */
  $$("[data-split]").forEach(function (el) {
    var i = 0;
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span");
            w.className = "split-word";
            var inner = document.createElement("span");
            inner.style.setProperty("--i", i++);
            inner.textContent = p;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && !child.matches("svg, br, .no-split")) {
          walk(child);
        } else if (child.nodeType === 1 && child.matches(".no-split")) {
          // wrap whole element as one word
          var w = document.createElement("span");
          w.className = "split-word";
          var inner = document.createElement("span");
          inner.style.setProperty("--i", i++);
          node.replaceChild(w, child);
          inner.appendChild(child);
          w.appendChild(inner);
        }
      });
    }
    walk(el);
    if (!el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", "fade");
  });

  /* ---------- 7. Reveal on scroll ---------- */
  var revealEls = $$("[data-reveal], .scribble, .burst[data-draw]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Auto-stagger children: [data-stagger] > [data-reveal]
  $$("[data-stagger]").forEach(function (group) {
    var step = parseFloat(group.getAttribute("data-stagger")) || 0.08;
    $$("[data-reveal]", group).forEach(function (el, idx) { el.style.setProperty("--d", (idx * step).toFixed(2) + "s"); });
  });

  /* ---------- 8. Scroll-highlight text ---------- */
  var highlights = $$("[data-highlight]").map(function (el) {
    var words = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
            var s = document.createElement("span"); s.className = "hw"; s.textContent = p;
            words.push(s); frag.appendChild(s);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== "BR") walk(child);
      });
    })(el);
    return { el: el, words: words };
  });

  function updateHighlights() {
    var vh = window.innerHeight;
    highlights.forEach(function (h) {
      var r = h.el.getBoundingClientRect();
      var start = vh * 0.85, end = vh * 0.35;
      var p = clamp((start - r.top) / (start - end + r.height * 0.6), 0, 1);
      var count = Math.round(p * h.words.length);
      h.words.forEach(function (w, i) { w.classList.toggle("on", i < count); });
    });
  }

  /* ---------- 9. Process line ---------- */
  var processes = $$("[data-process]");
  function updateProcess() {
    var vh = window.innerHeight;
    processes.forEach(function (p) {
      var r = p.getBoundingClientRect();
      var prog = clamp((vh * 0.8 - r.top) / (r.height + vh * 0.25), 0, 1);
      var line = $(".process-line", p);
      if (line) line.style.setProperty("--p", prog.toFixed(3));
      var steps = $$(".step", p);
      steps.forEach(function (s, i) { s.classList.toggle("is-active", prog >= (i / steps.length) + 0.02); });
    });
  }

  /* ---------- 10. Stacking cards (services) ---------- */
  var stackCards = $$(".stack-card");
  function updateStack() {
    if (reduceMotion) return;
    stackCards.forEach(function (card, i) {
      var next = stackCards[i + 1];
      if (!next) { card.style.transform = ""; return; }
      var cr = card.getBoundingClientRect();
      var nr = next.getBoundingClientRect();
      var dist = nr.top - cr.top;
      var p = clamp(1 - dist / Math.max(cr.height, 1), 0, 1);
      card.style.transform = "scale(" + (1 - p * 0.06).toFixed(4) + ")";
      card.style.filter = p > 0 ? "brightness(" + (1 - p * 0.12).toFixed(3) + ")" : "";
    });
  }

  /* ---------- 11. Parallax ---------- */
  var parallaxEls = $$("[data-parallax]");
  function updateParallax() {
    if (reduceMotion) return;
    var vh = window.innerHeight;
    parallaxEls.forEach(function (el) {
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0.15;
      var r = el.getBoundingClientRect();
      var offset = (r.top + r.height / 2 - vh / 2) * -speed;
      if (el.hasAttribute("data-parallax-x")) el.style.transform = "translate3d(" + offset.toFixed(1) + "px,0,0)";
      else el.style.transform = "translate3d(0," + offset.toFixed(1) + "px,0)";
    });
  }

  /* ---------- 12. Marquee with scroll velocity ---------- */
  var marquees = $$("[data-marquee]").map(function (m) {
    var track = $(".marquee-track", m);
    var group = $(".marquee-group", m);
    if (!track || !group) return null;
    // fill: duplicate group until at least 2x viewport width
    var clones = 0;
    while (track.scrollWidth < window.innerWidth * 2.5 && clones < 8) {
      var c = group.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); clones++;
    }
    var c2 = group.cloneNode(true); c2.setAttribute("aria-hidden", "true"); track.appendChild(c2);
    return {
      track: track, group: group, x: 0,
      dir: m.getAttribute("data-marquee") === "right" ? 1 : -1,
      speed: parseFloat(m.getAttribute("data-speed")) || 0.6
    };
  }).filter(Boolean);

  var velocity = 0, prevScroll = window.scrollY;
  function tickMarquee() {
    var y = window.scrollY;
    var v = y - prevScroll; prevScroll = y;
    velocity = lerp(velocity, v, 0.1);
    marquees.forEach(function (mq) {
      var w = mq.group.offsetWidth;
      if (!w) return;
      var boost = 1 + Math.min(Math.abs(velocity) * 0.25, 6);
      var dir = mq.dir * (velocity < -0.5 ? -1 : 1);
      mq.x += dir * mq.speed * boost;
      if (mq.x <= -w) mq.x += w;
      if (mq.x > 0) mq.x -= w;
      var skew = clamp(velocity * -0.25, -6, 6);
      mq.track.style.transform = "translate3d(" + mq.x.toFixed(2) + "px,0,0) skewX(" + skew.toFixed(2) + "deg)";
    });
  }

  /* ---------- 13. Main scroll loop ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      onScrollHeader(); updateHighlights(); updateProcess(); updateStack(); updateParallax();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  function loop() {
    if (marquees.length && !reduceMotion) tickMarquee();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- 14. Custom cursor ---------- */
  if (finePointer && !reduceMotion) {
    var cursor = document.createElement("div");
    cursor.className = "cursor"; cursor.setAttribute("aria-hidden", "true");
    cursor.innerHTML = '<span class="cursor-label"></span>';
    var dot = document.createElement("div");
    dot.className = "cursor-dot"; dot.setAttribute("aria-hidden", "true");
    body.appendChild(cursor); body.appendChild(dot);
    doc.classList.add("has-cursor");
    var label = $(".cursor-label", cursor);

    var mx = -100, my = -100, cx = -100, cy = -100;
    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      cursor.classList.remove("is-hidden"); dot.classList.remove("is-hidden");
    }, { passive: true });
    document.addEventListener("mouseleave", function () { cursor.classList.add("is-hidden"); dot.classList.add("is-hidden"); });

    (function follow() {
      cx = lerp(cx, mx, 0.18); cy = lerp(cy, my, 0.18);
      cursor.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0)";
      requestAnimationFrame(follow);
    })();

    document.addEventListener("mouseover", function (e) {
      var t = e.target.closest("[data-cursor]");
      var hov = e.target.closest("a, button, summary, label, input, select, textarea");
      if (t) { cursor.classList.add("is-label"); label.textContent = t.getAttribute("data-cursor"); }
      else { cursor.classList.remove("is-label"); }
      cursor.classList.toggle("is-hover", !!hov && !t);
      cursor.classList.toggle("on-dark", !!e.target.closest(".section--ink, .cta-band, .card--ink, .marquee--ink, .site-footer--dark"));
    });
  }

  /* ---------- 15. Magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    $$("[data-magnetic]").forEach(function (el) {
      var strength = parseFloat(el.getAttribute("data-magnetic")) || 0.3;
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2);
        var y = e.clientY - (r.top + r.height / 2);
        el.style.transform = "translate(" + (x * strength).toFixed(1) + "px," + (y * strength).toFixed(1) + "px)";
      });
      el.addEventListener("mouseleave", function () {
        el.style.transition = "transform .7s cubic-bezier(.34,1.56,.64,1)";
        el.style.transform = "";
        setTimeout(function () { el.style.transition = ""; }, 700);
      });
    });
  }

  /* ---------- 16. Tilt cards ---------- */
  if (finePointer && !reduceMotion) {
    $$("[data-tilt]").forEach(function (card) {
      var max = parseFloat(card.getAttribute("data-tilt")) || 6;
      if (!$(".card-glare", card)) {
        var g = document.createElement("span"); g.className = "card-glare"; card.appendChild(g);
      }
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.transform = "perspective(1000px) rotateX(" + ((0.5 - py) * max).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * max).toFixed(2) + "deg) translateY(-6px)";
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------- 17. Hero mouse parallax ---------- */
  var hero = $("[data-hero]");
  if (hero && finePointer && !reduceMotion) {
    var layers = $$("[data-depth]", hero);
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach(function (l) {
        var d = parseFloat(l.getAttribute("data-depth")) || 20;
        l.style.translate = (x * d).toFixed(1) + "px " + (y * d).toFixed(1) + "px";
      });
    });
  }

  /* ---------- 18. FAQ: one open at a time ---------- */
  $$(".faq-list").forEach(function (list) {
    var items = $$("details", list);
    items.forEach(function (d) {
      d.addEventListener("toggle", function () {
        if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; });
      });
    });
  });

  /* ---------- 19. Contact form → WhatsApp / Email ---------- */
  var form = $("#discovery-form");
  if (form) {
    var status = $(".form-status", form);
    var params = new URLSearchParams(window.location.search);
    // Preselect a capability if arriving from services (?interest=strategy)
    var pre = params.get("interest");
    if (pre) {
      var box = form.querySelector('input[name="interest"][data-key="' + pre + '"]');
      if (box) box.checked = true;
    }

    function val(name) {
      var el = form.elements[name];
      return el ? String(el.value || "").trim() : "";
    }
    function setError(name, msg) {
      var el = form.elements[name]; if (!el) return;
      var field = el.closest(".field");
      if (!field) return;
      field.classList.toggle("has-error", !!msg);
      var err = $(".field-error", field);
      if (err) err.textContent = msg || "";
      el.setAttribute("aria-invalid", msg ? "true" : "false");
    }
    function validate() {
      var ok = true, first = null;
      var name = val("name"), email = val("email"), phone = val("phone"), brief = val("brief");
      setError("name", ""); setError("email", ""); setError("phone", ""); setError("brief", "");
      if (name.length < 2) { setError("name", "Please tell us your name."); ok = false; first = first || "name"; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError("email", "That email doesn't look right."); ok = false; first = first || "email"; }
      if (!email && !phone) { setError("email", "Add an email or a phone number so we can reach you."); ok = false; first = first || "email"; }
      if (phone && phone.replace(/[^\d]/g, "").length < 8) { setError("phone", "Please enter a valid phone number."); ok = false; first = first || "phone"; }
      if (brief.length < 10) { setError("brief", "A line or two about what you're working on helps us prepare."); ok = false; first = first || "brief"; }
      if (first && form.elements[first]) form.elements[first].focus();
      return ok;
    }
    function buildMessage() {
      var interests = $$('input[name="interest"]:checked', form).map(function (c) { return c.value; });
      var lines = [
        "Hi Good Shot Media! I'd like to book a discovery call.",
        "",
        "Name: " + val("name")
      ];
      if (val("company")) lines.push("Company / Brand: " + val("company"));
      if (val("role")) lines.push("Role: " + val("role"));
      if (val("email")) lines.push("Email: " + val("email"));
      if (val("phone")) lines.push("Phone: " + val("phone"));
      if (val("website")) lines.push("Website / Instagram: " + val("website"));
      if (interests.length) lines.push("Interested in: " + interests.join(", "));
      if (val("stage")) lines.push("Stage: " + val("stage"));
      if (val("timeline")) lines.push("Timeline: " + val("timeline"));
      lines.push("", "What we're working on:", val("brief"));
      return lines.join("\n");
    }
    function showStatus(text) {
      if (!status) return;
      status.textContent = text;
      status.classList.add("is-visible");
    }

    // live-clear errors
    form.addEventListener("input", function (e) {
      var f = e.target.closest(".field");
      if (f && f.classList.contains("has-error")) { f.classList.remove("has-error"); }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (val("company_url_hp")) return; // honeypot
      if (!validate()) return;
      var url = waLink(buildMessage());
      var win = window.open(url, "_blank", "noopener");
      if (!win) window.location.href = url;
      showStatus("Opening WhatsApp with your details pre-filled. Just hit send there, and we'll reply to set up a time.");
    });

    var emailBtn = $("[data-send-email]", form);
    if (emailBtn) emailBtn.addEventListener("click", function () {
      if (!validate()) return;
      var subject = "Discovery call: " + (val("company") || val("name"));
      window.location.href = "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(buildMessage());
      showStatus("Opening your email app with the brief pre-filled.");
    });
  }
})();
