/* Rezervácia sauny — jamy.sk/wellness.html
   Hosť vyberie deň, začiatok (17:00–20:00), koniec (najneskôr 22:00) a počet osôb.
   Rezervácia sa uloží do databázy (obsadené časy uvidia ostatní) a otvorí sa WhatsApp
   s pripravenou správou pre správcu aj s odkazom na kalendár v správe webu. */
(function () {
  var DB = 'https://xmdpgvtzxitrgrgobrlk.supabase.co/rest/v1';
  var KLUC = (window.JamySk && JamySk.uprava && JamySk.uprava.KLUC) || '';
  var TEL_SPRAVCA = '421907218788';
  var OD_MIN = 17, OD_MAX = 20, KONIEC = 22, MAX_OSOB = 6, DNI_DOPREDU = 90;
  var MIN_HOD = 1, CENA_HOD = 15, CENA_MIN = 30;        // min. 30 €, potom 15 € / hod.
  var IBAN = 'SK1856000000008565687002', PRIJEMCA = 'JAMY HOUSE';
  var box = document.getElementById('sauna');
  if (!box || !KLUC) return;

  var T = {
    mesiace: {
      sk: ['január','február','marec','apríl','máj','jún','júl','august','september','október','november','december'],
      pl: ['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'],
      en: ['January','February','March','April','May','June','July','August','September','October','November','December']
    },
    dni: { sk: ['Po','Ut','St','Št','Pi','So','Ne'], pl: ['Pn','Wt','Śr','Cz','Pt','So','Nd'], en: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] },
    k1: { sk: '1. Vyberte deň', pl: '1. Wybierz dzień', en: '1. Choose a day' },
    k2: { sk: '2. Vyberte čas', pl: '2. Wybierz godzinę', en: '2. Choose a time' },
    k3: { sk: '3. Vaše údaje', pl: '3. Twoje dane', en: '3. Your details' },
    zaciatok: { sk: 'Začiatok', pl: 'Początek', en: 'Start' },
    koniec: { sk: 'Koniec', pl: 'Koniec', en: 'End' },
    najprv: { sk: 'Najprv vyberte deň v kalendári.', pl: 'Najpierw wybierz dzień w kalendarzu.', en: 'First pick a day in the calendar.' },
    plne: { sk: 'Tento deň je už obsadený. Vyberte iný.', pl: 'Ten dzień jest już zajęty. Wybierz inny.', en: 'This day is fully booked. Please pick another.' },
    osoby: { sk: 'Počet osôb', pl: 'Liczba osób', en: 'Number of people' },
    meno: { sk: 'Meno a priezvisko', pl: 'Imię i nazwisko', en: 'Full name' },
    telefon: { sk: 'Telefón (WhatsApp)', pl: 'Telefon (WhatsApp)', en: 'Phone (WhatsApp)' },
    ubyt: { sk: 'Kde bývate', pl: 'Gdzie mieszkasz', en: 'Where you are staying' },
    ubytMoznosti: {
      sk: ['Jamy House Penzión','Jamy House Apartmán','Chalupa GABO','Domček Gabko','Nie som ubytovaný/á'],
      pl: ['Jamy House Pensjonat','Jamy House Apartament','Chalupa GABO','Domek Gabko','Nie nocuję u was'],
      en: ['Jamy House Guesthouse','Jamy House Apartment','Cottage GABO','House Gabko','Not staying with you']
    },
    pozn: { sk: 'Poznámka (nepovinné)', pl: 'Uwagi (opcjonalnie)', en: 'Note (optional)' },
    odoslat: { sk: 'Rezervovať saunu', pl: 'Zarezerwuj saunę', en: 'Book the sauna' },
    posiela: { sk: 'Ukladám…', pl: 'Zapisuję…', en: 'Saving…' },
    info: { sk: 'Po odoslaní sa otvorí WhatsApp s pripravenou správou pre správcu — stačí ju odoslať. Rezerváciu vám potvrdíme.',
            pl: 'Po wysłaniu otworzy się WhatsApp z gotową wiadomością do gospodarza — wystarczy ją wysłać. Potwierdzimy rezerwację.',
            en: 'After sending, WhatsApp opens with a ready message for the manager — just send it. We will confirm your booking.' },
    chyba: { sk: 'Vyplňte deň, čas, meno a telefón.', pl: 'Uzupełnij dzień, godzinę, imię i telefon.', en: 'Please fill in the day, time, name and phone.' },
    obsadene: { sk: 'Tento čas si medzitým niekto rezervoval. Vyberte iný.', pl: 'Ten termin ktoś właśnie zarezerwował. Wybierz inny.', en: 'Someone has just booked this time. Please choose another.' },
    neskoro: { sk: 'Na tento čas sa už nedá rezervovať (najneskôr 2 hodiny vopred).', pl: 'Na tę godzinę nie można już rezerwować (najpóźniej 2 godziny wcześniej).', en: 'This time can no longer be booked (at least 2 hours in advance).' },
    neskor: { sk: 'Príliš veľa rezervácií naraz. Skúste o pár minút.', pl: 'Zbyt wiele rezerwacji naraz. Spróbuj za kilka minut.', en: 'Too many bookings at once. Try again in a few minutes.' },
    zlyhalo: { sk: 'Rezervácia sa nepodarila. Zavolajte nám prosím: +421 907 218 788.', pl: 'Rezerwacja nie powiodła się. Zadzwoń: +421 907 218 788.', en: 'The booking failed. Please call us: +421 907 218 788.' },
    hotovo: { sk: 'Rezervácia je uložená', pl: 'Rezerwacja zapisana', en: 'Booking saved' },
    hotovoText: { sk: 'Odošlite ešte správu na WhatsApp, aby o rezervácii hneď vedel správca. Potvrdenie dostanete na číslo {t}.',
                  pl: 'Wyślij jeszcze wiadomość na WhatsApp, aby gospodarz od razu wiedział o rezerwacji. Potwierdzenie otrzymasz na numer {t}.',
                  en: 'Please also send the WhatsApp message so the manager knows right away. You will get a confirmation at {t}.' },
    waZnova: { sk: 'Odoslať správu na WhatsApp', pl: 'Wyślij wiadomość na WhatsApp', en: 'Send the WhatsApp message' },
    dalsia: { sk: 'Nová rezervácia', pl: 'Nowa rezerwacja', en: 'New booking' },
    cena: { sk: 'Cena', pl: 'Cena', en: 'Price' },
    hodiny: { sk: 'h', pl: 'godz.', en: 'h' },
    zaplatte: { sk: 'Zaplaťte cez QR kód', pl: 'Zapłać kodem QR', en: 'Pay by QR code' },
    qrText: { sk: 'Naskenujte ho v bankovej aplikácii — suma aj údaje sa vyplnia samé.', pl: 'Zeskanuj go w aplikacji bankowej (słowackiej) — kwota i dane uzupełnią się same. Możesz też zapłacić przelewem na poniższe konto.', en: 'Scan it in your (Slovak) banking app — the amount and details fill in automatically. You can also pay by bank transfer to the account below.' },
    suma: { sk: 'Suma', pl: 'Kwota', en: 'Amount' },
    ucet: { sk: 'Účet (IBAN)', pl: 'Konto (IBAN)', en: 'Account (IBAN)' },
    prijemca: { sk: 'Príjemca', pl: 'Odbiorca', en: 'Beneficiary' },
    vs: { sk: 'Variabilný symbol', pl: 'Symbol zmienny (tytuł)', en: 'Variable symbol (reference)' },
    legObs: { sk: 'obsadené', pl: 'zajęte', en: 'booked' },
    legVyb: { sk: 'vybraný deň', pl: 'wybrany dzień', en: 'selected day' }
  };
  function jaz() { return (window.JamySk && JamySk.jazyk()) || 'sk'; }
  function t(k) { var z = T[k]; return z[jaz()] || z.sk; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hod(h) { return pad(h) + ':00'; }
  function kluc(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function zKluca(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function datumSk(k) {
    var d = zKluca(k), dn = ['nedeľa','pondelok','utorok','streda','štvrtok','piatok','sobota'][d.getDay()];
    return dn + ' ' + d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear();
  }
  function datumKratko(k) { var d = zKluca(k); return d.getDate() + '. ' + (d.getMonth() + 1) + '. ' + d.getFullYear(); }

  /* Čas na Slovensku (rezervácia najneskôr 2 hodiny pred začiatkom). */
  function terazSk() {
    try {
      var s = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Bratislava' });
      return new Date(s.replace(' ', 'T'));
    } catch (e) { return new Date(); }
  }
  var dnes = terazSk(); dnes.setHours(12, 0, 0, 0);
  var posledny = new Date(dnes); posledny.setDate(posledny.getDate() + DNI_DOPREDU);

  var S = { rok: dnes.getFullYear(), mes: dnes.getMonth(), den: null, od: null, do: null, osoby: 2,
            obs: {}, nacitane: {}, hotovo: null };

  function rpc(meno, telo) {
    return fetch(DB + '/rpc/' + meno, {
      method: 'POST',
      headers: { apikey: KLUC, Authorization: 'Bearer ' + KLUC, 'Content-Type': 'application/json' },
      body: JSON.stringify(telo)
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (d) {
        if (!r.ok) { var e = new Error((d && d.message) || ('HTTP ' + r.status)); throw e; }
        return d;
      });
    });
  }
  function nacitajMesiac(rok, mes) {
    var k = rok + '-' + mes;
    if (S.nacitane[k]) return S.nacitane[k];
    var od = kluc(new Date(rok, mes, 1, 12)), po = kluc(new Date(rok, mes + 1, 0, 12));
    S.nacitane[k] = rpc('sauna_obsadene', { od: od, po: po }).then(function (rows) {
      (rows || []).forEach(function (r) {
        (S.obs[r.datum] = S.obs[r.datum] || []).push([r.od_hod, r.do_hod]);
      });
    }).catch(function () { delete S.nacitane[k]; });
    return S.nacitane[k];
  }
  function obsadenaHodina(den, h) {          // hodina h..h+1 je obsadená
    return (S.obs[den] || []).some(function (r) { return r[0] <= h && h < r[1]; });
  }
  function moznyZaciatok(den, h) {
    if (obsadenaHodina(den, h)) return false;
    if (maxKoniec(den, h) < h + MIN_HOD) return false;
    var z = zKluca(den); z.setHours(h, 0, 0, 0);
    return z - terazSk() >= 2 * 3600 * 1000;
  }
  function volnyDen(den) {
    for (var h = OD_MIN; h <= OD_MAX; h++) if (moznyZaciatok(den, h)) return true;
    return false;
  }
  function maxKoniec(den, od) {               // najneskorší koniec bez prekryvu
    for (var h = od; h < KONIEC; h++) if (obsadenaHodina(den, h)) return h;
    return KONIEC;
  }

  /* ---------- vykreslenie ---------- */
  function kostra() {
    box.innerHTML =
      '<div class="sa-kal"><p class="sa-krok" data-s="k1"></p>' +
      '<div class="dk-hlava"><button type="button" class="dk-sip" data-m="-1" aria-label="←">‹</button>' +
      '<b class="dk-mes"></b><button type="button" class="dk-sip" data-m="1" aria-label="→">›</button></div>' +
      '<div class="dk-mriezka sa-mriezka"></div>' +
      '<p class="dk-leg"><span class="dk-l dk-l-obs"></span><span data-s="legObs"></span><span class="dk-l dk-l-vyb"></span><span data-s="legVyb"></span></p></div>' +
      '<form class="sa-form" novalidate>' +
      '<p class="sa-krok" data-s="k2"></p><div class="sa-casy"></div>' +
      '<p class="sa-krok" data-s="k3"></p>' +
      '<div class="dopyt-osoby"><span data-s="osoby"></span><span class="krok"><button type="button" data-o="-1" aria-label="−">−</button><output class="sa-osoby"></output><button type="button" data-o="1" aria-label="+">+</button></span></div>' +
      '<label class="sa-pole"><span data-s="meno"></span><input name="meno" autocomplete="name" maxlength="80" required></label>' +
      '<label class="sa-pole"><span data-s="telefon"></span><input name="telefon" type="tel" autocomplete="tel" maxlength="30" placeholder="+421 …" required></label>' +
      '<label class="sa-pole"><span data-s="ubyt"></span><select name="ubyt"></select></label>' +
      '<label class="sa-pole"><span data-s="pozn"></span><textarea name="pozn" rows="2" maxlength="500"></textarea></label>' +
      '<p class="dopyt-chyba sa-chyba" role="alert" hidden></p>' +
      '<button type="submit" class="btn fill dopyt-poslat sa-poslat"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg><span data-s="odoslat"></span></button>' +
      '<p class="sa-info" data-s="info"></p>' +
      '</form>' +
      '<div class="sa-hotovo" hidden></div>';
    box.querySelectorAll('[data-m]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.mes += +b.dataset.m;
        if (S.mes < 0) { S.mes = 11; S.rok--; } if (S.mes > 11) { S.mes = 0; S.rok++; }
        kresliKal(); nacitajMesiac(S.rok, S.mes).then(kresliKal);
      });
    });
    box.querySelector('.sa-mriezka').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-d]'); if (!b || b.disabled) return;
      S.den = b.dataset.d; S.od = null; S.do = null;
      for (var h = OD_MIN; h <= OD_MAX; h++) if (moznyZaciatok(S.den, h)) { S.od = h; break; }
      if (S.od !== null) S.do = Math.min(S.od + 2, maxKoniec(S.den, S.od));
      kresliKal(); kresliCasy(); chyba('');
    });
    box.querySelector('.sa-casy').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.od) {
        S.od = +b.dataset.od;
        var mx = maxKoniec(S.den, S.od);
        if (S.do === null || S.do < S.od + MIN_HOD || S.do > mx) S.do = Math.min(S.od + 2, mx);
      }
      if (b.dataset.do) S.do = +b.dataset.do;
      kresliCasy(); chyba('');
    });
    box.querySelectorAll('[data-o]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.osoby = Math.max(1, Math.min(MAX_OSOB, S.osoby + +b.dataset.o)); box.querySelector('.sa-osoby').value = S.osoby;
      });
    });
    box.querySelector('form').addEventListener('submit', odoslat);
  }

  function texty() {
    box.querySelectorAll('[data-s]').forEach(function (el) { el.textContent = t(el.dataset.s); });
    var sel = box.querySelector('select[name=ubyt]'), i = sel.selectedIndex;
    sel.innerHTML = T.ubytMoznosti[jaz()].map(function (m, j) { return '<option value="' + j + '">' + esc(m) + '</option>'; }).join('');
    if (i >= 0) sel.selectedIndex = i;
    box.querySelector('.sa-osoby').value = S.osoby;
    kresliKal(); kresliCasy();
    if (S.hotovo) kresliHotovo();
  }

  function kresliKal() {
    var mes = new Date(S.rok, S.mes, 1, 12);
    box.querySelector('.dk-mes').textContent = T.mesiace[jaz()][S.mes] + ' ' + S.rok;
    box.querySelector('[data-m="-1"]').disabled = S.rok === dnes.getFullYear() && S.mes === dnes.getMonth();
    box.querySelector('[data-m="1"]').disabled = new Date(S.rok, S.mes + 1, 1) > posledny;
    var nac = !!S.nacitane[S.rok + '-' + S.mes];
    var h = T.dni[jaz()].map(function (d) { return '<span class="dk-dn">' + d + '</span>'; }).join('');
    var posun = (mes.getDay() + 6) % 7;
    for (var i = 0; i < posun; i++) h += '<span></span>';
    var dni = new Date(S.rok, S.mes + 1, 0).getDate();
    for (var d = 1; d <= dni; d++) {
      var dt = new Date(S.rok, S.mes, d, 12), k = kluc(dt), c = [], dis = false;
      if (dt < dnes || dt > posledny) { c.push('dk-min'); dis = true; }
      else if (nac && !volnyDen(k)) { c.push('dk-obs'); dis = true; }
      if (k === kluc(dnes)) c.push('dk-dnes');
      if (k === S.den) c.push('dk-od');
      h += '<button type="button" data-d="' + k + '" class="' + c.join(' ') + '"' + (dis ? ' disabled' : '') + '>' + d + '</button>';
    }
    box.querySelector('.sa-mriezka').innerHTML = h;
  }

  function kresliCasy() {
    var el = box.querySelector('.sa-casy');
    if (!S.den) { el.innerHTML = '<p class="sa-pozn">' + esc(t('najprv')) + '</p>'; return; }
    if (S.od === null) { el.innerHTML = '<p class="sa-pozn">' + esc(t('plne')) + '</p>'; return; }
    var h = '<p class="sa-den">' + esc(datumKratko(S.den)) + '</p><div class="sa-riadok"><span>' + esc(t('zaciatok')) + '</span><div class="sa-hod">';
    for (var o = OD_MIN; o <= OD_MAX; o++) {
      var ok = moznyZaciatok(S.den, o);
      h += '<button type="button" data-od="' + o + '"' + (o === S.od ? ' aria-pressed="true"' : '') + (ok ? '' : ' disabled') + '>' + hod(o) + '</button>';
    }
    h += '</div></div><div class="sa-riadok"><span>' + esc(t('koniec')) + '</span><div class="sa-hod">';
    var mx = maxKoniec(S.den, S.od);
    for (var k = OD_MIN + 1; k <= KONIEC; k++) {
      var ok2 = k >= S.od + MIN_HOD && k <= mx;
      h += '<button type="button" data-do="' + k + '"' + (k === S.do ? ' aria-pressed="true"' : '') + (ok2 ? '' : ' disabled') + '>' + hod(k) + '</button>';
    }
    if (S.do !== null) h += '</div></div><p class="sa-cena">' + esc(t('cena')) + ': <b>' + cena(S.od, S.do) + ' €</b> <span>(' + (S.do - S.od) + ' ' + esc(t('hodiny')) + (S.do - S.od > 2 ? ' × ' + CENA_HOD + ' €' : ', min. ' + CENA_MIN + ' €') + ')</span></p>';
    else h += '</div></div>';
    el.innerHTML = h;
  }

  function cena(od, dO) { return Math.max(CENA_MIN, (dO - od) * CENA_HOD); }
  function chyba(s) { var c = box.querySelector('.sa-chyba'); c.textContent = s; c.hidden = !s; }

  function sprava(r) {
    return 'Nová rezervácia sauny — jamy.sk\n' +
      'Dátum: ' + datumSk(r.den) + '\n' +
      'Čas: ' + hod(r.od) + ' – ' + hod(r.do) + '\n' +
      'Počet osôb: ' + r.osoby + '\n' +
      'Cena: ' + r.cena + ' € (VS ' + r.vs + ')\n' +
      'Meno: ' + r.meno + '\n' +
      'Telefón: ' + r.telefon + '\n' +
      'Napísať hosťovi na WhatsApp: https://wa.me/' + waCislo(r.telefon) + '\n' +
      'Ubytovanie: ' + r.ubyt + '\n' +
      (r.pozn ? 'Poznámka: ' + r.pozn + '\n' : '') +
      'Kalendár sauny: https://www.jamy.sk/sprava/#sauna/' + r.den;
  }
  /* Číslo hosťa pre odkaz wa.me (0905… → 421905…, 00421… → 421…). */
  function waCislo(tel) {
    var c = String(tel).replace(/[^0-9+]/g, '');
    if (c.indexOf('+') === 0) return c.slice(1).replace(/\+/g, '');
    c = c.replace(/\+/g, '');
    if (c.indexOf('00') === 0) return c.slice(2);
    if (c.indexOf('0') === 0) return '421' + c.slice(1);
    if (c.length === 9 && c.charAt(0) === '9') return '421' + c;   // 911 392 233 bez nuly
    return c;
  }
  function waOdkaz(r) { return 'https://wa.me/' + TEL_SPRAVCA + '?text=' + encodeURIComponent(sprava(r)); }

  function odoslat(e) {
    e.preventDefault();
    var f = e.target;
    var r = { den: S.den, od: S.od, do: S.do, osoby: S.osoby,
              meno: f.meno.value.trim(), telefon: f.telefon.value.trim(),
              ubyt: T.ubytMoznosti.sk[+f.ubyt.value] || '', pozn: f.pozn.value.trim() };
    if (!r.den || r.od === null || r.do === null || r.meno.length < 2 || r.telefon.replace(/[^0-9]/g, '').length < 6) {
      chyba(t('chyba')); return;
    }
    chyba('');
    var b = f.querySelector('.sa-poslat'); b.disabled = true;
    var lbl = b.querySelector('span'); lbl.textContent = t('posiela');
    /* Okno otvoríme hneď pri kliknutí, inak by ho prehliadač zablokoval. */
    var okno = null;
    try { okno = window.open('', '_blank'); } catch (x) { okno = null; }
    rpc('sauna_rezervuj', {
      p_datum: r.den, p_od: r.od, p_do: r.do, p_osoby: r.osoby, p_meno: r.meno, p_telefon: r.telefon,
      p_ubytovanie: r.ubyt, p_poznamka: r.pozn || null, p_jazyk: jaz()
    }).then(function (d) {
      r.cena = (d && d.cena) || cena(r.od, r.do);
      r.vs = (d && d.vs) || '';
      (S.obs[r.den] = S.obs[r.den] || []).push([r.od, r.do]);
      S.hotovo = r;
      var u = waOdkaz(r);
      if (okno && !okno.closed) { try { okno.opener = null; okno.location.href = u; } catch (x) {} }
      kresliHotovo();
    }).catch(function (err) {
      if (okno) try { okno.close(); } catch (x) {}
      var m = err.message || '';
      chyba(m.indexOf('obsadene') >= 0 ? t('obsadene') : m.indexOf('neskoro') >= 0 ? t('neskoro')
          : m.indexOf('skuste_neskor') >= 0 ? t('neskor') : t('zlyhalo'));
      if (m.indexOf('obsadene') >= 0) {
        delete S.nacitane[S.rok + '-' + S.mes]; S.obs = {};
        nacitajMesiac(S.rok, S.mes).then(function () { kresliKal(); kresliCasy(); });
      }
    }).then(function () { b.disabled = false; lbl.textContent = t('odoslat'); });
  }

  function osobSlovo(n) {
    var j = jaz();
    if (j === 'en') return n === 1 ? 'person' : 'people';
    if (j === 'pl') return n === 1 ? 'osoba' : n < 5 ? 'osoby' : 'osób';
    return n === 1 ? 'osoba' : n < 5 ? 'osoby' : 'osôb';
  }
  function iban4(i) { return i.replace(/(.{4})/g, '$1 ').trim(); }
  function platbaHtml(r) {
    var poznamka = 'Sauna ' + datumKratko(r.den).replace(/ /g, '') + ' ' + r.od + '-' + r.do + ' h';
    var qr = '';
    try { if (window.JamyPlatba) qr = JamyPlatba.qrSvg({ suma: r.cena, vs: r.vs, sprava: poznamka, prijemca: PRIJEMCA, iban: IBAN }); } catch (e) { qr = ''; }
    return '<div class="sa-platba"><h4>' + esc(t('zaplatte')) + '</h4>' +
      (qr ? '<div class="sa-qr">' + qr + '<span class="sa-qr-suma">' + r.cena + ' €</span></div>' : '') +
      '<p class="sa-qr-text">' + esc(t('qrText')) + '</p>' +
      '<dl><dt>' + esc(t('suma')) + '</dt><dd><b>' + r.cena + ' €</b></dd>' +
      '<dt>' + esc(t('ucet')) + '</dt><dd>' + esc(iban4(IBAN)) + '</dd>' +
      '<dt>' + esc(t('prijemca')) + '</dt><dd>' + esc(PRIJEMCA) + '</dd>' +
      (r.vs ? '<dt>' + esc(t('vs')) + '</dt><dd>' + esc(r.vs) + '</dd>' : '') + '</dl></div>';
  }
  function kresliHotovo() {
    var r = S.hotovo, h = box.querySelector('.sa-hotovo');
    box.querySelector('.sa-kal').hidden = true; box.querySelector('.sa-form').hidden = true; h.hidden = false;
    h.innerHTML = '<p class="sa-ok">✓</p><h3>' + esc(t('hotovo')) + '</h3>' +
      '<p class="sa-suhrn"><b>' + esc(datumKratko(r.den)) + '</b> · ' + hod(r.od) + ' – ' + hod(r.do) + ' · ' + r.osoby + ' ' + esc(osobSlovo(r.osoby)) + '</p>' +
      '<p>' + esc(t('hotovoText').replace('{t}', r.telefon)) + '</p>' +
      platbaHtml(r) +
      '<a class="btn fill dopyt-poslat" rel="noopener" target="_blank" href="' + esc(waOdkaz(r)) + '">' + esc(t('waZnova')) + '</a>' +
      '<button type="button" class="btn sa-znova">' + esc(t('dalsia')) + '</button>';
    h.querySelector('.sa-znova').addEventListener('click', function () {
      S.hotovo = null; S.den = null; S.od = S.do = null;
      h.hidden = true; box.querySelector('.sa-kal').hidden = false; box.querySelector('.sa-form').hidden = false;
      kresliKal(); kresliCasy();
    });
  }

  kostra(); texty();
  nacitajMesiac(S.rok, S.mes).then(kresliKal);
  document.addEventListener('jamy-jazyk', texty);
})();
