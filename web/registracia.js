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
    h.querySelector('.reg-live').addEventListener('click', function () { zivo(h); });
    Array.prototype.forEach.call(h.querySelectorAll('.reg-foto input[type=file]'), function (inp) {
      inp.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (f) citajDoklad(h, f, inp.closest('.reg-foto').dataset.strana);
      });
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
      // cacheMethod none: v anonymnom okne Safari nemusí ísť IndexedDB; model aj tak drží HTTP cache
      return Tesseract.createWorker(jazyk, 1, { workerPath: b + 'worker.min.js', corePath: b, langPath: b.replace(/\/$/, ''), cacheMethod: 'none' });
    }).then(function (w) {
      return w.setParameters({ tessedit_char_whitelist: jazyk === 'slk' ? '' : ZNAKY }).then(function () { return w; });
    });
    p.catch(function () { delete workery[jazyk]; });
    return (workery[jazyk] = p);
  }
  function nastav(w, psm) { return w.setParameters({ tessedit_pageseg_mode: String(psm) }); }

  function obrazok(zdroj) {
    if (zdroj && zdroj.getContext) { zdroj.naturalWidth = zdroj.width; zdroj.naturalHeight = zdroj.height; return Promise.resolve(zdroj); }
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
    var x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0, vs = 0, cw = 0, hore = null;
    L.forEach(function (l) {
      x0 = Math.min(x0, l.bbox.x0); y0 = Math.min(y0, l.bbox.y0);
      x1 = Math.max(x1, l.bbox.x1); y1 = Math.max(y1, l.bbox.y1); vs += l.bbox.y1 - l.bbox.y0;
      cw = Math.max(cw, (l.bbox.x1 - l.bbox.x0) / Math.max(1, cisty(l.text).length));
      if (!hore || l.bbox.y0 < hore.bbox.y0) hore = l;
    });
    // riadok sa často prečíta len po prvé znaky <<< — rámik roztiahni na celú dĺžku MRZ (30 znakov, pas 44)
    var znakov = /^P/.test(cisty(hore.text)) ? 44 : 30;
    x1 = Math.max(x1, x0 + znakov * cw * 1.05);
    return { x0: x0, y0: y0, x1: x1, y1: y1, vyska: vs / L.length, n: L.length };
  }
  function ramik(c, r) {
    // keď sa nenašli všetky riadky (prvý riadok OP má málo znakov <), zober aj riadok nad a pod
    var mx = (r.x1 - r.x0) * 0.06 + r.vyska, my = r.vyska * (r.n >= 3 ? 1.2 : 2.8);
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
  var diag = {};
  function citaj(subor, stav, rychlo) {
    stav = stav || function () {};
    var im, najlepsie = null, vysledok = {};
    diag = { t0: Date.now(), kroky: [] };
    function precitaj(text) {
      if (window.__ocrLog) window.__ocrLog.push(text);
      var v = window.JamyMRZ && JamyMRZ.precitaj(text);
      if (v && (!najlepsie || v.skore > najlepsie.skore)) najlepsie = v;
      return v && v.cisloOk && v.narodenieOk ? v : null;
    }
    var naslo = false;
    function kolo(w, c) {
      // 1) celé vyrovnané foto — nájdi riadky <<<
      var platne = [];
      return nastav(w, 3).then(function () { return w.recognize(c); }).then(function (r) {
        var v = precitaj(r.data.text);
        if (v) platne.push(v);
        var m = riadkyMRZ(r.data);
        if (m || rychlo) return m;
        // riadky sa nenašli — skús riedke hľadanie textu (pomáha pri vzorovanom pozadí dokladu)
        return nastav(w, 11).then(function () { return w.recognize(c); }).then(function (r3) {
          var v3 = precitaj(r3.data.text);
          if (v3) platne.push(v3);
          return riadkyMRZ(r3.data);
        });
      }).then(function (m) {
        diag.kroky.push((m ? 'R' + m.n : 'R0'));
        if (!m) return;
        naslo = true;
        stav('citam');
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
      diag.foto = im.naturalWidth + 'x' + im.naturalHeight;
      stav('model');
      return worker('mrz');
    }).then(function (w) {
      diag.kroky.push('M');
      stav('hladam');
      var uhol = uholTextu(im);
      diag.uhol = Math.round(uhol);
      var c = vyrovnaj(im, uhol, rychlo ? 1800 : 2400), c2 = null;
      vysledok.c = c;
      return kolo(w, c).then(function (v) {
        if (v || rychlo) return v;
        c2 = otoc180(c);
        return kolo(w, c2).then(function (v2) { if (v2) vysledok.c = c2; return v2; });
      }).then(function (v) {
        if (v || !naslo || rychlo) return v;
        // záloha: všeobecný anglický model, len ak sa riadky <<< našli, ale neprečítali
        stav('zaloha');
        diag.kroky.push('E');
        return worker('eng').then(function (w2) {
          return kolo(w2, c).then(function (v3) { return v3 || kolo(w2, c2); });
        });
      });
    }).then(function (v) { vysledok.v = v || najlepsie; vysledok.naslo = naslo; return vysledok; });
  }

  function kodDiag(chyba) {
    var t = 'kód: ' + (diag.kroky || []).join('-') + ' ' + (diag.foto || '') + ' u' + (diag.uhol == null ? '?' : diag.uhol) +
      ' ' + Math.round((Date.now() - (diag.t0 || Date.now())) / 1000) + 's';
    if (chyba) t += ' ! ' + String(chyba && (chyba.message || chyba)).slice(0, 80);
    return t;
  }
  /* ---------- text dokladu (meno s diakritikou, adresa) — slovenský model ---------- */
  function textDokladu(c) {
    var k = Math.min(1, 2000 / Math.max(c.width, c.height)), m = c;
    if (k < 1) { m = platno(Math.round(c.width * k), Math.round(c.height * k)); m.getContext('2d').drawImage(c, 0, 0, m.width, m.height); }
    return worker('slk').then(function (w) {
      return nastav(w, 3).then(function () { return w.recognize(m); }).then(function (r) {
        if (r.data.confidence >= 60) return r.data;
        return w.recognize(otoc180(m)).then(function (r2) { return r2.data.confidence > r.data.confidence ? r2.data : r.data; });
      });
    });
  }
  function bez(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function velke1(w) { w = w.toLowerCase(); return w.charAt(0).toUpperCase() + w.slice(1); }
  /* Meno z MRZ (bez mäkčeňov) → rovnaké slovo s diakritikou z textu dokladu. */
  function diakritika(meno, texty) {
    if (!meno) return meno;
    var slova = [];
    texty.forEach(function (t) { (t.match(/[A-Za-zÀ-ž]+/g) || []).forEach(function (w) { if (/[^A-Za-z]/.test(w)) slova.push(w); }); });
    return meno.split(/(\s+|-)/).map(function (cast) {
      if (!/[A-Za-z]/.test(cast)) return cast;
      var U = cast.toUpperCase();
      for (var i = 0; i < slova.length; i++) if (bez(slova[i]).toUpperCase() === U) return velke1(slova[i]);
      // OCR niekedy pridá pred meno jeden znak navyše (napr. „CTEKEL“)
      if (U.length > 3) for (i = 0; i < slova.length; i++) if (bez(slova[i]).toUpperCase() === U.slice(1)) return velke1(slova[i]);
      return cast;
    }).join('');
  }
  var STITKY = /rodn|miesto|place|vydal|authority|datum|date|osobitn|remark|podpis|signature|pohlavi|\bsex\b|narod|birth|platn|expir|statne|nationality|priezvisk|surname|given|meno\b|name\b|cislo|number/;
  /* Adresa trvalého pobytu z textu dokladu (občiansky preukaz SK/CZ). */
  function adresa(texty) {
    for (var t = 0; t < texty.length; t++) {
      var L = texty[t].split(/\n/).map(function (x) { return x.trim(); });
      for (var i = 0; i < L.length; i++) {
        var b = bez(L[i]).toLowerCase();
        if (!/pobyt|bydlis|residence|adresa|address/.test(b)) continue;
        var prvy = L[i].indexOf(':') >= 0 ? L[i].slice(L[i].lastIndexOf(':') + 1)
          : L[i].replace(/(trval\S*|pobyt\S*|adresa|permanent|residence|address|bydlisk\S*|bydlišt\S*|\/)/gi, ' ');
        var casti = [prvy];
        for (var j = i + 1; j < L.length && j <= i + 2; j++) {
          if (!L[j] || /<</.test(L[j]) || STITKY.test(bez(L[j]).toLowerCase())) break;
          casti.push(L[j]);
        }
        var s = casti.join(', ').replace(/[^0-9A-Za-zÀ-ž ,.\/-]/g, ' ').replace(/\s+/g, ' ').replace(/^[\s,.\-\/]+|[\s,.\-\/]+$/g, '');
        if (s.length < 4) continue;
        var psc = '', mp = s.match(/\b(\d{3}) ?(\d{2})\b/);
        if (mp) { psc = mp[1] + ' ' + mp[2]; s = s.replace(mp[0], ' '); }
        var diely = s.split(',').map(function (x) { return x.replace(/\s+/g, ' ').trim().replace(/^[.\-\/]+|[.\-\/]+$/g, ''); }).filter(function (x) { return x.length > 1; });
        var ulica = '', obec = [];
        diely.forEach(function (d) { if (!ulica && /\d/.test(d)) ulica = d; else if (!/\d/.test(d)) obec.push(d); });
        if (!ulica) continue;
        var o = obec.join(', ');
        if (!o) o = ulica.replace(/\s*\d.*$/, '').trim();
        if (!/^[A-ZÀ-Ž][A-Za-zÀ-ž.\- ]{2,}$/.test(o.split(',')[0]) || ulica.length > 60 || o.length > 50) continue;
        return { ulica: ulica, obec: o, psc: psc };
      }
    }
    // štítok „Trvalý pobyt“ je na preukaze drobný a často sa neprečíta — hľadaj riadok „Ulica 123/4“ a obec nad ním
    for (t = 0; t < texty.length; t++) {
      if (!/<</.test(texty[t])) continue;  // len zadná strana OP
      var R = texty[t].split(/\n/).map(function (x) {
        return x.replace(/[^0-9A-Za-zÀ-ž .,\/-]/g, ' ').replace(/\s+/g, ' ').replace(/^[\s.,\-\/]+|[\s.,\-]+$/g, '').replace(/^[a-z0-9]{1,2} (?=[A-ZÀ-Ž])/, '');
      });
      var jeObec = function (x) { return x && /^[A-ZÀ-Ž][A-Za-zÀ-ž.\- ]{1,40}$/.test(x) && !STITKY.test(bez(x).toLowerCase()) && !/<|\d/.test(x); };
      for (var r = 0; r < R.length; r++) {
        var mu = R[r].match(/^([A-ZÀ-Ž][A-Za-zÀ-ž.\- ]{2,40} \d{1,5}[A-Za-z]?(?:\/\d{1,5}[A-Za-z]?)?)(?:,? ([A-ZÀ-Ž][A-Za-zÀ-ž.\- ]{1,40}))?$/);
        if (!mu || STITKY.test(bez(mu[1]).toLowerCase())) continue;
        var ob = mu[2] && jeObec(mu[2]) ? mu[2] : jeObec(R[r - 1]) ? R[r - 1] : jeObec(R[r + 1]) ? R[r + 1] : '';
        if (!ob) continue;
        return { ulica: mu[1], obec: ob, psc: '' };
      }
    }
    return null;
  }

  function citajDoklad(h, subor, strana) {
    var stav = h.querySelector('.reg-stav'), tl = h.querySelectorAll('.reg-foto');
    var st = h._doklad || (h._doklad = { v: null, texty: [] });
    var TEXTY = {
      model: 'Pripravujem čítačku dokladov… (prvýkrát to môže trvať aj pol minúty)',
      hladam: 'Hľadám na fotke riadky <<<…',
      citam: 'Čítam riadky <<<…',
      zaloha: 'Skúšam ešte iný spôsob čítania…',
      text: 'Čítam text dokladu…'
    };
    function priebeh(k) { if (TEXTY[k]) stav.textContent = T(TEXTY[k]); }
    function caka(a) { Array.prototype.forEach.call(tl, function (b) { b.classList.toggle('caka', a); }); }
    function hotovo(kt) { var b = h.querySelector('.reg-foto[data-strana="' + kt + '"]'); if (b) b.classList.add('hotovo'); }
    stav.className = 'reg-stav'; priebeh('model');
    caka(true);
    function zle(chyba, text) {
      caka(false);
      stav.className = 'reg-stav zle';
      stav.textContent = T(text || 'Doklad sa nepodarilo prečítať. Odfoťte zblízka iba spodnú časť s riadkami <<<, bez odleskov, alebo údaje vyplňte ručne.');
      var k = document.createElement('small');
      k.className = 'reg-kod'; k.setAttribute('translate', 'no');
      k.textContent = kodDiag(chyba);
      stav.appendChild(k);
    }
    var mrz = null;
    citaj(subor, priebeh).then(function (r) {
      mrz = r.v && (r.v.cisloOk || r.v.narodenieOk) ? r.v : null;
      if (!r.c) return null;
      priebeh('text');
      // text dokladu je doplnok — keď zlyhá, MRZ stačí
      return textDokladu(r.c).then(function (d) { diag.kroky.push('T' + Math.round(d.confidence)); return d.text; }, function (e) { diag.kroky.push('T!'); return null; });
    }).then(function (text) {
      if (text) st.texty.push(text);
      // tlačidlá sú rovnocenné — strana sa rozpozná podľa obsahu fotky
      if (mrz) st.v = mrz;
      if (mrz || (text && text.replace(/[^A-Za-zÀ-ž]/g, '').length > 40)) { hotovo(strana); st.fotiek = (st.fotiek || 0) + 1; }
      else return zle(st.v ? 'nic' : null);
      if (!st.v) {
        caka(false);
        stav.className = 'reg-stav ok';
        stav.textContent = T('Fotka načítaná. Odfoťte ešte zadnú stranu — tú, kde sú dole tri riadky so znakmi <<<.');
        return;
      }
      caka(false);
      var v = dopln(h, st).v;
      stav.className = 'reg-stav ok';
      var obeStrany = st.fotiek >= 2 || v.druh === 'PAS';
      stav.textContent = !(v.cisloOk && v.narodenieOk)
        ? T('Načítané len čiastočne — skontrolujte a opravte údaje, najmä číslo dokladu a dátum narodenia.')
        : obeStrany ? T('Načítané — skontrolujte údaje, najmä mäkčene a dĺžne v mene.')
        : T('Načítané. Odfoťte ešte druhú stranu — doplní sa meno s diakritikou a adresa.');
    }).catch(zle);
  }
  function dopln(h, st) {
    var v = {}, k;
    for (k in st.v) v[k] = st.v[k];
    v.meno = diakritika(v.meno, st.texty);
    v.priezvisko = diakritika(v.priezvisko, st.texty);
    vypln(h, v);
    var adr = adresa(st.texty), sekcia = h.querySelector('.reg-adresa');
    if (adr && sekcia && !sekcia.hidden) {
      if (!pole(h, 'ulica').value) pole(h, 'ulica').value = adr.ulica;
      if (!pole(h, 'obec').value) pole(h, 'obec').value = adr.obec;
      if (adr.psc && !pole(h, 'psc').value) pole(h, 'psc').value = adr.psc;
    }
    return { v: v, adr: adr };
  }

  /* ---------- živé skenovanie kamerou ----------
     Z videa sa berú jednotlivé snímky len do pamäte prehliadača, prečíta sa z nich text a hneď sa zahodia.
     Nič sa neukladá do galérie ani neodosiela. */
  var ZAMOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
  function zivo(h) {
    var stav = h.querySelector('.reg-stav');
    var st = h._doklad || (h._doklad = { v: null, texty: [] });
    function nejde() {
      stav.className = 'reg-stav zle';
      stav.textContent = T('Kameru sa nepodarilo spustiť. Povoľte prístup ku kamere alebo nahrajte fotky dokladu.');
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return nejde();
    var o = document.createElement('div');
    o.className = 'sken-okno';
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
    o.innerHTML = '<video playsinline muted autoplay></video><div class="sken-ram"><i></i></div>' +
      '<div class="sken-hore"><b class="sken-krok"></b><span class="sken-stav"></span></div>' +
      '<div class="sken-dole"><p class="sken-sukromie">' + ZAMOK + '<span></span></p>' +
      '<div class="sken-tl"><label class="btn sken-foto"><span></span><input type="file" accept="image/*" capture="environment"></label><button type="button" class="btn sken-preskoc" hidden></button><button type="button" class="btn sken-zrus"></button></div>' +
      '<small class="sken-diag" translate="no"></small></div>';
    var video = o.querySelector('video'), ram = o.querySelector('.sken-ram'), krokEl = o.querySelector('.sken-krok'), stavEl = o.querySelector('.sken-stav');
    var preskoc = o.querySelector('.sken-preskoc');
    o.querySelector('.sken-sukromie span').textContent = T('Nič sa nefotí, neukladá ani neodosiela — text sa číta len vo vašom telefóne.');
    o.querySelector('.sken-zrus').textContent = T('Zavrieť');
    preskoc.textContent = T('Preskočiť');
    var fotoTl = o.querySelector('.sken-foto'), diagEl = o.querySelector('.sken-diag');
    fotoTl.querySelector('span').textContent = T('Odfotiť');
    fotoTl.querySelector('input').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      var kt = faza === 'mrz' || faza === 'adresa' ? 'mrz' : 'druha';
      e.target.value = '';
      if (!f) return;
      koniec('');
      citajDoklad(h, f, kt);
    });
    function diagnoza(x) { diagEl.textContent = (video.videoWidth || 0) + '×' + (video.videoHeight || 0) + ' · ' + faza + ' ' + pokusy + (x ? ' · ' + x : ''); }
    document.body.appendChild(o);
    document.documentElement.classList.add('sken-otvorene');
    var bezi = true, stream = null, faza = 'prva', pokusy = 0;
    function napis(k, s) { krokEl.textContent = T(k); stavEl.textContent = s ? T(s) : ''; }
    function koniec(sprava, trieda) {
      if (!bezi) return;
      bezi = false;
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      video.srcObject = null;
      o.remove();
      document.documentElement.classList.remove('sken-otvorene');
      if (sprava) { stav.className = 'reg-stav ' + (trieda || 'ok'); stav.textContent = T(sprava); }
    }
    o.querySelector('.sken-zrus').addEventListener('click', function () {
      koniec(st.v ? 'Načítané — skontrolujte údaje, najmä mäkčene a dĺžne v mene.' : '');
    });
    preskoc.addEventListener('click', function () {
      if (faza === 'prva') { pokusy = 0; return zadna0(); }
      if (faza === 'adresa') return poZadnej();
      koniec('Načítané — skontrolujte údaje, najmä mäkčene a dĺžne v mene.');
    });
    function predna0() {
      o.classList.add('predna');
      preskoc.hidden = false;
      napis('Ešte raz ukážte prednú stranu s fotkou.', 'Doplní sa meno s mäkčeňmi a dĺžňami.');
    }
    function zadna0() {
      faza = 'mrz'; pokusy = 0;
      o.classList.remove('predna');
      preskoc.hidden = true;
      napis('Teraz otočte preukaz — ukážte zadnú stranu s riadkami <<< dole.', 'Načíta sa dátum narodenia, číslo dokladu a adresa.');
    }
    /* po zadnej strane: ak predná strana nepotvrdila meno, ešte raz si ju vypýtame */
    function poZadnej() {
      var meno = st.v && (st.v.priezvisko || st.v.meno);
      var potvrdene = st.texty.some(function (t) { return !/<<|<[A-Z0-9]</.test(t) && (obsahuje(t, st.v && st.v.priezvisko) || obsahuje(t, st.v && st.v.meno)); });
      if (!meno || potvrdene) return koniec('Načítané — skontrolujte údaje, najmä mäkčene a dĺžne v mene.');
      faza = 'predna'; pokusy = 0; predna0();
    }
    o.classList.add('predna');
    preskoc.hidden = true;
    napis('Ukážte prednú stranu preukazu s fotkou. Pri pase stranu s fotkou.', 'Pripravujem čítačku dokladov… (prvýkrát to môže trvať aj pol minúty)');
    worker('mrz'); worker('slk');

    function snimka() {
      var vw = video.videoWidth, vh = video.videoHeight;
      if (!vw || !vh) return null;
      var R = o.getBoundingClientRect(), g = ram.getBoundingClientRect();
      var s = Math.max(R.width / vw, R.height / vh), ox = (R.width - vw * s) / 2, oy = (R.height - vh * s) / 2;
      var mx = g.width * 0.06, my = g.height * 0.1;
      var x0 = Math.max(0, (g.left - R.left - mx - ox) / s), y0 = Math.max(0, (g.top - R.top - my - oy) / s);
      var x1 = Math.min(vw, (g.right - R.left + mx - ox) / s), y1 = Math.min(vh, (g.bottom - R.top + my - oy) / s);
      if (x1 - x0 < 50 || y1 - y0 < 50) return null;
      var c = platno(Math.round(x1 - x0), Math.round(y1 - y0));
      c.getContext('2d').drawImage(video, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height);
      return c;
    }
    function obsahuje(text, meno) {
      var T2 = bez(text).toUpperCase().replace(/[^A-Z]+/g, ' ');
      return bez(meno).toUpperCase().split(/[\s<-]+/).some(function (w) { return w.length >= 3 && T2.indexOf(w) >= 0; });
    }
    function zadna(r) {
      var v = r.v && r.v.cisloOk && r.v.narodenieOk ? r.v : null;
      if (!v) {
        pokusy++;
        if (pokusy >= 6) fotoTl.classList.add('vyrazne');
        stavEl.textContent = T(pokusy >= 6
          ? 'Otočte preukaz na stranu s riadkami <<< a priblížte ho, aby boli ostré. Ak to nejde, ťuknite na Odfotiť.'
          : 'Hľadám riadky <<<… držte doklad v rámčeku a nehýbte ním.');
        return;
      }
      st.v = v; st.fotiek = (st.fotiek || 0) + 1;
      var hb = h.querySelector('.reg-foto[data-strana="mrz"]'); if (hb) hb.classList.add('hotovo');
      dopln(h, st);
      ram.classList.add('ok');
      stavEl.textContent = T('Riadky prečítané. Čítam ešte adresu…');
      return textDokladu(r.c).then(function (d) {
        st.texty.push(d.text);
        var x = dopln(h, st);
        ram.classList.remove('ok');
        pokusy = 0;
        if (v.druh === 'PAS') return koniec('Načítané — skontrolujte údaje, najmä mäkčene a dĺžne v mene.');
        var sekcia = h.querySelector('.reg-adresa');
        if (!x.adr && sekcia && !sekcia.hidden) {
          faza = 'adresa'; preskoc.hidden = false;
          napis('Ešte chvíľu držte zadnú stranu — čítam adresu.', '');
        } else poZadnej();
      });
    }
    function adr(d) {
      st.texty.push(d.text);
      if (st.texty.length > 8) st.texty.splice(1, 1);
      var x = dopln(h, st);
      pokusy++;
      if (x.adr || pokusy >= 4) poZadnej();
    }
    function predna(d) {
      // zadná strana má meno v riadkoch <<< — za prednú berieme len text bez nich
      if (!/<<|<[A-Z0-9]</.test(d.text) && (obsahuje(d.text, st.v && st.v.priezvisko) || obsahuje(d.text, st.v && st.v.meno))) {
        st.texty.push(d.text);
        st.fotiek = Math.max(2, st.fotiek || 0);
        dopln(h, st);
        var hb = h.querySelector('.reg-foto[data-strana="druha"]'); if (hb) hb.classList.add('hotovo');
        ram.classList.add('ok');
        bezi = false;
        setTimeout(function () { bezi = true; koniec('Načítané — skontrolujte údaje, najmä mäkčene a dĺžne v mene.'); }, 700);
        return;
      }
      pokusy++;
      stavEl.textContent = T(pokusy >= 3 ? 'Priblížte prednú stranu a vyhnite sa odleskom. Alebo ťuknite na Preskočiť.' : 'Čítam meno…');
    }
    /* prvá strana: predná s fotkou. Ak je na nej MRZ (pas), čítame ju rovno ako zadnú. */
    function prva(d, c) {
      if (/<<|<[A-Z0-9]</.test(d.text)) { faza = 'mrz'; pokusy = 0; return citaj(c, function () {}, true).then(zadna); }
      var t = bez(d.text).toUpperCase();
      var kluc = /PRIEZVISKO|SURNAME|NAZWISKO|PRIJMENI|MENO|GIVEN|IMIONA|JMENO|OBCIANSK|IDENTITY|DOWOD|PREUKAZ|REPUBLIKA|SLOVENSK|DATUM|NARODEN|BIRTH|URODZ/.test(t);
      var udaj = /\d{1,2}\s?[.\/]\s?\d{1,2}\s?[.\/]\s?\d{4}/.test(d.text) || /\b[A-Z]{2}\s?\d{6}\b/.test(t);
      if (kluc && udaj && d.text.replace(/\s+/g, '').length >= 30) {
        st.texty.push(d.text);
        if (st.v) dopln(h, st);
        var hb = h.querySelector('.reg-foto[data-strana="druha"]'); if (hb) hb.classList.add('hotovo');
        ram.classList.add('ok');
        stavEl.textContent = T('Predná strana prečítaná.');
        return new Promise(function (ok) { setTimeout(function () { ram.classList.remove('ok'); zadna0(); ok(); }, 700); });
      }
      pokusy++;
      if (pokusy >= 3) { preskoc.hidden = false; fotoTl.classList.add('vyrazne'); }
      stavEl.textContent = T(pokusy >= 3 ? 'Priblížte prednú stranu a vyhnite sa odleskom. Alebo ťuknite na Preskočiť.' : 'Čítam prednú stranu… držte doklad v rámčeku a nehýbte ním.');
    }
    function krokuj() {
      if (!bezi) return;
      var c = snimka();
      if (!c) return setTimeout(krokuj, 300);
      var p = faza === 'mrz' ? citaj(c, function (k) { if (k === 'hladam' && !pokusy) stavEl.textContent = T('Hľadám riadky <<<… držte doklad v rámčeku a nehýbte ním.'); }, true).then(zadna)
        : obrazok(c).then(function (im) { return textDokladu(vyrovnaj(im, uholTextu(im), 1800)); }).then(function (d) { if (window.__ocrLog) window.__ocrLog.push(d.text); return d; })
          .then(function (d) { return faza === 'prva' ? prva(d, c) : faza === 'adresa' ? adr(d) : predna(d); });
      p.then(function () { diagnoza((diag.kroky || []).join('-')); }, function (e) { diagnoza('! ' + String(e && (e.message || e)).slice(0, 60)); })
        .then(function () { c.width = c.height = 0; if (bezi) setTimeout(krokuj, 120); });
    }
    navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } } })
      .then(function (s) {
        if (!bezi) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        stream = s; video.muted = true; video.setAttribute('playsinline', ''); video.srcObject = s;
        var p = video.play(); if (p && p.catch) p.catch(function () {});
        video.addEventListener('loadedmetadata', function () { setTimeout(krokuj, 400); }, { once: true });
        if (video.readyState >= 1) setTimeout(krokuj, 400);
      }, function () { koniec(''); nejde(); });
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

