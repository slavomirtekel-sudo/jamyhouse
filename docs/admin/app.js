(function () {
  'use strict';

  var IK = {
    domy: '<path d="M3 21h18M5 21V8l7-5 7 5v13M10 21v-5h4v5"/>',
    ludia: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    kal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    ulozit: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    obr: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>'
  };
  function svg(k) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IK[k] + '</svg>';
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // ---- údaje prevzaté zo živej databázy jamy.sk ----
  var OBJEKTY = [
    { id: 'horska-chata', kat: 'Penzión', nazov: 'Jamy House Penzión', obr: 'o-penzion',
      kapacita: 17, izby: 5, kupelne: 5, plocha: 280, cena: 20, jednotka: 'osoba / noc',
      tel: '+421 911 392 233', adresa: 'Andreja Pavču 476, 027 32 Habovka',
      prichod: '14:00', odchod: '10:00', minNoci: 2,
      kratky: 'Novootvorený penzión v Habovke pri Roháčoch, hodnotený hosťami 9,8/10.',
      popis: 'Penzión Jamy House sa nachádza v Habovke pri potoku a relaxačnej zóne s výhľadom na západ slnka, kúsok od lyžiarskych svahov. Ponúka dvojlôžkové izby Deluxe aj možnosť prenajať si celý dom.',
      fotky: 73, panoramy: 4, podorysy: 3, kal: ['booking'], spravca: 'penzion' },
    { id: 'apartman-centrum', kat: 'Apartmán', nazov: 'Jamy House Apartmán', obr: 'o-apartman',
      kapacita: 10, izby: 3, kupelne: 2, plocha: 95, cena: 200, jednotka: 'objekt / noc',
      tel: '+421 907 218 788', adresa: 'Habovka', prichod: '15:00', odchod: '10:00', minNoci: 2,
      kratky: 'Priestranný apartmán s 3 spálňami v pokojnej časti Habovky, kúsok od sauny.',
      popis: 'Apartmán v novostavbe s modernou architektúrou a výhľadom na hory. Tri spálne, dve kúpeľne, záhrada s terasou a susediaca fínska sauna.',
      fotky: 32, panoramy: 2, podorysy: 0, kal: ['booking', 'airbnb'], spravca: 'owner' },
    { id: 'penzion-jazero', kat: 'Chalupa', nazov: 'Chalupa GABO', obr: 'o-chalupa',
      kapacita: 15, izby: 6, kupelne: 4, plocha: 300, cena: 250, jednotka: 'objekt / noc',
      tel: '+421 905 514 718', adresa: 'Habovka', prichod: '15:00', odchod: '10:00', minNoci: 2,
      kratky: 'Veľká horská chalupa pre rodiny a skupiny v Habovke pri Roháčoch.',
      popis: 'Samostatný objekt. V podkroví dva rodinné apartmány, na prízemí dve trojlôžkové izby, jedáleň a kuchyňa. Na pozemku sauna, altánok a športová miestnosť.',
      fotky: 34, panoramy: 0, podorysy: 0, kal: ['booking'], spravca: 'gabo' },
    { id: 'chalupa-vinohrady', kat: 'Domček', nazov: 'Domček Gabko', obr: 'o-domcek',
      kapacita: 6, izby: 2, kupelne: 1, plocha: 80, cena: 100, jednotka: 'objekt / noc',
      tel: '+421 905 514 718', adresa: 'Habovka', prichod: '15:00', odchod: '10:00', minNoci: 2,
      kratky: 'Malá samostatná chatka pre menšie skupiny, na pozemku Chalupy GABO.',
      popis: 'V podkroví lôžka 3 + 2, na prízemí izba s televízorom, kuchynka a sociálne zariadenie. Balkón s výhľadom, spoločná sauna a altánok.',
      fotky: 36, panoramy: 0, podorysy: 0, kal: [], spravca: 'gabo' },
    { id: 'restauracia', kat: 'Reštaurácia', nazov: 'Jamy House Reštaurácia', obr: null,
      kapacita: 30, izby: 0, kupelne: 0, plocha: 80, cena: 0, jednotka: '',
      tel: '+421 907 218 788', adresa: 'Andreja Pavču 476, Habovka', prichod: '', odchod: '', minNoci: 0,
      kratky: 'Reštaurácia s domácou kuchyňou v srdci Jamy House.',
      popis: 'Moderná reštaurácia s industriálnym dizajnom. Tradičné aj moderné jedlá z lokálnych surovín, priestor na oslavy a firemné akcie.',
      fotky: 0, panoramy: 0, podorysy: 0, kal: [], spravca: 'owner' },
    { id: 'wellness', kat: 'Wellness', nazov: 'Jamy House Wellness', obr: 'o-wellness',
      kapacita: 8, izby: 0, kupelne: 0, plocha: 40, cena: 0, jednotka: '',
      tel: '+421 907 218 788', adresa: 'Habovka', prichod: '', odchod: '', minNoci: 0,
      kratky: 'Sauna a relaxačná zóna v drevenom zrube Jamy House.',
      popis: 'Wellness zóna v tradičnom drevenom zrube s fínskou saunou, oddychovou miestnosťou a vonkajším posedením. K dispozícii celoročne.',
      fotky: 1, panoramy: 0, podorysy: 0, kal: [], spravca: 'owner' },
    { id: 'altanok', kat: 'Párty priestor', nazov: 'Záhradný altánok', obr: 'o-altanok',
      kapacita: 15, izby: 0, kupelne: 0, plocha: 30, cena: 0, jednotka: '',
      tel: '+421 905 514 718', adresa: 'Habovka', prichod: '', odchod: '', minNoci: 0,
      kratky: 'Krytý záhradný altánok s krbom pre oslavy a spoločenské akcie.',
      popis: 'Altánok v lesíku medzi dvoma riekami. Krb, stôl pre pätnástich a prípojka 230 V. Vedľa športová miestnosť so stolným tenisom.',
      fotky: 7, panoramy: 0, podorysy: 0, kal: [], spravca: 'gabo' }
  ];

  var UZIVATELIA = [
    { id: 'owner', meno: 'Vlastník', popis: 'Vidí a spravuje všetkých sedem objektov, pridáva správcov.', rola: 'Vlastník', objekty: 'vsetky' },
    { id: 'penzion', meno: 'Správca penziónu', popis: 'Stará sa o Jamy House Penzión.', rola: 'Správca', objekty: ['horska-chata'] },
    { id: 'gabo', meno: 'Správca objektov Gabo', popis: 'Stará sa o Chalupu GABO, Domček Gabko a altánok.', rola: 'Správca', objekty: ['penzion-jazero', 'chalupa-vinohrady', 'altanok'] }
  ];

  var VYBAVENIE = ['WiFi', 'Parkovanie', 'Kuchyňa', 'Krb', 'Sauna', 'Práčka', 'Terasa',
    'Záhrada', 'Televízor', 'Umývačka riadu', 'Balkón', 'Detská postieľka',
    'Domáce zvieratá po dohode', 'Bezbariérový prístup', 'Gril', 'Nabíjačka elektromobilu'];

  var TERMINY = [
    { od: '22. 12. 2026', do: '6. 1. 2027', zdroj: 'Booking.com', pozn: '' },
    { od: '7. 2. 2027', do: '14. 2. 2027', zdroj: 'Ručne', pozn: 'Jarné prázdniny — rodina' },
    { od: '28. 3. 2027', do: '2. 4. 2027', zdroj: 'Booking.com', pozn: '' }
  ];

  var stav = { rola: 'owner', sekcia: 'objekty', objekt: null, zalozka: 'udaje', jazyk: 'sk', zmenene: false };
  var ulozene = {};
  try { ulozene = JSON.parse(localStorage.getItem('jamy-admin') || '{}'); } catch (e) { ulozene = {}; }
  function uloz() { try { localStorage.setItem('jamy-admin', JSON.stringify(ulozene)); } catch (e) {} }

  var casovac;
  function hlas(t) {
    var el = document.getElementById('hlas');
    el.textContent = t; el.hidden = false;
    clearTimeout(casovac);
    casovac = setTimeout(function () { el.hidden = true; }, 2400);
  }

  function mojeObjekty() {
    if (stav.rola === 'owner') return OBJEKTY;
    var u = UZIVATELIA.filter(function (x) { return x.id === stav.rola; })[0];
    if (!u || u.objekty === 'vsetky') return OBJEKTY;
    return OBJEKTY.filter(function (o) { return u.objekty.indexOf(o.id) >= 0; });
  }
  function jeVlastnik() { return stav.rola === 'owner'; }

  // ---------- bočné menu ----------
  function kresliMenu() {
    var polozky = [
      { id: 'objekty', nazov: 'Objekty', ik: 'domy', pre: 'vsetci' },
      { id: 'kalendar', nazov: 'Obsadenosť', ik: 'kal', pre: 'vsetci' },
      { id: 'uzivatelia', nazov: 'Správcovia', ik: 'ludia', pre: 'vlastnik' }
    ];
    document.getElementById('menu').innerHTML = polozky.map(function (p) {
      var zamknute = p.pre === 'vlastnik' && !jeVlastnik();
      return '<button type="button" data-sekcia="' + p.id + '"' +
        (stav.sekcia === p.id ? ' aria-current="true"' : '') +
        (zamknute ? ' disabled' : '') + '>' + svg(p.ik) + esc(p.nazov) +
        (zamknute ? '<span class="zamok">len vlastník</span>' : '') + '</button>';
    }).join('');
  }

  // ---------- zoznam objektov ----------
  function stavKalendara(o) {
    if (!o.kal.length) return '<span class="chip no">Kalendár nenapojený</span>';
    return o.kal.map(function (k) {
      return '<span class="chip ok">' + (k === 'booking' ? 'Booking.com' : 'Airbnb') + '</span>';
    }).join('');
  }
  function zoznamObjektov() {
    var zoz = mojeObjekty();
    var uvod = jeVlastnik()
      ? 'Všetkých sedem objektov. Kliknutím na objekt ho otvoríte.'
      : 'Vidíte len objekty, ktoré spravujete. Ostatné sú skryté.';
    return '<div class="head"><div><h1>Objekty</h1><p>' + uvod + '</p></div>' +
      (jeVlastnik() ? '<button class="btn prim" data-akcia="novy">' + svg('plus') + 'Nový objekt</button>' : '') +
      '</div><div class="objs">' + zoz.map(function (o) {
        var th = o.obr
          ? '<div class="th"><img src="img/' + o.obr + '.jpg" alt="" loading="lazy" decoding="async"></div>'
          : '<div class="th prazdne">Bez fotografie</div>';
        var cisla = [];
        if (o.kapacita) cisla.push(o.kapacita + ' osôb');
        if (o.izby) cisla.push(o.izby + ' izieb');
        if (o.plocha) cisla.push(o.plocha + ' m²');
        return '<article class="obj">' + th + '<div class="in">' +
          '<p class="kat">' + esc(o.kat) + '</p>' +
          '<h3><button type="button" data-objekt="' + o.id + '">' + esc(o.nazov) + '</button></h3>' +
          '<p class="cisla">' + cisla.map(esc).join('<span>·</span>') + '</p>' +
          '<div class="stav">' +
            (o.fotky ? '<span class="chip ne">' + o.fotky + ' fotiek</span>'
                     : '<span class="chip wa">Chýbajú fotky</span>') +
            (o.podorysy ? '<span class="chip ne">' + o.podorysy + ' pôdorysy</span>' : '') +
            stavKalendara(o) +
          '</div></div></article>';
      }).join('') + '</div>';
  }

  // ---------- detail objektu ----------
  function kluc(o, pole) { return o.id + '.' + pole; }
  function hodnota(o, pole) {
    var k = kluc(o, pole);
    return Object.prototype.hasOwnProperty.call(ulozene, k) ? ulozene[k] : o[pole];
  }
  function pole(o, popis, polePole, typ, pripona) {
    return '<div class="pole"><label for="f-' + polePole + '">' + esc(popis) + '</label>' +
      '<input id="f-' + polePole + '" type="' + typ + '" value="' + esc(hodnota(o, polePole)) + '" data-pole="' + polePole + '">' +
      (pripona ? '<span class="hint">' + esc(pripona) + '</span>' : '') + '</div>';
  }

  function zalozkaUdaje(o) {
    var ubytovanie = o.izby > 0 || o.kapacita > 8;
    return '<p class="sekcia-nadpis">Základné údaje</p><div class="polia">' +
      pole(o, 'Kapacita (osôb)', 'kapacita', 'number') +
      (ubytovanie ? pole(o, 'Izby', 'izby', 'number') : '') +
      (ubytovanie ? pole(o, 'Kúpeľne', 'kupelne', 'number', 'nové pole') : '') +
      pole(o, 'Rozloha (m²)', 'plocha', 'number') +
      '</div><div class="deliac"></div>' +
      '<p class="sekcia-nadpis">Cena a podmienky</p><div class="polia">' +
      pole(o, 'Cena od (€)', 'cena', 'number') +
      '<div class="pole"><label for="f-jedn">Za čo</label><select id="f-jedn">' +
        '<option' + (o.jednutka === 'osoba / noc' ? '' : '') + '>osoba / noc</option><option>objekt / noc</option>' +
        '<option>neuvádzať cenu</option></select><span class="hint">nové pole</span></div>' +
      (ubytovanie ? pole(o, 'Minimálne nocí', 'minNoci', 'number', 'nové pole') : '') +
      (ubytovanie ? pole(o, 'Príchod od', 'prichod', 'text', 'nové pole') : '') +
      (ubytovanie ? pole(o, 'Odchod do', 'odchod', 'text', 'nové pole') : '') +
      '</div><div class="deliac"></div>' +
      '<p class="sekcia-nadpis">Kontakt a adresa</p><div class="polia">' +
      pole(o, 'Telefón', 'tel', 'text') +
      pole(o, 'Adresa objektu', 'adresa', 'text', 'nové pole') +
      '</div>';
  }

  var JAZYKY = [['sk', 'Slovensky'], ['pl', 'Po poľsky'], ['en', 'Po anglicky']];
  function zalozkaTexty(o) {
    return '<div class="jaz">' + JAZYKY.map(function (j) {
        return '<button type="button" data-jazyk="' + j[0] + '" aria-pressed="' + (stav.jazyk === j[0] ? 'true' : 'false') + '">' + j[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="polia" style="grid-template-columns:1fr">' +
      '<div class="pole"><label for="t-nazov">Názov objektu</label>' +
        '<input id="t-nazov" type="text" value="' + esc(stav.jazyk === 'sk' ? o.nazov : '') + '"' +
        (stav.jazyk === 'sk' ? '' : ' placeholder="Preklad zatiaľ nie je vyplnený"') + '></div>' +
      '<div class="pole"><label for="t-kat">Typ / kategória</label>' +
        '<input id="t-kat" type="text" value="' + esc(stav.jazyk === 'sk' ? o.kat : '') + '"' +
        (stav.jazyk === 'sk' ? '' : ' placeholder="Preklad zatiaľ nie je vyplnený"') + '></div>' +
      '<div class="pole"><label for="t-kratky">Krátky popis — zobrazí sa na karte</label>' +
        '<textarea id="t-kratky" rows="2"' + (stav.jazyk === 'sk' ? '' : ' placeholder="Preklad zatiaľ nie je vyplnený"') + '>' +
        esc(stav.jazyk === 'sk' ? o.kratky : '') + '</textarea></div>' +
      '<div class="pole"><label for="t-popis">Celý popis — na podstránke objektu</label>' +
        '<textarea id="t-popis" rows="7"' + (stav.jazyk === 'sk' ? '' : ' placeholder="Preklad zatiaľ nie je vyplnený"') + '>' +
        esc(stav.jazyk === 'sk' ? o.popis : '') + '</textarea></div></div>';
  }

  function zalozkaFotky(o) {
    if (!o.fotky) {
      return '<div class="bez">Tento objekt zatiaľ nemá žiadnu fotografiu. Hostia uvidia len názov a popis.</div>' +
        '<div class="fotky" style="margin-top:1rem"><button class="nahraj" type="button" data-akcia="nahraj">' +
        svg('obr') + 'Nahrať fotky</button></div>';
    }
    var n = Math.min(o.fotky, 8), html = '';
    for (var i = 1; i <= n; i++) {
      html += '<div class="fot"><img src="img/f-' + i + '.jpg" alt="Fotografia ' + i + '" loading="lazy" decoding="async">' +
        (i === 1 ? '<span class="hl">Hlavná</span>' : '') +
        '<div class="nastroje"><button type="button" data-akcia="hore">← Posunúť</button>' +
        (i === 1 ? '' : '<button type="button" data-akcia="hlavna">Hlavná</button>') +
        '<button type="button" data-akcia="zmazat">Zmazať</button></div></div>';
    }
    html += '<button class="nahraj" type="button" data-akcia="nahraj">' + svg('plus') + 'Pridať fotky</button>';
    return '<p class="sekcia-nadpis">Fotogaléria — ' + o.fotky + ' fotiek</p>' +
      '<div class="fotky">' + html + '</div>' +
      (o.fotky > 8 ? '<p class="hint" style="margin-top:.8rem;color:var(--ink-3);font-size:.8rem">Zobrazených prvých 8 z ' + o.fotky + '. Poradie meníte ťahaním, prvá fotka je tá na karte objektu.</p>' : '');
  }

  var PODLAZIA = ['Prízemie', '1. poschodie', '2. poschodie — podkrovie'];
  function zalozkaPodorysy(o) {
    var html = '';
    if (o.podorysy) {
      for (var i = 1; i <= o.podorysy; i++) {
        html += '<div class="pd"><div class="obr"><img src="img/pd-' + i + '.jpg" alt="Pôdorys — ' + esc(PODLAZIA[i - 1]) + '" loading="lazy" decoding="async"></div>' +
          '<div class="popis"><span>' + esc(PODLAZIA[i - 1]) + '</span>' +
          '<button type="button" data-akcia="zmazat">Zmazať</button></div></div>';
      }
    }
    html += '<button class="nahraj" type="button" data-akcia="nahraj">' + svg('plus') + 'Pridať pôdorys</button>';
    return '<p class="sekcia-nadpis">Pôdorysy podlaží</p>' +
      '<p style="margin:0 0 1rem;color:var(--ink-2);font-size:.88rem">Na stránke objektu je dnes nápis „Pôdorys — čoskoro". Tu by sa pôdorysy nahrali a hneď by sa zobrazili hosťom.</p>' +
      '<div class="pdor">' + html + '</div>';
  }

  function zalozkaKalendar(o) {
    var zdroje = '';
    if (o.kal.indexOf('booking') >= 0) {
      zdroje += '<div class="zdroj"><span class="nm">Booking.com</span>' +
        '<span class="url">https://admin.booking.com/hotel/.../ics/...</span>' +
        '<span class="syn">naposledy pred 12 min</span>' +
        '<button class="btn" type="button" data-akcia="odpojit">Odpojiť</button></div>';
    }
    if (o.kal.indexOf('airbnb') >= 0) {
      zdroje += '<div class="zdroj"><span class="nm">Airbnb</span>' +
        '<span class="url">https://www.airbnb.com/calendar/ical/...</span>' +
        '<span class="syn">naposledy pred 12 min</span>' +
        '<button class="btn" type="button" data-akcia="odpojit">Odpojiť</button></div>';
    }
    if (!zdroje) zdroje = '<div class="bez">Žiadny kalendár nie je napojený. Obsadené termíny treba zadávať ručne.</div>';

    var riadky = o.kal.length ? TERMINY : TERMINY.slice(1, 2);
    return '<p class="sekcia-nadpis">Napojené kalendáre <span class="tabs"><span class="novy">viac zdrojov je nové</span></span></p>' +
      '<div class="zdroje">' + zdroje + '</div>' +
      '<div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1.5rem">' +
      '<button class="btn" type="button" data-akcia="pridat-kal">' + svg('plus') + 'Napojiť Booking.com</button>' +
      '<button class="btn" type="button" data-akcia="pridat-kal">' + svg('plus') + 'Napojiť Airbnb</button>' +
      '<button class="btn" type="button" data-akcia="pridat-kal">' + svg('plus') + 'Iný kalendár (.ics)</button></div>' +
      '<div class="deliac"></div>' +
      '<p class="sekcia-nadpis">Obsadené termíny</p><div class="obal"><table class="tab-t">' +
      '<thead><tr><th>Od</th><th>Do</th><th>Zdroj</th><th>Poznámka</th><th></th></tr></thead><tbody>' +
      riadky.map(function (t) {
        return '<tr><td>' + esc(t.od) + '</td><td>' + esc(t.do) + '</td>' +
          '<td><span class="chip ' + (t.zdroj === 'Ručne' ? 'ne' : 'ok') + '">' + esc(t.zdroj) + '</span></td>' +
          '<td>' + (t.pozn ? esc(t.pozn) : '<span style="color:var(--ink-3)">—</span>') + '</td>' +
          '<td style="text-align:right">' + (t.zdroj === 'Ručne'
            ? '<button class="btn" type="button" data-akcia="zmazat-termin">Zmazať</button>'
            : '<span style="color:var(--ink-3);font-size:.78rem">ťahá sa automaticky</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div style="margin-top:1rem"><button class="btn" type="button" data-akcia="rucny-termin">' + svg('plus') + 'Označiť termín ako obsadený</button></div>';
  }

  function zalozkaVybavenie(o) {
    var mam = { 'WiFi': 1, 'Parkovanie': 1, 'Kuchyňa': 1, 'Krb': 1, 'Sauna': 1, 'Práčka': 1, 'Terasa': 1 };
    return '<p class="sekcia-nadpis">Vybavenie objektu</p>' +
      '<p style="margin:0 0 1rem;color:var(--ink-2);font-size:.88rem">Zaškrtnuté položky sa zobrazia ako štítky na stránke objektu.</p>' +
      '<div class="vyb">' + VYBAVENIE.map(function (v, i) {
        return '<label><input type="checkbox" id="v-' + i + '"' + (mam[v] ? ' checked' : '') + '>' + esc(v) + '</label>';
      }).join('') + '</div>';
  }

  var ZALOZKY = [
    ['udaje', 'Údaje', 0], ['texty', 'Texty a preklady', 0], ['fotky', 'Fotky', 0],
    ['podorysy', 'Pôdorysy', 1], ['kalendar', 'Kalendár', 0], ['vybavenie', 'Vybavenie', 0]
  ];
  function detailObjektu() {
    var o = OBJEKTY.filter(function (x) { return x.id === stav.objekt; })[0];
    if (!o) { stav.sekcia = 'objekty'; return zoznamObjektov(); }
    var telo =
      stav.zalozka === 'texty' ? zalozkaTexty(o) :
      stav.zalozka === 'fotky' ? zalozkaFotky(o) :
      stav.zalozka === 'podorysy' ? zalozkaPodorysy(o) :
      stav.zalozka === 'kalendar' ? zalozkaKalendar(o) :
      stav.zalozka === 'vybavenie' ? zalozkaVybavenie(o) : zalozkaUdaje(o);

    return '<div class="head"><div>' +
      '<button class="btn" type="button" data-akcia="spat" style="margin-bottom:.7rem">← Späť na objekty</button>' +
      '<h1>' + esc(o.nazov) + '</h1><p>' + esc(o.kat) + ' · ' + esc(o.id) + '</p></div>' +
      '<div style="display:flex;gap:.5rem;flex-wrap:wrap">' +
      (jeVlastnik()
        ? '<button class="btn nebezp" type="button" data-akcia="zmazat-objekt">Zmazať objekt</button>'
        : '<button class="btn" type="button" disabled title="Mazať objekty môže len vlastník">Zmazať objekt</button>') +
      '<button class="btn prim" type="button" data-akcia="ulozit">' + svg('ulozit') + 'Uložiť zmeny</button></div></div>' +
      '<div class="panel"><div class="tabs" role="tablist">' + ZALOZKY.map(function (z) {
        return '<button type="button" role="tab" data-zalozka="' + z[0] + '" aria-selected="' +
          (stav.zalozka === z[0] ? 'true' : 'false') + '">' + esc(z[1]) +
          (z[2] ? '<span class="novy">nové</span>' : '') + '</button>';
      }).join('') + '</div><div class="pad">' + telo + '</div></div>';
  }

  // ---------- správcovia ----------
  function sekciaUzivatelia() {
    if (!jeVlastnik()) {
      return '<div class="head"><div><h1>Správcovia</h1></div></div>' +
        '<div class="bez">Správcov pridáva a priraďuje len vlastník. Vy máte prístup k svojim objektom.</div>';
    }
    return '<div class="head"><div><h1>Správcovia</h1>' +
      '<p>Každému správcovi určíte, ktoré objekty smie meniť. Ostatné neuvidí.</p></div>' +
      '<button class="btn prim" type="button" data-akcia="pozvat">' + svg('plus') + 'Pozvať správcu</button></div>' +
      '<div class="usr">' + UZIVATELIA.map(function (u) {
        var vsetky = u.objekty === 'vsetky';
        return '<div class="u"><div><p class="meno">' + esc(u.meno) + '</p>' +
          '<p class="rola">' + esc(u.rola) + ' · ' + esc(u.popis) + '</p></div>' +
          '<div style="display:flex;gap:.4rem;flex-wrap:wrap;justify-content:flex-end">' +
          (vsetky
            ? '<span class="chip ok">Plný prístup</span>'
            : '<button class="btn" type="button" data-akcia="odobrat">Odobrať prístup</button>') +
          '</div>' +
          '<div class="objekty"><span class="lb">Smie meniť:</span>' +
          (vsetky
            ? '<span class="chip ok">Všetkých 7 objektov</span>'
            : OBJEKTY.map(function (o) {
                var ma = u.objekty.indexOf(o.id) >= 0;
                return '<button class="prir" type="button" aria-pressed="' + (ma ? 'true' : 'false') +
                  '" data-prir="' + u.id + '|' + o.id + '">' + esc(o.nazov) + '</button>';
              }).join('')) +
          '</div></div>';
      }).join('') + '</div>' +
      '<p style="margin-top:1.2rem;color:var(--ink-3);font-size:.84rem">' +
      'Dnes v admine takéto priradenie neexistuje — každý prihlásený vidí a mení všetkých sedem objektov.</p>';
  }

  // ---------- obsadenosť naprieč objektmi ----------
  function sekciaKalendar() {
    var zoz = mojeObjekty();
    return '<div class="head"><div><h1>Obsadenosť</h1>' +
      '<p>Prehľad cez všetky objekty, ktoré spravujete — na jednom mieste.</p></div></div>' +
      '<div class="panel"><div class="pad"><div class="obal"><table class="tab-t">' +
      '<thead><tr><th>Objekt</th><th>Kalendár</th><th>Obsadených termínov</th><th>Najbližší</th></tr></thead><tbody>' +
      zoz.map(function (o) {
        var ma = o.kal.length;
        return '<tr><td>' + esc(o.nazov) + '</td>' +
          '<td>' + (ma ? stavKalendara(o) : '<span class="chip no">Nenapojený</span>') + '</td>' +
          '<td>' + (ma ? '3' : '0') + '</td>' +
          '<td>' + (ma ? '22. 12. 2026 – 6. 1. 2027' : '<span style="color:var(--ink-3)">—</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p style="margin:1.2rem 0 0;color:var(--ink-3);font-size:.84rem">' +
      'Takýto súhrn dnes v admine nie je — obsadenosť sa pozerá v každom objekte zvlášť.</p>' +
      '</div></div>';
  }

  // ---------- vykreslenie ----------
  function kresli() {
    kresliMenu();
    var html =
      stav.sekcia === 'uzivatelia' ? sekciaUzivatelia() :
      stav.sekcia === 'kalendar' ? sekciaKalendar() :
      stav.objekt ? detailObjektu() : zoznamObjektov();
    document.getElementById('plocha').innerHTML = html;
  }

  // ---------- ovládanie ----------
  document.getElementById('rola').addEventListener('change', function (e) {
    stav.rola = e.target.value;
    stav.objekt = null;
    if (stav.sekcia === 'uzivatelia' && !jeVlastnik()) stav.sekcia = 'objekty';
    kresli();
    hlas(jeVlastnik() ? 'Prepnuté na vlastníka — vidíte všetkých 7 objektov'
                      : 'Prepnuté na správcu — vidíte len svoje objekty');
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;

    if (b.dataset.sekcia) { stav.sekcia = b.dataset.sekcia; stav.objekt = null; kresli(); return; }
    if (b.dataset.objekt) { stav.objekt = b.dataset.objekt; stav.zalozka = 'udaje'; stav.sekcia = 'objekty'; kresli(); return; }
    if (b.dataset.zalozka) { stav.zalozka = b.dataset.zalozka; kresli(); return; }
    if (b.dataset.jazyk) { stav.jazyk = b.dataset.jazyk; kresli(); return; }

    if (b.dataset.prir) {
      var c = b.dataset.prir.split('|');
      var u = UZIVATELIA.filter(function (x) { return x.id === c[0]; })[0];
      if (!u || u.objekty === 'vsetky') return;
      var i = u.objekty.indexOf(c[1]);
      if (i >= 0) u.objekty.splice(i, 1); else u.objekty.push(c[1]);
      kresli();
      hlas(i >= 0 ? 'Prístup odobratý' : 'Prístup pridelený');
      return;
    }

    var a = b.dataset.akcia;
    if (!a) return;
    if (a === 'spat') { stav.objekt = null; kresli(); return; }
    if (a === 'ulozit') {
      var polia = document.querySelectorAll('[data-pole]');
      var o = OBJEKTY.filter(function (x) { return x.id === stav.objekt; })[0];
      for (var i2 = 0; i2 < polia.length; i2++) {
        var v = polia[i2].value;
        ulozene[kluc(o, polia[i2].dataset.pole)] = polia[i2].type === 'number' ? Number(v) : v;
      }
      uloz();
      hlas('Uložené — v ukážke len vo vašom prehliadači');
      return;
    }
    var spravy = {
      'novy': 'V ostrej verzii by sa založil nový objekt',
      'nahraj': 'Tu by sa otvoril výber súborov z telefónu alebo počítača',
      'hore': 'Fotka by sa posunula v poradí',
      'hlavna': 'Fotka by sa stala hlavnou — zobrazí sa na karte objektu',
      'zmazat': 'Položka by sa zmazala',
      'zmazat-objekt': 'Objekt by sa zmazal — vyžiadalo by si potvrdenie',
      'zmazat-termin': 'Ručne zadaný termín by sa zmazal',
      'pridat-kal': 'Tu by sa vložil odkaz na export kalendára (.ics)',
      'rucny-termin': 'Otvorilo by sa zadanie termínu a poznámky',
      'odpojit': 'Kalendár by sa odpojil, termíny z neho zmiznú',
      'pozvat': 'Správcovi by prišla pozvánka e-mailom',
      'odobrat': 'Správca by stratil prístup ku všetkým objektom'
    };
    if (spravy[a]) hlas(spravy[a]);
  });

  kresli();
})();
