/* Klikací pôdorys: klik na miestnosť v pôdoryse zobrazí vpravo jej fotky.
   Dáta sú v <script type="application/json" class="izby-data"> vnútri .izby-obal */
(function () {
  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  var NS = 'http://www.w3.org/2000/svg';

  document.querySelectorAll('.izby-obal').forEach(function (obal) {
    var D;
    try { D = JSON.parse(obal.querySelector('.izby-data').textContent); } catch (e) { return; }

    var mriezka = el('div', { 'class': 'izby' });
    // ľavý box – pôdorys
    var planBox = el('div', { 'class': 'izby-box izby-planbox' });
    var mapa = el('div', { 'class': 'izby-mapa' });
    mapa.style.setProperty('--r', (D.w / D.h).toFixed(4));
    var img = el('img', { src: D.plan, alt: D.alt || 'Pôdorys', width: D.w, height: D.h, draggable: 'false' });
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + D.w + ' ' + D.h);
    svg.setAttribute('preserveAspectRatio', 'none');
    mapa.appendChild(img); mapa.appendChild(svg); planBox.appendChild(mapa);

    // pravý box – fotka
    var foto = el('figure', { 'class': 'izby-box izby-fotobox', 'aria-live': 'polite' });
    var fImg = el('img', { 'class': 'izby-img', alt: '' });
    var prazdne = el('div', { 'class': 'izby-prazdne' }, 'Fotku tejto miestnosti čoskoro doplníme.');
    var pv = el('button', { type: 'button', 'class': 'izby-sip pv', 'aria-label': 'Predchádzajúca fotka' }, '‹');
    var nx = el('button', { type: 'button', 'class': 'izby-sip nx', 'aria-label': 'Ďalšia fotka' }, '›');
    var odkaz = el('a', { 'class': 'izby-360', href: '#' }, '');
    var cap = el('figcaption'); var capB = el('b'); var capS = el('span');
    cap.appendChild(capB); cap.appendChild(capS);
    [fImg, prazdne, pv, nx, odkaz, cap].forEach(function (x) { foto.appendChild(x); });

    mriezka.appendChild(planBox); mriezka.appendChild(foto);
    var chips = el('div', { 'class': 'izby-chips', role: 'group', 'aria-label': 'Miestnosti' });

    var poly = {}, chip = {}, cur = null, idx = 0;

    D.izby.forEach(function (r) {
      var p = document.createElementNS(NS, 'polygon');
      p.setAttribute('points', r.body);
      p.setAttribute('tabindex', '0');
      p.setAttribute('role', 'button');
      p.setAttribute('aria-label', r.nazov);
      var t = document.createElementNS(NS, 'title'); t.textContent = r.nazov; p.appendChild(t);
      p.addEventListener('click', function () { ukaz(r.id, true); });
      p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ukaz(r.id, true); } });
      svg.appendChild(p); poly[r.id] = p;

      var c = el('button', { type: 'button', 'aria-pressed': 'false' }, r.nazov);
      if (!r.fotky || !r.fotky.length) c.classList.add('bez');
      c.addEventListener('click', function () { ukaz(r.id, false); });
      chips.appendChild(c); chip[r.id] = c;
    });

    function izba(id) { for (var i = 0; i < D.izby.length; i++) if (D.izby[i].id === id) return D.izby[i]; }

    function vykresli() {
      var r = izba(cur), f = r.fotky || [];
      capB.textContent = r.nazov;
      if (f.length) {
        prazdne.hidden = true; fImg.hidden = false;
        fImg.classList.add('nacitava');
        fImg.onload = function () { fImg.classList.remove('nacitava'); };
        fImg.src = f[idx];
        fImg.alt = r.nazov + (f.length > 1 ? ' — fotka ' + (idx + 1) : '');
        capS.textContent = f.length > 1 ? (idx + 1) + ' / ' + f.length : '';
      } else {
        fImg.hidden = true; fImg.removeAttribute('src'); prazdne.hidden = false; capS.textContent = '';
      }
      pv.hidden = nx.hidden = f.length < 2;
      if (r.odkaz) { odkaz.hidden = false; odkaz.href = r.odkaz.href; odkaz.textContent = r.odkaz.text; }
      else odkaz.hidden = true;
      // predčítaj ďalšiu
      if (f.length > 1) { var n = new Image(); n.src = f[(idx + 1) % f.length]; }
    }

    function ukaz(id, zMapy) {
      cur = id; idx = 0;
      for (var k in poly) {
        poly[k].classList.toggle('je', k === id);
        chip[k].setAttribute('aria-pressed', k === id ? 'true' : 'false');
      }
      vykresli();
      // na mobile (pod sebou) posuň k fotke
      if (zMapy && matchMedia('(max-width:760px)').matches) foto.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function posun(d) {
      var f = izba(cur).fotky || [];
      if (f.length < 2) return;
      idx = (idx + d + f.length) % f.length; vykresli();
    }
    pv.addEventListener('click', function () { posun(-1); });
    nx.addEventListener('click', function () { posun(1); });
    fImg.addEventListener('click', function () { posun(1); });
    var x0 = null;
    foto.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    foto.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) posun(dx < 0 ? 1 : -1);
    }, { passive: true });

    obal.appendChild(mriezka); obal.appendChild(chips);
    ukaz(D.prva || D.izby[0].id, false);
  });
})();
