/* Online registrácia hostí (kniha ubytovaných) — web/povinnosti.html.
   Fotka dokladu sa číta priamo v prehliadači (tesseract.js s modelom MRZ + mrz.js), nikam sa neposiela. */
(function () {
  var form = document.getElementById('registracia-form');
  if (!form || form.dataset.ok) return;
  form.dataset.ok = '1';

  var J = window.JamySk || {};
  var T = function (s) { return J.tr ? J.tr(s) : s; };
  var KLUC = J.uprava && J.uprava.KLUC;
  var DB = 'https://xmdpgvtzxitrgrgobrlk.supabase.co/rest/v1';
  var zoznam = form.querySelector('.reg-hostia');
  var sablona = document.getElementById('reg-host');
  var suhrn = form.querySelector('.reg-suhrn');
  var chyba = form.querySelector('.reg-chyba');
  var hotovo = document.querySelector('.reg-hotovo');

  function hostia() { return Array.prototype.slice.call(zoznam.querySelectorAll('.reg-host')); }
  function pole(el, meno) { return el.querySelector('[name="' + meno + '"]'); }
  function preloz() { if (J.preloz) J.preloz(); }

  function dnes(pridaj) {
    var d = new Date(); d.setDate(d.getDate() + (pridaj || 0));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function vek(narodenie, k) {
    if (!narodenie || !k) return null;
    var a = narodenie.split('-'), b = k.split('-');
    var v = b[0] - a[0];
    if (+b[1] < +a[1] || (+b[1] === +a[1] && +b[2] < +a[2])) v--;
    return v;
  }

  /* ---------- hostia ---------- */
  function precisluj() {
    hostia().forEach(function (h, i) {
      h.querySelector('.reg-n').textContent = i + 1;
      h.querySelector('.reg-rovnaka').hidden = i === 0;
      h.querySelector('.reg-odober').hidden = i === 0;
      if (i === 0) pole(h, 'rovnaka').checked = false;
      zobrazAdresu(h);
    });
  }
  function zobrazAdresu(h) {
    var rov = pole(h, 'rovnaka').checked && hostia().indexOf(h) > 0;
    var a = h.querySelector('.reg-adresa');
    a.hidden = rov;
    a.querySelectorAll('input').forEach(function (i) { i.required = !rov && i.name !== 'psc'; });
  }
  function zobrazCudzinca(h) {
    var sk = pole(h, 'statna_prislusnost').value;
    h.querySelector('.reg-cudzinec').hidden = sk === 'SVK';
    h.querySelector('.reg-ina').hidden = sk !== 'INE';
    pole(h, 'krajina_ina').required = sk === 'INE';
  }
  function pridajHosta() {
    var h = sablona.content.firstElementChild.cloneNode(true);
    zoznam.appendChild(h);
    pole(h, 'statna_prislusnost').addEventListener('change', function () { zobrazCudzinca(h); });
    pole(h, 'rovnaka').addEventListener('change', function () { zobrazAdresu(h); });
    pole(h, 'narodenie').max = dnes();
    h.querySelector('.reg-odober').addEventListener('click', function () { h.remove(); precisluj(); pocitaj(); });
    h.querySelector('input[type=file]').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (f) citajDoklad(h, f);
    });
    h.addEventListener('input', pocitaj);
    zobrazCudzinca(h);
    precisluj();
    preloz();
    return h;
  }

  /* ---------- súhrn a daň (1 € / osoba / noc; deti do 15, seniori nad 70 a ZŤP sú oslobodení) ---------- */
  function noci() {
    var p = form.prichod.value, o = form.odchod.value;
    if (!p || !o) return 0;
    return Math.max(0, Math.round((new Date(o + 'T12:00') - new Date(p + 'T12:00')) / 864e5));
  }
  function pocitaj() {
    var n = noci(), hs = hostia(), platia = 0;
    hs.forEach(function (h) {
      var v = vek(pole(h, 'narodenie').value, form.prichod.value);
      if (pole(h, 'ztp').checked) return;
      if (v !== null && (v < 15 || v >= 70)) return;
      platia++;
    });
    if (!n) { suhrn.textContent = ''; return; }
    suhrn.textContent = T('Hostia') + ': ' + hs.length + ' · ' + T('Nocí') + ': ' + n + ' · ' +
      T('Daň za ubytovanie') + ': ' + (platia * n) + ' €';
  }

  /* ---------- čítanie dokladu z fotky ----------
     Nájde riadky MRZ (<<<), vyrovná ich, priblíži a prečíta modelom natrénovaným na MRZ. */
  var ZNAKY = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<';
  var base = function () { return new URL('vendor/tesseract/', location.href).href; };
  var workery = {};

  function nacitajSkript(src) {
    return new Promise(function (ok, zle) {
      if (window.Tesseract) return ok();
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = zle;
      document.head.appendChild(s);
    });
  }
  function worker(jazyk) {
    if (workery[jazyk]) return workery[jazyk];
    var b = base();
    var p = nacitajSkript(b + 'tesseract.min.js').then(function () {
      return Tesseract.createWorker(jazyk, 1, { workerPath: b + 'worker.min.js', corePath: b, langPath: b.replace(/\/$/, '') });
    }).then(function (w) {
      return w.setParameters({ tessedit_char_whitelist: ZNAKY }).then(function () { return w; });
    });
    p.catch(function () { delete workery[jazyk]; });
    return (workery[jazyk] = p);
  }
  function nastav(w, psm) { return w.setParameters({ tessedit_pageseg_mode: String(psm) }); }

  function obrazok(zdroj) {
    return new Promise(function (ok, zle) {
      var url = typeof zdroj === 'string' ? zdroj : URL.createObjectURL(zdroj), im = new Image();
      im.onload = function () { if (typeof zdroj !== 'string') URL.revokeObjectURL(url); ok(im); };
      im.onerror = function () { if (typeof zdroj !== 'string') URL.revokeObjectURL(url); zle(new Error('obrazok')); };
      im.src = url;
    });
  }
  function platno(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  /* Uhol riadkov textu: projekcia hrán do rôznych smerov, najostrejší profil vyhráva. */
  function uholTextu(im) {
    var k = 900 / Math.max(im.naturalWidth, im.naturalHeight);
    var w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
    var c = platno(w, h), x = c.getContext('2d');
    x.drawImage(im, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h), i, y, X;
    for (i = 0; i < w * h; i++) g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11;
    var e = new Float32Array(w * h), hist = new Uint32Array(256);
    for (y = 1; y < h - 1; y++) for (X = 1; X < w - 1; X++) {
      i = y * w + X;
      var v = Math.abs(g[i + 1] - g[i - 1]) + Math.abs(g[i + w] - g[i - w]);
      e[i] = v; hist[Math.min(255, v | 0)]++;
    }
    // prah = horných ~7 % hrán
    var spolu = (w - 2) * (h - 2), lim = spolu * 0.07, s = 0, prah = 255;
    for (prah = 255; prah > 0; prah--) { s += hist[prah]; if (s >= lim) break; }
    var px = [], py = [];
    for (y = 1; y < h - 1; y++) for (X = 1; X < w - 1; X++) if (e[y * w + X] > prah) { px.push(X); py.push(y); }
    var n = px.length, krok = Math.max(1, Math.floor(n / 40000));
    var diag = Math.ceil(Math.sqrt(w * w + h * h)), bins = new Float32Array(2 * diag + 2);
    function skore(a) {
      var r = a * Math.PI / 180, sn = Math.sin(r), cs = Math.cos(r), j, t = 0;
      bins.fill(0);
      for (j = 0; j < n; j += krok) bins[(-px[j] * sn + py[j] * cs + diag) | 0]++;
      for (j = 0; j < bins.length; j++) t += bins[j] * bins[j];
      return t;
    }
    var naj = 0, najS = -1, a, sc;
    for (a = -90; a < 90; a += 1.5) { sc = skore(a); if (sc > najS) { najS = sc; naj = a; } }
    var hrubo = naj;
    for (a = hrubo - 1.5; a <= hrubo + 1.5; a += 0.25) { sc = skore(a); if (sc > najS) { najS = sc; naj = a; } }
    return naj;
  }

  /* Otočí obrázok o -uhol (+ prípadne 180°), zmenší na max. veľkosť, odtiene sivej. */
  function vyrovnaj(im, uhol, max) {
    var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    var w = im.naturalWidth * k, h = im.naturalHeight * k, r = -uhol * Math.PI / 180;
    var W = Math.round(Math.abs(w * Math.cos(r)) + Math.abs(h * Math.sin(r)));
    var H = Math.round(Math.abs(w * Math.sin(r)) + Math.abs(h * Math.cos(r)));
    var c = platno(W, H), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.translate(W / 2, H / 2); x.rotate(r); x.drawImage(im, -w / 2, -h / 2, w, h);
    return c;
  }
  function otoc180(c) {
    var o = platno(c.width, c.height), x = o.getContext('2d');
    x.translate(c.width, c.height); x.rotate(Math.PI); x.drawImage(c, 0, 0);
    return o;
  }
  /* Výrez, zväčšenie a kontrast podľa percentilov (odlesky neprebijú text). */
  function vyrez(c, bx, cielVyska, riadkov) {
    var k = cielVyska / Math.max(1, bx.vyska);
    k = Math.max(0.5, Math.min(4, k));
    var w = Math.round(bx.w * k), h = Math.round(bx.h * k);
    var o = platno(w, h), x = o.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(c, bx.x, bx.y, bx.w, bx.h, 0, 0, w, h);
    var d = x.getImageData(0, 0, w, h), p = d.data, hist = new Uint32Array(256), i, g;
    for (i = 0; i < p.length; i += 4) { g = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) | 0; p[i] = g; hist[g]++; }
    var n = p.length / 4, s = 0, lo = 0, hi = 255;
    for (lo = 0; lo < 255; lo++) { s += hist[lo]; if (s > n * 0.02) break; }
    for (s = 0, hi = 255; hi > 0; hi--) { s += hist[hi]; if (s > n * 0.10) break; }
    var r = Math.max(1, hi - lo);
    for (i = 0; i < p.length; i += 4) { g = Math.max(0, Math.min(255, (p[i] - lo) * 255 / r)); p[i] = p[i + 1] = p[i + 2] = g; }
    x.putImageData(d, 0, 0);
    return o;
  }

  function cisty(t) { return String(t || '').toUpperCase().replace(/[«‹(\[{]/g, '<').replace(/[^A-Z0-9<]/g, ''); }
  /* Riadky, ktoré vyzerajú ako MRZ (veľa znakov <), ich spoločný rámik. */
  function riadkyMRZ(data) {
    var L = (data.lines || []).filter(function (l) {
      var t = cisty(l.text);
      return t.length >= 12 && (t.match(/</g) || []).length >= 3;
    });
    if (!L.length) return null;
    var x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0, vs = 0;
    L.forEach(function (l) {
      x0 = Math.min(x0, l.bbox.x0); y0 = Math.min(y0, l.bbox.y0);
      x1 = Math.max(x1, l.bbox.x1); y1 = Math.max(y1, l.bbox.y1); vs += l.bbox.y1 - l.bbox.y0;
    });
    return { x0: x0, y0: y0, x1: x1, y1: y1, vyska: vs / L.length, n: L.length };
  }
  function ramik(c, r) {
    var mx = (r.x1 - r.x0) * 0.06 + r.vyska, my = r.vyska * 1.2;
    var x = Math.max(0, r.x0 - mx), y = Math.max(0, r.y0 - my);
    var w = Math.min(c.width, r.x1 + mx) - x, h = Math.min(c.height, r.y1 + my) - y;
    return { x: x, y: y, w: w, h: h, vyska: r.vyska };
  }

  /* Z viacerých platných čítaní vyber pre každé pole najčastejšiu hodnotu (mená nemajú kontrolnú číslicu). */
  function hlasuj(cit) {
    if (!cit.length) return null;
    var v = {}, k;
    for (k in cit[0]) {
      var poc = {}, naj = cit[0][k], n = 0;
      cit.forEach(function (c) { var x = JSON.stringify(c[k]); poc[x] = (poc[x] || 0) + 1; if (poc[x] > n) { n = poc[x]; naj = c[k]; } });
      v[k] = naj;
    }
    return v;
  }

  /* Hlavná funkcia: vráti údaje z MRZ alebo null. */
  function citaj(subor, stav) {
    stav = stav || function () {};
    var im, najlepsie = null;
    function precitaj(text) {
      var v = window.JamyMRZ && JamyMRZ.precitaj(text);
      if (v && (!najlepsie || v.skore > najlepsie.skore)) najlepsie = v;
      return v && v.cisloOk && v.narodenieOk ? v : null;
    }
    function kolo(w, c) {
      // 1) celé vyrovnané foto — nájdi riadky <<<
      var platne = [];
      return nastav(w, 3).then(function () { return w.recognize(c); }).then(function (r) {
        var v = precitaj(r.data.text);
        if (v) platne.push(v);
        var m = riadkyMRZ(r.data);
        if (!m) return;
        // 2) priblížený výrez riadkov MRZ v troch veľkostiach písma
        var bx = ramik(c, m), ciele = [30, 40, 52], k = 0;
        function dalsi() {
          if (k >= ciele.length) return;
          return nastav(w, 6).then(function () { return w.recognize(vyrez(c, bx, ciele[k++])); }).then(function (r2) {
            var v2 = precitaj(r2.data.text);
            if (v2) platne.push(v2);
            return dalsi();
          });
        }
        return dalsi();
      }).then(function () {
        // drž sa najčastejšieho čísla dokladu a z tých čítaní hlasuj o ostatných poliach
        var p = {}, naj = null, n = 0;
        platne.forEach(function (v) { p[v.doklad_cislo] = (p[v.doklad_cislo] || 0) + 1; if (p[v.doklad_cislo] > n) { n = p[v.doklad_cislo]; naj = v.doklad_cislo; } });
        return hlasuj(platne.filter(function (v) { return v.doklad_cislo === naj; }));
      });
    }
    return obrazok(subor).then(function (i) {
      im = i;
      stav('hladam');
      return worker('mrz');
    }).then(function (w) {
      var uhol = uholTextu(im);
      var c = vyrovnaj(im, uhol, 2400);
      return kolo(w, c).then(function (v) {
        return v || kolo(w, otoc180(c));
      }).then(function (v) {
        if (v) return v;
        // záloha: všeobecný anglický model na tom istom vyrovnanom fote
        stav('zaloha');
        return worker('eng').then(function (w2) { return kolo(w2, c); });
      });
    }).then(function (v) { return v || najlepsie; });
  }

  function citajDoklad(h, subor) {
    var stav = h.querySelector('.reg-stav'), tl = h.querySelector('.reg-foto');
    stav.className = 'reg-stav'; stav.textContent = T('Čítam doklad… (prvýkrát to môže trvať aj pol minúty)');
    tl.classList.add('caka');
    function zle() {
      tl.classList.remove('caka');
      stav.className = 'reg-stav zle';
      stav.textContent = T('Doklad sa nepodarilo prečítať. Odfoťte zblízka iba spodnú časť s riadkami <<<, bez odleskov, alebo údaje vyplňte ručne.');
    }
    citaj(subor).then(function (v) {
      if (!v || !(v.cisloOk || v.narodenieOk)) return zle();
      tl.classList.remove('caka');
      vypln(h, v);
      stav.className = 'reg-stav ok';
      stav.textContent = v.cisloOk && v.narodenieOk
        ? T('Načítané — skontrolujte údaje, najmä mäkčene a dĺžne v mene.')
        : T('Načítané len čiastočne — skontrolujte a opravte údaje, najmä číslo dokladu a dátum narodenia.');
    }).catch(zle);
  }
  function vypln(h, v) {
    if (v.meno) pole(h, 'meno').value = v.meno;
    if (v.priezvisko) pole(h, 'priezvisko').value = v.priezvisko;
    if (v.narodenie) pole(h, 'narodenie').value = v.narodenie;
    if (v.doklad_cislo) pole(h, 'doklad_cislo').value = v.doklad_cislo;
    pole(h, 'doklad_druh').value = v.druh === 'PAS' ? 'PAS' : 'OP';
    var sel = pole(h, 'statna_prislusnost');
    var znama = function (k) { return Array.prototype.some.call(sel.options, function (o) { return o.value === k && k !== 'INE'; }); };
    if (!znama(v.statna_prislusnost) && znama(v.vydal)) v.statna_prislusnost = v.vydal;
    if (Array.prototype.some.call(sel.options, function (o) { return o.value === v.statna_prislusnost; })) sel.value = v.statna_prislusnost;
    else { sel.value = 'INE'; pole(h, 'krajina_ina').value = v.statna_prislusnost || ''; }
    zobrazCudzinca(h);
    pocitaj();
  }

  /* ---------- odoslanie ---------- */
  function ukazChybu(t) { chyba.textContent = T(t); chyba.hidden = false; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    chyba.hidden = true;
    var hs = hostia();
    hs.forEach(function (h) {
      var v = vek(pole(h, 'narodenie').value, form.prichod.value || dnes());
      pole(h, 'doklad_cislo').required = !(v !== null && v < 15);
    });
    if (!form.checkValidity()) { form.reportValidity(); ukazChybu('Doplňte prosím všetky povinné údaje.'); return; }
    if (form.odchod.value <= form.prichod.value) { ukazChybu('Dátum odchodu musí byť po dátume príchodu.'); form.odchod.focus(); return; }
    if (!KLUC) { ukazChybu('Registráciu sa nepodarilo odoslať. Skúste to prosím znova alebo nám zavolajte.'); return; }
    var prvy = hs[0];
    var data = hs.map(function (h) {
      var src = pole(h, 'rovnaka').checked && h !== prvy ? prvy : h;
      var sk = pole(h, 'statna_prislusnost').value;
      var o = {
        meno: pole(h, 'meno').value, priezvisko: pole(h, 'priezvisko').value, narodenie: pole(h, 'narodenie').value,
        statna_prislusnost: sk === 'INE' ? pole(h, 'krajina_ina').value : sk,
        doklad_druh: pole(h, 'doklad_druh').value, doklad_cislo: pole(h, 'doklad_cislo').value.toUpperCase(),
        ulica: pole(src, 'ulica').value, obec: pole(src, 'obec').value, psc: pole(src, 'psc').value, stat: pole(src, 'stat').value,
        ztp: pole(h, 'ztp').checked
      };
      if (sk !== 'SVK') { o.miesto_narodenia = pole(h, 'miesto_narodenia').value; o.ucel = pole(h, 'ucel').value; o.vizum = pole(h, 'vizum').value; }
      return o;
    });
    var tl = form.querySelector('.reg-odoslat');
    tl.disabled = true;
    fetch(DB + '/rpc/kniha_zapis', {
      method: 'POST',
      headers: { apikey: KLUC, Authorization: 'Bearer ' + KLUC, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_objekt: form.objekt.value, p_prichod: form.prichod.value, p_odchod: form.odchod.value,
        p_email: form.email.value, p_telefon: form.telefon.value, p_hostia: data, p_jazyk: J.jazyk ? J.jazyk() : 'sk' })
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (d) {
        if (!r.ok) throw new Error((d && d.message) || 'chyba');
        return d;
      });
    }).then(function (d) {
      tl.disabled = false;
      hotovo.querySelector('.reg-kod').textContent = d.kod;
      form.hidden = true; hotovo.hidden = false;
      hotovo.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }).catch(function (err) {
      tl.disabled = false;
      var m = String(err && err.message);
      ukazChybu(m === 'zle_datumy' ? 'Skontrolujte prosím dátumy pobytu.'
        : m === 'chyba_doklad' ? 'Doplňte číslo dokladu všetkým hosťom od 15 rokov.'
        : m === 'skuste_neskor' ? 'Práve prichádza veľa registrácií. Skúste to prosím o pár minút.'
        : 'Registráciu sa nepodarilo odoslať. Skúste to prosím znova alebo nám zavolajte.');
    });
  });

  form.querySelector('.reg-pridaj').addEventListener('click', function () {
    var h = pridajHosta();
    pole(h, 'meno').focus();
  });
  hotovo.querySelector('.reg-znova').addEventListener('click', function () {
    form.reset(); zoznam.innerHTML = ''; pridajHosta(); pocitaj();
    hotovo.hidden = true; form.hidden = false;
  });
  form.prichod.min = dnes(-7);
  form.prichod.addEventListener('change', function () {
    if (form.prichod.value) form.odchod.min = form.prichod.value;
    pocitaj();
  });
  form.odchod.addEventListener('change', pocitaj);
  document.addEventListener('jamy-jazyk', pocitaj);
  pridajHosta();
})();
