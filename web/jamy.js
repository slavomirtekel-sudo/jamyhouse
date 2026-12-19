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
    'dopyt.btn':      { sk: 'Opýtaj sa, či je voľné', pl: 'Zapytaj, czy wolne', en: 'Ask if it’s free' },
    'dopyt.btn2':     { sk: 'Opýtaj sa, či je voľné', pl: 'Zapytaj, czy wolne', en: 'Ask if it’s free' },
    'dopyt.nadpis':   { sk: 'Overiť voľný termín', pl: 'Sprawdź wolny termin', en: 'Check availability' },
    'dopyt.od':       { sk: 'Príchod',        pl: 'Przyjazd',      en: 'Check-in' },
    'dopyt.do':       { sk: 'Odchod',         pl: 'Wyjazd',        en: 'Check-out' },
    'dopyt.osoby':    { sk: 'Počet osôb',     pl: 'Liczba osób',   en: 'Guests' },
    'dopyt.poslat':   { sk: 'Odoslať dopyt na WhatsApp', pl: 'Wyślij zapytanie przez WhatsApp', en: 'Send inquiry via WhatsApp' },
    'dopyt.chyba':    { sk: 'V kalendári vyberte deň príchodu a deň odchodu.', pl: 'Wybierz w kalendarzu dzień przyjazdu i wyjazdu.', en: 'Choose your check-in and check-out day in the calendar.' },
    'dopyt.vybrane':  { sk: 'Váš termín',     pl: 'Twój termin',   en: 'Your dates' },
    'dopyt.vyberprichod': { sk: 'Ťuknite na deň príchodu', pl: 'Kliknij dzień przyjazdu', en: 'Tap your check-in day' },
    'dopyt.vyberodchod':  { sk: 'Teraz ťuknite na deň odchodu', pl: 'Teraz kliknij dzień wyjazdu', en: 'Now tap your check-out day' },
    'dopyt.zavriet':  { sk: 'Zavrieť',        pl: 'Zamknij',       en: 'Close' },
    'dopyt.sprava':   { sk: 'Dobrý deň, mám záujem o ubytovanie: {o}\nTermín: {od} – {do} ({n})\nPočet osôb: {p}\nJe tento termín voľný? Ďakujem.',
                        pl: 'Dzień dobry, jestem zainteresowany/a noclegiem: {o}\nTermin: {od} – {do} ({n})\nLiczba osób: {p}\nCzy ten termin jest wolny? Dziękuję.',
                        en: 'Hello, I am interested in staying at: {o}\nDates: {od} – {do} ({n})\nGuests: {p}\nAre these dates available? Thank you.' },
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
    try { document.dispatchEvent(new CustomEvent('jamy-jazyk', { detail: z })); } catch (e) {}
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

  /* ---------- plávajúce tlačidlo WhatsApp (vždy vpravo dole) ---------- */
  function vlozWaTlacidlo() {
    if (document.querySelector('.wa-plava')) return;
    var a = document.createElement('a');
    a.className = 'wa-plava';
    a.setAttribute('data-wa', '');
    a.href = 'https://wa.me/421911392233';
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', t('wa.napiste'));
    a.title = t('wa.napiste');
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>';
    document.body.appendChild(a);
  }

  /* ---------- WhatsApp ---------- */
  function waChat(tel) { return 'https://wa.me/' + String(tel).replace(/[^0-9]/g, ''); }
  function wa(tel, nazov) {
    return waChat(tel) + '?text=' + encodeURIComponent(t('wa.sprava').replace('{o}', nazov));
  }
  function vyplnWhatsApp(nazov, tel) {
    document.querySelectorAll('a[data-wa]').forEach(function (a) {
      var ct = a.dataset.wa || tel;
      /* Plávajúce tlačidlo je všeobecný chat s majiteľom (aj pre už ubytovaných hostí):
         otvorí prázdnu konverzáciu, bez predvyplnenej správy o záujme o objekt či stránku. */
      a.href = a.classList.contains('wa-plava') ? waChat(ct)
        : wa(ct, a.dataset.waNazov ? tr(a.dataset.waNazov) : (nazov || 'Jamy House'));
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

  /* ---------- dopyt na termín: kalendárik s obsadenými dňami + počet osôb -> WhatsApp ---------- */
  function noci(n) {
    if (jazyk === 'en') return n + (n === 1 ? ' night' : ' nights');
    if (jazyk === 'pl') return n + (n === 1 ? ' noc' : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? ' noce' : ' nocy');
    return n + (n === 1 ? ' noc' : n <= 4 ? ' noci' : ' nocí');
  }
  function datum(s) { var p = s.split('-'); return +p[2] + '. ' + +p[1] + '. ' + p[0]; }
  function plusDni(k, n) { var d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return den(d); }
  var OBSADENE_CACHE = {};
  function nacitajObsadene(id) {
    if (!id) return Promise.resolve({});
    if (OBSADENE_CACHE[id]) return OBSADENE_CACHE[id];
    OBSADENE_CACHE[id] = nacitaj('/property_bookings?property_id=eq.' + encodeURIComponent(id) + '&select=start_date,end_date')
      .then(function (rows) {
        var m = {};
        rows.forEach(function (r) {
          for (var k = r.start_date; k < r.end_date; k = plusDni(k, 1)) m[k] = 1;   // obsadené noci
        });
        return m;
      }).catch(function () { delete OBSADENE_CACHE[id]; return {}; });
    return OBSADENE_CACHE[id];
  }

  var dlg = null, D = null;   // D = stav dopytu
  function dialogDopytu() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.className = 'dopyt';
    dlg.innerHTML =
      '<form method="dialog">' +
      '<button class="dopyt-x" value="x" type="submit">×</button>' +
      '<h3 data-t="dopyt.nadpis"></h3><p class="dopyt-obj"></p>' +
      '<div class="dopyt-vyber"><div><span data-t="dopyt.od"></span><b class="v-od">—</b></div>' +
      '<div><span data-t="dopyt.do"></span><b class="v-do">—</b></div></div>' +
      '<div class="dk"><div class="dk-hlava"><button type="button" class="dk-sip" data-m="-1" aria-label="←">‹</button>' +
      '<b class="dk-mes"></b><button type="button" class="dk-sip" data-m="1" aria-label="→">›</button></div>' +
      '<div class="dk-mriezka"></div>' +
      '<p class="dk-leg"><span class="dk-l dk-l-obs"></span><span data-t="obsadene"></span><span class="dk-l dk-l-vyb"></span><span data-t="dopyt.vybrane"></span></p></div>' +
      '<p class="dopyt-noci" aria-live="polite"></p>' +
      '<div class="dopyt-osoby"><span data-t="dopyt.osoby"></span><div class="krok">' +
      '<button type="button" data-k="-1" aria-label="−">−</button><output name="p">2</output>' +
      '<button type="button" data-k="1" aria-label="+">+</button></div></div>' +
      '<p class="dopyt-chyba" hidden data-t="dopyt.chyba"></p>' +
      '<button type="button" class="wa dopyt-poslat"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg><span data-t="dopyt.poslat"></span></button>' +
      '</form>';
    document.body.appendChild(dlg);
    dlg.querySelectorAll('[data-k]').forEach(function (b) {
      b.addEventListener('click', function () {
        var o = dlg.querySelector('output');
        o.value = Math.max(1, Math.min(40, (+o.value || 1) + (+b.dataset.k)));
      });
    });
    dlg.querySelectorAll('[data-m]').forEach(function (b) {
      b.addEventListener('click', function () { D.mes += +b.dataset.m; kresliDopyt(); });
    });
    dlg.querySelector('.dk-mriezka').addEventListener('click', function (e) {
      var c = e.target.closest('button[data-d]');
      if (c && !c.disabled) klikDen(c.dataset.d);
    });
    dlg.querySelector('.dopyt-poslat').addEventListener('click', function () {
      if (!D.od || !D.do) { dlg.querySelector('.dopyt-chyba').hidden = false; return; }
      var n = Math.round((new Date(D.do) - new Date(D.od)) / 864e5);
      var text = t('dopyt.sprava').replace('{o}', D.nazov).replace('{od}', datum(D.od))
        .replace('{do}', datum(D.do)).replace('{n}', noci(n)).replace('{p}', dlg.querySelector('output').value);
      window.open('https://wa.me/' + D.tel + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      dlg.close();
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    return dlg;
  }

  function volnyRozsah(od, k) {          // noci od..k-1 musia byť voľné
    for (var d = od; d < k; d = plusDni(d, 1)) if (D.obs[d]) return false;
    return true;
  }
  function klikDen(k) {
    if (D.od && !D.do && k > D.od && volnyRozsah(D.od, k)) D.do = k;
    else if (!D.obs[k]) { D.od = k; D.do = null; }
    dlg.querySelector('.dopyt-chyba').hidden = true;
    kresliDopyt();
  }
  function kresliDopyt() {
    var dnes = den(new Date());
    var z = new Date(); z.setDate(1); z.setMonth(z.getMonth() + D.mes);
    if (D.mes < 0) { D.mes = 0; z = new Date(); z.setDate(1); }
    var rok = z.getFullYear(), mes = z.getMonth();
    dlg.querySelector('.dk-mes').textContent = MESIACE[jazyk][mes] + ' ' + rok;
    dlg.querySelector('[data-m="-1"]').disabled = D.mes <= 0;
    var posunPrvy = (new Date(rok, mes, 1).getDay() + 6) % 7, pocet = new Date(rok, mes + 1, 0).getDate();
    var h = DNI[jazyk].map(function (d) { return '<span class="dk-dn">' + d + '</span>'; }).join('');
    for (var i = 0; i < posunPrvy; i++) h += '<span></span>';
    var hladaOdchod = D.od && !D.do;
    for (var c = 1; c <= pocet; c++) {
      var k = rok + '-' + String(mes + 1).padStart(2, '0') + '-' + String(c).padStart(2, '0');
      var cls = [], ok = true;
      if (k < dnes) { cls.push('dk-min'); ok = false; }
      else if (D.obs[k]) {
        cls.push('dk-obs');
        ok = hladaOdchod && k > D.od && volnyRozsah(D.od, k);   // v obsadený deň sa dá odísť
      }
      if (hladaOdchod && ok && k <= D.od && D.obs[k]) ok = false;
      if (D.od && k === D.od) cls.push('dk-od');
      if (D.do && k === D.do) cls.push('dk-do');
      if (D.od && D.do && k > D.od && k < D.do) cls.push('dk-v');
      if (k === dnes) cls.push('dk-dnes');
      h += '<button type="button" data-d="' + k + '" class="' + cls.join(' ') + '"' + (ok ? '' : ' disabled') + '>' + c + '</button>';
    }
    dlg.querySelector('.dk-mriezka').innerHTML = h;
    dlg.querySelector('.v-od').textContent = D.od ? datum(D.od) : '—';
    dlg.querySelector('.v-do').textContent = D.do ? datum(D.do) : '—';
    var n = D.od && D.do ? Math.round((new Date(D.do) - new Date(D.od)) / 864e5) : 0;
    dlg.querySelector('.dopyt-noci').textContent = n ? noci(n) : (D.od ? t('dopyt.vyberodchod') : t('dopyt.vyberprichod'));
  }

  function otvorDopyt(btn) {
    var box = btn.closest('.card-cta, .acts, .wrap') || document;
    var wa = box.querySelector('a[data-wa]') || document.querySelector('a[data-wa]');
    var tel = ((wa && wa.getAttribute('href')) || '').replace(/^https:\/\/wa\.me\//, '').split('?')[0].replace(/[^0-9]/g, '') || '421911392233';
    var nazov = btn.dataset.waNazov ? tr(btn.dataset.waNazov) : (UDAJE && UDAJE.name ? text(UDAJE.name) : document.title.split('—')[0].trim());
    var id = btn.dataset.objektId || OBJEKT;
    var d = dialogDopytu();
    D = { tel: tel, nazov: nazov, od: null, do: null, mes: 0, obs: {} };
    d.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.dataset.t); });
    d.querySelector('.dopyt-x').setAttribute('aria-label', t('dopyt.zavriet'));
    d.querySelector('.dopyt-obj').textContent = nazov;
    d.querySelector('.dopyt-chyba').hidden = true;
    kresliDopyt();
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    nacitajObsadene(id).then(function (m) { if (D && D.tel === tel) { D.obs = m; kresliDopyt(); } });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dopyt]');
    if (b) { e.preventDefault(); otvorDopyt(b); }
  });

  /* ---------- štart ---------- */
  document.documentElement.lang = jazyk;
  vlozWaTlacidlo();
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
    jazyk: function () { return jazyk; }, nastavJazyk: nastavJazyk, wa: wa, tr: tr, obr: obr, preloz: function () { prelozStranku(); },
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

/* Návštevnosť (štatistika v správe): bez cookies, IP adresa sa neukladá. Počíta len skutočný web jamy.sk
   a nepočíta prihlásených správcov. Zapisuje zobrazenie stránky a kliknutia na telefón, WhatsApp a navigáciu. */
(function () {
  if (!/(^|\.)jamy\.sk$/.test(location.hostname)) return;
  /* jamy.sk/?nepocitat = toto zariadenie sa prestane počítať (napr. mobil majiteľa), ?pocitat = znova počítať */
  try {
    if (/[?&]nepocitat\b/.test(location.search)) localStorage.setItem('jamy-nepocitat', '1');
    if (/[?&]pocitat\b/.test(location.search)) localStorage.removeItem('jamy-nepocitat');
  } catch (e) {}
  try { if (localStorage.getItem('jamy-sedenie') || localStorage.getItem('jamy-nepocitat')) return; } catch (e) {}
  if (navigator.webdriver) return;
  var URL_DB = 'https://xmdpgvtzxitrgrgobrlk.supabase.co/rest/v1/rpc/navsteva_zapis';
  var K = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhtZHBndnR6eGl0cmdyZ29icmxrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4MjUxMjIsImV4cCI6MjEwMDQwMTEyMn0.hYarYerZVZEq0QxU4qLu_OIV-gWcmAJ3MCw-nD3yrzs';
  var ua = navigator.userAgent;
  var zar = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet'
    : /Mobi|iPhone|iPod|Android/i.test(ua) ? 'mobil' : 'počítač';
  var preh = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /FBAN|FBAV|FB_IAB/.test(ua) ? 'Facebook (v aplikácii)' : /Instagram/.test(ua) ? 'Instagram (v aplikácii)'
    : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'iný';
  var sys = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iOS' : /Android/.test(ua) ? 'Android'
    : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'iný';
  var stranka = (location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '') || '/');
  var zdroj = '';
  try {
    var r = document.referrer ? new URL(document.referrer).hostname.replace(/^(www|m|l|lm|mobile)\./, '') : '';
    if (r && !/(^|\.)jamy\.sk$/.test(r)) zdroj = r;
  } catch (e) {}
  var q = new URLSearchParams(location.search);
  var kampan = q.get('utm_source') || q.get('ref') || (q.get('fbclid') ? 'facebook' : q.get('gclid') ? 'google-reklama' : '');
  function posli(udalost) {
    var telo = JSON.stringify({ p_stranka: stranka, p_zdroj: zdroj || null, p_kampan: kampan || null, p_zariadenie: zar,
      p_prehliadac: preh, p_system: sys, p_jazyk: (navigator.language || '').slice(0, 2), p_udalost: udalost || null });
    try {
      fetch(URL_DB, { method: 'POST', keepalive: true, headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: telo })
        .catch(function () {});
    } catch (e) {}
  }
  posli();
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    var u = /^tel:/.test(h) ? 'telefón' : /wa\.me|whatsapp/.test(h) ? 'WhatsApp'
      : /google\.com\/maps|waze\.com|maps\.apple/.test(h) ? 'navigácia'
      : /facebook\.com/.test(h) ? 'Facebook' : /instagram\.com/.test(h) ? 'Instagram' : /booking\.com/.test(h) ? 'Booking' : '';
    if (u) posli(u);
  }, true);
})();

