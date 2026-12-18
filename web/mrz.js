/* Čítanie strojovo čitateľnej zóny (MRZ, riadky s <<<) z občianskeho preukazu alebo pasu.
   Používa sa iba v zariadení hosťa — fotka dokladu sa nikam neodosiela ani neukladá. */
(function (koren) {
  var CISLA = { O: '0', Q: '0', D: '0', U: '0', I: '1', L: '1', T: '1', Z: '2', S: '5', B: '8', G: '6', A: '4' };
  var PISMENA = { '0': 'O', '1': 'I', '5': 'S', '8': 'B', '2': 'Z', '6': 'G', '4': 'A', '3': 'J', '7': 'T' };
  var ZAMENY = { '0': 'O', O: '0', '1': 'I', I: '1', '5': 'S', S: '5', '8': 'B', B: '8', '2': 'Z', Z: '2', '6': 'G', G: '6' };
  var KRAJINY = { D: 'DEU' };

  function hodnota(c) {
    if (c >= '0' && c <= '9') return c.charCodeAt(0) - 48;
    if (c >= 'A' && c <= 'Z') return c.charCodeAt(0) - 55;
    return 0;
  }
  function kontrola(s) {
    var v = [7, 3, 1], sum = 0;
    for (var i = 0; i < s.length; i++) sum += hodnota(s[i]) * v[i % 3];
    return String(sum % 10);
  }
  function naCisla(s) { return s.split('').map(function (c) { return CISLA[c] || c; }).join(''); }
  function naPismena(s) { return s.split('').map(function (c) { return PISMENA[c] || c; }).join(''); }

  /* Číslo dokladu: ak nesedí kontrolná číslica, skús zameniť podobné znaky (0/O, 1/I, 5/S …). */
  function opravCislo(cislo, kc) {
    kc = naCisla(kc);
    if (kontrola(cislo) === kc) return { s: cifry(cislo), ok: true, cena: 0 };
    var poz = [];
    for (var i = 0; i < cislo.length; i++) if (ZAMENY[cislo[i]]) poz.push(i);
    if (poz.length > 10) poz = poz.slice(0, 10);
    // zo všetkých oprav, ktoré sedia, vyber najmenej podozrivú (písmeno→číslica je bežnejšia chyba)
    var naj = null, najCena = 1e9;
    for (var m = 1; m < (1 << poz.length); m++) {
      var t = cislo.split(''), cena = 0;
      for (var j = 0; j < poz.length; j++) if (m & (1 << j)) {
        var z = ZAMENY[t[poz[j]]];
        cena += /\d/.test(z) ? 1 : 3;
        t[poz[j]] = z;
      }
      t = t.join('');
      if (cena < najCena && kontrola(t) === kc) { naj = t; najCena = cena; }
    }
    return naj ? { s: cifry(naj), ok: true, cena: najCena } : { s: cislo, ok: false, cena: 0 };
  }
  /* G a 6 majú v kontrolnej číslici rovnakú váhu — písmeno medzi číslicami je takmer isto číslica. */
  function cifry(s) {
    return s.replace(/(\d)G(?=\d|<|$)/g, '$16').replace(/(\d)G(?=\d)/g, '$16');
  }
  function datum(yymmdd, buducnost) {
    var s = naCisla(yymmdd);
    if (!/^\d{6}$/.test(s)) return null;
    var yy = +s.slice(0, 2), mm = +s.slice(2, 4), dd = +s.slice(4, 6);
    if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return null;
    var teraz = new Date().getFullYear() % 100;
    var rok = buducnost ? 2000 + yy : (yy > teraz ? 1900 + yy : 2000 + yy);
    return rok + '-' + s.slice(2, 4) + '-' + s.slice(4, 6);
  }
  function krajina(s) {
    s = naPismena(s).replace(/</g, '');
    return KRAJINY[s] || s;
  }
  function mena(s) {
    // priezvisko<<mená<<<výplň — za druhým << je už len výplň (často prečítaná ako K, L alebo I)
    s = naPismena(s);
    var p = s.split('<<');
    var men = (p[1] || '').split('<').filter(function (w) { return w && !/^[KLI]{3,}$/.test(w); });
    p = [p[0], men.join('<')];
    var velke = function (x) {
      return x.replace(/</g, ' ').trim().toLowerCase().replace(/(^|[\s-])\S/g, function (m) { return m.toUpperCase(); });
    };
    return { priezvisko: velke(p[0] || ''), meno: velke(p.slice(1).join(' ') || '') };
  }
  function cistiRiadok(r) {
    return r.toUpperCase().replace(/[«‹(\[{]/g, '<').replace(/\s+/g, '').replace(/[^A-Z0-9<]/g, '');
  }
  function dlzka(r, n) {
    if (r.length > n) return r.slice(0, n);
    while (r.length < n) r += '<';
    return r;
  }

  function td3(a, b) {      // pas: 2 riadky × 44
    a = dlzka(a, 44); b = dlzka(b, 44);
    var c = opravCislo(b.slice(0, 9), b[9]);
    var m = mena(a.slice(5));
    return { druh: 'PAS', doklad_cislo: c.s.replace(/</g, ''), cisloOk: c.ok, statna_prislusnost: krajina(b.slice(10, 13)),
      narodenie: datum(b.slice(13, 19)), narodenieOk: kontrola(naCisla(b.slice(13, 19))) === naCisla(b[19]),
      priezvisko: m.priezvisko, meno: m.meno, vydal: krajina(a.slice(2, 5)) };
  }
  function td2(a, b) {      // niektoré preukazy: 2 riadky × 36
    a = dlzka(a, 36); b = dlzka(b, 36);
    var c = opravCislo(b.slice(0, 9), b[9]);
    var m = mena(a.slice(5));
    return { druh: a[0] === 'P' ? 'PAS' : 'OP', doklad_cislo: c.s.replace(/</g, ''), cisloOk: c.ok,
      statna_prislusnost: krajina(b.slice(10, 13)), narodenie: datum(b.slice(13, 19)),
      narodenieOk: kontrola(naCisla(b.slice(13, 19))) === naCisla(b[19]),
      priezvisko: m.priezvisko, meno: m.meno, vydal: krajina(a.slice(2, 5)) };
  }
  /* 1. riadok TD1: skús aj vynechať jeden navyše prečítaný znak; prednosť má variant,
     pri ktorom sedí aj súhrnná kontrolná číslica z 2. riadku. */
  function cisloTD1(a, b) {
    var var_ = [a];
    for (var d = 5; d < 15; d++) var_.push(a.slice(0, d) + a.slice(d + 1));
    var naj = null, najS = -1;
    for (var i = 0; i < var_.length; i++) {
      var r = dlzka(var_[i], 30), c = opravCislo(r.slice(5, 14), r[14]);
      var vol = r.slice(15, 30);
      if ((vol.match(/</g) || []).length >= 11) vol = '<<<<<<<<<<<<<<<';   // smeti vo voliteľnom poli
      var spolu = kontrola(c.s + r[14] + vol + naCisla(b.slice(0, 7)) + naCisla(b.slice(8, 15)) + b.slice(18, 29)) === naCisla(b[29]);
      var sk = (c.ok ? 2 : 0) + (spolu ? 3 : 0) - (i ? 1.5 : 0) - c.cena * 0.3 + (/^[A-Z]{2}\d{6,7}<*$/.test(c.s) ? 0.2 : 0);
      if (sk > najS) { najS = sk; naj = c; }
    }
    return naj;
  }
  function td1(a, b, c3) {  // občiansky preukaz: 3 riadky × 30
    // úvodné smeti pred kódom dokladu (napr. „TIDSVK…“)
    var z = a.search(/[IAC][A-Z<][A-Z]{3}/);
    if (z > 0 && z <= 3) a = a.slice(z);
    var q = b.search(/[0-9]{6}/);
    if (q > 0 && q <= 2 && !/^[0-9OQDUILTZSBGA]{6}/.test(b)) b = b.slice(q);
    // smeti za výplňou <<< a číslica pred menom (napr. „8TEKEL<<…“)
    c3 = c3.replace(/(<{3,})[A-Z0-9]{1,2}$/, '$1').replace(/^[0-9]+(?=[A-Z]{2})/, '');
    b = dlzka(b, 30); c3 = dlzka(c3, 30);
    var c = cisloTD1(a, b);
    a = dlzka(a, 30);
    var m = mena(c3);
    var nar = b.slice(0, 6), nk = b[6];
    return { druh: 'OP', doklad_cislo: c.s.replace(/</g, ''), cisloOk: c.ok, statna_prislusnost: krajina(b.slice(15, 18)),
      narodenie: datum(nar), narodenieOk: kontrola(naCisla(nar)) === naCisla(nk || ''),
      priezvisko: m.priezvisko, meno: m.meno, vydal: krajina(a.slice(2, 5)) };
  }
  function skore(v) {
    if (!v || !v.priezvisko || !v.doklad_cislo || !v.narodenie) return 0;
    return 1 + (v.cisloOk ? 2 : 0) + (v.narodenieOk ? 2 : 0) + (/^[A-Z]{3}$/.test(v.statna_prislusnost) ? 1 : 0);
  }

  /* Z textu z OCR vyber riadky MRZ a prečítaj ich. Vráti null, ak sa nič nenašlo. */
  function precitaj(text) {
    var r = String(text || '').split(/\r?\n/).map(cistiRiadok).filter(function (x) {
      // aj skrátené riadky (koncové <<< OCR často nezachytí); prvé dva riadky OP majú málo znakov <
      return x.length >= 26 && (x.match(/</g) || []).length >= 2 ||
        x.length >= 20 && (/^[IACP][A-Z<][A-Z<]{3}[A-Z0-9<]{8}/.test(x) || /^[0-9]{7}[MFX<][0-9]{7}[A-Z<]{3}/.test(x) || (x.match(/</g) || []).length >= 3);
    });
    var naj = null, s = 0;
    function skus(v) { var k = skore(v); if (k > s) { s = k; naj = v; } }
    for (var i = 0; i < r.length; i++) {
      var a = r[i], b = r[i + 1], c = r[i + 2];
      if (b && a.length >= 40 && b.length >= 40) skus(td3(a, b));
      if (b && a.length >= 33 && a.length < 40 && b.length >= 33) skus(td2(a, b));
      if (b && c) skus(td1(a, b, c));
    }
    if (!naj || s < 3) return null;
    naj.skore = s;
    return naj;
  }

  var API = { precitaj: precitaj, kontrola: kontrola };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else koren.JamyMRZ = API;
})(this);