/* Úhrada miestnej dane: výpočet sumy a QR kód PAY by square (účet je v data-iban sekcie #dan). */
(function () {
  var box = document.querySelector('#dan .dan');
  if (!box) return;
  var IBAN = box.getAttribute('data-iban'), PRIJEMCA = box.getAttribute('data-prijemca');
  var f = box.querySelector('.dan-form'), out = box.querySelector('.dan-platba'), vyp = box.querySelector('.dan-vypocet');
  var SADZBA = 1, sumaRucne = false;
  function tr(s) { return window.JamySk && JamySk.tr ? JamySk.tr(s) : s; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function cislo(v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) && n > 0 ? n : 0; }
  function cele(v) { return Math.min(60, Math.floor(cislo(v))); }
  function eur(n) { return n.toFixed(2).replace('.', ',').replace(',00', '') + ' €'; }
  function bez(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 .\-]/g, '').trim(); }
  function iban4(i) { return i.replace(/(.{4})/g, '$1 ').trim(); }
  function kresli() {
    var o = cele(f.osoby.value), n = cele(f.noci.value);
    if (!sumaRucne) f.suma.value = String(o * n * SADZBA);
    vyp.textContent = sumaRucne ? '' : o + ' × ' + n + ' × 1 € = ' + eur(o * n * SADZBA);
    var suma = Math.round(Math.min(5000, cislo(f.suma.value)) * 100) / 100;
    var sprava = ('Dan za ubytovanie ' + bez(f.meno.value)).trim().slice(0, 60);
    if (!suma) { out.innerHTML = '<p class="sa-qr-text">' + esc(tr('Zadajte sumu a QR kód sa vytvorí sám.')) + '</p>'; return; }
    var qr = '';
    try { if (window.JamyPlatba) qr = JamyPlatba.qrSvg({ suma: suma, sprava: sprava, prijemca: PRIJEMCA || 'Jamy House', iban: IBAN }); } catch (e) { qr = ''; }
    out.innerHTML = '<h4>' + esc(tr('Zaplaťte cez QR kód')) + '</h4>' +
      (qr ? '<div class="sa-qr">' + qr + '<span class="sa-qr-suma">' + esc(eur(suma)) + '</span></div>' : '') +
      '<p class="sa-qr-text">' + esc(tr('Naskenujte ho v bankovej aplikácii — suma aj údaje sa vyplnia samé. Alebo zadajte platbu ručne:')) + '</p>' +
      '<dl><dt>' + esc(tr('Suma')) + '</dt><dd><b>' + esc(eur(suma)) + '</b></dd>' +
      '<dt>' + esc(tr('Účet (IBAN)')) + '</dt><dd>' + esc(iban4(IBAN)) + '</dd>' +
      (PRIJEMCA ? '<dt>' + esc(tr('Príjemca')) + '</dt><dd>' + esc(PRIJEMCA) + '</dd>' : '') +
      '<dt>' + esc(tr('Správa pre prijímateľa')) + '</dt><dd>' + esc(sprava) + '</dd></dl>';
  }
  f.addEventListener('input', function (e) {
    if (e.target.name === 'suma') sumaRucne = f.suma.value !== '';
    else if (e.target.name === 'osoby' || e.target.name === 'noci') sumaRucne = false;
    kresli();
  });
  f.addEventListener('submit', function (e) { e.preventDefault(); });
  /* noci a priezvisko predvyplníme z registrácie, kým ich host sám nezmenil */
  var reg = document.getElementById('registracia-form');
  if (reg) reg.addEventListener('change', function () {
    var a = reg.prichod && reg.prichod.value, b = reg.odchod && reg.odchod.value;
    if (a && b && !f.noci.dataset.zmenene) {
      var n = Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
      if (n > 0 && n <= 60) { f.noci.value = n; sumaRucne = false; }
    }
    var pr = reg.querySelector('[name="priezvisko"]');
    if (pr && pr.value && !f.meno.value) f.meno.value = pr.value;
    kresli();
  });
  f.noci.addEventListener('input', function () { f.noci.dataset.zmenene = '1'; });
  /* odkaz pre konkrétneho hosťa: povinnosti.html?dan=64&meno=Priezvisko#dan */
  var q = new URLSearchParams(location.search);
  if (q.get('dan')) { f.suma.value = String(Math.min(5000, cislo(q.get('dan')))); sumaRucne = true; }
  if (q.get('meno')) f.meno.value = q.get('meno').slice(0, 40);
  if (q.get('dan') && location.hash !== '#dan') setTimeout(function () { document.getElementById('dan').scrollIntoView(); }, 300);
  function odkaz() {
    var u = new URL(location.href.split('#')[0].split('?')[0]), suma = cislo(f.suma.value);
    if (suma) u.searchParams.set('dan', String(Math.round(suma * 100) / 100));
    if (f.meno.value.trim()) u.searchParams.set('meno', f.meno.value.trim());
    return u.toString() + '#dan';
  }
  var zdielaj = document.createElement('div');
  zdielaj.className = 'dan-zdielaj';
  zdielaj.innerHTML = '<p>' + esc(tr('Odkaz s touto sumou môžete poslať hosťovi — otvorí sa mu rovno QR kód.')) + '</p>' +
    '<a class="btn dan-wa" target="_blank" rel="noopener">' + esc(tr('Poslať cez WhatsApp')) + '</a>' +
    '<button type="button" class="btn dan-kopia">' + esc(tr('Kopírovať odkaz')) + '</button>';
  f.appendChild(zdielaj);
  var wa = zdielaj.querySelector('.dan-wa'), kop = zdielaj.querySelector('.dan-kopia');
  function obnovOdkaz() {
    var t = tr('Daň za ubytovanie') + (cislo(f.suma.value) ? ' (' + eur(cislo(f.suma.value)) + ')' : '') + ': ' + odkaz();
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(t);
  }
  f.addEventListener('input', obnovOdkaz);
  kop.addEventListener('click', function () {
    var u = odkaz(), hotovo = function () { kop.textContent = tr('Skopírované ✓'); setTimeout(function () { kop.textContent = tr('Kopírovať odkaz'); }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(hotovo, function () { window.prompt('', u); });
    else window.prompt('', u);
  });
  document.addEventListener('jamy-jazyk', kresli);
  kresli();
  obnovOdkaz();
})();
