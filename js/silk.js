/* ==========================================================
   Silk Scroll
   - Mouse-wheel scrolling glides with inertia (touch and keyboard
     scrolling stay native).
   - Menu and in-page links glide to their section the same way.
   - Section headings rise word by word from behind a mask.
   - Blocks open like a curtain from the bottom.
   - Reveals replay when you scroll back up and down again.
   - The hero content drifts and fades as you scroll away (parallax).
   Turned off completely when the visitor prefers reduced motion.
   ========================================================== */
(function () {
  'use strict';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var root = document.documentElement;
  root.classList.add('silk');
  root.style.scrollBehavior = 'auto';

  /* ---------- Smooth inertial wheel scrolling ---------- */
  var target = window.scrollY, cur = window.scrollY, running = false, EASE = 0.085;
  function maxY() { return root.scrollHeight - window.innerHeight; }
  function clamp(y) { return Math.max(0, Math.min(maxY(), y)); }
  function step() {
    cur += (target - cur) * EASE;
    if (Math.abs(target - cur) < 0.5) { cur = target; window.scrollTo(0, cur); running = false; return; }
    window.scrollTo(0, cur);
    requestAnimationFrame(step);
  }
  function glideTo(y) { target = clamp(y); if (!running) { running = true; cur = window.scrollY; requestAnimationFrame(step); } }

  window.addEventListener('wheel', function (e) {
    if (e.ctrlKey || document.querySelector('dialog[open]')) return;          // zoom, or a dialog is open
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;                       // sideways trackpad swipe
    var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    e.preventDefault();
    if (!running) target = window.scrollY;
    glideTo(target + dy);
  }, { passive: false });

  // Keep in step with scrolling that did not come from the wheel (keys, scrollbar, touch).
  window.addEventListener('scroll', function () { if (!running) { cur = target = window.scrollY; } }, { passive: true });

  /* ---------- Links glide to their section ---------- */
  var navH = parseFloat(getComputedStyle(root).getPropertyValue('--nav-h')) || 68;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = id && document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    glideTo(el.getBoundingClientRect().top + window.scrollY - navH);
  });
  var toTop = document.getElementById('toTop');
  if (toTop) toTop.addEventListener('click', function () { glideTo(0); });

  /* ---------- Headings: split into masked words ---------- */
  document.querySelectorAll('.hero h1, .section h2').forEach(function (h) {
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            var w = document.createElement('span'); w.className = 'w';
            var inner = document.createElement('span'); inner.textContent = t;
            w.appendChild(inner); frag.appendChild(w);
          });
          ch.parentNode.replaceChild(frag, ch);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') walk(ch);
      });
    })(h);
    h.querySelectorAll('.w > span').forEach(function (s, i) { s.style.transitionDelay = (i * 0.07) + 's'; });
  });

  /* ---------- Staggered curtain reveal for blocks ---------- */
  document.querySelectorAll('.projects, .skills-grid').forEach(function (g) {
    Array.prototype.slice.call(g.children).forEach(function (c, i) { c.style.transitionDelay = (0.12 * i) + 's'; });
  });

  /* ---------- Replay reveals when scrolling back ---------- */
  // Blocks are fully clipped before they open, so the observer watches their
  // parent container and opens every block inside it together (staggered).
  var BLOCK = /\b(card|project|paper)\b/;
  function fill(el) {
    el.querySelectorAll('.skill__bar i').forEach(function (b) { b.style.width = getComputedStyle(b).getPropertyValue('--w').trim(); });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var items = en.target._silkItems || [en.target];
        if (en.isIntersecting) items.forEach(function (el) { el.classList.add('in'); fill(el); });
        else if (en.boundingClientRect.top > 0) items.forEach(function (el) { el.classList.remove('in'); });   // only once it is below the screen again
      });
    }, { threshold: 0.12 });
    var watched = [];
    document.querySelectorAll('.reveal').forEach(function (el) {
      if (BLOCK.test(el.className)) {
        var p = el.parentElement;
        if (!p._silkItems) { p._silkItems = []; watched.push(p); }
        p._silkItems.push(el);
      } else watched.push(el);
    });
    watched.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Hero parallax ---------- */
  var heroGrid = document.querySelector('.hero__grid');
  if (heroGrid) {
    var ticking = false;
    function para() {
      ticking = false;
      var y = window.scrollY, h = window.innerHeight;
      if (y > h * 1.2) return;
      heroGrid.style.transform = 'translate3d(0,' + (y * 0.22) + 'px,0)';
      heroGrid.style.opacity = String(Math.max(0, 1 - y / (h * 0.9)));
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(para); } }, { passive: true });
    para();
  }
})();
