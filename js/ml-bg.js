/* ==========================================================
   ML background animations, one per section, in sequence:
   01 K-Means (hero) → 02 Neural Network (about) → 03 Training
   Curves (skills) → 04 Decision Tree (projects) → 05 Gradient
   Descent (goals). Each runs only while its section is on screen.
   Usage: <section data-ml="kmeans|neural|training|tree|descent"
          data-ml-tone="dark|dim|light">
   ========================================================== */
(function () {
  'use strict';
  if (!window.requestAnimationFrame || !document.createElement('canvas').getContext) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TONES = {
    dark:  { pts: ['#34d399', '#22d3ee', '#c084fc'], line: '45,212,191', text: '#ccfbf1', muted: 'rgba(204,251,241,.55)', panel: 'rgba(12,34,48,.88)', edge: '#1f4d5c', alpha: 1 },
    dim:   { pts: ['#34d399', '#22d3ee', '#c084fc'], line: '45,212,191', text: '#ccfbf1', muted: 'rgba(204,251,241,.5)', panel: 'rgba(10,29,41,.92)', edge: '#1f4d5c', alpha: .7 },
    light: { pts: ['#0d9488', '#0891b2', '#9333ea'], line: '13,148,136', text: '#0f4c4a', muted: 'rgba(15,76,74,.55)', panel: 'rgba(255,255,255,.92)', edge: '#b7dcd8', alpha: .9 }
  };
  var STEPS = { kmeans: '01', neural: '02', training: '03', tree: '04', descent: '05' };
  var NAMES = { kmeans: 'k-means clustering', neural: 'neural network', training: 'model training', tree: 'decision tree', descent: 'gradient descent' };

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function gauss() { return Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(6.2832 * Math.random()); }

  /* ---------------- 01 K-Means ---------------- */
  var kmeans = {
    init: function (s) {
      var W = s.W, H = s.H, wide = W > 760;
      var ctr = wide ? [[.5, .22], [.6, .8], [.93, .5]] : [[.2, .2], [.75, .55], [.35, .88]];
      var per = wide ? 60 : 32;
      s.P = []; s.C = [];
      ctr.forEach(function (c) {
        var cx = c[0] * W + rnd(-30, 30), cy = c[1] * H + rnd(-25, 25);
        for (var i = 0; i < per; i++) s.P.push({ x: cx + gauss() * W * (wide ? .055 : .09), y: cy + gauss() * H * .08, k: 0 });
      });
      for (var j = 0; j < 3; j++) { var x = rnd(.1, .95) * W, y = rnd(.1, .9) * H; s.C.push({ x: x, y: y, tx: x, ty: y }); }
      s.it = 0; s.timer = 0; s.done = 0; kmeans.assign(s);
      s.caption('iteration 0');
    },
    assign: function (s) {
      s.P.forEach(function (p) {
        var b = 0, bd = 1e12;
        s.C.forEach(function (q, i) { var d = (p.x - q.tx) * (p.x - q.tx) + (p.y - q.ty) * (p.y - q.ty); if (d < bd) { bd = d; b = i; } });
        p.k = b;
      });
    },
    move: function (s) {
      var mv = 0;
      s.C.forEach(function (q, i) {
        var sx = 0, sy = 0, n = 0;
        s.P.forEach(function (p) { if (p.k === i) { sx += p.x; sy += p.y; n++; } });
        if (!n) return;
        mv += Math.hypot(sx / n - q.tx, sy / n - q.ty); q.tx = sx / n; q.ty = sy / n;
      });
      return mv;
    },
    draw: function (s, c, T) {
      if (++s.timer > 80) {
        s.timer = 0;
        if (s.done) { if (++s.done > 4) return kmeans.init(s); }
        else { var mv = kmeans.move(s); kmeans.assign(s); s.it++; if (mv < 1) s.done = 1; s.caption('iteration ' + s.it + (s.done ? ' · converged' : '')); }
      }
      s.C.forEach(function (q) { q.x += (q.tx - q.x) * .06; q.y += (q.ty - q.y) * .06; });
      c.lineWidth = 1;
      s.P.forEach(function (p) { var q = s.C[p.k]; c.strokeStyle = T.pts[p.k] + '30'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); });
      s.P.forEach(function (p) { c.fillStyle = T.pts[p.k]; c.globalAlpha = .85 * T.alpha; c.beginPath(); c.arc(p.x, p.y, 2.6, 0, 7); c.fill(); });
      c.globalAlpha = T.alpha;
      s.C.forEach(function (q, i) {
        c.strokeStyle = T.pts[i]; c.lineWidth = 2; c.beginPath();
        c.moveTo(q.x - 7, q.y - 7); c.lineTo(q.x + 7, q.y + 7); c.moveTo(q.x + 7, q.y - 7); c.lineTo(q.x - 7, q.y + 7); c.stroke();
        c.lineWidth = 1; c.beginPath(); c.arc(q.x, q.y, 13, 0, 7); c.stroke();
      });
    }
  };

  /* ---------------- 02 Neural network ---------------- */
  var neural = {
    init: function (s) {
      var n = Math.max(24, Math.min(80, Math.round(s.W * s.H / 17000)));
      s.N = [];
      for (var i = 0; i < n; i++) s.N.push({ x: rnd(0, s.W), y: rnd(0, s.H), vx: rnd(-.2, .2), vy: rnd(-.2, .2) });
      s.caption('nodes ' + n + ' · weights updating');
    },
    draw: function (s, c, T) {
      var N = s.N, i, j, a, b, d, m = s.mouse;
      for (i = 0; i < N.length; i++) { a = N[i]; a.x += a.vx; a.y += a.vy; if (a.x < 0 || a.x > s.W) a.vx *= -1; if (a.y < 0 || a.y > s.H) a.vy *= -1; }
      for (i = 0; i < N.length; i++) {
        a = N[i];
        for (j = i + 1; j < N.length; j++) {
          b = N[j]; d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) { c.strokeStyle = 'rgba(' + T.line + ',' + (.32 * (1 - d / 130) * T.alpha) + ')'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
        }
        d = Math.hypot(a.x - m.x, a.y - m.y);
        if (d < 160) { c.strokeStyle = 'rgba(' + T.line + ',' + (.6 * (1 - d / 160) * T.alpha) + ')'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(m.x, m.y); c.stroke(); }
        c.fillStyle = T.pts[i % 3]; c.globalAlpha = .8 * T.alpha; c.beginPath(); c.arc(a.x, a.y, 2, 0, 7); c.fill(); c.globalAlpha = 1;
      }
    }
  };

  /* ---------------- 03 Training curves ---------------- */
  var training = {
    init: function (s) {
      s.E = 60; s.e = 0; s.hold = 0; s.loss = []; s.vl = []; s.acc = [];
      for (var i = 0; i <= s.E; i++) {
        var p = i / s.E;
        s.loss.push(.08 + .62 * Math.exp(-p * 5) + gauss() * .012);
        s.vl.push(.14 + .56 * Math.exp(-p * 4.2) + gauss() * .018 + (p > .75 ? (p - .75) * .12 : 0));
        s.acc.push(.5 + .43 * (1 - Math.exp(-p * 5.5)) + gauss() * .006);
      }
    },
    draw: function (s, c, T) {
      var x0 = s.W * .04, x1 = Math.min(s.W * .94, s.W - 40), y0 = s.H * .9, y1 = s.H * .12;
      function X(i) { return x0 + (x1 - x0) * i / s.E; }
      function Y(v) { return y0 - (y0 - y1) * v; }
      c.globalAlpha = T.alpha; c.font = '11px ui-monospace,Menlo,monospace'; c.lineWidth = 1;
      for (var v = 0; v <= 1.001; v += .25) {
        c.strokeStyle = 'rgba(' + T.line + ',.12)'; c.beginPath(); c.moveTo(x0, Y(v)); c.lineTo(x1, Y(v)); c.stroke();
        c.fillStyle = T.muted; c.fillText(v.toFixed(2), x1 + 6, Y(v) + 4);
      }
      if (s.hold) { if (++s.hold > 180) { training.init(s); return; } }
      else { s.e = Math.min(s.E, s.e + .1); if (s.e >= s.E) s.hold = 1; }
      var n = Math.floor(s.e);
      c.fillStyle = 'rgba(' + T.line + ',.07)'; c.beginPath(); c.moveTo(X(0), y0);
      for (var i = 0; i <= n; i++) c.lineTo(X(i), Y(s.acc[i]));
      c.lineTo(X(n), y0); c.fill();
      function line(arr, col, w, dash) {
        c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.beginPath();
        for (var k = 0; k <= n; k++) { if (k) c.lineTo(X(k), Y(arr[k])); else c.moveTo(X(k), Y(arr[k])); }
        c.stroke(); c.setLineDash([]); c.lineWidth = 1;
        c.fillStyle = col; c.beginPath(); c.arc(X(n), Y(arr[n]), 3.5, 0, 7); c.fill();
      }
      line(s.loss, T.pts[1], 2); line(s.vl, T.pts[2], 1.6, [5, 4]); line(s.acc, T.pts[0], 2.4);
      s.caption('epoch ' + n + '/' + s.E + ' · loss ' + s.loss[n].toFixed(3) + ' · val_acc ' + s.acc[n].toFixed(3));
    }
  };

  /* ---------------- 04 Decision tree ---------------- */
  var LBL = [['age > 60'], ['glucose > 140', 'hypertension'], ['bmi > 30', 'heart_disease', 'smoker', 'age > 75'],
    ['no stroke', 'stroke', 'no stroke', 'stroke', 'no stroke', 'stroke', 'no stroke', 'stroke']];
  var tree = {
    init: function (s) {
      s.f = 0; s.path = null; s.levels = 3;
      // On wide screens the tree sits beside the section heading, clear of the cards.
      var head = s.sec.querySelector('.section-head'), wide = s.W > 900 && head;
      if (wide) {
        var hb = head.getBoundingClientRect(), sb = s.sec.getBoundingClientRect();
        s.box = { x: Math.max(hb.right - sb.left + 40, s.W * .52), w: 0, y: 34, h: Math.max(110, hb.bottom - sb.top - 40) };
        s.box.w = Math.min(s.W * .97, sb.width - (sb.width - s.sec.querySelector('.container').getBoundingClientRect().right + sb.left)) - s.box.x;
      } else s.box = { x: s.W * .03, w: s.W * .94, y: s.H * .06, h: s.H * .8 };
      s.labels = !!wide;
      s.caption('max_depth ' + (s.levels - 1));
    },
    pos: function (s, d, i) {
      var B = s.box, n = Math.pow(2, d), gap = B.h / (s.levels - 1);
      return [B.x + B.w * (i + .5) / n, B.y + gap * d];
    },
    label: function (s, d, i) { return d === s.levels - 1 ? (i % 2 ? 'stroke' : 'no stroke') : LBL[d][i]; },
    draw: function (s, c, T) {
      s.f++; var L = s.levels, shown = Math.min(L, s.f / 45), d, i, a, p, q, x, y;
      c.lineWidth = 1;
      for (d = 1; d < L; d++) for (i = 0; i < Math.pow(2, d); i++) {
        a = Math.min(1, Math.max(0, shown - d)); if (a <= 0) continue;
        p = tree.pos(s, d - 1, i >> 1); q = tree.pos(s, d, i);
        c.strokeStyle = 'rgba(' + T.line + ',' + (.35 * a * T.alpha) + ')'; c.beginPath(); c.moveTo(p[0], p[1]);
        c.bezierCurveTo(p[0], (p[1] + q[1]) / 2, q[0], (p[1] + q[1]) / 2, q[0], p[1] + (q[1] - p[1]) * a); c.stroke();
      }
      if (shown >= L && !s.path) { s.path = [0]; for (d = 1; d < L; d++) s.path.push(s.path[d - 1] * 2 + (Math.random() < .5 ? 0 : 1)); s.pf = 0; }
      var prog = -1;
      if (s.path) {
        s.pf++; prog = Math.min(L - 1, s.pf / 40);
        c.strokeStyle = T.pts[0]; c.globalAlpha = T.alpha; c.lineWidth = 2.4;
        for (d = 1; d <= Math.floor(prog); d++) {
          p = tree.pos(s, d - 1, s.path[d - 1]); q = tree.pos(s, d, s.path[d]);
          c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(p[0], (p[1] + q[1]) / 2, q[0], (p[1] + q[1]) / 2, q[0], q[1]); c.stroke();
        }
        c.lineWidth = 1;
        d = Math.min(L - 1, Math.floor(prog)); var fr = prog - d;
        if (d < L - 1) { p = tree.pos(s, d, s.path[d]); q = tree.pos(s, d + 1, s.path[d + 1]); x = p[0] + (q[0] - p[0]) * fr; y = p[1] + (q[1] - p[1]) * fr; }
        else { q = tree.pos(s, L - 1, s.path[L - 1]); x = q[0]; y = q[1]; }
        c.fillStyle = T.pts[0]; c.shadowColor = T.pts[0]; c.shadowBlur = 12; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.shadowBlur = 0;
        if (prog >= L - 1) {
          s.caption('prediction: ' + tree.label(s, L - 1, s.path[L - 1]));
          if (s.pf > 40 * (L - 1) + 150) { s.path = null; }
        } else s.caption('max_depth ' + (L - 1) + ' · classifying sample');
      }
      c.font = '11px ui-monospace,Menlo,monospace'; c.textAlign = 'center';
      for (d = 0; d < L; d++) for (i = 0; i < Math.pow(2, d); i++) {
        a = Math.min(1, Math.max(0, shown - d + .3)); if (a <= 0) continue;
        q = tree.pos(s, d, i); var txt = tree.label(s, d, i), w = c.measureText(txt).width + 14, leaf = d === L - 1;
        var on = s.path && s.path[d] === i && prog >= d, pos = txt === 'stroke';
        if (!s.labels) { c.globalAlpha = a * T.alpha; c.fillStyle = on ? T.pts[0] : (leaf ? (pos ? T.pts[2] : T.pts[1]) : T.edge); c.beginPath(); c.arc(q[0], q[1], on ? 5 : 4, 0, 7); c.fill(); continue; }
        c.globalAlpha = a * T.alpha * (on ? 1.4 : 1);
        c.fillStyle = T.panel; c.strokeStyle = on ? T.pts[0] : (leaf ? (pos ? T.pts[2] : T.pts[1]) : T.edge);
        c.beginPath(); if (c.roundRect) c.roundRect(q[0] - w / 2, q[1] - 11, w, 22, leaf ? 11 : 5); else c.rect(q[0] - w / 2, q[1] - 11, w, 22);
        c.fill(); c.stroke();
        c.fillStyle = leaf ? (pos ? T.pts[2] : T.pts[1]) : T.text; c.fillText(txt, q[0], q[1] + 4);
      }
      c.globalAlpha = 1; c.textAlign = 'left';
    }
  };

  /* ---------------- 05 Gradient descent ---------------- */
  var descent = {
    init: function (s) {
      var W = s.W, H = s.H, wide = W > 760;
      s.wells = [
        { x: (wide ? .86 : .7) * W, y: .3 * H, a: 1 / Math.pow(W * (wide ? .12 : .25), 2), b: 1 / Math.pow(H * .3, 2), r: -.5, o: .062 },
        { x: (wide ? .1 : .25) * W, y: .78 * H, a: 1 / Math.pow(W * (wide ? .1 : .2), 2), b: 1 / Math.pow(H * .22, 2), r: .6, o: .35 }
      ];
      descent.ball(s);
    },
    ball: function (s) { s.b = { x: rnd(.4, .6) * s.W, y: rnd(.85, .98) * s.H, vx: 0, vy: 0 }; s.tr = []; s.step = 0; s.rest = 0; },
    F: function (s, x, y) {
      var best = null;
      s.wells.forEach(function (w) {
        var dx = x - w.x, dy = y - w.y, cs = Math.cos(w.r), sn = Math.sin(w.r), u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
        var f = w.a * u * u + w.b * v * v + w.o;
        if (!best || f < best.f) best = { f: f, gx: 2 * w.a * u * cs - 2 * w.b * v * sn, gy: 2 * w.a * u * sn + 2 * w.b * v * cs };
      });
      return best;
    },
    draw: function (s, c, T) {
      c.lineWidth = 1;
      s.wells.forEach(function (w) {
        var k = 0;
        for (var Lv = .06; Lv < 4; Lv *= 1.55, k++) {
          c.strokeStyle = 'rgba(' + T.line + ',' + (Math.max(.05, .34 - k * .028) * T.alpha) + ')';
          c.beginPath(); c.ellipse(w.x, w.y, Math.sqrt(Lv / w.a), Math.sqrt(Lv / w.b), w.r, 0, 7); c.stroke();
        }
      });
      var b = s.b, g = descent.F(s, b.x, b.y);
      if (s.rest) { if (++s.rest > 150) descent.ball(s); }
      else {
        b.vx = .86 * b.vx - g.gx * s.W * .02; b.vy = .86 * b.vy - g.gy * s.H * .02;
        var sp = Math.hypot(b.vx, b.vy); if (sp > 6) { b.vx *= 6 / sp; b.vy *= 6 / sp; }
        b.x += b.vx; b.y += b.vy; s.step++;
        if (s.step % 2 === 0) s.tr.push([b.x, b.y]);
        if ((sp < .06 && s.step > 40) || s.step > 900) s.rest = 1;
      }
      c.fillStyle = T.pts[2];
      s.tr.forEach(function (p, i) { c.globalAlpha = (.25 + .6 * i / s.tr.length) * T.alpha; c.beginPath(); c.arc(p[0], p[1], 2.2, 0, 7); c.fill(); });
      c.globalAlpha = 1; c.fillStyle = T.pts[2]; c.shadowColor = T.pts[2]; c.shadowBlur = 14;
      c.beginPath(); c.arc(b.x, b.y, 5.5, 0, 7); c.fill(); c.shadowBlur = 0;
      s.caption('step ' + s.step + ' · loss ' + g.f.toFixed(3));
    }
  };

  var KINDS = { kmeans: kmeans, neural: neural, training: training, tree: tree, descent: descent };
  var scenes = [];

  document.querySelectorAll('[data-ml]').forEach(function (sec) {
    var kind = KINDS[sec.getAttribute('data-ml')]; if (!kind) return;
    var cv = document.createElement('canvas'); cv.className = 'ml-canvas'; cv.setAttribute('aria-hidden', 'true');
    var cap = document.createElement('span'); cap.className = 'ml-cap'; cap.setAttribute('aria-hidden', 'true');
    sec.insertBefore(cv, sec.firstChild); sec.appendChild(cap);
    var name = sec.getAttribute('data-ml');
    var s = {
      sec: sec, cv: cv, c: cv.getContext('2d'), kind: kind, on: false, mouse: { x: -999, y: -999 },
      T: TONES[sec.getAttribute('data-ml-tone')] || TONES.dim,
      prefix: STEPS[name] + ' / 05 · ' + NAMES[name],
      last: '',
      caption: function (t) { var v = this.prefix + (t ? ' · ' + t : ''); if (v !== this.last) { cap.textContent = v; this.last = v; } }
    };
    sec.addEventListener('mousemove', function (e) { var r = cv.getBoundingClientRect(); s.mouse.x = e.clientX - r.left; s.mouse.y = e.clientY - r.top; });
    sec.addEventListener('mouseleave', function () { s.mouse.x = s.mouse.y = -999; });
    scenes.push(s);
  });
  if (!scenes.length) return;

  function size(s) {
    var r = Math.min(2, window.devicePixelRatio || 1), W = s.sec.clientWidth, H = s.sec.clientHeight;
    if (W === s.W && H === s.H) return false;
    s.W = W; s.H = H; s.cv.width = W * r; s.cv.height = H * r; s.c.setTransform(r, 0, 0, r, 0, 0);
    s.kind.init(s); return true;
  }
  function frame(s) { s.c.clearRect(0, 0, s.W, s.H); s.c.globalAlpha = 1; s.kind.draw(s, s.c, s.T); }

  scenes.forEach(size);
  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { scenes.forEach(function (s) { if (size(s) && reduce) settle(s); }); }, 150);
  });

  // Reduced motion: run each scene forward off-screen and show one still frame.
  function settle(s) { for (var i = 0; i < 420; i++) s.kind.draw(s, s.c, s.T); frame(s); }
  if (reduce) { scenes.forEach(settle); return; }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { scenes.forEach(function (s) { if (s.sec === e.target) s.on = e.isIntersecting; }); });
    }, { rootMargin: '80px 0px' });
    scenes.forEach(function (s) { io.observe(s.sec); });
  } else scenes.forEach(function (s) { s.on = true; });

  (function loop() {
    for (var i = 0; i < scenes.length; i++) if (scenes[i].on) frame(scenes[i]);
    requestAnimationFrame(loop);
  })();
})();
