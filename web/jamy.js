/* Jamy.sk - spolocny modul: preklady, zivé dáta zo Supabase,
   kalendár obsadenosti a priame písanie na WhatsApp. */
(function () {
  'use strict';

  var DB = 'https://xmdpgvtzxitrgrgobrlk.supabase.co/rest/v1';
  var KLUC = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhtZHBndnR6eGl0cmdyZ29icmxrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4MjUxMjIsImV4cCI6MjEwMDQwMTEyMn0.hYarYerZVZEq0QxU4qLu_OIV-gWcmAJ3MCw-nD3yrzs';

  function nacitaj(cesta) {
    return fetch(DB + cesta, { headers: { apikey: KLUC, Authorization: 'Bearer ' + KLUC } })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  /* ---------- jazyk ---------- */
  var JAZYKY = ['sk', 'pl', 'en'];
  var SLOVNIK = {
    'nav.domov':      { sk: 'Domov',          pl: 'Strona główna', en: 'Home' },
    'nav.objekty':    { sk: 'Objekty',        pl: 'Obiekty',       en: 'Stays' },
    'nav.onas':       { sk: 'O nás',          pl: 'O nas',         en: 'About' },
    'nav.kontakt':    { sk: 'Kontakt',        pl: 'Kontakt',       en: 'Contact' },
    'spat':           { sk: 'Späť na prehľad', pl: 'Powrót do przeglądu', en: 'Back to all stays' },
    'obsadenost':     { sk: 'Obsadenosť',     pl: 'Dostępność',    en: 'Availability' },
    'obsadene':       { sk: 'Obsadené',       pl: 'Zajęte',        en: 'Booked' },
    'volne':          { sk: 'Voľné',          pl: 'Wolne',         en: 'Available' },
    'kal.nacitavam':  { sk: 'Načítavam obsadenosť…', pl: 'Wczytuję dostępność…', en: 'Loading availability…' },
    'kal.chyba':      { sk: 'Obsadenosť sa nepodarilo načítať. Napíšte nám a radi vám termín potvrdíme.',
                        pl: 'Nie udało się wczytać dostępności. Napisz do nas, chętnie potwierdzimy termin.',
                        en: 'Availability could not be loaded. Message us and we will confirm your dates.' },
    'kal.ziadne':     { sk: 'V najbližších mesiacoch nemáme zaznamenanú žiadnu obsadenosť.',
                        pl: 'W najbliższych miesiącach nie mamy zapisanych rezerwacji.',
                        en: 'No bookings recorded for the coming months.' },
    'kal.skor':       { sk: 'Skoršie',        pl: 'Wcześniej',     en: 'Earlier' },
    'kal.neskor':     { sk: 'Neskôr',         pl: 'Później',       en: 'Later' },
    'wa.napiste':     { sk: 'Napísať na WhatsApp', pl: 'Napisz na WhatsApp', en: 'Message on WhatsApp' },
    'wa.sprava':      { sk: 'Dobrý deň, mám záujem o {o}. Prosím o viac informácií.',
                        pl: 'Dzień dobry, jestem zainteresowany/a {o}. Proszę o więcej informacji.',
                        en: 'Hello, I am interested in {o}. Could you send me more information?' },
    'zavolat':        { sk: 'Zavolať',        pl: 'Zadzwoń',       en: 'Call' },
    'kapacita':       { sk: 'Kapacita',       pl: 'Pojemność',     en: 'Capacity' },
    'spalne':         { sk: 'Spálne',         pl: 'Sypialnie',     en: 'Bedrooms' },
    'rozloha':        { sk: 'Rozloha',        pl: 'Powierzchnia',  en: 'Area' },
    'cenaod':         { sk: 'Cena od',        pl: 'Cena od',       en: 'From' },
    'osob':           { sk: 'osôb',           pl: 'osób',          en: 'guests' },
    'vybavenie':      { sk: 'Vybavenie',      pl: 'Wyposażenie',   en: 'Amenities' },
    'galeria':        { sk: 'Fotogaléria',    pl: 'Galeria',       en: 'Gallery' },
    'podorysy':       { sk: 'Pôdorysy',       pl: 'Rzuty',         en: 'Floor plans' },
    'izby':           { sk: 'Izby',           pl: 'Pokoje',        en: 'Rooms' },
    'rezervacia':     { sk: 'Rezervácia',     pl: 'Rezerwacja',    en: 'Booking' },
    'izieb':          { sk: 'izieb',          pl: 'pokoi',         en: 'rooms' },
    'plochy':         { sk: 'm² plochy',      pl: 'm² powierzchni', en: 'm² of space' },
    'book.nadpis':    { sk: 'Voľný termín si overte telefonicky',
                        pl: 'Wolny termin potwierdzimy telefonicznie',
                        en: 'Check availability by phone' },
    'book.text':      { sk: 'Zavolajte alebo napíšte — ozveme sa zvyčajne do hodiny.',
                        pl: 'Zadzwoń lub napisz — zwykle odpowiadamy w ciągu godziny.',
                        en: 'Call or message us — we usually reply within an hour.' },
    'prehliadky':     { sk: '360° prehliadka',  pl: 'Wirtualny spacer', en: '360° tour' },
    'maps':           { sk: 'Prehliadka v Google Maps', pl: 'Spacer w Google Maps', en: 'Google Maps tour' },
    'maps.popis':     { sk: 'Otvorí sa prehliadka okolia priamo v Google Maps.',
                        pl: 'Otworzy się spacer po okolicy w Google Maps.',
                        en: 'Opens a street-level tour of the surroundings in Google Maps.' },
    'foto360':        { sk: '360° fotka',       pl: 'Zdjęcie 360°',  en: '360° photo' },
    'bodov':          { sk: 'bodov',           pl: 'punktów',       en: 'points' },
    'od':             { sk: 'od',              pl: 'od',            en: 'from' },
    'spalne':         { sk: 'spálne',          pl: 'sypialnie',     en: 'bedrooms' },
    'zanoc':          { sk: 'objekt / noc',    pl: 'obiekt / noc',  en: 'per night' }
  };
  var MESIACE = {
    sk: ['Január','Február','Marec','Apríl','Máj','Jún','Júl','August','September','Október','November','December'],
    pl: ['Styczeń','Luty','Marzec','Kwiecień','Maj','Czerwiec','Lipiec','Sierpień','Wrzesień','Październik','Listopad','Grudzień'],
    en: ['January','February','March','April','May','June','July','August','September','October','November','December']
  };
  var DNI = {
    sk: ['Po','Ut','St','Št','Pi','So','Ne'],
    pl: ['Pn','Wt','Śr','Cz','Pt','So','Nd'],
    en: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  };

  function zvolenyJazyk() {
    var z = new URLSearchParams(location.search).get('lang');
    if (JAZYKY.indexOf(z) < 0) { try { z = localStorage.getItem('jamy-jazyk'); } catch (e) { z = null; } }
    if (JAZYKY.indexOf(z) < 0) {
      var n = (navigator.language || 'sk').slice(0, 2).toLowerCase();
      z = n === 'pl' ? 'pl' : (n === 'sk' || n === 'cs') ? 'sk' : 'en';
    }
    return z;
  }
  var jazyk = zvolenyJazyk();
  function t(k) { var z = SLOVNIK[k]; return z ? (z[jazyk] || z.sk) : k; }
  function text(h) { return h && typeof h === 'object' ? (h[jazyk] || h.sk || '') : (h || ''); }

  function nastavJazyk(z) {
    if (JAZYKY.indexOf(z) < 0) return;
    jazyk = z;
    try { localStorage.setItem('jamy-jazyk', z); } catch (e) {}
    document.documentElement.lang = z;
    prelozStranku();
    if (OBJEKT) { vyplnObjekt(); kresliKalendar(); kresliPrehliadky(); }
    if (!OBJEKT || !UDAJE) vyplnWhatsApp(document.title.split('—')[0].trim(), '+421911392233');
  }

  /* Texty priamo v HTML: slovenčina ostáva v stránke, PL/EN sú v preklady.js. */
  var PREKLADY = window.JAMY_PREKLADY || {};
  var IDX = { pl: 0, en: 1 };
  function tr(s) {
    if (jazyk === 'sk' || !s) return s;
    var k = String(s).replace(/\s+/g, ' ').trim(), p = PREKLADY[k];
    if (p) return p[IDX[jazyk]];
    var m = k.match(/^([^:]+:)\s*(.+)$/);          // napr. „Zväčšiť: popis fotky“
    if (m && PREKLADY[m[1]]) return PREKLADY[m[1]][IDX[jazyk]] + ' ' + tr(m[2]);
    return s;
  }
  var POVODNY_TEXT = new WeakMap(), POVODNE_ATR = new WeakMap(), POVODNY_SRC = new WeakMap();

  /* Úpravy priamo na stránke (režim úprav pre správcov) - uložené v tabuľke site_edits. */
  var STRANKA = (location.pathname.split('/').pop() || 'index.html').replace(/^uvod\.html$/, 'index.html');
  var EDITY = { text: {}, img: {} };
  function kluc(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function editText(o) {
    var m = EDITY.text[jazyk];
    var e = m && m[kluc(o)];
    return e ? e.value : null;
  }
  function obr(src) {
    var e = EDITY.img[src];
    return e ? e.value : src;
  }
  var SVG_KLUC = new WeakMap(), SVG_IMG = new WeakMap();
  function svgKluc(svg) {
    if (!SVG_KLUC.has(svg)) {
      var x = svg.outerHTML.replace(/\s+/g, ' '), h = 5381;
      for (var i = 0; i < x.length; i++) h = ((h * 33) ^ x.charCodeAt(i)) >>> 0;
      SVG_KLUC.set(svg, 'svg:' + h.toString(36) + ':' + x.length);
    }
    return SVG_KLUC.get(svg);
  }
  function aplikujIkony() {
    document.querySelectorAll('svg').forEach(function (svg) {
      if (svg.closest('.ju-lista')) return;
      var k = svgKluc(svg), e = EDITY.img[k], im = SVG_IMG.get(svg);
      if (e) {
        if (!im) {
          var r = svg.getBoundingClientRect();
          im = document.createElement('img');
          im.className = 'ikona-nahrada';
          im.alt = '';
          im.setAttribute('data-svg-kluc', k);
          im.style.cssText = 'width:' + (r.width || 24) + 'px;height:' + (r.height || 24) + 'px;object-fit:contain;display:inline-block;vertical-align:middle';
          svg.parentNode.insertBefore(im, svg.nextSibling);
          SVG_IMG.set(svg, im);
        }
        svg.style.display = 'none';
        if (im.getAttribute('src') !== e.value) im.setAttribute('src', e.value);
      } else if (im) {
        im.remove(); SVG_IMG.delete(svg); svg.style.display = '';
      }
    });
  }
  function aplikujObrazky() {
    aplikujIkony();
    document.querySelectorAll('img:not(#lbi):not(.ikona-nahrada)').forEach(function (im) {
      if (!POVODNY_SRC.has(im)) POVODNY_SRC.set(im, im.getAttribute('src') || '');
      var o = POVODNY_SRC.get(im), n = obr(o);
      if (n === o && !im.hasAttribute('data-upravene')) return;   // nikdy neupravovaná fotka
      if (n !== o) im.setAttribute('data-upravene', ''); else im.removeAttribute('data-upravene');
      if (im.getAttribute('src') !== n) { im.removeAttribute('srcset'); im.setAttribute('src', n); }
    });
  }
  function nastavEdit(riadok, zmazat) {
    var k = riadok.kind, l = riadok.lang;
    if (k === 'text') {
      EDITY.text[l] = EDITY.text[l] || {};
      if (zmazat) delete EDITY.text[l][riadok.key]; else EDITY.text[l][riadok.key] = riadok;
    } else {
      if (zmazat) delete EDITY.img[riadok.key]; else EDITY.img[riadok.key] = riadok;
    }
  }
  function nacitajEdity() {
    return nacitaj('/site_edits?select=id,page,lang,kind,key,value&page=in.(' + encodeURIComponent('"' + STRANKA + '","*"') + ')')
      .then(function (rows) {
        rows.forEach(function (r) { nastavEdit(r); });
        if (rows.length) { prelozStranku(); }
      }).catch(function () {});
  }
  var ATRIBUTY = ['alt', 'aria-label', 'title', 'placeholder'];
  var NEPREKLADAT = 'script,style,svg,[data-t],[data-db],[data-cena],.lang,#obsadenost,#prehliadky';
  var povodnyTitul = null, povodnyPopis = null;

  function prelozTexty() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return n.parentElement && n.parentElement.closest(NEPREKLADAT) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    for (var n = w.nextNode(); n; n = w.nextNode()) {
      if (!POVODNY_TEXT.has(n)) POVODNY_TEXT.set(n, n.nodeValue);
      var o = POVODNY_TEXT.get(n), e = editText(o), r = e !== null ? e : tr(o);
      if (r !== o) r = o.match(/^\s*/)[0] + r + o.match(/\s*$/)[0];
      if (n.nodeValue !== r) n.nodeValue = r;
    }
    document.body.querySelectorAll('[' + ATRIBUTY.join('],[') + ']').forEach(function (el) {
      if (el.closest(NEPREKLADAT)) return;
      var orig = POVODNE_ATR.get(el);
      if (!orig) { orig = {}; ATRIBUTY.forEach(function (a) { if (el.hasAttribute(a)) orig[a] = el.getAttribute(a); }); POVODNE_ATR.set(el, orig); }
      Object.keys(orig).forEach(function (a) { el.setAttribute(a, tr(orig[a])); });
    });
    if (povodnyTitul === null) povodnyTitul = document.title;
    document.title = tr(povodnyTitul);
    var md = document.querySelector('meta[name="description"]');
    if (md) { if (povodnyPopis === null) povodnyPopis = md.content; md.content = tr(povodnyPopis); }
  }

  function prelozStranku() {
    prelozTexty();
    aplikujObrazky();
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.dataset.t); });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.lang === jazyk ? 'true' : 'false');
    });
  }

  /* ---------- prepínač jazyka ---------- */
  function vlozPrepinac() {
    var nav = document.querySelector('.nav .wrap') || document.querySelector('.nav');
    if (!nav || nav.querySelector('.lang')) return;
    var d = document.createElement('div');
    d.className = 'lang';
    d.innerHTML = JAZYKY.map(function (z) {
      return '<button type="button" data-lang="' + z + '" aria-pressed="' + (z === jazyk) + '">' + z.toUpperCase() + '</button>';
    }).join('');
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-lang]');
      if (b) nastavJazyk(b.dataset.lang);
    });
    nav.appendChild(d);
  }

  /* ---------- WhatsApp ---------- */
  function wa(tel, nazov) {
    return 'https://wa.me/' + String(tel).replace(/[^0-9]/g, '') +
      '?text=' + encodeURIComponent(t('wa.sprava').replace('{o}', nazov));
  }
  function vyplnWhatsApp(nazov, tel) {
    document.querySelectorAll('a[data-wa]').forEach(function (a) {
      var ct = a.dataset.wa || tel;
      a.href = wa(ct, a.dataset.waNazov ? tr(a.dataset.waNazov) : (nazov || 'Jamy House'));
      a.rel = 'noopener';
      a.target = '_blank';
    });
  }

  /* ---------- kalendár obsadenosti ---------- */
  var REZERVACIE = null, posun = 0;

  function den(d) { return d.toISOString().slice(0, 10); }
  function obsadene() {
    var m = {};
    (REZERVACIE || []).forEach(function (r) {
      var a = new Date(r.start_date + 'T12:00:00'), b = new Date(r.end_date + 'T12:00:00');
      for (var d = new Date(a); d < b; d.setDate(d.getDate() + 1)) m[den(d)] = r.source || 'rucne';
    });
    return m;
  }

  function mesiac(rok, mes, mapa, dnes) {
    var prvy = new Date(Date.UTC(rok, mes, 1));
    var posunPrvy = (prvy.getUTCDay() + 6) % 7;         // pondelok = 0
    var pocet = new Date(Date.UTC(rok, mes + 1, 0)).getUTCDate();
    var h = '<div class="kal-mes"><p class="kal-nadpis">' + MESIACE[jazyk][mes] + ' ' + rok + '</p>' +
      '<div class="kal-mriezka">' + DNI[jazyk].map(function (d) { return '<span class="kal-dn">' + d + '</span>'; }).join('');
    for (var i = 0; i < posunPrvy; i++) h += '<span></span>';
    for (var c = 1; c <= pocet; c++) {
      var k = rok + '-' + String(mes + 1).padStart(2, '0') + '-' + String(c).padStart(2, '0');
      var tr = mapa[k] ? 'kal-obs' : 'kal-vol';
      if (k < dnes) tr = 'kal-min';
      h += '<span class="' + tr + '">' + c + '</span>';
    }
    return h + '</div></div>';
  }

  function kresliKalendar() {
    var box = document.getElementById('obsadenost');
    if (!box) return;
    if (REZERVACIE === null) { box.innerHTML = '<p class="kal-stav">' + t('kal.nacitavam') + '</p>'; return; }
    if (REZERVACIE === false) { box.innerHTML = '<p class="kal-stav">' + t('kal.chyba') + '</p>'; return; }
    var mapa = obsadene(), dnes = den(new Date());
    var z = new Date(); z.setDate(1); z.setMonth(z.getMonth() + posun);
    var h = '<div class="kal-hlava"><h3 data-t="obsadenost">' + t('obsadenost') + '</h3>' +
      '<div class="kal-ovl"><button type="button" data-kal="-1" aria-label="' + t('kal.skor') + '">←</button>' +
      '<button type="button" data-kal="1" aria-label="' + t('kal.neskor') + '">→</button></div></div><div class="kal-par">';
    h += mesiac(z.getFullYear(), z.getMonth(), mapa, dnes);
    var d2 = new Date(z); d2.setMonth(d2.getMonth() + 1);
    h += mesiac(d2.getFullYear(), d2.getMonth(), mapa, dnes);
    h += '</div><p class="kal-leg"><span class="kal-obs"></span>' + t('obsadene') +
         '<span class="kal-vol"></span>' + t('volne') + '</p>';
    if (!REZERVACIE.length) h += '<p class="kal-stav">' + t('kal.ziadne') + '</p>';
    box.innerHTML = h;
    box.querySelectorAll('[data-kal]').forEach(function (b) {
      b.addEventListener('click', function () {
        posun = Math.max(0, Math.min(18, posun + Number(b.dataset.kal)));
        kresliKalendar();
      });
    });
  }

  /* ---------- 360° prehliadky ---------- */
  var MAPS = 'https://www.google.com/maps/@49.2722222,19.6045222,3a,75y,90t/data=!3m7!1e1!3m5!1sCIABIhCLW0Yjbh-r4szZo1UhuTIE!2e10!6shttps:%2F%2Flh3.googleusercontent.com%2Fgpms-cs-s%2FAFP8RcOv1oqSsuYpxgHPYN7Avdlvdr0BNknGn2Ko8ik425ysA1GPDityUGN7umFIChm9T_CwaVGBJvAsh6KUPIwD5y4Q1f6vh2p8oQEjRUVKznWkpMOpKuuVw3kQhQAEmook_N8EhQd23lSjYU2S%3Dw900-h600-k-no-pi0-ya22-ro0-fo100!7i8192!8i4096?entry=ttu';
  var PANORAMY = null;

  function obrazok360(u) { return u && u.charAt(0) === '/' ? 'https://www.jamy.sk' + u : u; }

  function kresliPrehliadky() {
    var box = document.getElementById('prehliadky');
    if (!box) return;
    var p = PANORAMY || [];
    box.hidden = false;
    var dlazdice = '';
    if (p.length) {
      dlazdice = '<button type="button" class="p360-k" data-p360="0">' +
        '<img src="' + obrazok360(p[0].url) + '" alt="" loading="lazy" decoding="async">' +
        '<span>' + t('prehliadky') + (p.length > 1 ? ' — ' + p.length + ' ' + t('bodov') : '') + '</span></button>';
    }
    if (OBJEKT === 'horska-chata') {   // prehliadka Google Maps je nasnimana pri penzione
      dlazdice += '<a class="p360-k p360-maps" href="' + MAPS + '" target="_blank" rel="noopener">' +
        '<span class="p360-ik" aria-hidden="true">⌖</span><span data-t="maps">' + t('maps') + '</span></a>';
    }
    if (!dlazdice) { box.hidden = true; return; }
    box.innerHTML = '<div class="wrap"><h2 data-t="prehliadky">' + t('prehliadky') + '</h2>' +
      '<div class="p360">' + dlazdice + '</div>' +
      (OBJEKT === 'horska-chata' ? '<p class="p360-pozn" data-t="maps.popis">' + t('maps.popis') + '</p>' : '') +
      '</div>';
  }

  /* prezeranie panorám */
  var prehliadkaIndex = 0, vrstva = null;
  function otvorPrehliadku(i) {
    var p = PANORAMY || [];
    if (!p.length) return;
    prehliadkaIndex = (i + p.length) % p.length;
    if (!vrstva) {
      vrstva = document.createElement('div');
      vrstva.className = 'p360-lb';
      vrstva.innerHTML = '<button class="p360-x" type="button" aria-label="Zavrieť">×</button>' +
        '<button class="p360-sip p360-vlavo" type="button" aria-label="←">←</button>' +
        '<img alt=""><button class="p360-sip p360-vpravo" type="button" aria-label="→">→</button>' +
        '<span class="p360-poc"></span>';
      document.body.appendChild(vrstva);
      vrstva.addEventListener('click', function (e) {
        if (e.target.classList.contains('p360-x') || e.target === vrstva) zavriPrehliadku();
        else if (e.target.classList.contains('p360-vlavo')) otvorPrehliadku(prehliadkaIndex - 1);
        else if (e.target.classList.contains('p360-vpravo')) otvorPrehliadku(prehliadkaIndex + 1);
      });
    }
    vrstva.querySelector('img').src = obrazok360(p[prehliadkaIndex].url);
    vrstva.querySelector('.p360-poc').textContent = (prehliadkaIndex + 1) + ' / ' + p.length;
    vrstva.classList.add('je-vidno');
    document.body.style.overflow = 'hidden';
  }
  function zavriPrehliadku() {
    if (vrstva) vrstva.classList.remove('je-vidno');
    document.body.style.overflow = '';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-p360]');
    if (b) otvorPrehliadku(Number(b.dataset.p360));
  });
  document.addEventListener('keydown', function (e) {
    if (!vrstva || !vrstva.classList.contains('je-vidno')) return;
    if (e.key === 'Escape') zavriPrehliadku();
    if (e.key === 'ArrowLeft') otvorPrehliadku(prehliadkaIndex - 1);
    if (e.key === 'ArrowRight') otvorPrehliadku(prehliadkaIndex + 1);
  });

  /* ---------- živé údaje objektu ---------- */
  var OBJEKT = document.querySelector('[data-objekt]');
  OBJEKT = OBJEKT ? OBJEKT.dataset.objekt : null;
  var UDAJE = null;

  function vyplnObjekt() {
    if (!UDAJE) return;
    document.querySelectorAll('[data-db]').forEach(function (el) {
      var v = UDAJE[el.dataset.db];
      if (v === undefined || v === null) return;
      el.textContent = typeof v === 'object' ? text(v) : v;
    });
    document.querySelectorAll('[data-cena]').forEach(function (el) {
      if (UDAJE.price_from) el.textContent = t('od') + ' ' + UDAJE.price_from + ' €';
    });
    vyplnWhatsApp(text(UDAJE.name), UDAJE.contact);
  }

  /* ---------- štart ---------- */
  document.documentElement.lang = jazyk;
  vlozPrepinac();
  prelozStranku();
  nacitajEdity();
  vyplnWhatsApp(document.title.split('—')[0].trim(), '+421911392233');

  if (OBJEKT) {
    kresliKalendar();
    nacitaj('/properties?id=eq.' + encodeURIComponent(OBJEKT) + '&select=*')
      .then(function (d) { UDAJE = d[0]; vyplnObjekt(); })
      .catch(function () {});
    nacitaj('/property_panoramas?property_id=eq.' + encodeURIComponent(OBJEKT) +
            '&select=url,label,sort_order&order=sort_order.asc')
      .then(function (d) { PANORAMY = d; kresliPrehliadky(); })
      .catch(function () { PANORAMY = []; kresliPrehliadky(); });
    nacitaj('/property_bookings?property_id=eq.' + encodeURIComponent(OBJEKT) +
            '&select=start_date,end_date,source&order=start_date.asc')
      .then(function (d) { REZERVACIE = d; kresliKalendar(); })
      .catch(function () { REZERVACIE = false; kresliKalendar(); });
  }

  window.JamySk = {
    jazyk: function () { return jazyk; }, nastavJazyk: nastavJazyk, wa: wa, tr: tr, obr: obr,
    uprava: {
      DB: DB, KLUC: KLUC, stranka: STRANKA, objekt: OBJEKT, kluc: kluc, svgKluc: svgKluc,
      neupravovat: NEPREKLADAT,
      povodnyText: function (n) { return POVODNY_TEXT.get(n); },
      povodnySrc: function (im) { return POVODNY_SRC.get(im); },
      nastavEdit: function (r, zmazat) { nastavEdit(r, zmazat); prelozStranku(); },
      udaje: function () { return UDAJE; },
      nastavUdaje: function (pole, hodnota) { if (UDAJE) { UDAJE[pole] = hodnota; vyplnObjekt(); } }
    }
  };

  /* Režim úprav: len pre prihlásených správcov (prihlásenie na /sprava/). */
  var maSedenie = false;
  try { maSedenie = !!localStorage.getItem('jamy-sedenie'); } catch (e) {}
  if (maSedenie || /[?&]uprava\b/.test(location.search)) {
    var sc = document.createElement('script');
    sc.src = '/uprava.js?v=1';
    document.body.appendChild(sc);
  }
})();
