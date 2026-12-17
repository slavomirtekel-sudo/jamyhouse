/* Ovládateľná 3D prehliadka poschodia.
   Video sa samo otáča; keď ho hosť chytí, zastaví sa a prepne na 48 snímok
   (jedna každých 7,5°), ktoré sa dajú ťahať, krokovať a približovať. */
(function () {
  document.querySelectorAll('.otoc[data-snimky]').forEach(function (box) {
    if (box.dataset.otocOk) return;
    box.dataset.otocOk = '1';

    var okno = box.querySelector('.otoc-okno');
    var scena = box.querySelector('.otoc-scena');
    var video = box.querySelector('video');
    var snimka = box.querySelector('.otoc-snimka');
    var posuvnik = box.querySelector('.otoc-uhol');
    var zoomTxt = box.querySelector('.otoc-zoom');
    var tlHraj = box.querySelector('[data-a="hraj"]');
    var tlCela = box.querySelector('[data-a="cela"]');
    var POCET = +box.dataset.pocet || 48;
    var cesta = box.dataset.snimky;
    var zdroje = [], i = 0, hra = true, s = 1, tx = 0, ty = 0;
    var tiche = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    function src(k) { return cesta + (k < 9 ? '0' : '') + (k + 1) + '.jpg'; }
    function nacitaj() {
      if (zdroje.length) return;
      for (var k = 0; k < POCET; k++) { var im = new Image(); im.decoding = 'async'; im.src = src(k); zdroje.push(im); }
    }
    if ('IntersectionObserver' in window) {
      var pozor = new IntersectionObserver(function (z) {
        if (z[0].isIntersecting) { nacitaj(); pozor.disconnect(); }
      }, { rootMargin: '300px' });
      pozor.observe(box);
    } else nacitaj();

    function ukaz(k) {
      i = ((Math.round(k) % POCET) + POCET) % POCET;
      snimka.src = src(i);
      if (posuvnik) posuvnik.value = i;
    }
    function zastav() {
      if (!hra) return;
      hra = false;
      var d = video.duration || 12;
      video.pause();
      nacitaj();
      ukaz(video.currentTime / d * POCET);
      snimka.hidden = false;
      box.classList.remove('hra');
      tlHraj.setAttribute('aria-pressed', 'false');
    }
    function spusti() {
      hra = true;
      var d = video.duration || 12;
      try { video.currentTime = i / POCET * d; } catch (e) {}
      var p = video.play(); if (p && p.catch) p.catch(function () {});
      snimka.hidden = true;
      box.classList.add('hra');
      tlHraj.setAttribute('aria-pressed', 'true');
    }
    function prepni() { hra ? zastav() : spusti(); }
    function otoc(o) { zastav(); ukaz(i + o); }

    /* priblíženie */
    function rozmer() { return { w: okno.clientWidth, h: okno.clientHeight }; }
    function uloz() {
      var r = rozmer();
      s = Math.min(4, Math.max(1, s));
      tx = Math.min(0, Math.max(r.w - r.w * s, tx));
      ty = Math.min(0, Math.max(r.h - r.h * s, ty));
      if (s === 1) { tx = 0; ty = 0; }
      scena.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      okno.classList.toggle('zoom', s > 1.001);
      if (zoomTxt) zoomTxt.textContent = Math.round(s * 100) + ' %';
    }
    function zoomni(n, px, py) {
      var r = rozmer();
      if (px == null) { px = r.w / 2; py = r.h / 2; }
      n = Math.min(4, Math.max(1, n));
      tx = px - (px - tx) * n / s;
      ty = py - (py - ty) * n / s;
      s = n;
      if (s > 1) zastav();
      uloz();
    }
    function bod(e) { var b = okno.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }

    /* ťahanie, štipnutie, ťuknutie */
    var prsty = {}, zac = null, stipka = null, tuk = null, tukCas = 0, tukMiesto = null;
    okno.addEventListener('pointerdown', function (e) {
      if (e.button && e.button !== 0) return;
      prsty[e.pointerId] = bod(e);
      try { okno.setPointerCapture(e.pointerId); } catch (x) {}
      var id = Object.keys(prsty);
      if (id.length === 2) {
        var a = prsty[id[0]], b = prsty[id[1]];
        stipka = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s: s };
        zac = null;
      } else if (id.length === 1) {
        zac = { p: bod(e), i: i, tx: tx, ty: ty, pohyb: 0 };
      }
    });
    okno.addEventListener('pointermove', function (e) {
      if (!prsty[e.pointerId]) return;
      prsty[e.pointerId] = bod(e);
      var id = Object.keys(prsty);
      if (stipka && id.length === 2) {
        var a = prsty[id[0]], b = prsty[id[1]];
        zoomni(stipka.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / stipka.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        return;
      }
      if (!zac) return;
      var p = bod(e), dx = p[0] - zac.p[0], dy = p[1] - zac.p[1];
      zac.pohyb = Math.max(zac.pohyb, Math.abs(dx) + Math.abs(dy));
      if (zac.pohyb < 6) return;
      okno.classList.add('taha', 'pouzite');
      if (s > 1) { tx = zac.tx + dx; ty = zac.ty + dy; uloz(); }
      else { zastav(); ukaz(zac.i - dx / (rozmer().w / 30)); }
    });
    function pusti(e) {
      if (!prsty[e.pointerId]) return;
      delete prsty[e.pointerId];
      okno.classList.remove('taha');
      if (stipka) { if (Object.keys(prsty).length < 2) stipka = null; zac = null; return; }
      if (zac && zac.pohyb < 6 && e.type === 'pointerup') {
        var p = bod(e), teraz = Date.now();
        if (teraz - tukCas < 320 && tukMiesto && Math.hypot(p[0] - tukMiesto[0], p[1] - tukMiesto[1]) < 30) {
          clearTimeout(tuk); tukCas = 0;
          okno.classList.add('pouzite');
          zoomni(s > 1 ? 1 : 2.5, p[0], p[1]);
        } else {
          tukCas = teraz; tukMiesto = p;
          tuk = setTimeout(function () { okno.classList.add('pouzite'); prepni(); }, 320);
        }
      }
      zac = null;
    }
    okno.addEventListener('pointerup', pusti);
    okno.addEventListener('pointercancel', pusti);
    okno.addEventListener('wheel', function (e) {
      if (!(e.ctrlKey || e.metaKey || s > 1)) return;
      e.preventDefault();
      var p = bod(e);
      zoomni(s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), p[0], p[1]);
    }, { passive: false });
    okno.addEventListener('dragstart', function (e) { e.preventDefault(); });
    okno.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowLeft') otoc(-1);
      else if (k === 'ArrowRight') otoc(1);
      else if (k === '+' || k === '=') zoomni(s * 1.4);
      else if (k === '-') zoomni(s / 1.4);
      else if (k === '0') { s = 1; uloz(); }
      else if (k === ' ' || k === 'Enter') prepni();
      else return;
      e.preventDefault();
      okno.classList.add('pouzite');
    });

    /* tlačidlá */
    box.querySelector('.otoc-ovl').addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      okno.classList.add('pouzite');
      var a = t.dataset.a;
      if (a === 'hraj') prepni();
      else if (a === 'vlavo') otoc(-1);
      else if (a === 'vpravo') otoc(1);
      else if (a === 'plus') zoomni(s * 1.4);
      else if (a === 'minus') zoomni(s / 1.4);
      else if (a === 'znova') { s = 1; uloz(); }
      else if (a === 'cela') {
        try {
          if (document.fullscreenElement) document.exitFullscreen();
          else box.requestFullscreen().catch(function () {});
        } catch (x) {}
      }
    });
    if (posuvnik) posuvnik.addEventListener('input', function () { okno.classList.add('pouzite'); zastav(); ukaz(+posuvnik.value); });
    if (tlCela && !(box.requestFullscreen && document.fullscreenEnabled)) tlCela.hidden = true;
    box.addEventListener('fullscreenchange', function () { setTimeout(uloz, 60); });
    if (window.ResizeObserver) new ResizeObserver(function () { uloz(); }).observe(okno);

    if (tiche) { video.removeAttribute('autoplay'); hra = true; zastav(); ukaz(0); }
    else box.classList.add('hra');
    uloz();
  });
})();
