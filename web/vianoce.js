/* Jamy.sk — vianočná výzdoba stránky.
   Načíta ju jamy.js sám od 1. 12. do 6. 1. (potom zmizne a o rok sa vráti).
   Skúška mimo sezóny: pridajte za adresu ?vianoce=1, vypnutie: ?vianoce=0.
   Čo robí: sneženie, svetielka pod hornou lištou, stromček so závejom vo fotke hore,
   vianočné želanie na úvodnej stránke a gombík na vypnutie sneženia (nad WhatsAppom). */
(function () {
  if (window.__jamyVianoce) return;
  window.__jamyVianoce = 1;

  var D = document, H = D.documentElement;
  var POKOJ = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var ZELANIE = 'Krásne Vianoce a šťastný nový rok';
  var FARBY = ['#E5483B', '#F2B53A', '#3FA86A', '#4C9BE8'];

  /* ---------- štýly ---------- */
  var css =
    '.vn-sneh{position:fixed;inset:0;width:100%;height:100%;z-index:25;pointer-events:none}' +
    'html.vn-bez-snehu .vn-sneh{display:none}' +
    '.vn-svetla{position:absolute;left:0;right:0;top:100%;height:30px;pointer-events:none;overflow:hidden;transition:opacity .35s}' +
    '.vn-svetla svg{display:block}' +
    '.vn-ziara{opacity:.3}' +
    '.vn-scena{position:absolute;left:0;right:0;bottom:-1px;height:clamp(120px,21vw,250px);pointer-events:none;z-index:0;overflow:hidden}' +
    '.vn-scena.vn-mala{height:clamp(84px,12vw,150px)}' +
    '.vn-zavej{position:absolute;left:0;bottom:0;width:100%;height:clamp(24px,4.4vw,54px)}' +
    '.vn-mala .vn-zavej{height:clamp(18px,3vw,38px)}' +
    '.vn-stromy{position:absolute;right:max(3vw,8px);bottom:clamp(6px,1.5vw,18px);height:calc(100% - clamp(6px,1.5vw,18px));width:auto;aspect-ratio:360/260}' +
    '@media(max-width:699px){.vn-stromy{right:84px}}' +
    '.vn-mala .vn-stromy{bottom:clamp(4px,1vw,12px);height:calc(100% - clamp(4px,1vw,12px))}' +
    'html.vn .hero .wrap,html.vn .p-hero .wrap{position:relative;z-index:1}' +
    '@media(max-width:1099px){' +
      'html.vn .hero .wrap{padding-bottom:calc(clamp(120px,21vw,250px) + .5rem)}' +
      'html.vn .p-hero .wrap{padding-bottom:calc(clamp(84px,12vw,150px) + .4rem)}' +
    '}' +
    '@media(min-width:1100px){html.vn .p-hero .wrap>*{max-width:calc(100% - 240px)}}' +
    '.vn-zelanie{display:flex;align-items:center;gap:.55rem;margin:0 0 .9rem;font-family:var(--display);font-weight:400;' +
      'font-size:clamp(1rem,2.7vw,1.28rem);letter-spacing:.03em;color:#F8E3AE;text-shadow:0 1px 12px rgba(0,0,0,.6)}' +
    '.vn-zelanie svg{width:1.05em;height:1.05em;flex:none}' +
    '.vn-gombik{position:fixed;z-index:30;right:calc(28px + env(safe-area-inset-right,0px));bottom:calc(90px + env(safe-area-inset-bottom,0px));' +
      'width:40px;height:40px;border-radius:50%;border:1px solid #D9DEE6;background:rgba(255,255,255,.94);color:#4B6F9B;' +
      'display:grid;place-items:center;padding:0;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.12);-webkit-tap-highlight-color:transparent}' +
    '.vn-gombik svg{width:22px;height:22px}' +
    '.vn-gombik[aria-pressed="false"]{color:#A7ADB6}' +
    '.vn-gombik[aria-pressed="false"]::after{content:"";position:absolute;width:26px;height:1.6px;background:currentColor;transform:rotate(-45deg);border-radius:2px}' +
    '.vn-gombik:focus-visible{outline:2px solid #4B6F9B;outline-offset:2px}' +
    'html.sken-otvorene .vn-gombik{display:none}' +
    '@media(prefers-reduced-motion:no-preference){' +
      '.vn-ziara{animation:vn-blik 2.6s ease-in-out infinite}' +
      '.vn-z:nth-child(4n+1) .vn-ziara{animation-delay:-.2s}.vn-z:nth-child(4n+2) .vn-ziara{animation-delay:-.9s}' +
      '.vn-z:nth-child(4n+3) .vn-ziara{animation-delay:-1.5s}.vn-z:nth-child(4n) .vn-ziara{animation-delay:-2.1s}' +
      '.vn-z:nth-child(3n) .vn-ziara{animation-duration:3.4s}' +
    '}' +
    '@keyframes vn-blik{0%,100%{opacity:.12}50%{opacity:.62}}' +
    '@media print{.vn-sneh,.vn-svetla,.vn-scena,.vn-gombik{display:none!important}}';
  var st = D.createElement('style');
  st.id = 'vn-styl';
  st.textContent = css;
  D.head.appendChild(st);
  H.classList.add('vn');

  /* ---------- svetielka pod hornou lištou ---------- */
  function ziarovka(x, y, f) {
    return '<g class="vn-z" transform="translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')">' +
      '<circle class="vn-ziara" cy="8" r="9.5" fill="' + f + '"/>' +
      '<rect x="-1.7" y="0" width="3.4" height="3.6" rx=".8" fill="#39413A"/>' +
      '<ellipse cy="7.8" rx="3.3" ry="4.6" fill="' + f + '"/>' +
      '<ellipse cx="-1" cy="6.4" rx=".9" ry="1.6" fill="#fff" opacity=".6"/></g>';
  }
  function svetla() {
    var nav = D.querySelector('header.nav');
    if (!nav) return;
    var el = D.createElement('div'), sirka = 0;
    el.className = 'vn-svetla';
    el.setAttribute('aria-hidden', 'true');
    nav.appendChild(el);
    function kresli() {
      var w = Math.ceil(nav.clientWidth);
      if (!w || w === sirka) return;
      sirka = w;
      var n = Math.max(3, Math.round(w / 116)), s = w / n, pr = 10, d = 'M0,1.5', h = '', k = 0, i, j, t;
      for (i = 0; i < n; i++) {
        d += ' Q' + ((i + .5) * s).toFixed(1) + ',' + (1.5 + 2 * pr) + ' ' + ((i + 1) * s).toFixed(1) + ',1.5';
        for (j = 0; j < 3; j++) {
          t = (j + .5) / 3;
          h += ziarovka((i + t) * s, 1.5 + 4 * pr * t * (1 - t), FARBY[k++ % 4]);
        }
      }
      el.innerHTML = '<svg width="' + w + '" height="30" viewBox="0 0 ' + w + ' 30">' +
        '<path d="' + d + '" fill="none" stroke="#39413A" stroke-width="1.3"/><g>' + h + '</g></svg>';
    }
    kresli();
    window.addEventListener('resize', kresli);
    /* na mobile svetielka pri čítaní nezavadzajú: po odrolovaní sa stratia */
    function rol() { el.style.opacity = (window.innerWidth < 900 && window.scrollY > 90) ? '0' : ''; }
    window.addEventListener('scroll', rol, { passive: true });
    rol();
  }

  /* ---------- stromčeky a závej vo fotke hore ---------- */
  function vrstva(yT, yB, w) {
    var k = w / 4, d = 'M100,' + yT + ' L' + (100 + w / 2) + ',' + yB;
    for (var i = 0; i < 4; i++) d += ' q' + (-k / 2) + ',-10 ' + (-k) + ',0';
    return d + ' Z';
  }
  function ciapka(yT, yB, w) {            // sneh na vrchu vetvy
    var k = w / 3, d = 'M100,' + yT + ' L' + (100 + w / 2) + ',' + yB;
    for (var i = 0; i < 3; i++) d += ' q' + (-k / 2) + ',9 ' + (-k) + ',0';
    return d + ' Z';
  }
  var VRSTVY = [[112, 222, 168], [66, 158, 126], [26, 98, 84]];   // odspodu nahor: [vrch, spodok, šírka]
  function jedla(farba, tien, sSnehom) {
    var h = '<rect x="92" y="216" width="16" height="34" fill="#4A3122"/>';
    VRSTVY.forEach(function (v) {
      h += '<path d="' + vrstva(v[0], v[1], v[2]) + '" fill="' + farba + '"/>' +
        '<path d="M100,' + v[0] + ' L' + (100 + v[2] / 2) + ',' + v[1] + ' q' + (-v[2] / 8) + ',-10 ' + (-v[2] / 4) + ',0 q' + (-v[2] / 8) + ',-10 ' + (-v[2] / 4) + ',0 Z" fill="' + tien + '"/>';
      if (sSnehom) h += '<path d="' + ciapka(v[0], v[0] + (v[1] - v[0]) * .36, v[2] * .36) + '" fill="#F4F8FC"/>';
    });
    return h;
  }
  function ozdobeny() {
    var h = jedla('#1F6A45', '#18553A', false), k = 0;
    h += '<path d="' + ciapka(26, 48, 26) + '" fill="#F4F8FC"/>';
    VRSTVY.forEach(function (v, i) {
      /* reťaz so svetielkami naprieč vetvou */
      var y = v[0] + (v[1] - v[0]) * .62, pol = (v[2] / 2) * (y - v[0]) / (v[1] - v[0]) - 3;
      var x0 = 100 - pol, x1 = 100 + pol, y0 = y - 7, y1 = y + 3, cy = y + 16;
      h += '<path d="M' + x0.toFixed(1) + ',' + y0 + ' Q100,' + cy + ' ' + x1.toFixed(1) + ',' + y1 + '" fill="none" stroke="#E9C46A" stroke-width="1.6" opacity=".85"/>';
      var n = 4 + (2 - i), j, t, x, yy, f;
      for (j = 0; j < n; j++) {
        t = (j + .5) / n;
        x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * 100 + t * t * x1;
        yy = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1;
        f = ['#FFE08A', '#FF6B5B', '#FFE08A', '#7CC4FF'][k++ % 4];
        h += '<g class="vn-z"><circle class="vn-ziara" cx="' + x.toFixed(1) + '" cy="' + yy.toFixed(1) + '" r="7" fill="' + f + '"/>' +
          '<circle cx="' + x.toFixed(1) + '" cy="' + yy.toFixed(1) + '" r="2.3" fill="' + f + '"/></g>';
      }
      /* gule na koncoch vetiev */
      for (j = 1; j < 4; j++) {
        x = 100 + v[2] / 2 - j * v[2] / 4;
        f = (i + j) % 2 ? '#D63A2F' : '#EDB23A';
        h += '<circle cx="' + x + '" cy="' + (v[1] + 5) + '" r="4.6" fill="' + f + '"/><circle cx="' + (x - 1.4) + '" cy="' + (v[1] + 3.4) + '" r="1.3" fill="#fff" opacity=".7"/>';
      }
    });
    /* hviezda */
    var p = [], a, r;
    for (var q = 0; q < 10; q++) { a = -Math.PI / 2 + q * Math.PI / 5; r = q % 2 ? 6 : 14; p.push((100 + r * Math.cos(a)).toFixed(1) + ',' + (20 + r * Math.sin(a)).toFixed(1)); }
    h += '<g class="vn-z"><circle class="vn-ziara" cx="100" cy="20" r="20" fill="#FFE79A"/><polygon points="' + p.join(' ') + '" fill="#FFD24D"/></g>';
    return h;
  }
  function scena() {
    var hero = D.querySelector('.hero, .p-hero');
    if (!hero) return;
    var mala = hero.classList.contains('p-hero');
    var s = D.createElement('div');
    s.className = 'vn-scena' + (mala ? ' vn-mala' : '');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML =
      '<svg class="vn-stromy" viewBox="0 0 360 260">' +
        '<defs><radialGradient id="vn-teplo"><stop offset="0" stop-color="#FFD98A" stop-opacity=".34"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>' +
        '<ellipse cx="184" cy="150" rx="170" ry="128" fill="url(#vn-teplo)"/>' +
        '<g transform="translate(6,118) scale(.56)">' + jedla('#2B5B4B', '#234C3F', true) + '</g>' +
        '<g transform="translate(250,136) scale(.49)">' + jedla('#2B5B4B', '#234C3F', true) + '</g>' +
        '<g transform="translate(84,6)">' + ozdobeny() + '</g>' +
      '</svg>' +
      '<svg class="vn-zavej" viewBox="0 0 1200 60" preserveAspectRatio="none">' +
        '<path d="M0,60 V30 C150,4 300,6 460,24 S760,50 930,26 S1120,2 1200,16 V60 Z" fill="#DDE6F0"/>' +
        '<path d="M0,60 V40 C140,16 320,18 480,34 S780,56 950,36 S1130,14 1200,26 V60 Z" fill="#FFFFFF"/>' +
      '</svg>';
    hero.appendChild(s);

    if (!mala) {                            // želanie len na úvodnej stránke
      var w = hero.querySelector('.wrap');
      if (w) {
        var z = D.createElement('p');
        z.className = 'vn-zelanie';
        z.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.8l2.6 6.5 7 .5-5.4 4.5 1.7 6.8L12 16.4l-5.9 3.7 1.7-6.8L2.4 8.8l7-.5z"/></svg><span></span>';
        z.lastChild.textContent = ZELANIE;
        w.insertBefore(z, w.firstChild);
        if (window.JamySk && window.JamySk.preloz) { try { window.JamySk.preloz(); } catch (e) {} }
      }
    }
  }

  /* ---------- sneženie ---------- */
  function bodka() {
    var c = D.createElement('canvas'), x = c.getContext('2d'), g;
    c.width = c.height = 32;
    g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, '#fff');
    g.addColorStop(.42, 'rgba(255,255,255,.97)');
    g.addColorStop(.62, 'rgba(188,206,228,.8)');     // modrastý okraj: vločku vidno aj na bielom pozadí
    g.addColorStop(1, 'rgba(150,176,210,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 32, 32);
    return c;
  }
  function krystal() {
    var c = D.createElement('canvas'), x = c.getContext('2d'), i, f;
    c.width = c.height = 64;
    x.translate(32, 32);
    x.lineCap = 'round';
    for (f = 0; f < 2; f++) {
      x.strokeStyle = f ? '#fff' : 'rgba(130,160,200,.75)';
      x.lineWidth = f ? 2.4 : 5;
      for (i = 0; i < 6; i++) {
        x.save();
        x.rotate(i * Math.PI / 3);
        x.beginPath();
        x.moveTo(0, 0); x.lineTo(0, -25);
        x.moveTo(0, -12); x.lineTo(-7, -19);
        x.moveTo(0, -12); x.lineTo(7, -19);
        x.stroke();
        x.restore();
      }
    }
    return c;
  }
  function sneh() {
    var c = D.createElement('canvas');
    c.className = 'vn-sneh';
    c.setAttribute('aria-hidden', 'true');
    D.body.appendChild(c);
    var x = c.getContext('2d'), W = 0, Hh = 0, V = [], raf = 0, t0 = 0, zapnute = true;
    var B = bodka(), K = krystal();

    function nova(vsade) {
      var z = Math.random();
      return {
        x: Math.random() * (W + 60) - 60, y: vsade ? Math.random() * Hh : -16, z: z,
        r: 1.3 + z * z * 3.3, vy: 20 + z * 44 + Math.random() * 12,
        f: Math.random() * 6.28, k: .5 + Math.random() * .9, a: .6 + z * .4,
        kr: z > .8 && Math.random() < .55, u: Math.random() * 6.28, vu: (Math.random() - .5) * .9
      };
    }
    function rozmer() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), w = window.innerWidth, h = window.innerHeight;
      if (w === W && h === Hh) return;
      W = w; Hh = h;
      c.width = Math.round(W * dpr); c.height = Math.round(Hh * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(26, Math.min(110, Math.round(W * Hh / 20000)));
      while (V.length < n) V.push(nova(true));
      V.length = n;
    }
    function kresli() {
      x.clearRect(0, 0, W, Hh);
      for (var i = 0, v, s; i < V.length; i++) {
        v = V[i];
        x.globalAlpha = v.a;
        if (v.kr) {
          s = v.r * 5.2;
          x.save(); x.translate(v.x, v.y); x.rotate(v.u);
          x.drawImage(K, -s / 2, -s / 2, s, s);
          x.restore();
        } else {
          s = v.r * 2.7;
          x.drawImage(B, v.x - s / 2, v.y - s / 2, s, s);
        }
      }
      x.globalAlpha = 1;
    }
    function krok(t) {
      raf = 0;
      if (!zapnute || D.hidden) return;
      if (H.classList.contains('sken-otvorene')) {          // pri čítaní dokladu neberieme výkon
        x.clearRect(0, 0, W, Hh); t0 = 0;
        setTimeout(spusti, 700);
        return;
      }
      var dt = t0 ? Math.min(.05, (t - t0) / 1000) : 0, i, v;
      t0 = t;
      for (i = 0; i < V.length; i++) {
        v = V[i];
        v.f += dt * v.k; v.u += dt * v.vu;
        v.y += v.vy * dt;
        v.x += (Math.sin(v.f) * 16 + 7) * dt * (.4 + v.z);
        if (v.y > Hh + 16 || v.x > W + 20) V[i] = nova(false);
      }
      kresli();
      raf = requestAnimationFrame(krok);
    }
    function spusti() { if (!raf && zapnute && !D.hidden) { t0 = 0; raf = requestAnimationFrame(krok); } }

    rozmer();
    window.addEventListener('resize', function () { rozmer(); if (POKOJ) kresli(); });
    D.addEventListener('visibilitychange', spusti);
    if (POKOJ) kresli(); else spusti();      // pri „obmedziť pohyb“ vločky len stoja

    return function (ano) {
      zapnute = ano;
      H.classList.toggle('vn-bez-snehu', !ano);
      if (ano) { if (POKOJ) kresli(); else spusti(); }
    };
  }

  /* ---------- gombík na vypnutie sneženia ---------- */
  function gombik(prepni) {
    var ano = true;
    try { ano = localStorage.getItem('jamy-sneh') !== '0'; } catch (e) {}
    var b = D.createElement('button');
    b.type = 'button';
    b.className = 'vn-gombik';
    b.title = 'Zapnúť alebo vypnúť sneženie';
    b.setAttribute('aria-label', 'Zapnúť alebo vypnúť sneženie');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5"/>' +
      '<path d="M9.6 4.3 12 6.4l2.4-2.1M9.6 19.7 12 17.6l2.4 2.1M4.2 10.6l3-1.1-.6-3.1M19.8 13.4l-3 1.1.6 3.1M4.2 13.4l3 1.1-.6 3.1M19.8 10.6l-3-1.1.6-3.1"/></svg>';
    function nastav() { b.setAttribute('aria-pressed', ano ? 'true' : 'false'); prepni(ano); }
    b.addEventListener('click', function () {
      ano = !ano;
      try { localStorage.setItem('jamy-sneh', ano ? '1' : '0'); } catch (e) {}
      nastav();
    });
    D.body.appendChild(b);
    nastav();
  }

  function start() {
    svetla();
    scena();
    gombik(sneh());
    if (window.JamySk && window.JamySk.preloz) { try { window.JamySk.preloz(); } catch (e) {} }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
