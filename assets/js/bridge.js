/* BRIDGE the District · shared behaviour
   Progressive enhancement: every page reads fine without this file. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.remove('no-js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- header height (mobile menu offset) ---------- */
  var hdr = $('.hdr');
  function setH() { if (hdr) root.style.setProperty('--hdr-h', hdr.getBoundingClientRect().bottom + 'px'); }
  setH(); addEventListener('resize', setH);

  /* ---------- navigation ---------- */
  var items = $$('.nav .has-sub');
  function closeAll(except) { items.forEach(function (li) { if (li !== except) { li.classList.remove('open'); var b = $('.nav-btn', li); if (b) b.setAttribute('aria-expanded', 'false'); } }); }
  items.forEach(function (li) {
    var btn = $('.nav-btn', li), t;
    var hoverAt = 0;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      // a click right after hover-open keeps the menu open instead of closing it
      var open = (Date.now() - hoverAt < 600) ? true : !li.classList.contains('open');
      hoverAt = 0;
      closeAll(li); li.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    if (window.matchMedia && matchMedia('(hover: hover) and (min-width: 1121px)').matches) {
      li.addEventListener('mouseenter', function () { clearTimeout(t); if (!li.classList.contains('open')) hoverAt = Date.now(); closeAll(li); li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); });
      li.addEventListener('mouseleave', function () { t = setTimeout(function () { li.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }, 160); });
    }
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget) && matchMedia('(min-width: 1121px)').matches) { li.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
  });
  d.addEventListener('click', function (e) { if (!e.target.closest('.nav')) closeAll(); });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openLi = $('.nav .has-sub.open'); closeAll();
    if (openLi) $('.nav-btn', openLi).focus();
    if (root.classList.contains('menu-open')) toggleMenu(false);
  });
  var menuBtn = $('.menu-btn');
  function toggleMenu(force) {
    var open = force === undefined ? !root.classList.contains('menu-open') : force;
    setH(); root.classList.toggle('menu-open', open);
    if (menuBtn) { menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); $('.label', menuBtn).textContent = open ? 'Close' : 'Menu'; }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { toggleMenu(); });

  /* ---------- intro: about one second, once per session ---------- */
  var intro = $('.intro');
  function heroGo() { requestAnimationFrame(function () { root.classList.add('hero-go'); }); }
  /* the three lines draw only once the intro is gone and the lines are on screen, so the visitor sees them draw:
     inline styles hold them undrawn, and clearing the styles lets the CSS transitions run */
  var held = $$('.hero-lines .hl, .hero-lines .hn, .hl-lab');
  if (!reduce) held.forEach(function (el) { if (el.classList.contains('hl')) el.style.strokeDashoffset = '1'; else el.style.opacity = '0'; });
  var linesStarted = false;
  function linesGo() {
    if (linesStarted) return; linesStarted = true;
    var hl = $('.hero-lines');
    var go = function () { requestAnimationFrame(function () { held.forEach(function (el) { el.style.strokeDashoffset = ''; el.style.opacity = ''; }); }); };
    if (!hl || reduce || !('IntersectionObserver' in window)) { go(); return; }
    var lo = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) { if (es[i].isIntersecting) { lo.disconnect(); setTimeout(go, 200); return; } }
    }, { threshold: 0.5 });
    lo.observe(hl);
  }
  if (intro) {
    if (reduce || root.hasAttribute('data-skip-intro') || store('bridge-intro') === '1') { intro.remove(); heroGo(); linesGo(); }
    else {
      store('bridge-intro', '1');
      var done = false;
      var finish = function () { if (done) return; done = true; intro.remove(); heroGo(); linesGo(); };
      setTimeout(heroGo, 150); /* the headline settles under the intro, so the lift reveals it whole; the lines draw after */
      intro.addEventListener('animationend', function (e) { if (e.target === intro) finish(); });
      intro.addEventListener('click', function () { intro.classList.add('skip-now'); setTimeout(finish, 320); });
      d.addEventListener('keydown', function k() { intro.classList.add('skip-now'); setTimeout(finish, 320); d.removeEventListener('keydown', k); });
      setTimeout(finish, 1700);
    }
  }

  if (!intro) { heroGo(); linesGo(); }

  /* ---------- footer: a link listed twice becomes the mailing-list link (same line count, so no page height changes) ---------- */
  $$('.ftr ul').forEach(function (ul) {
    var seen = {};
    [].slice.call(ul.querySelectorAll('li > a')).forEach(function (a) {
      var k = a.getAttribute('href') + '|' + a.textContent.trim();
      if (!seen[k]) { seen[k] = 1; return; }
      a.href = 'https://www.bridgethedistrict.org/newsletter'; a.target = '_top'; a.textContent = 'Join the mailing list';
    });
  });

  /* ---------- reveal on scroll ---------- */
  var revealEls = $$('[data-reveal], .bar-row');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else { revealEls.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- count-up numbers ---------- */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduce) {
    counters.forEach(function (el) { el.dataset.final = el.textContent; });
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; co.unobserve(e.target);
        var el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || '', t0;
        (function step(t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / 1400), k = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * k) + suf; if (p < 1) requestAnimationFrame(step); else el.textContent = el.dataset.final; })(performance.now());
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* ---------- generic tabs ---------- */
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role=tab]', box);
    function pick(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
        var p = d.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
      if (focus) tab.focus();
      box.dispatchEvent(new CustomEvent('tabchange', { detail: tabs.indexOf(tab) }));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (k === 'Home') n = tabs[0]; if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); pick(n, true); }
      });
    });
    box._pick = pick;
  });

  /* ---------- fellowship comparison: mobile track switch ---------- */
  $$('[data-compare]').forEach(function (wrap) {
    var btns = $$('.track-switch button', wrap), table = $('table', wrap);
    function show(i) {
      btns.forEach(function (b, j) { b.setAttribute('aria-selected', i === j ? 'true' : 'false'); });
      $$('tbody tr', table).forEach(function (tr) { $$('td', tr).forEach(function (td, j) { td.classList.toggle('show', j === i); }); });
    }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    show(0);
  });

  /* ---------- route framework: dot follows the drawn route ---------- */
  $$('[data-route]').forEach(function (box) {
    var svg = $('svg', box), dot = $('.train', svg);
    var lines = ['community', 'opportunity', 'leadership'];
    var tabsBox = $('[data-tabs]', box);
    var segs = [];
    // each lap: line_i -> trunk -> return_i (to the start of the next line)
    lines.forEach(function (name, i) {
      segs.push({ el: $('#r-' + name, svg), line: i });
      segs.push({ el: $('#r-trunk', svg), line: i });
      segs.push({ el: $('#r-ret-' + i, svg), line: i, ret: true });
    });
    segs.forEach(function (s) { s.len = s.el.getTotalLength(); });
    // seg = index into segs, off = distance travelled within that segment
    var user = -1, current = -1, seg = 0, off = 0, last = 0, running = false, visible = true;
    // which segment comes after k. Autoplay runs through all three laps in order.
    // Once a line is chosen, the dot laps that line only: line -> trunk -> the return
    // path that ends at the start of the chosen line (return k ends at line k+1).
    function nextSeg(k) {
      if (user < 0) return (k + 1) % segs.length;
      var lineSeg = user * 3, trunkSeg = user * 3 + 1, retSeg = ((user + 2) % 3) * 3 + 2;
      if (k === lineSeg) return trunkSeg;
      if (k === trunkSeg) return retSeg;
      return lineSeg;
    }
    function highlight(i) {
      if (i === current) return; current = i;
      lines.forEach(function (n, j) {
        $('#r-' + n, svg).classList.toggle('on', j === i);
        var st = $('.stn[data-i="' + j + '"]', svg); if (st) st.classList.toggle('on', j === i);
      });
      if (user < 0 && tabsBox && tabsBox._pick) { var tab = $$('[role=tab]', tabsBox)[i]; if (tab && tab.getAttribute('aria-selected') !== 'true') tabsBox._pick(tab); }
    }
    function place() {
      var p = segs[seg].el.getPointAtLength(Math.min(off, segs[seg].len));
      dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
      highlight(user >= 0 ? user : segs[seg].line);
    }
    var speed = 150; // svg units per second
    function frame(t) {
      if (!running) return;
      var dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      off += dt * speed;
      while (off > segs[seg].len) { off -= segs[seg].len; seg = nextSeg(seg); }
      place();
      requestAnimationFrame(frame);
    }
    function start() { if (running || reduce || !visible || d.hidden) return; running = true; last = 0; requestAnimationFrame(frame); }
    function stop() { running = false; }
    if (reduce) { var hub = $('.hub circle', svg); dot.setAttribute('cx', hub.getAttribute('cx')); dot.setAttribute('cy', hub.getAttribute('cy')); highlight(0); }
    else {
      place();
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }, { threshold: 0.15 }).observe(box);
      d.addEventListener('visibilitychange', function () { d.hidden ? stop() : start(); });
      start();
    }
    // user choice: tabs or stations
    // move the dot onto the chosen line's track right away, even mid-run
    function jumpTo(i) {
      user = i; current = -1; seg = i * 3; off = 0; last = 0;
      if (reduce) highlight(i); else place();
    }
    function choose(i) { jumpTo(i); var tab = $$('[role=tab]', tabsBox)[i]; if (tab) tabsBox._pick(tab); }
    $$('[role=tab]', tabsBox).forEach(function (t, i) { t.addEventListener('click', function () { jumpTo(i); }); });
    $$('.stn', svg).forEach(function (st) {
      var i = +st.getAttribute('data-i');
      st.addEventListener('click', function () { choose(i); });
      st.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i); } });
    });
  });

  /* ---------- stop picker (BRIDGE line on Impact) ---------- */
  $$('[data-stops]').forEach(function (box) {
    var data; try { data = JSON.parse($('script[type="application/json"]', box).textContent); } catch (e) { return; }
    var info = $('.stop-info', box), btns = $$('button[data-stop]', box);
    function pick(i) {
      var s = data[i]; if (!s || !info) return;
      info.style.setProperty('--c', s.c); info.style.setProperty('--ct', s.ct);
      $('.k', info).textContent = s.k; $('h3', info).textContent = s.n; $('p', info).textContent = s.t;
      btns.forEach(function (b, j) { b.setAttribute('aria-pressed', i === j ? 'true' : 'false'); b.parentNode.classList.toggle('on', i === j); });
    }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    pick(0);
  });

  /* ---------- inquiry forms open the visitor's email app ---------- */
  $$('form[data-mailto]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!f.reportValidity()) return;
      var lines = [];
      $$('input,select,textarea', f).forEach(function (el) {
        if (!el.name || el.type === 'hidden') return;
        var l = f.querySelector('label[for="' + el.id + '"]'), v = el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value;
        if (v) lines.push((l ? l.textContent.trim() : el.name) + ': ' + v);
      });
      var topic = f.querySelector('select'), subj = f.dataset.subject + (topic && topic.value ? ' | ' + topic.options[topic.selectedIndex].text : '');
      var url = 'mailto:' + f.dataset.mailto + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines.join('\n'));
      var a = d.createElement('a'); a.href = url; a.target = '_top'; d.body.appendChild(a); a.click(); a.remove();
      var s = $('.status', f); if (s) s.textContent = 'Your email app should open with the message ready to send. If it does not, write to ' + f.dataset.mailto + '.';
    });
  });

  /* ---------- "talk to us about this" pre-fills the pathway ---------- */
  $$('[data-path]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = d.getElementById('p-path'); if (!sel) return;
      $$('option', sel).forEach(function (o) { if (o.text === a.dataset.path) sel.value = o.value || o.text; });
    });
  });

  /* ---------- copy buttons ---------- */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var el = d.getElementById(b.dataset.copy); if (!el) return;
      var txt = el.innerText.trim(), label = b.textContent;
      var ok = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = label; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, fallback); else fallback();
      function fallback() { var r = d.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { d.execCommand('copy'); ok(); } catch (e) { b.textContent = 'Select and copy'; } s.removeAllRanges(); }
    });
  });
})();
