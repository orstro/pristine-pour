/* =========================================================
   PRISTINE POUR — interactions
   Clean, subtle motion. No shop, no dependencies.
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = root.classList.contains("motion-off");

  /* ---------- Year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky nav ---------- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 8) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  var burger = document.getElementById("burger");
  var navLinks = document.getElementById("navLinks");

  function closeMenu() {
    if (!navLinks || !burger) return;
    navLinks.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Hap menynë");
  }
  if (burger && navLinks) {
    burger.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Mbyll menynë" : "Hap menynë");
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          // Reveal on entry, and also if a fast jump/anchor link skipped past it.
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Animated counters ---------- */
  function animateCount(el) {
    var target = parseFloat(el.dataset.count) || 0;
    var suffix = el.dataset.suffix || "";
    el.dataset.animated = "1";
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    var duration = 1400;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    counters.forEach(function (el) {
      el.textContent = "0" + (el.dataset.suffix || "");
    });
    var countObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(function (el) {
      el.textContent = (el.dataset.count || "0") + (el.dataset.suffix || "");
    });
  }

  /* ---------- Roast meters ---------- */
  var meters = document.querySelectorAll(".roast__meter");
  function fillMeter(m) {
    var span = m.querySelector("span");
    var level = parseInt(m.dataset.level || "50", 10);
    if (span) span.style.width = level + "%";
    m.dataset.filled = "1";
  }
  if (!reduceMotion) {
    meters.forEach(function (m) {
      var span = m.querySelector("span");
      if (span) span.style.width = "0";
    });
  }
  if ("IntersectionObserver" in window && !reduceMotion) {
    var meterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            fillMeter(entry.target);
            meterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    meters.forEach(function (m) { meterObserver.observe(m); });
  } else {
    meters.forEach(fillMeter);
  }

  /* ---------- Viewport sweep (fallback for fast jumps / restored scroll) ----------
     IntersectionObserver never fires for an element that goes from below to
     above the viewport in a single jump, so we re-check on every scroll frame. */
  function sweep() {
    var limit = window.innerHeight;
    reveals.forEach(function (el) {
      if (el.classList.contains("in")) return;
      if (el.getBoundingClientRect().top < limit * 0.94) el.classList.add("in");
    });
    if (!reduceMotion) {
      counters.forEach(function (el) {
        if (el.dataset.animated) return;
        if (el.getBoundingClientRect().top < limit) animateCount(el);
      });
    }
    meters.forEach(function (m) {
      if (m.dataset.filled) return;
      if (m.getBoundingClientRect().top < limit) fillMeter(m);
    });
  }

  /* ---------- Ambient coffee beans & splashes (scroll parallax) ---------- */
  var fxCanvas = document.getElementById("ambientFxCanvas");
  var fxCtx = fxCanvas && fxCanvas.getContext ? fxCanvas.getContext("2d") : null;
  var fxItems = [];

  function rand(min, max) { return Math.random() * (max - min) + min; }

  function buildAmbientFx() {
    fxItems = [];
    if (!fxCanvas) return;
    var docH = Math.max(document.documentElement.scrollHeight, window.innerHeight * 2);
    var w = window.innerWidth;
    var countBeans = Math.max(18, Math.floor(w / 70));
    var countSplashes = Math.max(10, Math.floor(w / 120));

    for (var i = 0; i < countBeans; i++) {
      fxItems.push({
        type: "bean",
        x: rand(0.04, 0.96) * w,
        y: rand(0, docH),
        r: rand(7, 14),
        rot: rand(0, Math.PI),
        speed: rand(0.04, 0.16),
        drift: rand(-0.25, 0.25),
        alpha: rand(0.10, 0.22)
      });
    }
    for (var j = 0; j < countSplashes; j++) {
      fxItems.push({
        type: "splash",
        x: rand(0.06, 0.94) * w,
        y: rand(0, docH),
        r: rand(10, 22),
        rot: rand(0, Math.PI * 2),
        speed: rand(0.06, 0.20),
        drift: rand(-0.18, 0.18),
        alpha: rand(0.06, 0.13)
      });
    }
  }

  function resizeAmbientFx() {
    if (!fxCanvas || !fxCtx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(window.innerWidth * dpr);
    fxCanvas.height = Math.floor(window.innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawBean(x, y, r, rot, alpha) {
    fxCtx.save();
    fxCtx.translate(x, y);
    fxCtx.rotate(rot);
    fxCtx.globalAlpha = alpha;
    // bean body
    fxCtx.fillStyle = "#a26435";
    fxCtx.beginPath();
    fxCtx.ellipse(0, 0, r * 0.72, r, 0, 0, Math.PI * 2);
    fxCtx.fill();
    // inner crease
    fxCtx.strokeStyle = "rgba(255,245,235,0.55)";
    fxCtx.lineWidth = Math.max(1, r * 0.12);
    fxCtx.beginPath();
    fxCtx.moveTo(0, -r * 0.75);
    fxCtx.quadraticCurveTo(r * 0.25, 0, 0, r * 0.75);
    fxCtx.stroke();
    fxCtx.restore();
  }

  function drawSplash(x, y, r, rot, alpha) {
    fxCtx.save();
    fxCtx.translate(x, y);
    fxCtx.rotate(rot);
    fxCtx.globalAlpha = alpha;
    fxCtx.fillStyle = "#c78a52";
    // main droplet
    fxCtx.beginPath();
    fxCtx.moveTo(0, -r);
    fxCtx.quadraticCurveTo(r * 0.75, -r * 0.2, r * 0.55, r * 0.35);
    fxCtx.quadraticCurveTo(r * 0.2, r * 0.85, 0, r * 0.7);
    fxCtx.quadraticCurveTo(-r * 0.35, r * 0.85, -r * 0.6, r * 0.25);
    fxCtx.quadraticCurveTo(-r * 0.75, -r * 0.25, 0, -r);
    fxCtx.fill();
    // small side droplet
    fxCtx.beginPath();
    fxCtx.arc(r * 0.7, -r * 0.1, r * 0.22, 0, Math.PI * 2);
    fxCtx.fill();
    fxCtx.restore();
  }

  function drawAmbientFx() {
    if (!fxCtx || !fxCanvas) return;
    var w = window.innerWidth;
    var h = window.innerHeight;
    fxCtx.clearRect(0, 0, w, h);
    var scrollY = window.scrollY || window.pageYOffset || 0;
    var docH = Math.max(document.documentElement.scrollHeight, window.innerHeight * 2);

    for (var i = 0; i < fxItems.length; i++) {
      var it = fxItems[i];
      // parallax: move opposite to scroll at different speeds
      var py = (it.y - scrollY * it.speed) % (docH + 200);
      if (py < -120) py += docH + 200;
      var px = it.x + Math.sin((scrollY * 0.002) + it.y * 0.01) * 18 * it.drift;
      // keep within horizontal bounds loosely
      if (px < -60) px += w + 120;
      if (px > w + 60) px -= w + 120;

      // only draw when near viewport
      if (py < -100 || py > h + 100) continue;

      if (it.type === "bean") {
        drawBean(px, py, it.r, it.rot + scrollY * 0.0004 * it.drift, it.alpha);
      } else {
        drawSplash(px, py, it.r, it.rot + scrollY * 0.0002 * it.drift, it.alpha);
      }
    }
  }

  if (fxCtx) {
    resizeAmbientFx();
    buildAmbientFx();
    window.addEventListener("resize", function () {
      resizeAmbientFx();
      buildAmbientFx();
      drawAmbientFx();
    });
  }

  var rafQueued = false;
  function renderScrollEffects() {
    rafQueued = false;
    sweep();
    drawBgFilm();
    drawScrollFilms();
    applyScrollMotion();
    drawAmbientFx();
  }
  function queueScrollEffects() {
    if (rafQueued) return;
    rafQueued = true;
    requestAnimationFrame(renderScrollEffects);
  }
  window.addEventListener("scroll", queueScrollEffects, { passive: true });
  window.addEventListener("resize", function(){
    // recompute canvas internal height for responsive aspect
    scrollFilms.forEach(function(f){
      var r = f.el.getBoundingClientRect();
      var h = Math.round(960 * (r.height / Math.max(r.width,1)));
      if (h && isFinite(h)) f.canvas.height = h;
      f.ready = false;
    });
    queueScrollEffects();
  });
  window.addEventListener("load", queueScrollEffects);
  setTimeout(queueScrollEffects, 60);
  setTimeout(queueScrollEffects, 300);
  queueScrollEffects();

  /* ---------- Ambient background film (scroll-scrubbed) ---------- */
  var FILM_TOTAL = 36;
  var filmWrap = document.getElementById("bgFilm");
  var filmCanvas = document.getElementById("bgFilmCanvas");
  var filmCtx = filmCanvas && filmCanvas.getContext ? filmCanvas.getContext("2d") : null;
  var filmFrames = [];
  var filmReady = false;

  function loadFrames(base, total) {
    var arr = [];
    for (var i = 1; i <= total; i++) {
      (function(index){
        var img = new Image();
        img.decoding = "async";
        img.onload = function () { queueScrollEffects(); };
        img.src = base + "/frame-" + (index < 10 ? "0" : "") + index + ".jpg";
        arr[index - 1] = img;
      })(i);
    }
    return arr;
  }

  function drawFrame(ctx, canvas, frames, progress) {
    if (!ctx || !frames.length) return false;
    var total = frames.length;
    var pos = Math.min(Math.max(progress, 0), 1) * (total - 1);
    var lo = Math.floor(pos);
    var hi = Math.min(lo + 1, total - 1);
    var mix = pos - lo;
    var a = frames[lo];
    var b = frames[hi];
    if (!a || !a.complete || !a.naturalWidth) return false;
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    function drawCover(img) {
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var scale = Math.max(w / iw, h / ih);
      var dw = iw * scale;
      var dh = ih * scale;
      var dx = (w - dw) / 2;
      var dy = (h - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    ctx.globalAlpha = 1;
    drawCover(a);
    if (b && b !== a && b.complete && b.naturalWidth && mix > 0.02) {
      ctx.globalAlpha = mix;
      drawCover(b);
      ctx.globalAlpha = 1;
    }
    return true;
  }

  function drawBgFilm() {
    if (!filmCtx || reduceMotion) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    if (drawFrame(filmCtx, filmCanvas, filmFrames, progress) && !filmReady && filmWrap) {
      filmReady = true;
      filmWrap.classList.add("is-ready");
    }
  }

  if (filmCtx) {
    filmFrames = loadFrames("assets/film", FILM_TOTAL);
  }

  /* ---------- Scroll-scrubbed product films (Blender frame sequences) ---------- */
  var scrollFilms = [];
  document.querySelectorAll("[data-scroll-film]").forEach(function (el) {
    var canvas = el.querySelector(".scroll-canvas");
    if (!canvas || !canvas.getContext) return;
    var base = el.getAttribute("data-scroll-film");
    var total = parseInt(el.getAttribute("data-scroll-frames") || "36", 10);
    var start = parseFloat(el.getAttribute("data-scroll-start") || "0");
    var end = parseFloat(el.getAttribute("data-scroll-end") || "1");
    var ctx = canvas.getContext("2d");
    // match canvas resolution to source aspect
    var rect = el.getBoundingClientRect();
    canvas.width = 960;
    canvas.height = Math.round(960 * (rect.height / Math.max(rect.width, 1)));
    if (!canvas.height || !isFinite(canvas.height)) canvas.height = 540;
    scrollFilms.push({
      el: el, canvas: canvas, ctx: ctx, frames: loadFrames(base, total),
      start: start, end: end, ready: false
    });
  });

  function drawScrollFilms() {
    var vh = window.innerHeight;
    scrollFilms.forEach(function (f) {
      var r = f.el.getBoundingClientRect();
      // progress based on element position through viewport
      var total = vh + r.height;
      var p = (vh - r.top) / Math.max(total, 1);
      p = Math.min(Math.max(p, 0), 1);
      // remap into configured window for extra control
      var local = (p - f.start) / Math.max(f.end - f.start, 0.0001);
      local = Math.min(Math.max(local, 0), 1);
      if (drawFrame(f.ctx, f.canvas, f.frames, local) && !f.ready) {
        f.ready = true;
        f.el.classList.add("has-scroll-film");
      }
    });
  }

  /* ---------- Scroll-driven "alive" motion (parallax/tilt) ---------- */
  var motionItems = [];
  function collectMotionItems() {
    motionItems = [];
    document.querySelectorAll(".gallery__item, .card__media").forEach(function (wrap) {
      var img = wrap.querySelector("img");
      if (img) motionItems.push({ el: img, type: "parallax", strength: 22 });
    });
    document.querySelectorAll(".value, .review").forEach(function (el) {
      motionItems.push({ el: el, type: "lift", strength: 8 });
    });
  }
  collectMotionItems();

  function applyScrollMotion() {
    if (reduceMotion) {
      motionItems.forEach(function (item) { item.el.style.transform = ""; });
      return;
    }
    var vh = window.innerHeight;
    motionItems.forEach(function (item) {
      var r = item.el.getBoundingClientRect();
      if (r.bottom < -40 || r.top > vh + 40) return;
      var center = (r.top + r.height / 2 - vh / 2) / (vh / 2);
      center = Math.max(-1.2, Math.min(1.2, center));
      if (item.type === "parallax") {
        var y = -center * item.strength;
        item.el.style.transform = "translate3d(0," + y.toFixed(2) + "px,0) scale(1.08)";
      } else if (item.type === "lift") {
        var ry = center * -1.4;
        item.el.style.transform = "perspective(900px) rotateX(" + ry.toFixed(2) + "deg) translate3d(0," + (Math.abs(center) * -item.strength).toFixed(2) + "px,0)";
      }
    });
  }

  /* ---------- Brewing methods ---------- */
  var methods = {
    v60: {
      stats: [
        { label: "Raporti", value: "1:16" },
        { label: "Temperatura", value: "92–94°C" },
        { label: "Koha", value: "2:30–3:00" }
      ],
      desc: "Metoda më e pastër për të nxjerrë në pah origjinën dhe notesat e hollë të kokrrës.",
      steps: [
        "<strong>15g kafe</strong> e bluar mesatarisht imët në filtër V60.",
        "Shpëlaj filtrin me ujë të nxehtë dhe hidh ujin.",
        "<strong>Bloom:</strong> derdh 45ml ujë dhe prit 30 sekonda.",
        "Derdh gradualisht deri në <strong>250ml</strong>, në rrathë të ngadaltë."
      ]
    },
    press: {
      stats: [
        { label: "Raporti", value: "1:15" },
        { label: "Temperatura", value: "94°C" },
        { label: "Koha", value: "4:00" }
      ],
      desc: "Trupi i plotë dhe vajrat natyralë — ideale për një filxhan të pasur në mëngjes.",
      steps: [
        "<strong>20g kafe</strong> e bluar trashë në French Press.",
        "Shto <strong>300ml</strong> ujë të nxehtë dhe përziej butë.",
        "Vendos kapakun dhe prit <strong>4 minuta</strong>.",
        "Shtyp pistonin ngadalë dhe servir menjëherë."
      ]
    },
    espresso: {
      stats: [
        { label: "Raporti", value: "1:2" },
        { label: "Temperatura", value: "93°C" },
        { label: "Koha", value: "25–30s" }
      ],
      desc: "Baza e çdo kafeje me qumësht. Koncentrim, ëmbëlsi dhe kremë e artë.",
      steps: [
        "Dozë <strong>18g</strong> kafe e bluar imët në portafilter.",
        "Tampo në mënyrë të barabartë dhe pastro skajet.",
        "Nis ekstraktimin për <strong>36g</strong> espresso.",
        "Rregullo bluarjen sipas shijes."
      ]
    },
    moka: {
      stats: [
        { label: "Raporti", value: "1:10" },
        { label: "Temperatura", value: "Mesatare" },
        { label: "Koha", value: "4–5 min" }
      ],
      desc: "Kafe e fortë, intensive dhe nostalgjike — tradita italiane në shtëpi.",
      steps: [
        "Mbush kazanin me ujë deri nën valvulën.",
        "Shto kafe të bluar mesatarisht, pa e tampuar.",
        "Vendos mbi zjarr mesatar me kapak të hapur.",
        "Hiqe nga zjarri sapo kafeja të gurgullojë."
      ]
    }
  };

  var tabs = document.querySelectorAll(".tab");
  var brewContent = document.getElementById("brewContent");

  function renderBrew(key) {
    var m = methods[key];
    if (!m || !brewContent) return;
    var statsHtml = m.stats
      .map(function (s) {
        return '<div class="brew__stat"><span>' + s.label + "</span><strong>" + s.value + "</strong></div>";
      })
      .join("");
    var stepsHtml = m.steps
      .map(function (step, i) {
        return '<div class="brew__step"><span class="num">' + (i + 1) + "</span><p>" + step + "</p></div>";
      })
      .join("");
    brewContent.innerHTML =
      '<div class="brew__stats">' + statsHtml + "</div>" +
      '<p class="brew__method-desc">' + m.desc + "</p>" +
      '<div class="brew__steps">' + stepsHtml + "</div>";
    brewContent.style.animation = "none";
    void brewContent.offsetWidth;
    brewContent.style.animation = "";
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderBrew(tab.dataset.method);
    });
  });
  renderBrew("v60");

  /* ---------- Toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2800);
  }

  /* ---------- Newsletter ---------- */
  var form = document.getElementById("signupForm");
  var emailInput = document.getElementById("signupEmail");
  var msg = document.getElementById("signupMsg");

  if (form && emailInput && msg) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = emailInput.value.trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!valid) {
        msg.style.color = "#b3261e";
        msg.textContent = "Ju lutem shkruani një email të saktë.";
        emailInput.focus();
        return;
      }
      msg.style.color = "#2f6d3a";
      msg.textContent = "Faleminderit! Kodi juaj i zbritjes: PRISTINE10";
      emailInput.value = "";
      showToast("Regjistrimi u krye — shihemi në kafene! (demo)");
    });
  }

  /* ---------- Motion toggle ---------- */
  var motionToggle = document.getElementById("motionToggle");
  if (motionToggle) {
    motionToggle.setAttribute("aria-pressed", String(!reduceMotion));
    motionToggle.setAttribute("aria-label", reduceMotion ? "Aktivizo animacionet" : "Ndal animacionet");

    motionToggle.addEventListener("click", function () {
      reduceMotion = !reduceMotion;
      root.classList.toggle("motion-off", reduceMotion);
      root.classList.toggle("motion-on", !reduceMotion);
      try {
        localStorage.setItem("pp-motion", reduceMotion ? "off" : "on");
      } catch (e) {}

      motionToggle.setAttribute("aria-pressed", String(!reduceMotion));
      motionToggle.setAttribute("aria-label", reduceMotion ? "Aktivizo animacionet" : "Ndal animacionet");

      if (reduceMotion) {
        reveals.forEach(function (el) { el.classList.add("in"); });
        meters.forEach(fillMeter);
        counters.forEach(function (el) {
          el.dataset.animated = "1";
          el.textContent = (el.dataset.count || "0") + (el.dataset.suffix || "");
        });
      } else {
        counters.forEach(function (el) {
          if (!el.dataset.animated) animateCount(el);
        });
        queueFilm();
      }
    });
  }
})();
