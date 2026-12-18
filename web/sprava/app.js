/* Správa objektov Jamy House - napojené na rovnakú databázu ako jamy.sk */
(function () {
  'use strict';

  var SB = 'https://xmdpgvtzxitrgrgobrlk.supabase.co';
  var KLUC = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhtZHBndnR6eGl0cmdyZ29icmxrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4MjUxMjIsImV4cCI6MjEwMDQwMTEyMn0.hYarYerZVZEq0QxU4qLu_OIV-gWcmAJ3MCw-nD3yrzs';
  var BUCKET = 'property-photos';
  var WEB = 'https://www.jamy.sk';           // kde ležia staré fotky s cestou /properties/...

  /* ---------- prihlásenie ---------- */
  var SEDENIE = null;
  try { SEDENIE = JSON.parse(localStorage.getItem('jamy-sedenie') || 'null'); } catch (e) {}

  function ulozSedenie(s) {
    SEDENIE = s;
    try {
      if (s) localStorage.setItem('jamy-sedenie', JSON.stringify(s));
      else localStorage.removeItem('jamy-sedenie');
    } catch (e) {}
  }

  function prihlas(email, heslo) {
    return fetch(SB + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: KLUC, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: heslo })
    }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok) throw new Error(d.error_description || d.msg || d.message || 'Prihlásenie zlyhalo');
        ulozSedenie(d);
        return d;
      });
    });
  }

  function citajUlozene() { try { return JSON.parse(localStorage.getItem('jamy-sedenie') || 'null'); } catch (e) { return null; } }
  /* Prístupový kľúč ešte platí aspoň minútu? Potom netreba obnovovať. */
  function platnyKluc(s) {
    try {
      var p = JSON.parse(atob(s.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return p.exp * 1000 - Date.now() > 60000;
    } catch (e) { return false; }
  }
  /* Obnova prihlásenia, ktorá funguje aj pri viacerých otvorených kartách:
     vždy vezme najnovší kľúč z pamäte prehliadača a odhlási len vtedy,
     keď server kľúč naozaj odmietne (nie pri výpadku internetu). */
  var obnovaBezi = null;
  function obnovToken() {
    var ul = citajUlozene();
    if (ul && ul.refresh_token) SEDENIE = ul;
    if (!SEDENIE || !SEDENIE.refresh_token) return Promise.reject(new Error('prihlas'));
    if (obnovaBezi) return obnovaBezi;
    var pouzity = SEDENIE.refresh_token;
    obnovaBezi = fetch(SB + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: { apikey: KLUC, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: pouzity })
    }).then(function (r) {
      if (r.ok) return r.json().then(function (d) { ulozSedenie(d); return d; });
      var nove = citajUlozene();
      if (nove && nove.refresh_token && nove.refresh_token !== pouzity) { SEDENIE = nove; return nove; }
      var e = new Error('prihlas'); e.neplatne = r.status === 400 || r.status === 401; throw e;
    }).then(function (d) { obnovaBezi = null; return d; }, function (e) { obnovaBezi = null; throw e; });
    return obnovaBezi;
  }
  window.addEventListener('storage', function (e) { if (e.key === 'jamy-sedenie') SEDENIE = citajUlozene(); });

  function token() { return SEDENIE ? SEDENIE.access_token : KLUC; }

  /* ---------- volania do databázy ---------- */
  function hlavicky(extra) {
    var h = { apikey: KLUC, Authorization: 'Bearer ' + token() };
    for (var k in (extra || {})) h[k] = extra[k];
    return h;
  }

  function api(cesta, opt, druhyPokus) {
    opt = opt || {};
    var o = {
      method: opt.method || 'GET',
      headers: hlavicky(opt.telo !== undefined
        ? { 'Content-Type': 'application/json', Prefer: opt.prefer || 'return=representation' }
        : (opt.prefer ? { Prefer: opt.prefer } : null))
    };
    if (opt.telo !== undefined) o.body = JSON.stringify(opt.telo);
    return fetch(SB + '/rest/v1' + cesta, o).then(function (r) {
      if (r.status === 401 && !druhyPokus && SEDENIE) {
        return obnovToken().then(function () { return api(cesta, opt, true); });
      }
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); });
      if (r.status === 204) return null;
      return r.text().then(function (t) { return t ? JSON.parse(t) : null; });
    });
  }

  function nahrajSubor(cesta, subor, druhyPokus) {
    return fetch(SB + '/storage/v1/object/' + BUCKET + '/' + cesta, {
      method: 'POST',
      headers: hlavicky({ 'Content-Type': subor.type || 'application/octet-stream', 'x-upsert': 'true' }),
      body: subor
    }).then(function (r) {
      if (r.status === 401 && !druhyPokus && SEDENIE) {
        return obnovToken().then(function () { return nahrajSubor(cesta, subor, true); });
      }
      if (!r.ok) return r.text().then(function (t) { throw new Error(t || ('HTTP ' + r.status)); });
      return SB + '/storage/v1/object/public/' + BUCKET + '/' + cesta;
    });
  }

  function obrazok(u) {
    if (!u) return '';
    return u.charAt(0) === '/' ? WEB + u : u;
  }

  /* ---------- pomocné ---------- */
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  var casovac;
  function hlas(t, dlho) {
    var el = document.getElementById('hlas');
    el.textContent = t; el.hidden = false;
    clearTimeout(casovac);
    casovac = setTimeout(function () { el.hidden = true; }, dlho || 2600);
  }
  function datum(d) { return d ? d.split('T')[0].split('-').reverse().join('. ') + '.' : ''; }

  var IK = {
    kniha: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5zM4 21.5A2.5 2.5 0 0 0 6.5 22H20M8 7h8M8 11h6"/>',
    domy: '<path d="M3 21h18M5 21V8l7-5 7 5v13M10 21v-5h4v5"/>',
    ludia: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    kal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    ulozit: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    ohen: '<path d="M12 22c4 0 7-2.7 7-6.6 0-3.1-2-5.4-3.6-7.2-.4 1.6-1.4 2.8-2.6 3.3C13.3 8 12.1 4.6 9.5 2c.2 3.3-1.6 5.6-3 7.4C5.3 11 4.5 12.8 4.5 15.4 4.5 19.3 8 22 12 22z"/>',
    graf: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/>',
    obr: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>'
  };
  function svg(k) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IK[k] + '</svg>';
  }

  /* ---------- stav ---------- */
  var stav = { sekcia: 'objekty', objekt: null, zalozka: 'udaje', jazyk: 'sk' };
  var SAUNA = [];
  var OBJEKTY = [], FOTKY = [], PANORAMY = [], REZERVACIE = [], ICAL = null, PROFILY = [];
  var JAZYKY = [['sk', 'Slovensky'], ['pl', 'Po poľsky'], ['en', 'Po anglicky']];

  function obj() { return OBJEKTY.filter(function (o) { return o.id === stav.objekt; })[0]; }
  function viacjazyk(h) { return h && typeof h === 'object' ? (h[stav.jazyk] || '') : (h || ''); }

  /* ---------- menu ---------- */
  function kresliMenu() {
    var p = [['objekty', 'Objekty', 'domy'], ['kalendar', 'Obsadenosť', 'kal'], ['sauna', 'Sauna', 'ohen'], ['kniha', 'Kniha ubytovaných', 'kniha'], ['navstevnost', 'Návštevnosť', 'graf'], ['uzivatelia', 'Používatelia', 'ludia']];
    document.getElementById('menu').innerHTML = p.map(function (x) {
      return '<button type="button" data-sekcia="' + x[0] + '"' +
        (stav.sekcia === x[0] ? ' aria-current="true"' : '') + '>' + svg(x[2]) + x[1] + '</button>';
    }).join('');
  }

  /* ---------- zoznam objektov ---------- */
  function zoznamObjektov() {
    if (!OBJEKTY.length) return '<div class="bez">Načítavam objekty…</div>';
    return '<div class="head"><div><h1>Objekty</h1>' +
      '<p>Zmeny sa ukladajú do tej istej databázy, z ktorej čerpá web.</p></div></div>' +
      '<div class="objs">' + OBJEKTY.map(function (o) {
        var f = FOTKY.filter(function (x) { return x.property_id === o.id; });
        var th = f.length
          ? '<div class="th"><img src="' + esc(obrazok(f[0].url)) + '" alt="" loading="lazy" decoding="async"></div>'
          : '<div class="th prazdne">Bez fotografie</div>';
        var c = [];
        if (o.capacity) c.push(o.capacity + ' osôb');
        if (o.bedrooms) c.push(o.bedrooms + ' izieb');
        if (o.area) c.push(o.area + ' m²');
        return '<article class="obj">' + th + '<div class="in">' +
          '<p class="kat">' + esc(viacjazyk(o.type)) + '</p>' +
          '<h3><button type="button" data-objekt="' + esc(o.id) + '">' + esc(viacjazyk(o.name)) + '</button></h3>' +
          '<p class="cisla">' + c.map(esc).join('<span>·</span>') + '</p>' +
          '<div class="stav">' +
          (f.length ? '<span class="chip ne">' + f.length + ' fotiek</span>'
                    : '<span class="chip wa">Chýbajú fotky</span>') +
          '</div></div></article>';
      }).join('') + '</div>';
  }

  /* ---------- záložky ---------- */
  function pole(popis, kluc, typ, pripona) {
    var o = obj();
    return '<div class="pole"><label for="f-' + kluc + '">' + esc(popis) + '</label>' +
      '<input id="f-' + kluc + '" type="' + typ + '" value="' + esc(o[kluc]) + '" data-pole="' + kluc + '">' +
      (pripona ? '<span class="hint">' + esc(pripona) + '</span>' : '') + '</div>';
  }

  function zalozkaUdaje() {
    return '<p class="sekcia-nadpis">Základné údaje</p><div class="polia">' +
      pole('Kapacita (osôb)', 'capacity', 'number') +
      pole('Spálne', 'bedrooms', 'number') +
      pole('Rozloha (m²)', 'area', 'number') +
      pole('Cena od (€)', 'price_from', 'number') +
      pole('Telefónny kontakt', 'contact', 'text') +
      '</div>';
  }

  function zalozkaTexty() {
    var o = obj();
    var polia = [['name', 'Názov objektu', 1], ['type', 'Typ / kategória', 1],
                 ['short_description', 'Krátky popis — na karte', 2], ['description', 'Celý popis', 7]];
    return '<div class="jaz">' + JAZYKY.map(function (j) {
        return '<button type="button" data-jazyk="' + j[0] + '" aria-pressed="' + (stav.jazyk === j[0]) + '">' + j[1] + '</button>';
      }).join('') + '</div><div class="polia" style="grid-template-columns:1fr">' +
      polia.map(function (p) {
        var v = (o[p[0]] && typeof o[p[0]] === 'object') ? (o[p[0]][stav.jazyk] || '') : '';
        return '<div class="pole"><label for="t-' + p[0] + '">' + esc(p[1]) + '</label>' +
          (p[2] > 1
            ? '<textarea id="t-' + p[0] + '" rows="' + p[2] + '" data-text="' + p[0] + '">' + esc(v) + '</textarea>'
            : '<input id="t-' + p[0] + '" type="text" value="' + esc(v) + '" data-text="' + p[0] + '">') +
          '</div>';
      }).join('') + '</div>' +
      '<p class="hint" style="margin-top:1rem;display:block;color:var(--ink-3);font-size:.82rem">' +
      'Každý jazyk sa ukladá zvlášť. Prepnite jazyk, doplňte text a dajte Uložiť zmeny.</p>';
  }

  function zalozkaFotky() {
    var f = FOTKY.filter(function (x) { return x.property_id === stav.objekt; });
    var h = '<p class="sekcia-nadpis">Fotogaléria — ' + f.length + ' fotiek</p>' +
      '<p style="margin:0 0 1rem;color:var(--ink-2);font-size:.88rem">Prvá fotka sa zobrazuje na karte objektu. Poradie meníte šípkami.</p>' +
      '<div class="fotky">';
    h += f.map(function (x, i) {
      return '<div class="fot"><img src="' + esc(obrazok(x.url)) + '" alt="Fotografia ' + (i + 1) + '" loading="lazy" decoding="async">' +
        (i === 0 ? '<span class="hl">Hlavná</span>' : '') +
        '<div class="nastroje">' +
        (i > 0 ? '<button type="button" data-posun="' + esc(x.id) + '|-1">←</button>' : '') +
        (i < f.length - 1 ? '<button type="button" data-posun="' + esc(x.id) + '|1">→</button>' : '') +
        '<button type="button" data-zmazFotku="' + esc(x.id) + '">Zmazať</button></div></div>';
    }).join('');
    h += '<label class="nahraj" for="vyber">' + svg('plus') + 'Pridať fotky</label>' +
         '<input id="vyber" type="file" accept="image/*" multiple hidden></div>';
    return h;
  }

  function zalozkaPanoramy() {
    var p = PANORAMY.filter(function (x) { return x.property_id === stav.objekt; });
    return '<p class="sekcia-nadpis">360° prehliadky</p>' +
      (p.length ? '<div class="pdor">' + p.map(function (x) {
        return '<div class="pd"><div class="obr"><img src="' + esc(obrazok(x.url)) + '" alt="" loading="lazy"></div>' +
          '<div class="popis"><span>' + esc(x.label || '360°') + '</span>' +
          '<button type="button" data-zmazPano="' + esc(x.id) + '">Zmazať</button></div></div>';
      }).join('') + '</div>'
      : '<div class="bez">Tento objekt zatiaľ nemá 360° prehliadku.</div>');
  }

  function zalozkaKalendar() {
    var r = REZERVACIE.filter(function (x) { return x.property_id === stav.objekt; });
    var h = '<p class="sekcia-nadpis">Kalendár z Booking.com</p><div class="polia" style="grid-template-columns:1fr">' +
      '<div class="pole"><label for="ical">Odkaz na export kalendára (.ics)</label>' +
      '<input id="ical" type="url" value="' + esc(ICAL ? ICAL.ical_url : '') + '" placeholder="https://admin.booking.com/.../calendar.ics"></div></div>' +
      '<div style="margin:.9rem 0 0"><button class="btn" type="button" data-akcia="ulozIcal">Uložiť odkaz</button></div>' +
      '<div class="deliac"></div><p class="sekcia-nadpis">Obsadené termíny</p>';
    if (!r.length) h += '<div class="bez">Zatiaľ žiadne obsadené termíny.</div>';
    else h += '<div class="obal"><table class="tab-t"><thead><tr><th>Od</th><th>Do</th><th>Zdroj</th><th>Poznámka</th><th></th></tr></thead><tbody>' +
      r.map(function (x) {
        var rucne = x.source !== 'booking_com';
        return '<tr><td>' + esc(datum(x.start_date)) + '</td><td>' + esc(datum(x.end_date)) + '</td>' +
          '<td><span class="chip ' + (rucne ? 'ne' : 'ok') + '">' + (rucne ? 'Ručne' : 'Booking.com') + '</span></td>' +
          '<td>' + (x.note ? esc(x.note) : '<span style="color:var(--ink-3)">—</span>') + '</td>' +
          '<td style="text-align:right">' + (rucne
            ? '<button class="btn" type="button" data-zmazTermin="' + esc(x.id) + '">Zmazať</button>'
            : '<span style="color:var(--ink-3);font-size:.78rem">z Booking.com</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    h += '<div class="deliac"></div><p class="sekcia-nadpis">Označiť termín ako obsadený</p>' +
      '<div class="polia">' +
      '<div class="pole"><label for="od">Od</label><input id="od" type="date"></div>' +
      '<div class="pole"><label for="do">Do (deň odchodu)</label><input id="do" type="date"></div>' +
      '<div class="pole"><label for="pozn">Poznámka</label><input id="pozn" type="text" placeholder="napr. rodina"></div>' +
      '</div><div style="margin-top:.9rem"><button class="btn prim" type="button" data-akcia="pridajTermin">' +
      svg('plus') + 'Pridať termín</button></div>';
    return h;
  }

  var ZNAME = ['WiFi', 'Parkovanie', 'Kuchyňa', 'Krb', 'Sauna', 'Práčka', 'Terasa', 'Záhrada',
    'Televízor', 'Umývačka riadu', 'Balkón', 'Detská postieľka', 'Gril', 'Bezbariérový prístup'];
  function zalozkaVybavenie() {
    var m = obj().amenities || [];
    var vsetky = ZNAME.slice();
    m.forEach(function (x) { if (vsetky.indexOf(x) < 0) vsetky.push(x); });
    return '<p class="sekcia-nadpis">Vybavenie</p>' +
      '<p style="margin:0 0 1rem;color:var(--ink-2);font-size:.88rem">Zaškrtnuté položky sa zobrazia na stránke objektu.</p>' +
      '<div class="vyb">' + vsetky.map(function (v, i) {
        return '<label><input type="checkbox" data-vyb="' + esc(v) + '" id="v-' + i + '"' +
          (m.indexOf(v) >= 0 ? ' checked' : '') + '>' + esc(v) + '</label>';
      }).join('') + '</div>';
  }

  var ZALOZKY = [['udaje', 'Údaje'], ['texty', 'Texty a preklady'], ['fotky', 'Fotky'],
                 ['panoramy', '360°'], ['kalendar', 'Kalendár'], ['vybavenie', 'Vybavenie']];
  function detail() {
    var o = obj();
    if (!o) { stav.objekt = null; return zoznamObjektov(); }
    var telo = stav.zalozka === 'texty' ? zalozkaTexty()
      : stav.zalozka === 'fotky' ? zalozkaFotky()
      : stav.zalozka === 'panoramy' ? zalozkaPanoramy()
      : stav.zalozka === 'kalendar' ? zalozkaKalendar()
      : stav.zalozka === 'vybavenie' ? zalozkaVybavenie() : zalozkaUdaje();
    var saUklada = ['udaje', 'texty', 'vybavenie'].indexOf(stav.zalozka) >= 0;
    return '<div class="head"><div>' +
      '<button class="btn" type="button" data-akcia="spat" style="margin-bottom:.7rem">← Späť na objekty</button>' +
      '<h1>' + esc(viacjazyk(o.name)) + '</h1><p>' + esc(viacjazyk(o.type)) + ' · ' + esc(o.id) + '</p></div>' +
      (saUklada ? '<div><button class="btn prim" type="button" data-akcia="ulozit">' + svg('ulozit') + 'Uložiť zmeny</button></div>' : '') +
      '</div><div class="panel"><div class="tabs" role="tablist">' +
      ZALOZKY.map(function (z) {
        return '<button type="button" role="tab" data-zalozka="' + z[0] + '" aria-selected="' +
          (stav.zalozka === z[0]) + '">' + z[1] + '</button>';
      }).join('') + '</div><div class="pad">' + telo + '</div></div>';
  }

  function sekciaKalendar() {
    return '<div class="head"><div><h1>Obsadenosť</h1><p>Prehľad cez všetky objekty.</p></div></div>' +
      '<div class="panel"><div class="pad"><div class="obal"><table class="tab-t">' +
      '<thead><tr><th>Objekt</th><th>Obsadených termínov</th><th>Najbližší</th></tr></thead><tbody>' +
      OBJEKTY.map(function (o) {
        var r = REZERVACIE.filter(function (x) { return x.property_id === o.id; });
        return '<tr><td>' + esc(viacjazyk(o.name)) + '</td><td>' + r.length + '</td><td>' +
          (r.length ? esc(datum(r[0].start_date) + ' – ' + datum(r[0].end_date))
                    : '<span style="color:var(--ink-3)">—</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div></div></div>';
  }

  function sekciaUzivatelia() {
    if (!PROFILY.length) {
      return '<div class="head"><div><h1>Používatelia</h1></div></div>' +
        '<div class="bez">Zoznam používateľov sa nepodarilo načítať — váš účet naň nemá právo.</div>';
    }
    return '<div class="head"><div><h1>Používatelia</h1><p>Účty, ktoré sa môžu prihlásiť do správy.</p></div></div>' +
      '<div class="usr">' + PROFILY.map(function (u) {
        return '<div class="u"><div><p class="meno">' + esc(u.email || u.id) + '</p>' +
          '<p class="rola">' + esc(u.role === 'owner' ? 'Vlastník' : 'Editor') + '</p></div></div>';
      }).join('') + '</div>';
  }

  /* ---------- sauna: rezervácie z webu ---------- */
  var MES_SK = ['január','február','marec','apríl','máj','jún','júl','august','september','október','november','december'];
  var DEN_SK = ['nedeľa','pondelok','utorok','streda','štvrtok','piatok','sobota'];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function klucDna(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function dnesKluc() { return klucDna(new Date()); }
  function denText(k) { var p = k.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); return DEN_SK[d.getDay()] + ' ' + (+p[2]) + '. ' + (+p[1]) + '. ' + p[0]; }
  function waCislo(tel) {
    var c = String(tel || '').replace(/[^0-9+]/g, '');
    if (c.charAt(0) === '+') return c.slice(1).replace(/\+/g, '');
    c = c.replace(/\+/g, '');
    if (c.indexOf('00') === 0) return c.slice(2);
    if (c.charAt(0) === '0') return '421' + c.slice(1);
    if (c.length === 9 && c.charAt(0) === '9') return '421' + c;   // 911 392 233 bez nuly
    return c;
  }
  var STAV_SAUNY = { nova: ['Nová — čaká na potvrdenie', 'wa'], potvrdena: ['Potvrdená', 'ok'], zrusena: ['Zrušená', 'no'], blokovane: ['Zablokované správcom', 'ne'] };
  function kartaSauny(r) {
    var st = STAV_SAUNY[r.stav] || [r.stav, 'ne'], cas = r.od_hod + ':00 – ' + r.do_hod + ':00';
    var h = '<div class="sk-r' + (r.stav === 'zrusena' ? ' sk-zrus' : '') + '">' +
      '<div class="sk-r-hl"><b>' + esc(cas) + '</b><span class="chip ' + st[1] + '">' + esc(st[0]) + '</span></div>';
    if (r.stav !== 'blokovane') {
      var potvrd = 'Dobrý deň, ' + r.meno + ', potvrdzujeme vašu rezerváciu sauny v Jamy House: ' + denText(r.datum) + ', ' + cas +
        ', ' + r.osoby + ' os. Tešíme sa na vás! Jamy House';
      h += '<p class="sk-meno">' + esc(r.meno) + ' · ' + r.osoby + ' os.</p>' +
        (r.cena ? '<p class="sk-cena">' + r.cena + ' €' + (r.vs ? ' · VS ' + esc(r.vs) : '') + ' · ' +
          (r.zaplatene ? '<span class="chip ok">Zaplatené</span>' : '<span class="chip wa">Nezaplatené</span>') + '</p>' : '') +
        '<p class="sk-tel"><a href="tel:' + esc(r.telefon.replace(/[^0-9+]/g, '')) + '">' + esc(r.telefon) + '</a>' +
        (r.ubytovanie ? ' · ' + esc(r.ubytovanie) : '') + '</p>' +
        (r.poznamka ? '<p class="sk-pozn">„' + esc(r.poznamka) + '“</p>' : '') +
        '<div class="sk-akcie"><a class="btn sk-wa" target="_blank" rel="noopener" href="https://wa.me/' + esc(waCislo(r.telefon)) +
        '?text=' + esc(encodeURIComponent(potvrd)) + '">Chatovať cez WhatsApp</a>' +
        (r.stav === 'nova' ? '<button type="button" class="btn prim" data-sauna-stav="' + esc(r.id) + '|potvrdena">Potvrdiť</button>' : '') +
        (r.stav !== 'zrusena' ? '<button type="button" class="btn" data-sauna-plat="' + esc(r.id) + '|' + (r.zaplatene ? '0' : '1') + '">' +
          (r.zaplatene ? 'Zrušiť „zaplatené“' : 'Označiť ako zaplatené') + '</button>' : '') +
        (r.stav !== 'zrusena' ? '<button type="button" class="btn nebezp" data-sauna-stav="' + esc(r.id) + '|zrusena">Zrušiť</button>'
                              : '<button type="button" class="btn" data-sauna-stav="' + esc(r.id) + '|nova">Obnoviť</button>') +
        '</div>';
    } else {
      h += '<div class="sk-akcie"><button type="button" class="btn nebezp" data-sauna-stav="' + esc(r.id) + '|zrusena">Odblokovať</button></div>';
    }
    return h + '</div>';
  }
  function sekciaSauna() {
    var dnes = dnesKluc();
    if (!stav.saunaDen) stav.saunaDen = dnes;
    var p = stav.saunaDen.split('-'), rok = +p[0], mes = +p[1] - 1;
    if (stav.saunaMes) { rok = stav.saunaMes[0]; mes = stav.saunaMes[1]; }
    var poDnoch = {};
    SAUNA.forEach(function (r) { if (r.stav !== 'zrusena') (poDnoch[r.datum] = poDnoch[r.datum] || []).push(r); });
    var kal = '<div class="sk-kal"><div class="sk-hl"><button type="button" class="btn" data-sauna-mes="-1" aria-label="Predchádzajúci mesiac">‹</button>' +
      '<b>' + MES_SK[mes] + ' ' + rok + '</b><button type="button" class="btn" data-sauna-mes="1" aria-label="Ďalší mesiac">›</button></div><div class="sk-m">' +
      ['Po','Ut','St','Št','Pi','So','Ne'].map(function (d) { return '<span class="sk-dn">' + d + '</span>'; }).join('');
    var prvy = (new Date(rok, mes, 1).getDay() + 6) % 7;
    for (var i = 0; i < prvy; i++) kal += '<span></span>';
    var dni = new Date(rok, mes + 1, 0).getDate();
    for (var d = 1; d <= dni; d++) {
      var k = rok + '-' + p2(mes + 1) + '-' + p2(d), z = poDnoch[k] || [];
      var nove = z.filter(function (r) { return r.stav === 'nova'; }).length;
      kal += '<button type="button" data-sauna-den="' + k + '" class="' + (k === stav.saunaDen ? 'sk-vyb ' : '') + (k === dnes ? 'sk-dnes ' : '') +
        (k < dnes ? 'sk-min ' : '') + '">' + d + (z.length ? '<i class="' + (nove ? 'nova' : '') + '">' + z.length + '</i>' : '') + '</button>';
    }
    kal += '</div><p class="sk-leg"><i class="nova">1</i> čaká na potvrdenie <i>1</i> potvrdená / blokovaná</p></div>';
    var dnaRez = SAUNA.filter(function (r) { return r.datum === stav.saunaDen; });
    var den = '<div class="sk-den"><h2>' + esc(denText(stav.saunaDen)) + '</h2>' +
      (dnaRez.length ? dnaRez.map(kartaSauny).join('') : '<p class="sk-prazdne">Na tento deň nie je žiadna rezervácia.</p>') +
      (stav.saunaDen >= dnes ? '<button type="button" class="btn" data-sauna-blok="' + stav.saunaDen + '">Zablokovať celý večer (17:00 – 22:00)</button>' : '') +
      '</div>';
    var buduce = SAUNA.filter(function (r) { return r.datum >= dnes && r.stav !== 'zrusena' && r.stav !== 'blokovane'; });
    var zoz = '<div class="panel"><div class="pad"><h2 class="sk-nad">Najbližšie rezervácie</h2>' +
      (buduce.length ? '<div class="obal"><table class="tab-t"><thead><tr><th>Deň</th><th>Čas</th><th>Meno</th><th>Telefón</th><th>Osoby</th><th>Cena</th><th>Stav</th></tr></thead><tbody>' +
        buduce.map(function (r) {
          var st = STAV_SAUNY[r.stav] || [r.stav, 'ne'];
          return '<tr><td><button type="button" class="sk-link" data-sauna-den="' + r.datum + '">' + esc(denText(r.datum)) + '</button></td><td>' +
            r.od_hod + ':00 – ' + r.do_hod + ':00</td><td>' + esc(r.meno) + '</td><td><a href="https://wa.me/' + esc(waCislo(r.telefon)) +
            '" target="_blank" rel="noopener">' + esc(r.telefon) + '</a></td><td>' + r.osoby + '</td><td>' + (r.cena ? r.cena + ' €' + (r.zaplatene ? ' ✓' : '') : '') + '</td><td><span class="chip ' + st[1] + '">' + esc(st[0]) + '</span></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="sk-prazdne">Zatiaľ žiadne rezervácie.</p>') + '</div></div>';
    return '<div class="head"><div><h1>Sauna</h1><p>Rezervácie z webu jamy.sk/wellness. Večery 17:00 – 22:00, najviac 6 osôb, min. 30 €, nad 2 hodiny 15 € / hod.. Platba QR kódom na účet SK18 5600 0000 0085 6568 7002.</p></div></div>' +
      '<div class="sk-grid">' + kal + den + '</div>' + zoz;
  }
  function nacitajSaunu() {
    var od = new Date(); od.setDate(od.getDate() - 60);
    return api('/sauna_rezervacie?select=*&datum=gte.' + klucDna(od) + '&order=datum.asc,od_hod.asc')
      .then(function (d) { SAUNA = d || []; }).catch(function () { SAUNA = []; });
  }
  function saunaZHashu() {
    var m = /^#sauna(?:\/(\d{4}-\d{2}-\d{2}))?/.exec(location.hash);
    if (!m) return false;
    stav.sekcia = 'sauna'; stav.objekt = null; stav.saunaMes = null;
    if (m[1]) stav.saunaDen = m[1];
    return true;
  }
  window.addEventListener('hashchange', function () { if (saunaZHashu()) nacitajSaunu().then(kresli); });


  /* ---------- kniha ubytovaných (registrácie z jamy.sk/povinnosti.html) ---------- */
  var KNIHA = null;
  var KNIHA_ADR = { 'horska-chata': 'Andreja Pavču 476, 027 32 Habovka', 'penzion-jazero': 'č. 278, 027 32 Habovka', 'chalupa-vinohrady': 'č. 278, 027 32 Habovka' };
  var KNIHA_OBJ = { 'horska-chata': 'Jamy House Penzión', 'apartman-centrum': 'Jamy House Apartmán',
    'penzion-jazero': 'Chalupa GABO', 'chalupa-vinohrady': 'Domček Gabko' };
  var KRAJ = { SVK: 'Slovensko', CZE: 'Česko', POL: 'Poľsko', HUN: 'Maďarsko', UKR: 'Ukrajina', DEU: 'Nemecko',
    AUT: 'Rakúsko', GBR: 'Spojené kráľovstvo' };
  var DOKLAD = { OP: 'OP', PAS: 'pas', INY: 'iný doklad' };
  function knihaMes() {
    if (!stav.knihaMes) { var d = new Date(); stav.knihaMes = [d.getFullYear(), d.getMonth()]; }
    return stav.knihaMes;
  }
  function nacitajKnihu() {
    var m = knihaMes(), od = new Date(m[0], m[1], 1), po = new Date(m[0], m[1] + 1, 1);
    return api('/kniha_ubytovanych?select=*&prichod=gte.' + klucDna(od) + '&prichod=lt.' + klucDna(po) + '&order=prichod.asc,created_at.asc')
      .then(function (d) { KNIHA = d || []; }).catch(function (e) { KNIHA = []; hlas('Knihu sa nepodarilo načítať: ' + e.message, 6000); });
  }
  function noci(r) { return Math.round((new Date(r.odchod + 'T12:00') - new Date(r.prichod + 'T12:00')) / 864e5); }
  function vekPri(h, k) {
    if (!h.narodenie) return null;
    var a = h.narodenie.split('-'), b = k.split('-'), v = b[0] - a[0];
    if (+b[1] < +a[1] || (+b[1] === +a[1] && +b[2] < +a[2])) v--;
    return v;
  }
  function oslobodeny(h, r) {
    var v = vekPri(h, r.prichod);
    return h.ztp ? 'ZŤP' : v !== null && v < 15 ? 'dieťa do 15 r.' : v !== null && v >= 70 ? 'senior nad 70 r.' : '';
  }
  function cudzinec(h) { return (h.statna_prislusnost || 'SVK') !== 'SVK'; }
  function adresa(h) { return [h.ulica, [h.psc, h.obec].filter(Boolean).join(' '), h.stat].filter(Boolean).join(', '); }
  function knihaFilter() {
    return (KNIHA || []).filter(function (r) { return !stav.knihaObj || r.objekt === stav.knihaObj; });
  }
  function sekciaKniha() {
    var m = knihaMes();
    var hl = '<div class="head"><div><h1>Kniha ubytovaných</h1><p>Registrácie hostí z webu (jamy.sk/povinnosti.html). ' +
      'Pri príchode skontrolujte doklady a pobyt označte ako overený. Cudzincom vytlačte podklad na hlásenie pobytu — cudzineckej polícii ho treba doručiť do 5 dní.</p></div></div>';
    var ovl = '<div class="kn-ovl"><div class="sk-hl"><button type="button" class="btn" data-kniha-mes="-1" aria-label="Predchádzajúci mesiac">‹</button>' +
      '<b>' + MES_SK[m[1]] + ' ' + m[0] + '</b><button type="button" class="btn" data-kniha-mes="1" aria-label="Ďalší mesiac">›</button></div>' +
      '<select id="kniha-obj" aria-label="Objekt"><option value="">Všetky objekty</option>' + Object.keys(KNIHA_OBJ).map(function (k) {
        return '<option value="' + k + '"' + (stav.knihaObj === k ? ' selected' : '') + '>' + esc(KNIHA_OBJ[k]) + '</option>';
      }).join('') + '</select>' +
      '<button type="button" class="btn" data-kniha-tlac="1">Vytlačiť knihu</button>' +
      '<button type="button" class="btn" data-kniha-csv="1">Stiahnuť do Excelu (CSV)</button></div>';
    if (KNIHA === null) return hl + ovl + '<div class="bez">Načítavam…</div>';
    var rs = knihaFilter(), hostiSpolu = 0, nociSpolu = 0, platene = 0;
    rs.forEach(function (r) {
      var n = noci(r);
      r.hostia.forEach(function (h) { hostiSpolu++; nociSpolu += n; if (!oslobodeny(h, r)) platene += n; });
    });
    var sum = '<div class="kn-sum"><div><b>' + rs.length + '</b><span>pobytov</span></div><div><b>' + hostiSpolu + '</b><span>hostí</span></div>' +
      '<div><b>' + nociSpolu + '</b><span>prenocovaní</span></div><div><b>' + platene + ' €</b><span>daň za ubytovanie (1 € / os. / noc)</span></div></div>';
    if (!rs.length) return hl + ovl + sum + '<p class="sk-prazdne">V tomto mesiaci zatiaľ nikto nie je zaregistrovaný.</p>';
    var zoz = rs.map(function (r) {
      var cudzi = r.hostia.some(cudzinec);
      return '<article class="kn-pobyt' + (r.stav === 'overena' ? ' kn-ok' : '') + '">' +
        '<div class="kn-hl"><div><b>' + esc(KNIHA_OBJ[r.objekt] || r.objekt) + '</b> · ' + esc(datum(r.prichod)) + ' – ' + esc(datum(r.odchod)) +
        ' (' + noci(r) + ' n.) · č. ' + esc(r.kod) + '<br><small>' + esc([r.email, r.telefon].filter(Boolean).join(' · ')) + '</small></div>' +
        '<span class="kn-stav">' + (r.stav === 'overena' ? 'Doklady overené' : 'Čaká na príchod') + '</span></div>' +
        '<div class="tab"><table class="tab-t"><thead><tr><th>Meno a priezvisko</th><th>Narodenie</th><th>Št. príslušnosť</th><th>Doklad</th><th>Trvalý pobyt</th><th>Daň</th></tr></thead><tbody>' +
        r.hostia.map(function (h) {
          var osl = oslobodeny(h, r);
          return '<tr><td>' + esc(h.meno + ' ' + h.priezvisko) + '</td><td>' + esc(datum(h.narodenie)) + '</td><td>' +
            esc(KRAJ[h.statna_prislusnost] || h.statna_prislusnost || '') + '</td><td>' +
            esc(h.doklad_cislo ? (DOKLAD[h.doklad_druh] || '') + ' ' + h.doklad_cislo : '—') + '</td><td>' + esc(adresa(h)) + '</td><td>' +
            esc(osl ? 'oslobodený (' + osl + ')' : noci(r) + ' €') + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="sk-akcie">' +
        (r.stav !== 'overena' ? '<button type="button" class="btn prim" data-kniha-over="' + esc(r.id) + '">Doklady overené</button>' : '') +
        (cudzi ? '<button type="button" class="btn" data-kniha-hlasenie="' + esc(r.id) + '">Podklad na hlásenie pobytu cudzinca</button>' : '') +
        '<button type="button" class="btn nebezp" data-kniha-zmaz="' + esc(r.id) + '">Vymazať</button></div></article>';
    }).join('');
    return hl + ovl + sum + '<div class="kn-zoz">' + zoz + '</div>';
  }
  function tlacOkno(titul, telo) {
    var w = window.open('', '_blank');
    if (!w) { hlas('Prehliadač zablokoval nové okno — povoľte vyskakovacie okná pre túto stránku.', 6000); return; }
    w.document.write('<!doctype html><html lang="sk"><meta charset="utf-8"><title>' + esc(titul) + '</title><style>' +
      'body{font:12px/1.4 system-ui,sans-serif;margin:18mm;color:#000}h1{font-size:18px;margin:0 0 4px}p{margin:0 0 10px}' +
      'table{width:100%;border-collapse:collapse}th,td{border:1px solid #999;padding:4px 5px;text-align:left;vertical-align:top}' +
      'th{background:#eee;font-size:11px}.pod{margin-top:40px;display:flex;justify-content:space-between}.pod div{border-top:1px solid #000;width:40%;padding-top:4px}' +
      '.str{page-break-after:always}.str:last-child{page-break-after:auto}dl{display:grid;grid-template-columns:42% 58%;gap:0;border:1px solid #999}' +
      'dt,dd{margin:0;padding:6px;border-bottom:1px solid #ccc}dt{background:#f2f2f2;font-weight:600}@page{size:A4;margin:0}</style>' +
      telo + '<script>window.onload=function(){window.print()}<\/script></html>');
    w.document.close();
  }
  function tlacKnihu() {
    var rs = knihaFilter(), m = knihaMes(), i = 0;
    var riadky = [];
    rs.forEach(function (r) {
      r.hostia.forEach(function (h) {
        riadky.push('<tr><td>' + (++i) + '</td><td>' + esc(h.priezvisko + ' ' + h.meno) + '</td><td>' + esc(datum(h.narodenie)) + '</td><td>' +
          esc(h.statna_prislusnost || '') + '</td><td>' + esc(h.doklad_cislo || '—') + '</td><td>' + esc(adresa(h)) + '</td><td>' +
          esc(datum(r.prichod)) + '</td><td>' + esc(datum(r.odchod)) + '</td><td>' + noci(r) + '</td><td>' + esc(KNIHA_OBJ[r.objekt] || '') + '</td><td>' +
          esc(oslobodeny(h, r) || '') + '</td></tr>');
      });
    });
    tlacOkno('Kniha ubytovaných ' + MES_SK[m[1]] + ' ' + m[0],
      '<h1>Kniha ubytovaných — ' + MES_SK[m[1]] + ' ' + m[0] + '</h1><p>TS reality s. r. o., IČO 52130851, Andreja Pavču 333/6, 027 32 Habovka · ubytovanie Jamy House' +
      (stav.knihaObj ? ' · ' + esc(KNIHA_OBJ[stav.knihaObj]) : '') + ' · zákon č. 253/1998 Z. z., § 24</p>' +
      '<table><thead><tr><th>#</th><th>Priezvisko a meno</th><th>Narodenie</th><th>Št. prísl.</th><th>Číslo dokladu</th><th>Trvalý pobyt</th><th>Príchod</th><th>Odchod</th><th>Nocí</th><th>Objekt</th><th>Oslobodenie od dane</th></tr></thead><tbody>' +
      riadky.join('') + '</tbody></table>');
  }
  function tlacHlasenie(r) {
    var strany = r.hostia.filter(cudzinec).map(function (h) {
      var p = [['Priezvisko', h.priezvisko], ['Meno', h.meno], ['Dátum narodenia', datum(h.narodenie)], ['Miesto a štát narodenia', h.miesto_narodenia],
        ['Štátna príslušnosť', KRAJ[h.statna_prislusnost] || h.statna_prislusnost], ['Druh a číslo cestovného dokladu', (DOKLAD[h.doklad_druh] || '') + ' ' + (h.doklad_cislo || '')],
        ['Číslo víza', h.vizum || '—'], ['Adresa trvalého pobytu v cudzine', adresa(h)], ['Účel pobytu', h.ucel],
        ['Adresa ubytovania', (KNIHA_OBJ[r.objekt] || '') + ', ' + (KNIHA_ADR[r.objekt] || '027 32 Habovka')], ['Dátum príchodu', datum(r.prichod)], ['Predpokladaný dátum odchodu', datum(r.odchod)],
        ['Ubytovateľ', 'TS reality s. r. o., IČO 52130851, Andreja Pavču 333/6, 027 32 Habovka']];
      return '<div class="str"><h1>Hlásenie pobytu cudzinca — podklad</h1><p>Údaje na vyplnenie úradného tlačiva Hlásenie pobytu (zákon č. 404/2011 Z. z., § 113). ' +
        'Tlačivo podpíše cudzinec a ubytovateľ ho doručí útvaru cudzineckej polície do 5 dní od ubytovania.</p><dl>' +
        p.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1] || '') + '</dd>'; }).join('') +
        '</dl><div class="pod"><div>Podpis cudzinca</div><div>Podpis ubytovateľa</div></div></div>';
    });
    tlacOkno('Hlásenie pobytu ' + r.kod, strany.join(''));
  }
  function csvKnihy() {
    var q = function (v) { v = String(v === null || v === undefined ? '' : v); return '"' + v.replace(/"/g, '""') + '"'; };
    var r0 = ['Priezvisko', 'Meno', 'Narodenie', 'Statna prislusnost', 'Doklad', 'Cislo dokladu', 'Ulica', 'Obec', 'PSC', 'Stat',
      'Miesto narodenia', 'Ucel', 'Vizum', 'Objekt', 'Prichod', 'Odchod', 'Noci', 'Oslobodenie', 'Registracia', 'E-mail', 'Telefon'];
    var riadky = [r0.map(q).join(';')];
    knihaFilter().forEach(function (r) {
      r.hostia.forEach(function (h) {
        riadky.push([h.priezvisko, h.meno, h.narodenie, h.statna_prislusnost, h.doklad_druh, h.doklad_cislo, h.ulica, h.obec, h.psc, h.stat,
          h.miesto_narodenia, h.ucel, h.vizum, KNIHA_OBJ[r.objekt], r.prichod, r.odchod, noci(r), oslobodeny(h, r), r.kod, r.email, r.telefon].map(q).join(';'));
      });
    });
    var m = knihaMes();
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + riadky.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = 'kniha-ubytovanych-' + m[0] + '-' + p2(m[1] + 1) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'kniha-obj') { stav.knihaObj = e.target.value; kresli(); }
  });

  function kresli() {
    kresliMenu();
    var h = stav.sekcia === 'navstevnost' ? sekciaNavstevnost()
      : stav.sekcia === 'sauna' ? sekciaSauna()
      : stav.sekcia === 'kniha' ? sekciaKniha()
      : stav.sekcia === 'uzivatelia' ? sekciaUzivatelia()
      : stav.sekcia === 'kalendar' ? sekciaKalendar()
      : stav.objekt ? detail() : zoznamObjektov();
    document.getElementById('plocha').innerHTML = h;
  }

  /* ---------- návštevnosť webu ---------- */
  var NAV = null;
  var OBDOBIA = [['dnes', 'Dnes'], ['vcera', 'Včera'], ['7', '7 dní'], ['30', '30 dní'], ['mesiac', 'Tento mesiac'],
    ['minuly', 'Minulý mesiac'], ['90', '3 mesiace'], ['365', '12 mesiacov']];
  var STRANKY_NAZVY = { '/': 'Úvod', '/penzion': 'Penzión', '/penzion-prizemie': 'Penzión – prízemie',
    '/penzion-poschodie': 'Penzión – 1. poschodie', '/penzion-podkrovie': 'Penzión – podkrovie', '/apartman': 'Apartmán',
    '/chalupa-gabo': 'Chalupa GABO', '/domcek-gabko': 'Domček Gabko', '/restauracia': 'Reštaurácia', '/wellness': 'Wellness a sauna',
    '/altanok': 'Záhradný altánok', '/parkovanie': 'Mapa a parkovanie', '/povinnosti': 'Povinnosti a registrácia' };
  var ZDROJE_NAZVY = [[/^$/, 'Priamo (zadaná adresa, záložka, aplikácia)'], [/(^|\.)google\./, 'Google'], [/facebook\.com$|^fb\.|fb\.me$/, 'Facebook'],
    [/instagram\.com$/, 'Instagram'], [/booking\.com$/, 'Booking.com'], [/bing\.com$/, 'Bing'], [/seznam\.cz$/, 'Seznam'],
    [/chatgpt\.com$|openai\.com$/, 'ChatGPT'], [/whatsapp/, 'WhatsApp'], [/airbnb\./, 'Airbnb'], [/youtube\.com$/, 'YouTube'],
    [/duckduckgo/, 'DuckDuckGo'], [/yahoo\./, 'Yahoo'], [/claude\.ai$/, 'Claude']];
  var JAZYKY_NAZVY = { sk: 'slovenčina', cs: 'čeština', pl: 'poľština', en: 'angličtina', de: 'nemčina', hu: 'maďarčina', uk: 'ukrajinčina', ru: 'ruština' };
  function obdobie() {
    var k = stav.navObd || '30', d = new Date(), od, po = new Date(d);
    if (k === 'dnes') od = new Date(d);
    else if (k === 'vcera') { od = new Date(d); od.setDate(od.getDate() - 1); po = new Date(od); }
    else if (k === 'mesiac') od = new Date(d.getFullYear(), d.getMonth(), 1);
    else if (k === 'minuly') { od = new Date(d.getFullYear(), d.getMonth() - 1, 1); po = new Date(d.getFullYear(), d.getMonth(), 0); }
    else { od = new Date(d); od.setDate(od.getDate() - (+k - 1)); }
    return [klucDna(od), klucDna(po)];
  }
  function nacitajNavstevnost() {
    var o = obdobie();
    return api('/rpc/navstevy_prehlad', { method: 'POST', telo: { p_od: o[0], p_do: o[1] } })
      .then(function (d) { NAV = d || {}; })
      .catch(function (e) { NAV = { chyba: e.message }; });
  }
  function nazovKrajiny(k) {
    if (k === '?') return 'neznáma';
    try { return new Intl.DisplayNames(['sk'], { type: 'region' }).of(k) || k; } catch (e) { return k; }
  }
  function vlajka(k) {
    return /^[A-Z]{2}$/.test(k) ? String.fromCodePoint.apply(null, k.split('').map(function (c) { return 127397 + c.charCodeAt(0); })) : '🌐';
  }
  function nazovZdroja(k) {
    for (var i = 0; i < ZDROJE_NAZVY.length; i++) if (ZDROJE_NAZVY[i][0].test(k)) return ZDROJE_NAZVY[i][1];
    return k;
  }
  function cislo(n) { return Math.round(n || 0).toLocaleString('sk-SK'); }
  function trvanie(s) {
    s = Math.round(s || 0);
    return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min ' + (s % 60 ? (s % 60) + ' s' : '');
  }
  function zmena(a, b, obratene) {
    if (b === null || b === undefined || !+b) return '';
    var p = Math.round((a - b) / b * 100);
    if (!p) return '<span class="nv-zm">±0 %</span>';
    var dobre = obratene ? p < 0 : p > 0;
    return '<span class="nv-zm ' + (dobre ? 'nv-hore' : 'nv-dole') + '">' + (p > 0 ? '▲ +' : '▼ ') + p + ' %</span>';
  }
  /* zlúči riadky s rovnakým zobrazovaným názvom (napr. google.sk + google.com = Google) */
  function zluc(zoznam, nazov) {
    var m = {}, poradie = [];
    (zoznam || []).forEach(function (x) {
      var n = nazov(x.k);
      if (!m[n]) { m[n] = { k: n, n: 0, v: 0, p: x.k }; poradie.push(m[n]); }
      m[n].n += x.n; m[n].v += x.v || 0;
    });
    return poradie.sort(function (a, b) { return b.n - a.n; });
  }
  function rebricek(nadpis, zoznam, popisStlpca, pomoc) {
    if (!zoznam || !zoznam.length) return '<div class="panel nv-reb"><h3>' + esc(nadpis) + '</h3><p class="nv-nic">Zatiaľ žiadne údaje.</p></div>';
    var max = zoznam[0].n, spolu = zoznam.reduce(function (a, x) { return a + x.n; }, 0);
    return '<div class="panel nv-reb"><h3>' + esc(nadpis) + '<span>' + esc(popisStlpca) + '</span></h3>' +
      (pomoc ? '<p class="nv-pomoc">' + esc(pomoc) + '</p>' : '') + '<ol>' +
      zoznam.slice(0, 12).map(function (x) {
        return '<li><span class="nv-pruh" style="width:' + Math.max(2, x.n / max * 100).toFixed(1) + '%"></span>' +
          '<span class="nv-k">' + (x.html || esc(x.k)) + '</span><b>' + cislo(x.n) + '</b><i>' + Math.round(x.n / spolu * 100) + ' %</i></li>';
      }).join('') + '</ol></div>';
  }
  /* graf po dňoch (alebo po týždňoch / mesiacoch pri dlhom období) */
  function grafDni(dni) {
    var body = dni || [], skup = body.length > 120 ? 'mes' : body.length > 45 ? 'tyz' : 'den', g = [], mapa = {};
    body.forEach(function (d) {
      var dt = new Date(d.den + 'T12:00'), k = d.den;
      if (skup === 'mes') k = d.den.slice(0, 7);
      if (skup === 'tyz') { var p = new Date(dt); p.setDate(p.getDate() - ((p.getDay() + 6) % 7)); k = klucDna(p); }
      if (!mapa[k]) { mapa[k] = { k: k, v: 0, n: 0, z: 0 }; g.push(mapa[k]); }
      mapa[k].v += d.navstevnici; mapa[k].n += d.navstevy; mapa[k].z += d.zobrazenia;
    });
    var max = Math.max.apply(null, g.map(function (x) { return x.z; }).concat([4]));
    var krok = Math.pow(10, Math.floor(Math.log10(max))), mx = Math.ceil(max / krok) * krok;
    if (mx / krok > 5) krok *= 2; else if (mx / krok <= 2) krok /= 2;
    var mriezka = '';
    for (var y = 0; y <= mx; y += krok) mriezka += '<span style="bottom:' + (y / mx * 100) + '%"><i>' + cislo(y) + '</i></span>';
    function popis(x) {
      if (skup === 'mes') { var p = x.k.split('-'); return MES_SK[+p[1] - 1].slice(0, 3) + ' ' + p[0].slice(2); }
      var q = x.k.split('-'); return (+q[2]) + '. ' + (+q[1]) + '.';
    }
    var kazdy = Math.ceil(g.length / 12);
    return '<div class="panel nv-graf"><div class="nv-graf-hl"><h3>Návštevnosť ' + (skup === 'mes' ? 'po mesiacoch' : skup === 'tyz' ? 'po týždňoch' : 'po dňoch') + '</h3>' +
      '<p class="nv-leg"><span class="nv-l1"></span>Návštevníci <span class="nv-l2"></span>Zobrazenia stránok</p></div>' +
      '<div class="nv-plocha"><div class="nv-mriezka">' + mriezka + '</div><div class="nv-stlpce">' +
      g.map(function (x, i) {
        var t = (skup === 'den' ? denText(x.k) : skup === 'tyz' ? 'Týždeň od ' + denText(x.k) : popis(x)) +
          ' — návštevníci: ' + x.v + ', návštevy: ' + x.n + ', zobrazenia: ' + x.z;
        return '<div class="nv-st" title="' + esc(t) + '" tabindex="0" aria-label="' + esc(t) + '">' +
          '<span class="nv-z" style="height:' + (x.z / mx * 100) + '%"></span><span class="nv-v" style="height:' + (x.v / mx * 100) + '%"></span>' +
          (x.v ? '<em>' + x.v + '</em>' : '') +
          '<small' + (i % kazdy ? ' class="nv-skry"' : '') + '>' + popis(x) + '</small></div>';
      }).join('') + '</div></div></div>';
  }
  function sekciaNavstevnost() {
    var hl = '<div class="head"><div><h1>Návštevnosť webu</h1><p>Koľko ľudí bolo na jamy.sk, odkiaľ prišli a čo si pozerali. ' +
      'Bez cookies a bez ukladania IP adries — návštevníkov sa nepýtame na súhlas. Vaše návštevy po prihlásení do správy sa nepočítajú. Aby sa nepočítal ani mobil, na ktorom do správy nechodíte, otvorte na ňom raz jamy.sk/?nepocitat</p></div>' +
      '<button type="button" class="btn" data-nav-csv="1">Stiahnuť do Excelu (CSV)</button></div>';
    var ak = stav.navObd || '30';
    var ovl = '<div class="nv-obd" role="group" aria-label="Obdobie">' + OBDOBIA.map(function (o) {
      return '<button type="button" class="btn' + (o[0] === ak ? ' nv-akt' : '') + '" data-nav-obd="' + o[0] + '"' + (o[0] === ak ? ' aria-pressed="true"' : '') + '>' + o[1] + '</button>';
    }).join('') + '</div>';
    if (NAV === null) return hl + ovl + '<div class="bez">Načítavam…</div>';
    if (NAV.chyba) return hl + ovl + '<div class="bez">Štatistiku sa nepodarilo načítať: ' + esc(NAV.chyba) + '</div>';
    var t = NAV.teraz || { navstevnici: 0, navstevy: 0, zobrazenia: 0, odchody: 0, trvanie: 0, na_navstevu: 0 }, p = NAV.predtym || {};
    var obd = obdobie();
    var karty = [
      ['Návštevníci', cislo(t.navstevnici), zmena(t.navstevnici, p.navstevnici), 'Rôzni ľudia (každý deň sa počíta raz).'],
      ['Návštevy', cislo(t.navstevy), zmena(t.navstevy, p.navstevy), 'Jeden človek môže prísť viackrát.'],
      ['Zobrazenia stránok', cislo(t.zobrazenia), zmena(t.zobrazenia, p.zobrazenia), 'Koľko stránok si spolu otvorili.'],
      ['Stránok na návštevu', String(t.na_navstevu || 0).replace('.', ','), zmena(t.na_navstevu, p.na_navstevu), ''],
      ['Priemerná dĺžka návštevy', trvanie(t.trvanie), zmena(t.trvanie, p.trvanie), ''],
      ['Miera okamžitých odchodov', (t.odchody || 0) + ' %', zmena(t.odchody, p.odchody, true), 'Odišli po prvej stránke. Menej je lepšie.']
    ];
    var hlavicka = '<p class="nv-info"><span class="nv-live"></span>Práve na webe: <b>' + cislo(NAV.teraz_online) + '</b> · obdobie ' +
      datum(obd[0]) + (obd[0] !== obd[1] ? ' – ' + datum(obd[1]) : '') + ' · percentá porovnávajú s rovnako dlhým obdobím predtým</p>';
    var sumar = '<div class="nv-karty">' + karty.map(function (k) {
      return '<div class="panel nv-karta"><span>' + k[0] + '</span><b>' + k[1] + '</b>' + k[2] + (k[3] ? '<small>' + k[3] + '</small>' : '') + '</div>';
    }).join('') + '</div>';
    var krajiny = (NAV.krajiny || []).map(function (x) {
      return { k: nazovKrajiny(x.k), n: x.n, html: '<span class="nv-vl">' + vlajka(x.k) + '</span>' + esc(nazovKrajiny(x.k)) };
    });
    var zdroje = zluc(NAV.zdroje, nazovZdroja);
    var stranky = (NAV.stranky || []).map(function (x) { return { k: STRANKY_NAZVY[x.k] || x.k, n: x.n }; });
    var vstupne = (NAV.vstupne || []).map(function (x) { return { k: STRANKY_NAZVY[x.k] || x.k, n: x.n }; });
    var jazyky = (NAV.jazyky || []).map(function (x) { return { k: JAZYKY_NAZVY[x.k] || x.k, n: x.n }; });
    var kampane = NAV.kampane || [];
    var hod = [], hmax = 1;
    (NAV.hodiny || []).forEach(function (x) { hod[x.k] = x.n; if (x.n > hmax) hmax = x.n; });
    var hodiny = '<div class="panel nv-reb nv-hod"><h3>Kedy chodia<span>podľa hodiny dňa</span></h3><div class="nv-hod-g">' +
      Array.apply(null, Array(24)).map(function (_, h) {
        var n = hod[h] || 0;
        return '<div title="' + h + ':00 – ' + h + ':59 · ' + n + ' zobrazení"><span style="height:' + (n / hmax * 100) + '%"></span><small>' + (h % 3 ? '' : h) + '</small></div>';
      }).join('') + '</div></div>';
    return hl + ovl + hlavicka + sumar + grafDni(NAV.dni) +
      '<div class="nv-mriezka2">' +
      rebricek('Krajiny', krajiny, 'návštevníci') +
      rebricek('Odkiaľ prišli', zdroje, 'návštevy', 'Z ktorej stránky alebo aplikácie na web prišli.') +
      rebricek('Najčítanejšie stránky', stranky, 'zobrazenia') +
      rebricek('Kliknutia', NAV.udalosti || [], 'počet', 'Telefón, WhatsApp, navigácia a sociálne siete.') +
      rebricek('Zariadenia', NAV.zariadenia, 'návštevníci') +
      rebricek('Vstupné stránky', vstupne, 'návštevy', 'Na ktorej stránke návšteva začala.') +
      rebricek('Jazyk prehliadača', jazyky, 'návštevníci') +
      rebricek('Prehliadače', NAV.prehliadace, 'návštevníci') +
      rebricek('Operačné systémy', NAV.systemy, 'návštevníci') +
      (kampane.length ? rebricek('Kampane a odkazy', kampane, 'návštevy', 'Odkazy s označením utm_source alebo reklamy.') : '') +
      hodiny + '</div>';
  }
  function navCsv() {
    if (!NAV || !NAV.dni) return;
    var r = [['Dátum', 'Návštevníci', 'Návštevy', 'Zobrazenia stránok']].concat(NAV.dni.map(function (d) {
      return [datum(d.den), d.navstevnici, d.navstevy, d.zobrazenia];
    }));
    var o = obdobie(), csv = '\ufeff' + r.map(function (x) { return x.join(';'); }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'navstevnost-' + o[0] + '-' + o[1] + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- načítanie dát ---------- */
  function nacitajVsetko() {
    return Promise.all([
      api('/properties?select=*&order=sort_order.asc'),
      api('/property_images?select=*&order=sort_order.asc'),
      api('/property_panoramas?select=*&order=sort_order.asc'),
      api('/property_bookings?select=*&order=start_date.asc'),
      api('/profiles?select=*').catch(function () { return []; }),
      nacitajSaunu()
    ]).then(function (d) {
      OBJEKTY = d[0] || []; FOTKY = d[1] || []; PANORAMY = d[2] || [];
      REZERVACIE = d[3] || []; PROFILY = d[4] || [];
      kresli();
    });
  }

  function nacitajIcal() {
    return api('/property_ical_sources?property_id=eq.' + encodeURIComponent(stav.objekt) + '&select=*')
      .then(function (d) { ICAL = (d && d[0]) || null; })
      .catch(function () { ICAL = null; });
  }

  /* ---------- ukladanie ---------- */
  function ulozObjekt() {
    var o = obj(), zmeny = {};
    document.querySelectorAll('[data-pole]').forEach(function (el) {
      zmeny[el.dataset.pole] = el.type === 'number' ? (el.value === '' ? null : Number(el.value)) : el.value;
    });
    var textove = document.querySelectorAll('[data-text]');
    if (textove.length) {
      textove.forEach(function (el) {
        var k = el.dataset.text;
        var h = Object.assign({}, o[k] && typeof o[k] === 'object' ? o[k] : {});
        h[stav.jazyk] = el.value;
        zmeny[k] = h;
      });
    }
    var vyb = document.querySelectorAll('[data-vyb]');
    if (vyb.length) {
      zmeny.amenities = [].filter.call(vyb, function (el) { return el.checked; })
        .map(function (el) { return el.dataset.vyb; });
    }
    return api('/properties?id=eq.' + encodeURIComponent(o.id), { method: 'PATCH', telo: zmeny })
      .then(function (d) {
        if (d && d[0]) OBJEKTY = OBJEKTY.map(function (x) { return x.id === o.id ? d[0] : x; });
        hlas('Uložené. Zmena je hneď aj na webe.');
        kresli();
      })
      .catch(function (e) { hlas('Uložiť sa nepodarilo: ' + e.message, 6000); });
  }

  /* ---------- štart rozhrania ---------- */
  function ukazAdmin() {
    document.getElementById('prihlasenie').hidden = true;
    document.getElementById('rozhranie').hidden = false;
    document.getElementById('ucet').hidden = false;
    var mail = (SEDENIE && SEDENIE.user && SEDENIE.user.email) || '';
    document.getElementById('mojmail').textContent = mail;
    saunaZHashu();
    kresli();
    nacitajVsetko().catch(function (e) { hlas('Dáta sa nepodarilo načítať: ' + e.message, 6000); });
  }
  function ukazPrihlasenie() {
    document.getElementById('prihlasenie').hidden = false;
    document.getElementById('rozhranie').hidden = true;
    document.getElementById('ucet').hidden = true;
  }

  document.getElementById('formular').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = document.getElementById('prihlasit'), ch = document.getElementById('chyba');
    ch.hidden = true; b.disabled = true; b.textContent = 'Prihlasujem…';
    prihlas(document.getElementById('email').value.trim(), document.getElementById('heslo').value)
      .then(ukazAdmin)
      .catch(function (err) {
        ch.textContent = err.message === 'Invalid login credentials'
          ? 'Nesprávny e-mail alebo heslo.' : err.message;
        ch.hidden = false;
      })
      .then(function () { b.disabled = false; b.textContent = 'Prihlásiť sa'; });
  });

  document.getElementById('odhlasit').addEventListener('click', function () {
    ulozSedenie(null); location.reload();
  });

  /* ---------- kliknutia ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;

    if (b.dataset.sekcia) {
      stav.sekcia = b.dataset.sekcia; stav.objekt = null; kresli();
      if (stav.sekcia === 'sauna') nacitajSaunu().then(kresli);
      if (stav.sekcia === 'kniha') nacitajKnihu().then(kresli);
      if (stav.sekcia === 'navstevnost') { NAV = null; kresli(); nacitajNavstevnost().then(kresli); }
      return;
    }
    if (b.dataset.navObd) { stav.navObd = b.dataset.navObd; NAV = null; kresli(); nacitajNavstevnost().then(kresli); return; }
    if (b.dataset.navCsv) { navCsv(); return; }
    if (b.dataset.knihaMes) {
      var km = knihaMes(), nm2 = km[1] + +b.dataset.knihaMes, nr2 = km[0];
      if (nm2 < 0) { nm2 = 11; nr2--; } if (nm2 > 11) { nm2 = 0; nr2++; }
      stav.knihaMes = [nr2, nm2]; KNIHA = null; kresli(); nacitajKnihu().then(kresli); return;
    }
    if (b.dataset.knihaTlac) { tlacKnihu(); return; }
    if (b.dataset.knihaCsv) { csvKnihy(); return; }
    if (b.dataset.knihaHlasenie) {
      var rh = (KNIHA || []).filter(function (x) { return x.id === b.dataset.knihaHlasenie; })[0];
      if (rh) tlacHlasenie(rh); return;
    }
    if (b.dataset.knihaOver || b.dataset.knihaZmaz) {
      var zm = !!b.dataset.knihaZmaz, id = b.dataset.knihaOver || b.dataset.knihaZmaz;
      if (zm && !confirm('Naozaj vymazať túto registráciu? Údaje sa nedajú obnoviť.')) return;
      b.disabled = true;
      api('/kniha_ubytovanych?id=eq.' + encodeURIComponent(id), zm ? { method: 'DELETE' } : { method: 'PATCH', telo: { stav: 'overena' } })
        .then(function () { return nacitajKnihu(); }).then(function () { kresli(); hlas(zm ? 'Vymazané.' : 'Uložené.'); })
        .catch(function (err) { b.disabled = false; hlas('Nepodarilo sa: ' + err.message, 6000); });
      return;
    }
    if (b.dataset.saunaDen) {
      stav.saunaDen = b.dataset.saunaDen; stav.saunaMes = null;
      try { history.replaceState(null, '', '#sauna/' + stav.saunaDen); } catch (x) {}
      kresli(); return;
    }
    if (b.dataset.saunaMes) {
      var sp = stav.saunaMes || [+stav.saunaDen.slice(0, 4), +stav.saunaDen.slice(5, 7) - 1];
      var nm = sp[1] + +b.dataset.saunaMes, nr = sp[0];
      if (nm < 0) { nm = 11; nr--; } if (nm > 11) { nm = 0; nr++; }
      stav.saunaMes = [nr, nm]; kresli(); return;
    }
    if (b.dataset.saunaStav) {
      var cs = b.dataset.saunaStav.split('|');
      if (cs[1] === 'zrusena' && !confirm('Naozaj zrušiť túto rezerváciu?')) return;
      b.disabled = true;
      api('/sauna_rezervacie?id=eq.' + encodeURIComponent(cs[0]), {
        method: 'PATCH', telo: { stav: cs[1] }
      }).then(function () { return nacitajSaunu(); }).then(function () {
        kresli(); hlas(cs[1] === 'potvrdena' ? 'Potvrdené. Napíšte hosťovi cez WhatsApp.' : 'Uložené.');
      }).catch(function (err) { b.disabled = false; hlas('Nepodarilo sa: ' + err.message, 6000); });
      return;
    }
    if (b.dataset.saunaPlat) {
      var pz = b.dataset.saunaPlat.split('|'); b.disabled = true;
      api('/sauna_rezervacie?id=eq.' + encodeURIComponent(pz[0]), { method: 'PATCH', telo: { zaplatene: pz[1] === '1' } })
        .then(function () { return nacitajSaunu(); }).then(function () { kresli(); hlas('Uložené.'); })
        .catch(function (err) { b.disabled = false; hlas('Nepodarilo sa: ' + err.message, 6000); });
      return;
    }
    if (b.dataset.saunaBlok) {
      if (SAUNA.some(function (r) { return r.datum === b.dataset.saunaBlok && r.stav !== 'zrusena'; })) {
        hlas('V tento deň už je rezervácia — najprv ju zrušte, potom večer zablokujte.', 6000); return;
      }
      b.disabled = true;
      api('/sauna_rezervacie', {
        method: 'POST',
        telo: { datum: b.dataset.saunaBlok, od_hod: 17, do_hod: 22, osoby: 1, meno: 'Blokované správcom', telefon: '000000', stav: 'blokovane' }
      }).then(function () { return nacitajSaunu(); }).then(function () { kresli(); hlas('Večer je zablokovaný.'); })
        .catch(function (err) {
          b.disabled = false;
          hlas('Nepodarilo sa zablokovať' + (/overlap|obsaden|duplicate/i.test(err.message) ? ' — v ten deň už je rezervácia.' : ': ' + err.message), 6000);
        });
      return;
    }
    if (b.dataset.objekt) {
      stav.objekt = b.dataset.objekt; stav.zalozka = 'udaje'; stav.sekcia = 'objekty';
      kresli(); nacitajIcal(); return;
    }
    if (b.dataset.zalozka) {
      stav.zalozka = b.dataset.zalozka;
      if (stav.zalozka === 'kalendar') nacitajIcal().then(kresli); else kresli();
      return;
    }
    if (b.dataset.jazyk) { stav.jazyk = b.dataset.jazyk; kresli(); return; }

    if (b.dataset.posun) {
      var c = b.dataset.posun.split('|'), smer = Number(c[1]);
      var zoz = FOTKY.filter(function (x) { return x.property_id === stav.objekt; });
      var i = zoz.findIndex(function (x) { return x.id === c[0]; });
      var j = i + smer;
      if (i < 0 || j < 0 || j >= zoz.length) return;
      var a = zoz[i], d = zoz[j], sa = a.sort_order, sd = d.sort_order;
      if (sa === sd) { sa = i; sd = j; }
      Promise.all([
        api('/property_images?id=eq.' + a.id, { method: 'PATCH', telo: { sort_order: sd } }),
        api('/property_images?id=eq.' + d.id, { method: 'PATCH', telo: { sort_order: sa } })
      ]).then(function () { return api('/property_images?select=*&order=sort_order.asc'); })
        .then(function (f) { FOTKY = f || []; kresli(); })
        .catch(function (err) { hlas('Nepodarilo sa: ' + err.message, 6000); });
      return;
    }

    if (b.dataset.zmazfotku) {
      api('/property_images?id=eq.' + b.dataset.zmazfotku, { method: 'DELETE' })
        .then(function () {
          FOTKY = FOTKY.filter(function (x) { return x.id !== b.dataset.zmazfotku; });
          kresli(); hlas('Fotka zmazaná.');
        }).catch(function (err) { hlas('Nepodarilo sa zmazať: ' + err.message, 6000); });
      return;
    }

    if (b.dataset.zmazpano) {
      api('/property_panoramas?id=eq.' + b.dataset.zmazpano, { method: 'DELETE' })
        .then(function () {
          PANORAMY = PANORAMY.filter(function (x) { return x.id !== b.dataset.zmazpano; });
          kresli(); hlas('Prehliadka zmazaná.');
        }).catch(function (err) { hlas('Nepodarilo sa: ' + err.message, 6000); });
      return;
    }

    if (b.dataset.zmaztermin) {
      api('/property_bookings?id=eq.' + b.dataset.zmaztermin, { method: 'DELETE' })
        .then(function () {
          REZERVACIE = REZERVACIE.filter(function (x) { return x.id !== b.dataset.zmaztermin; });
          kresli(); hlas('Termín zmazaný.');
        }).catch(function (err) { hlas('Nepodarilo sa: ' + err.message, 6000); });
      return;
    }

    var a = b.dataset.akcia;
    if (a === 'spat') { stav.objekt = null; kresli(); return; }
    if (a === 'ulozit') { ulozObjekt(); return; }

    if (a === 'ulozIcal') {
      var url = document.getElementById('ical').value.trim();
      var telo = { property_id: stav.objekt, ical_url: url };
      var volanie = ICAL
        ? api('/property_ical_sources?id=eq.' + ICAL.id, { method: 'PATCH', telo: { ical_url: url } })
        : api('/property_ical_sources', { method: 'POST', telo: telo });
      volanie.then(function (d) {
        ICAL = (d && d[0]) || ICAL;
        hlas('Odkaz na kalendár uložený.');
      }).catch(function (err) { hlas('Nepodarilo sa uložiť: ' + err.message, 6000); });
      return;
    }

    if (a === 'pridajTermin') {
      var od = document.getElementById('od').value, dod = document.getElementById('do').value;
      if (!od || !dod) { hlas('Vyplňte oba dátumy.'); return; }
      if (dod <= od) { hlas('Deň odchodu musí byť neskôr ako deň príchodu.'); return; }
      api('/property_bookings', { method: 'POST', telo: {
        property_id: stav.objekt, start_date: od, end_date: dod,
        source: 'manual', note: document.getElementById('pozn').value.trim() || null } })
        .then(function (d) {
          if (d && d[0]) REZERVACIE = REZERVACIE.concat(d).sort(function (x, y) {
            return x.start_date < y.start_date ? -1 : 1;
          });
          kresli(); hlas('Termín pridaný. Na webe sa zobrazí ako obsadený.');
        }).catch(function (err) { hlas('Nepodarilo sa pridať: ' + err.message, 6000); });
      return;
    }
  });

  /* ---------- nahrávanie fotiek ---------- */
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'vyber') return;
    var subory = [].slice.call(e.target.files || []);
    if (!subory.length) return;
    var zoz = FOTKY.filter(function (x) { return x.property_id === stav.objekt; });
    var poradie = zoz.length ? Math.max.apply(null, zoz.map(function (x) { return x.sort_order || 0; })) : 0;
    hlas('Nahrávam ' + subory.length + ' fotiek…', 20000);
    var retaz = Promise.resolve();
    subory.forEach(function (s, i) {
      retaz = retaz.then(function () {
        var meno = Date.now() + '-' + i + '-' + s.name.replace(/[^A-Za-z0-9._-]/g, '_');
        return nahrajSubor(stav.objekt + '/' + meno, s).then(function (url) {
          return api('/property_images', { method: 'POST', telo: {
            property_id: stav.objekt, url: url, sort_order: poradie + i + 1 } });
        });
      });
    });
    retaz.then(function () { return api('/property_images?select=*&order=sort_order.asc'); })
      .then(function (f) { FOTKY = f || []; kresli(); hlas('Fotky nahraté.'); })
      .catch(function (err) { hlas('Nahrávanie zlyhalo: ' + err.message, 7000); });
  });

  /* ---------- začiatok ---------- */
  if (SEDENIE && SEDENIE.access_token) {
    if (platnyKluc(SEDENIE)) ukazAdmin();
    else obnovToken().then(ukazAdmin).catch(function (e) {
      if (e && e.neplatne) { ulozSedenie(null); ukazPrihlasenie(); }
      else { ukazAdmin(); hlas('Slabé pripojenie — ak sa nič nenačíta, obnovte stránku.', 6000); }
    });
  } else {
    ukazPrihlasenie();
  }
})();