/* Vianočná výzdoba (vianoce.js): sama sa zapne od 1. 12. do 6. 1.
   Skúška mimo sezóny: ?vianoce=1 za adresou, vypnutie: ?vianoce=0. */
(function () {
  var d = new Date(), m = d.getMonth() + 1, q = /[?&]vianoce=([01])/.exec(location.search);
  var sezona = m === 12 || (m === 1 && d.getDate() <= 6);
  if (!(q ? q[1] === '1' : sezona)) return;
  var ja = document.querySelector('script[src*="jamy.js"]');
  var sc = document.createElement('script');
  sc.src = (ja ? ja.getAttribute('src').replace(/jamy\.js.*$/, '') : '') + 'vianoce.js?v=1';
  document.body.appendChild(sc);
})();

/* navigácia v hornej lište: ponuka Google Maps / Waze / Apple Mapy */
(function () {
  document.querySelectorAll('.nav-nav').forEach(function (b) {
    var m = b.nextElementSibling;
    function zavri() { m.hidden = true; b.setAttribute('aria-expanded', 'false'); }
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var otvor = m.hidden; m.hidden = !otvor;
      b.setAttribute('aria-expanded', otvor ? 'true' : 'false');
    });
    m.addEventListener('click', function (e) { if (e.target.closest('a')) zavri(); });
    document.addEventListener('click', function (e) { if (!m.hidden && !m.contains(e.target)) zavri(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) { zavri(); b.focus(); } });
  });
})();
