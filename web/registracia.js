/* Online registrácia hostí (kniha ubytovaných) — web/povinnosti.html.
   Fotka dokladu sa číta priamo v prehliadači (tesseract.js + mrz.js), nikam sa neposiela. */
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

  /* ---------- čítanie dokladu z fotky ---------- */
  var worker = null;
  function nacitajSkript(src) {
    return new Promise(function (ok, zle) {
      if (window.Tesseract) return ok();
      var s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = zle;
      document.head.appendChild(s);
    });
  }
  function dajWorker() {
    if (worker) return worker;
    var base = new URL('vendor/tesseract/', location.href).href;
    worker = nacitajSkript(base + 'tesseract.min.js').then(function () {
      return Tesseract.createWorker('eng', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base.replace(/\/$/, '') });
    }).then(function (w) {
      return w.setParameters({ tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<', tessedit_pageseg_mode: '6' })
        .then(function () { return w; });
    });
    worker.catch(function () { worker = null; });
    return worker;
  }
  function obrazok(subor) {
    return new Promise(function (ok, zle) {
      var url = URL.createObjectURL(subor), im = new Image();
      im.onload = function () { URL.revokeObjectURL(url); ok(im); };
      im.onerror = function () { URL.revokeObjectURL(url); zle(new Error('obrazok')); };
      im.src = url;
    });
  }
  /* Čiernobiely, kontrastný výrez (celý obrázok alebo jeho spodná časť, kde je MRZ). */
  function platno(im, odY) {
    var max = 2000, k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    var w = Math.round(im.naturalWidth * k), hc = Math.round(im.naturalHeight * k);
    var y0 = Math.round(hc * odY), h = hc - y0;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d');
    x.drawImage(im, 0, -y0, w, hc);
    var d = x.getImageData(0, 0, w, h), p = d.data, min = 255, mx = 0, i, g;
    for (i = 0; i < p.length; i += 4) { g = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; p[i] = g; if (g < min) min = g; if (g > mx) mx = g; }
    var r = Math.max(1, mx - min);
    for (i = 0; i < p.length; i += 4) { g = (p[i] - min) * 255 / r; p[i] = p[i + 1] = p[i + 2] = g; }
    x.putImageData(d, 0, 0);
    return c;
  }
  function citajDoklad(h, subor) {
    var stav = h.querySelector('.reg-stav'), tl = h.querySelector('.reg-foto');
    stav.className = 'reg-stav'; stav.textContent = T('Čítam doklad… (prvýkrát to môže trvať aj pol minúty)');
    tl.classList.add('caka');
    var im;
    obrazok(subor).then(function (i) { im = i; return dajWorker(); }).then(function (w) {
      var pokusy = [0, 0.45, 0.6], k = 0;
      function dalsi() {
        if (k >= pokusy.length) return null;
        return w.recognize(platno(im, pokusy[k++])).then(function (r) {
          var v = window.JamyMRZ && JamyMRZ.precitaj(r.data.text);
          return v || dalsi();
        });
      }
      return dalsi();
    }).then(function (v) {
      tl.classList.remove('caka');
      if (!v) {
        stav.className = 'reg-stav zle';
        stav.textContent = T('Doklad sa nepodarilo prečítať. Skúste ostrejšiu fotku bez odleskov, alebo údaje vyplňte ručne.');
        return;
      }
      vypln(h, v);
      stav.className = 'reg-stav ok';
      stav.textContent = T('Načítané — skontrolujte údaje, najmä mäkčene a dĺžne v mene.');
    }).catch(function () {
      tl.classList.remove('caka');
      stav.className = 'reg-stav zle';
      stav.textContent = T('Doklad sa nepodarilo prečítať. Skúste ostrejšiu fotku bez odleskov, alebo údaje vyplňte ručne.');
    });
  }
  function vypln(h, v) {
    if (v.meno) pole(h, 'meno').value = v.meno;
    if (v.priezvisko) pole(h, 'priezvisko').value = v.priezvisko;
    if (v.narodenie) pole(h, 'narodenie').value = v.narodenie;
    if (v.doklad_cislo) pole(h, 'doklad_cislo').value = v.doklad_cislo;
    pole(h, 'doklad_druh').value = v.druh === 'PAS' ? 'PAS' : 'OP';
    var sel = pole(h, 'statna_prislusnost');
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
