(function () {
  'use strict';

  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  var toTop = document.getElementById('toTop');

  // Footer year
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // Mobile menu
  function closeMenu() {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('menu-open');
  }
  toggle.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('menu-open', open);
  });
  links.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  // Scroll state: navbar background + back-to-top
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    nav.classList.toggle('scrolled', y > 10);
    toTop.classList.toggle('show', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Active nav link
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navAnchors = {};
  links.querySelectorAll('a').forEach(function (a) { navAnchors[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          Object.keys(navAnchors).forEach(function (k) { navAnchors[k].classList.remove('active'); });
          if (navAnchors[en.target.id]) navAnchors[en.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  // Reveal on scroll + skill bar animation
  var reveals = document.querySelectorAll('.reveal');
  var bars = document.querySelectorAll('.skill__bar i');
  function fillBars(scope) {
    scope.querySelectorAll('.skill__bar i').forEach(function (b) {
      b.style.width = getComputedStyle(b).getPropertyValue('--w').trim();
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          fillBars(en.target);
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
    fillBars(document);
  }

  // Placeholder project links shouldn't jump to top
  document.querySelectorAll('a[data-placeholder="true"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
    a.setAttribute('aria-disabled', 'true');
    a.style.opacity = '.6';
    a.style.cursor = 'default';
  });

  // CV placeholder: explain until a real CV file is added
  var cv = document.getElementById('cvBtn');
  if (cv) {
    cv.addEventListener('click', function (e) {
      if (cv.getAttribute('href') === 'assets/CV-placeholder.pdf') {
        e.preventDefault();
        alert('CV coming soon. Add your PDF to the assets folder and update the Download CV link in index.html.');
      }
    });
  }

  // Project dialogs
  document.querySelectorAll('[data-open]').forEach(function (btn) {
    var dlg = document.getElementById(btn.getAttribute('data-open'));
    if (!dlg) return;
    btn.addEventListener('click', function () {
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      document.body.classList.add('modal-open');
    });
    dlg.addEventListener('close', function () { document.body.classList.remove('modal-open'); });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.hasAttribute('data-close')) {
        if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
        document.body.classList.remove('modal-open');
      }
    });
  });
})();
