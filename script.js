const WHATSAPP_NUMERO = "524776811680";
/* =========================================================
   MegaCell del Bajío · «El Quirófano Digital»
   Vanilla JS. Todo el contenido es visible sin JS; aquí solo se mejora.
   ========================================================= */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var vh = window.innerHeight, vw = window.innerWidth;

  /* ---------- WhatsApp: una sola constante ---------- */
  function waUrl(msg) { return 'https://wa.me/' + WHATSAPP_NUMERO + (msg ? '?text=' + encodeURIComponent(msg) : ''); }
  $$('[data-wa]').forEach(function (a) {
    if (!WHATSAPP_NUMERO) { a.hidden = true; return; }
    a.href = waUrl(a.getAttribute('data-wa'));
    a.target = '_blank'; a.rel = 'noopener';
  });

  /* ---------- Cargador (≤ 2.4 s) ---------- */
  (function () {
    var cg = $('#cargador'), pct = $('#cgPct');
    if (!cg) return;
    root.classList.add('cargando');
    var t0 = performance.now();
    (function cuenta(t) {
      var p = clamp((t - t0 - 150) / 1600);
      if (pct) pct.textContent = Math.round(p * 100) + '%';
      if (p < 1) requestAnimationFrame(cuenta);
    })(t0);
    setTimeout(function () { cg.classList.add('listo'); root.classList.remove('cargando'); }, 1900);
    setTimeout(function () { root.classList.remove('cargando'); }, 2400);
  })();

  /* ---------- Revelado con IntersectionObserver + respaldo por geometría ---------- */
  var pendientes = $$('[data-reveal]');
  function revelar(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (el.classList.contains('bt')) setTimeout(function () { el.classList.add('done'); }, 1300);
    if (el.classList.contains('desde')) contar();
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    pendientes.forEach(function (el) { io.observe(el); });
  }
  function revelarPorGeometria() {
    pendientes = pendientes.filter(function (el) { return !el.classList.contains('in'); });
    pendientes.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) revelar(el);
    });
  }

  /* ---------- Conteo 2000 → 2012 ---------- */
  var contado = false;
  function contar() {
    if (contado) return; contado = true;
    var n = $('#desdeN'); if (!n) return;
    if (reduced) { n.textContent = '2012'; return; }
    var t0 = performance.now();
    (function paso(t) {
      var p = clamp((t - t0) / 1400), e = 1 - Math.pow(1 - p, 3);
      n.textContent = String(Math.round(2000 + 12 * e));
      if (p < 1) requestAnimationFrame(paso); else n.textContent = '2012';
    })(t0);
  }

  /* ---------- Ticker: velocidad ligada al scroll ---------- */
  var tickerRows = [];
  (function () {
    var sec = $('.ticker'); if (!sec || reduced) return;
    $$('.tk-in', sec).forEach(function (inner, i) {
      inner.innerHTML = inner.innerHTML + inner.innerHTML;
      var dir = Number(inner.parentNode.getAttribute('data-dir')) || 1;
      tickerRows.push({ el: inner, dir: dir, x: dir > 0 ? 0 : -inner.scrollWidth / 2, w: inner.scrollWidth / 2 });
    });
    var visible = false, v = 0, lastY = window.scrollY;
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) requestAnimationFrame(loop); }).observe(sec);
    function loop() {
      if (!visible) return;
      var y = window.scrollY, delta = y - lastY; lastY = y;
      v += (delta - v) * 0.1;
      var sk = clamp(v * 0.12, -9, 9);
      tickerRows.forEach(function (r) {
        r.w = r.el.scrollWidth / 2;
        var sp = 0.7 + Math.abs(v) * 0.5;
        r.x += (r.dir > 0 ? -1 : 1) * sp * (v < 0 ? -1 : 1) * 1;
        if (r.dir > 0) { if (r.x <= -r.w) r.x += r.w; if (r.x > 0) r.x -= r.w; }
        else { if (r.x >= 0) r.x -= r.w; if (r.x < -r.w) r.x += r.w; }
        r.el.style.transform = 'translate3d(' + r.x + 'px,0,0) skewX(' + (-sk) + 'deg)';
      });
      requestAnimationFrame(loop);
    }
  })();

  /* ---------- Menú móvil ---------- */
  (function () {
    var b = $('#burger'), m = $('#menu'); if (!b || !m) return;
    function set(open) {
      m.classList.toggle('abierto', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      m.setAttribute('aria-hidden', open ? 'false' : 'true');
      root.style.overflow = open ? 'hidden' : '';
    }
    b.addEventListener('click', function () { set(!m.classList.contains('abierto')); });
    $$('a', m).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 900) set(false); });
  })();

  /* ---------- Canvas de circuitos (hero) ---------- */
  (function () {
    var cv = $('#circuitos'), hero = $('#inicio'); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), base = d.createElement('canvas'), bctx = base.getContext('2d');
    var W = 0, H = 0, dpr = 1, traces = [], pulses = [], parts = [], visible = true, running = false, last = 0;
    var G = 24, DIRS = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
    var COLORS = ['34,211,238', '27,124,242', '46,209,106'];
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var rint = function (a, b) { return Math.floor(rnd(a, b + 1)); };

    function build() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; base.width = cv.width; base.height = cv.height;
      var cols = Math.floor(W / G), rows = Math.floor(H / G), n = W < 700 ? 26 : 38;
      traces = [];
      for (var i = 0; i < n; i++) {
        var x = rint(0, cols), y = rint(0, rows), dir = rint(0, 7), pts = [[x * G, y * G]];
        var segs = rint(3, 6);
        for (var s = 0; s < segs; s++) {
          var len = rint(2, 8), dv = DIRS[dir];
          x = clamp(x + dv[0] * len, 0, cols); y = clamp(y + dv[1] * len, 0, rows);
          pts.push([x * G, y * G]);
          dir = (dir + [-2, -1, 1, 2][rint(0, 3)] + 8) % 8;
        }
        var cum = [0], tot = 0;
        for (var k = 1; k < pts.length; k++) { tot += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); cum.push(tot); }
        if (tot > 0) traces.push({ pts: pts, cum: cum, len: tot });
      }
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, W, H);
      bctx.strokeStyle = 'rgba(34,211,238,.10)'; bctx.lineWidth = 1; bctx.lineJoin = 'round';
      traces.forEach(function (t) {
        bctx.beginPath(); bctx.moveTo(t.pts[0][0], t.pts[0][1]);
        for (var k = 1; k < t.pts.length; k++) bctx.lineTo(t.pts[k][0], t.pts[k][1]);
        bctx.stroke();
        [t.pts[0], t.pts[t.pts.length - 1]].forEach(function (p) {
          bctx.beginPath(); bctx.arc(p[0], p[1], 2.6, 0, 6.283); bctx.strokeStyle = 'rgba(34,211,238,.22)'; bctx.stroke();
        });
        bctx.strokeStyle = 'rgba(34,211,238,.10)';
      });
      var np = W < 700 ? 14 : 22; pulses = [];
      for (var q = 0; q < np && traces.length; q++) pulses.push(newPulse(Math.random()));
      var pc = W < 700 ? 30 : 60; parts = [];
      for (var z = 0; z < pc; z++) parts.push({ x: rnd(0, W), y: rnd(0, H), v: rnd(8, 26), r: rnd(.8, 2), ph: rnd(0, 6.28), a: rnd(.2, .6) });
    }
    function newPulse(startFrac) {
      var t = traces[rint(0, traces.length - 1)];
      return { t: t, d: -(startFrac || 0) * t.len * -1, v: rnd(70, 150), tail: rnd(60, 120), c: COLORS[rint(0, 2)] };
    }
    function pos(t, dist) {
      dist = clamp(dist, 0, t.len);
      var i = 1; while (i < t.cum.length - 1 && t.cum[i] < dist) i++;
      var a = t.pts[i - 1], b = t.pts[i], seg = t.cum[i] - t.cum[i - 1] || 1, f = (dist - t.cum[i - 1]) / seg;
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    function draw(dt, t) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(base, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pulses.forEach(function (p, idx) {
        p.d += p.v * dt;
        if (p.d - p.tail > p.t.len) { pulses[idx] = newPulse(0); p.d = 0; return; }
        var steps = 8;
        for (var k = steps; k >= 1; k--) {
          var dd = p.d - (p.tail / steps) * k; if (dd < 0 || dd > p.t.len) continue;
          var q = pos(p.t, dd);
          ctx.fillStyle = 'rgba(' + p.c + ',' + (0.5 * (1 - k / steps)) + ')';
          ctx.beginPath(); ctx.arc(q[0], q[1], 1.6 * (1 - k / (steps + 2)) + .4, 0, 6.283); ctx.fill();
        }
        if (p.d >= 0 && p.d <= p.t.len) {
          var h = pos(p.t, p.d);
          ctx.shadowColor = 'rgba(' + p.c + ',.95)'; ctx.shadowBlur = 12;
          ctx.fillStyle = 'rgba(' + p.c + ',1)';
          ctx.beginPath(); ctx.arc(h[0], h[1], 2.4, 0, 6.283); ctx.fill();
          ctx.shadowBlur = 0;
        }
      });
      parts.forEach(function (p) {
        p.y -= p.v * dt; if (p.y < -6) { p.y = H + 6; p.x = rnd(0, W); }
        var x = p.x + Math.sin(t / 1000 + p.ph) * 14;
        ctx.fillStyle = 'rgba(160,230,255,' + p.a + ')';
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill();
      });
    }
    function loop(now) {
      if (!visible) { running = false; return; }
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      draw(dt, now);
      requestAnimationFrame(loop);
    }
    function start() { if (running || reduced) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
    build();
    if (reduced) { pulses.forEach(function (p) { p.d = p.t.len * Math.random(); }); draw(0, 0); }
    else start();
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); }).observe(hero);
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); if (reduced) draw(0, 0); }, 200); });
    if (finePointer && !reduced) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        var x = ((e.clientX - r.left) / r.width - .5) * -24, y = ((e.clientY - r.top) / r.height - .5) * -24;
        cv.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      });
    }
  })();

  /* ---------- Teléfono que sigue al puntero ---------- */
  (function () {
    var esc = $('.hero-escena'), ph = $('.phone'); if (!esc || !ph || !finePointer || reduced) return;
    esc.addEventListener('pointermove', function (e) {
      var r = esc.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      ph.style.setProperty('--ry', (nx * 24).toFixed(1) + 'deg');
      ph.style.setProperty('--rx', (ny * -24).toFixed(1) + 'deg');
    });
    esc.addEventListener('pointerleave', function () { ph.style.setProperty('--ry', '0deg'); ph.style.setProperty('--rx', '0deg'); });
  })();

  /* ---------- Botones magnéticos ---------- */
  if (finePointer && !reduced) {
    $$('[data-mag]').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
  }

  /* ---------- Diagnóstico interactivo (tabs + máquina de escribir) ---------- */
  (function () {
    var tabsEl = $('#tabs'); if (!tabsEl) return;
    var tabs = $$('.tab', tabsEl), panels = $$('.panel'), ruta = $('#termRuta'), scan = $('.term-scan'), win = $('#termWin');
    var actual = 0, parado = false, token = 0, empezo = false;
    function tipear(panel) {
      var my = ++token, lis = $$('.term-lineas li', panel);
      lis.forEach(function (li) { if (!li.dataset.t) li.dataset.t = li.textContent; li.className = ''; });
      if (reduced) { lis.forEach(function (li) { li.textContent = li.dataset.t; li.className = 'ok'; }); return; }
      lis.forEach(function (li) { li.textContent = ''; });
      var i = 0;
      (function linea() {
        if (my !== token || i >= lis.length) return;
        var li = lis[i], txt = li.dataset.t, n = 0;
        li.className = 'typing';
        (function ch() {
          if (my !== token) return;
          n++; li.textContent = txt.slice(0, n);
          if (n < txt.length) setTimeout(ch, 20);
          else { li.className = 'ok'; i++; setTimeout(linea, 220); }
        })();
      })();
    }
    function ir(i, manual) {
      i = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.classList.toggle('act', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(function (p, k) { p.hidden = k !== i; p.classList.toggle('act', k === i); });
      if (ruta) ruta.textContent = panels[i].getAttribute('data-ruta');
      if (scan) { scan.classList.remove('go'); void scan.offsetWidth; if (!reduced) scan.classList.add('go'); }
      actual = i; tipear(panels[i]);
      if (manual) { parado = true; tabsEl.classList.add('fin'); }
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { ir(k, true); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); ir(actual + 1, true); tabs[actual].focus(); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); ir(actual - 1, true); tabs[actual].focus(); }
      });
    });
    tabsEl.addEventListener('animationend', function (e) { if (!parado && e.target.classList.contains('bar')) ir(actual + 1, false); });
    ['mouseenter', 'focusin', 'touchstart'].forEach(function (ev) { tabsEl.addEventListener(ev, function () { tabsEl.classList.add('pausa'); }, { passive: true }); });
    ['mouseleave', 'focusout'].forEach(function (ev) { tabsEl.addEventListener(ev, function () { tabsEl.classList.remove('pausa'); }); });
    tabsEl.addEventListener('touchend', function () { setTimeout(function () { tabsEl.classList.remove('pausa'); }, 1500); }, { passive: true });
    if (win && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es, o) {
        if (es[0].isIntersecting && !empezo) { empezo = true; tipear(panels[actual]); o.disconnect(); }
      }, { threshold: .3 }).observe(win);
    } else tipear(panels[0]);
    // Los tabs no avanzan solos hasta que el bloque se vea (la barra corre desde el inicio, pero la pausa evita saltos fuera de vista)
    tabsEl.classList.add('pausa');
    new IntersectionObserver(function (es) { if (!parado) tabsEl.classList.toggle('pausa', !es[0].isIntersecting); }, { threshold: .3 }).observe(tabsEl);
  })();

  /* ---------- Bento: foco de luz + inclinación 3D ---------- */
  $$('.bt').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
      if (finePointer && !reduced) {
        c.style.setProperty('--ry', ((x / r.width - .5) * 10).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((y / r.height - .5) * -10).toFixed(2) + 'deg');
      }
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
  /* Pósters del catálogo con inclinación */
  if (finePointer && !reduced) {
    $$('[data-tilt]').forEach(function (p) {
      p.addEventListener('pointermove', function (e) {
        var r = p.getBoundingClientRect();
        p.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(1) + 'deg');
        p.style.setProperty('--rx', (((e.clientY - r.top) / r.height - .5) * -14).toFixed(1) + 'deg');
      });
      p.addEventListener('pointerleave', function () { p.style.setProperty('--rx', '0deg'); p.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- Manifiesto palabra por palabra ---------- */
  var words = [];
  var manif = $('#manifiesto');
  if (manif && !reduced) {
    var txt = manif.textContent.trim().split(/\s+/);
    manif.setAttribute('aria-label', manif.textContent.trim());
    manif.innerHTML = txt.map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
    manif.classList.add('split');
    words = $$('.w', manif);
  }

  /* ---------- Galería anclada (S6) ---------- */
  var tl = $('#taller'), track = $('#tlTrack'), tlCont = $('#tlCont'), tlBar = $('#tlBar'), anclada = false;
  function setupTl() {
    if (!tl || !track) return;
    var quiere = window.innerWidth >= 900 && !reduced;
    if (quiere) {
      tl.classList.add('anclada'); track.style.transform = '';
      tl.style.height = (track.scrollWidth - window.innerWidth + window.innerHeight) + 'px';
      anclada = true;
    } else { tl.classList.remove('anclada'); tl.style.height = ''; track.style.transform = ''; anclada = false; }
  }

  /* ---------- Cache de elementos de scrub ---------- */
  var progBar = $('#progreso'), hdr = $('#hdr'), hero = $('#inicio');
  var proc = $('#proceso'), pasos = $$('#pasos .paso'), lbls = $$('.lbl');
  var seg = $('#seguridad'), accWrap = $('#accWrap'), accFrame = $('#accFrame'), hsCapa = $('#hsCapa'), accList = $$('#accLista li');
  var cards = $$('.sc'), pie = $('#pie'), pieWm = $('#pieWm'), pasoActivo = -1;

  function tick() {
    var y = window.scrollY, docH = root.scrollHeight - vh;
    if (progBar) progBar.style.setProperty('--sp', docH > 0 ? clamp(y / docH).toFixed(4) : 0);
    if (hdr && hero) hdr.classList.toggle('claro', y > hero.offsetHeight - 90);
    revelarPorGeometria();
    var r;

    /* S5 proceso */
    if (proc && !reduced) {
      r = proc.getBoundingClientRect();
      var range = r.height - vh;
      if (r.top < vh && r.bottom > 0 && range > 0) {
        var p = clamp(-r.top / range);
        proc.style.setProperty('--p', p.toFixed(4));
        var act = Math.min(3, Math.floor(p * 4));
        if (act !== pasoActivo) {
          pasoActivo = act;
          pasos.forEach(function (el, i) { el.classList.toggle('act', i === act); });
          lbls.forEach(function (el) { el.classList.toggle('on', Number(el.getAttribute('data-s')) <= act); });
        }
      }
    }

    /* S6 galería */
    if (tl && track) {
      var panels = $$('.tl-panel', track), idx = 1, pr = 0;
      if (anclada) {
        r = tl.getBoundingClientRect();
        var rg = tl.offsetHeight - vh;
        pr = rg > 0 ? clamp(-r.top / rg) : 0;
        var maxX = Math.max(0, track.scrollWidth - vw);
        track.style.transform = 'translate3d(' + (-pr * maxX).toFixed(1) + 'px,0,0)';
      } else {
        var mx = track.scrollWidth - track.clientWidth;
        pr = mx > 0 ? clamp(track.scrollLeft / mx) : 0;
      }
      idx = Math.min(panels.length, Math.round(pr * (panels.length - 1)) + 1);
      if (tlCont) tlCont.textContent = '0' + idx + '/0' + panels.length;
      if (tlBar) tlBar.parentNode.style.setProperty('--tp', (0.15 + pr * 0.85).toFixed(3));
      if (tlBar) tlBar.style.transform = 'scaleX(' + (0.15 + pr * 0.85).toFixed(3) + ')';
      if (!reduced) {
        panels.forEach(function (pn) {
          var im = $('.tl-marco img', pn); if (!im) return;
          var b = pn.getBoundingClientRect();
          if (b.right < -100 || b.left > vw + 100) return;
          var off = ((b.left + b.width / 2) - vw / 2) / vw;
          im.style.setProperty('--px', (clamp(off, -1, 1) * -8).toFixed(2) + '%');
        });
      }
    }

    /* S7 seguridad */
    if (seg) {
      if (reduced) { seg.style.setProperty('--p', 1); seg.classList.add('lib'); }
      else {
        r = seg.getBoundingClientRect();
        var ps = clamp((vh * 0.85 - r.top) / (r.height * 0.7));
        seg.style.setProperty('--p', ps.toFixed(3));
        seg.classList.toggle('lib', ps > 0.6);
      }
    }

    /* S8 accesorios */
    if (accWrap && !reduced) {
      r = accWrap.getBoundingClientRect();
      var ra = r.height - vh;
      if (ra > 0 && r.top < vh * 1.2 && r.bottom > -vh * .2) {
        var pa = clamp(-r.top / (ra * 0.85));
        accWrap.style.setProperty('--p', pa.toFixed(4));
        if (hsCapa) hsCapa.classList.toggle('on', pa > 0.7);
        accList.forEach(function (li, i) { li.classList.toggle('fill', pa > 0.12 + i * 0.13); });
      }
    } else if (accWrap) {
      if (hsCapa) hsCapa.classList.add('on');
      accList.forEach(function (li) { li.classList.add('fill'); });
    }

    /* S9 manifiesto */
    if (words.length) {
      r = manif.getBoundingClientRect();
      var pm = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.25));
      var lim = pm * words.length * 1.08;
      words.forEach(function (w, i) { w.classList.toggle('on', i < lim); });
    }

    /* S10 catálogo en pila */
    if (!reduced) {
      cards.forEach(function (c, i) {
        var inn = $('.sc-in', c), prog = 0;
        if (cards[i + 1]) {
          var nt = cards[i + 1].getBoundingClientRect().top, sticky = 64 + 20 + (i + 1) * 16;
          prog = clamp((vh - nt) / (vh - sticky));
        }
        inn.style.setProperty('--sc', (1 - 0.06 * prog).toFixed(3));
        inn.style.setProperty('--dk', (0.5 * prog).toFixed(3));
      });
    }

    /* Pie */
    if (pie && pieWm && !reduced) {
      r = pie.getBoundingClientRect();
      var t = clamp((vh - r.top) / (vh + r.height * 0.4));
      var span = Math.max(0, pieWm.offsetWidth - pie.clientWidth);
      pieWm.style.setProperty('--fx', (-span * t).toFixed(1) + 'px');
    }
  }

  var ticking = false;
  function pedir() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; tick(); }); }
  window.addEventListener('scroll', pedir, { passive: true });
  if (track) track.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; vw = window.innerWidth; setupTl(); pedir(); });
  window.addEventListener('load', function () { setupTl(); pedir(); });
  setupTl(); tick();
  setTimeout(function () { revelarPorGeometria(); pedir(); }, 2000);
  setTimeout(function () { setupTl(); revelarPorGeometria(); pedir(); }, 3500);

  /* ---------- Formulario → WhatsApp ---------- */
  (function () {
    var f = $('#form'); if (!f) return;
    if (!WHATSAPP_NUMERO) { var b = $('button[type="submit"]', f); if (b) b.hidden = true; return; }
    var n = $('#f-nombre'), s = $('#f-serv'), en = $('#e-nombre'), es = $('#e-serv');
    function marca(el, msgEl, msg) { el.setAttribute('aria-invalid', msg ? 'true' : 'false'); msgEl.textContent = msg || ''; }
    n.addEventListener('input', function () { if (n.value.trim()) marca(n, en, ''); });
    s.addEventListener('change', function () { if (s.value) marca(s, es, ''); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      if (!n.value.trim()) { marca(n, en, 'Escribe tu nombre para que sepamos cómo llamarte.'); ok = false; } else marca(n, en, '');
      if (!s.value) { marca(s, es, 'Elige qué necesitas para orientarte mejor.'); ok = false; } else marca(s, es, '');
      if (!ok) { (n.value.trim() ? s : n).focus(); return; }
      var modelo = $('#f-modelo').value.trim(), msg = $('#f-msg').value.trim();
      var texto = 'Hola MegaCell del Bajío, soy ' + n.value.trim() + '. Mi equipo: ' + (modelo || 'sin especificar') + '. Necesito: ' + s.value + '.' + (msg ? ' ' + msg : '');
      window.open(waUrl(texto), '_blank', 'noopener');
    });
  })();

  /* ---------- Botón flotante: etiqueta una sola vez ---------- */
  (function () {
    var fl = $('#waFlot'), et = $('#waEt'); if (!fl) return;
    if (!WHATSAPP_NUMERO) { fl.hidden = true; return; }
    setTimeout(function () {
      if (!et) return; et.classList.add('show');
      setTimeout(function () { et.classList.remove('show'); }, 5500);
    }, 6000);
  })();
})();
