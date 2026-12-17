/* Náhľad jamy.sk v Claude — úpravy pravým tlačidlom.
   Ľavé tlačidlo = normálne prezeranie a preklikávanie stránok.
   Pravé tlačidlo = menu: upraviť text, vymeniť fotku, zmeniť odkaz, napísať čo zmeniť.
   Zmena sa ukáže hneď a pošle sa Claudovi, ktorý ju zapíše na www.jamy.sk. */
(function () {
  'use strict';

  /* ---------- 1. sledovanie poslucháčov stránky (aby sa pri prechode nezdvojovali) ---------- */
  var zaznam = [], vlastne = false;
  [document, window].forEach(function (ciel) {
    var add = ciel.addEventListener;
    ciel.addEventListener = function (typ, fn, opt) {
      if (!vlastne) zaznam.push([ciel, typ, fn, opt]);
      return add.call(this, typ, fn, opt);
    };
  });
  function nase(fn) { vlastne = true; try { fn(); } finally { vlastne = false; } }

  var STRANKY = ['index.html', 'penzion.html', 'apartman.html', 'chalupa-gabo.html', 'domcek-gabko.html',
                 'restauracia.html', 'wellness.html', 'altanok.html'];
  var aktualna = 'index.html';

  /* ---------- 2. vzhľad menu a lišty ---------- */
  var css = document.createElement('style');
  css.setAttribute('data-pk', '');
  css.textContent =
    '.pk-menu{position:fixed;z-index:2147483001;min-width:230px;background:#fff;color:#1d1712;border-radius:12px;' +
    'box-shadow:0 12px 40px rgba(0,0,0,.28);padding:6px;font:500 15px/1.3 system-ui,sans-serif}' +
    '.pk-menu button{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:none;border:0;' +
    'padding:11px 12px;border-radius:8px;font:inherit;color:inherit;cursor:pointer;min-height:44px}' +
    '.pk-menu button:hover,.pk-menu button:focus-visible{background:#f3ece2;outline:none}' +
    '.pk-menu .pk-i{width:22px;text-align:center;font-size:17px}' +
    '.pk-menu hr{border:0;border-top:1px solid #eee;margin:4px 6px}' +
    '.pk-bar{position:fixed;z-index:2147483001;display:flex;gap:8px;background:#1d1712;padding:6px;border-radius:999px;' +
    'box-shadow:0 8px 26px rgba(0,0,0,.3)}' +
    '.pk-bar button{font:600 14px/1 system-ui,sans-serif;border:0;border-radius:999px;padding:10px 16px;cursor:pointer;min-height:40px}' +
    '.pk-ok{background:#8A6A3B;color:#fff}.pk-no{background:#3a302a;color:#eee}' +
    '.pk-edit{outline:3px solid #8A6A3B!important;outline-offset:3px!important;background:rgba(138,106,59,.08)!important;cursor:text!important}' +
    '.pk-hl{outline:3px solid #8A6A3B!important;outline-offset:2px!important}' +
    '.pk-nova{outline:2px dashed #8A6A3B!important;outline-offset:3px!important}' +
    '.pk-tip{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483002;background:#1d1712;color:#fff;' +
    'padding:11px 18px;border-radius:999px;font:500 14px/1.35 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3);' +
    'max-width:calc(100% - 32px);text-align:center;transition:opacity .4s}' +
    '.pk-tip.pk-skry{opacity:0;pointer-events:none}' +
    '.pk-dlg{position:fixed;inset:0;z-index:2147483003;display:grid;place-items:center;background:rgba(20,15,10,.45);padding:16px}' +
    '.pk-dlg form{background:#fff;color:#1d1712;border-radius:14px;padding:20px;width:min(520px,100%);display:grid;gap:12px;' +
    'font:500 15px/1.4 system-ui,sans-serif;box-shadow:0 16px 50px rgba(0,0,0,.3)}' +
    '.pk-dlg b{font-size:17px}.pk-dlg small{color:#6b5d50}' +
    '.pk-dlg input,.pk-dlg textarea{font:16px/1.4 system-ui,sans-serif;padding:10px 12px;border:1px solid #cdbfae;border-radius:8px;width:100%;box-sizing:border-box}' +
    '.pk-dlg textarea{min-height:110px;resize:vertical}' +
    '.pk-dlg .pk-r{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}' +
    '.pk-dlg button{font:600 15px/1 system-ui,sans-serif;border:0;border-radius:999px;padding:12px 18px;cursor:pointer;min-height:44px}';
  document.head.appendChild(css);

  var tip, menu, bar, vyber;
  function ukaz(text, ms) {
    if (!tip) return;
    tip.textContent = text;
    tip.classList.remove('pk-skry');
    clearTimeout(ukaz.t);
    if (ms) ukaz.t = setTimeout(function () { tip.classList.add('pk-skry'); }, ms);
  }
  function pripojUI() {
    [tip, menu, bar, vyber].forEach(function (el) { if (el && !el.isConnected) document.documentElement.appendChild(el); });
  }

  /* ---------- 3. spojenie s Claude ---------- */
  var comments = null, assets = null;
  if (window.claude && claude.use) {
    claude.use('comments').then(function (c) { comments = c; }, function () {});
    claude.use('assets').then(function (a) { assets = a; }, function () {});
  }
  var posledneVlakno = null;

  function posli(el, text) {
    if (!comments) {
      ukaz('Zmenu vidíte tu, ale na web sa neodoslala — napíšte ju prosím vľavo do chatu.', 9000);
      return Promise.resolve(false);
    }
    var kotva = comments.anchorFor(el && el.isConnected ? el : document.body);
    return comments.canSendToClaude().then(function (stav) {
      if (stav !== 'available') {
        ukaz(stav === 'no_session'
          ? 'Claude práve nie je pripojený — zmenu napíšte vľavo do chatu.'
          : 'Úpravy môže posielať len majiteľ webu.', 9000);
        return false;
      }
      return kotva.then(function (a) { return comments.sendToClaude({ anchor: a, text: text }); })
        .catch(function (e) {
          if (e && e.code === 'thread_limit' && posledneVlakno) return comments.sendToClaude({ threadId: posledneVlakno, text: text });
          throw e;
        })
        .then(function (r) {
          posledneVlakno = r.threadId;
          ukaz('✓ Odoslané. Na www.jamy.sk to bude o 2 – 3 minúty.', 6000);
          return true;
        });
    }).catch(function (e) {
      var k = e && e.code;
      ukaz(k === 'consent_required' ? 'Najprv povoľte náhľadu písať komentáre (okno hore) a skúste znova.'
        : 'Nepodarilo sa odoslať — napíšte zmenu vľavo do chatu.', 9000);
      return false;
    });
  }

  function popisPrvku(el) {
    var tag = el.tagName.toLowerCase(), s = el.closest('section[id],section[class],header,footer');
    var kde = s ? (s.id ? '#' + s.id : s.tagName.toLowerCase() + (s.className ? '.' + String(s.className).split(' ')[0] : '')) : '';
    var attr = ['data-db', 'data-t', 'data-cena'].filter(function (a) { return el.closest('[' + a + ']'); })
      .map(function (a) { return a + '="' + el.closest('[' + a + ']').getAttribute(a) + '"'; }).join(' ');
    var tr = typeof el.className === 'string' ? el.className.split(' ').filter(function (c) { return c && c.indexOf('pk-') !== 0; }) : [];
    return tag + (tr.length ? '.' + tr.join('.') : '') +
      (kde ? ' · v ' + kde : '') + (attr ? ' · ' + attr : '');
  }
  function skrat(s, n) { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; }
  function jazyk() { try { return window.JamySk ? JamySk.jazyk() : 'sk'; } catch (e) { return 'sk'; } }
  function hlavicka(typ, el) {
    return 'ÚPRAVA WEBU z náhľadu (zapíš na www.jamy.sk)\nStránka: ' + aktualna + '\nTyp: ' + typ +
      '\nPrvok: ' + popisPrvku(el) + (jazyk() !== 'sk' ? '\nJazyk zobrazenia: ' + jazyk().toUpperCase() : '');
  }

  /* ---------- 4. výber cieľa pod myšou ---------- */
  var TEXTOVE = 'h1,h2,h3,h4,h5,p,li,dt,dd,figcaption,label,small,b,strong,em,td,th,blockquote,a,button,span';
  function najdiText(el) {
    var t = el.closest(TEXTOVE);
    while (t && !t.textContent.trim()) t = t.parentElement && t.parentElement.closest(TEXTOVE);
    if (t && t.tagName === 'SPAN' && t.parentElement && t.parentElement.closest('a,button') && t.parentElement.closest('a,button').textContent.trim() === t.textContent.trim()) {
      t = t.parentElement.closest('a,button');
    }
    return t;
  }
  function najdiFotku(el, x, y) {
    if (el.tagName === 'IMG') return el;
    var obal = el.closest('figure,button,a,.card,.room,article,section,header,div');
    var kand = [];
    var p = el;
    for (var i = 0; p && i < 4; i++, p = p.parentElement) {
      p.querySelectorAll && p.querySelectorAll('img').forEach(function (im) { kand.push(im); });
      if (kand.length) break;
    }
    var hit = kand.filter(function (im) {
      var r = im.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
    return hit[0] || null;
  }

  /* ---------- 5. menu ---------- */
  var cielText = null, cielFotka = null, cielOdkaz = null, cielEl = null;
  function zavriMenu() {
    if (menu) menu.hidden = true;
    document.querySelectorAll('.pk-hl').forEach(function (x) { x.classList.remove('pk-hl'); });
  }
  function polozka(ikona, text, akcia) {
    var b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<span class="pk-i"></span><span></span>';
    b.firstChild.textContent = ikona; b.lastChild.textContent = text;
    b.addEventListener('click', function () { zavriMenu(); akcia(); });
    return b;
  }
  function otvorMenu(e) {
    var el = e.target;
    if (el.closest('.pk-menu,.pk-bar,.pk-dlg,.pk-tip')) return;
    if (editovany) return;
    e.preventDefault();
    cielEl = el;
    cielFotka = najdiFotku(el, e.clientX, e.clientY);
    cielText = najdiText(el);
    cielOdkaz = el.closest('a[href]');
    menu.innerHTML = '';
    if (cielText) menu.appendChild(polozka('✎', 'Upraviť text', function () { upravText(cielText); }));
    if (cielFotka) menu.appendChild(polozka('🖼', 'Vymeniť fotku', function () { vymenFotku(cielFotka); }));
    if (cielOdkaz) menu.appendChild(polozka('🔗', cielOdkaz.closest('.wa,.wa-mini') || /wa\.me|whatsapp/.test(cielOdkaz.href) ? 'Zmeniť WhatsApp odkaz / číslo' :
      /^tel:/.test(cielOdkaz.getAttribute('href')) ? 'Zmeniť telefónne číslo' : 'Zmeniť odkaz', function () { zmenOdkaz(cielOdkaz); }));
    menu.appendChild(polozka('💬', 'Napísať, čo tu zmeniť', function () { napisPoziadavku(cielText || cielFotka || cielEl); }));
    var hr = document.createElement('hr'); menu.appendChild(hr);
    menu.appendChild(polozka('✕', 'Zavrieť', function () {}));
    var zv = cielText || cielFotka || cielEl;
    if (zv) zv.classList.add('pk-hl');
    menu.hidden = false;
    var r = menu.getBoundingClientRect();
    var x = Math.min(e.clientX, innerWidth - r.width - 8), y = Math.min(e.clientY, innerHeight - r.height - 8);
    menu.style.left = Math.max(8, x) + 'px'; menu.style.top = Math.max(8, y) + 'px';
    menu.querySelector('button').focus();
  }

  /* ---------- 6. úprava textu priamo na stránke ---------- */
  var editovany = null, povodny = '', povodnyHtml = '';
  function upravText(el) {
    editovany = el; povodny = el.innerText; povodnyHtml = el.innerHTML;
    el.classList.add('pk-edit');
    try { el.contentEditable = 'plaintext-only'; } catch (e) { el.contentEditable = 'true'; }
    if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
    el.focus();
    var rng = document.createRange(); rng.selectNodeContents(el);
    var s = getSelection(); s.removeAllRanges(); s.addRange(rng);
    var r = el.getBoundingClientRect();
    bar.hidden = false;
    bar.style.left = Math.max(8, Math.min(r.left, innerWidth - 220)) + 'px';
    bar.style.top = (r.top > 60 ? r.top - 54 : Math.min(r.bottom + 8, innerHeight - 56)) + 'px';
    ukaz('Píšte priamo do textu. Enter = uložiť, Esc = zrušiť.', 5000);
  }
  function koniecEditu() {
    var el = editovany; editovany = null; bar.hidden = true;
    if (!el) return null;
    el.contentEditable = 'false'; el.removeAttribute('contenteditable');
    el.classList.remove('pk-edit');
    return el;
  }
  function ulozText() {
    var el = koniecEditu(); if (!el) return;
    var nove = el.innerText;
    if (nove.trim() === povodny.trim()) { el.innerHTML = povodnyHtml; ukaz('Bez zmeny.', 2000); return; }
    el.classList.add('pk-nova');
    posli(el, hlavicka('text', el) + '\nPôvodne: «' + skrat(povodny, 1400) + '»\nNové: «' + skrat(nove, 1400) + '»');
  }
  function zrusText() { var el = koniecEditu(); if (el) el.innerHTML = povodnyHtml; }

  /* ---------- 7. výmena fotky ---------- */
  var fotkaCiel = null;
  function vymenFotku(im) {
    fotkaCiel = im;
    if (!assets) { ukaz('Fotku sa tu nedá nahrať — pošlite ju prosím vľavo do chatu.', 8000); return; }
    vyber.value = ''; vyber.click();
  }
  function poVybere() {
    var f = vyber.files && vyber.files[0], im = fotkaCiel;
    if (!f || !im) return;
    var stary = im.getAttribute('src');
    im.src = URL.createObjectURL(f); im.removeAttribute('srcset');
    im.classList.add('pk-nova');
    ukaz('Nahrávam fotku…');
    assets.upload(f).then(function (a) {
      return posli(im, hlavicka('fotka', im) + '\nPôvodná fotka: ' + stary + (im.alt ? ' (alt: ' + skrat(im.alt, 120) + ')' : '') +
        '\nNová fotka: asset ' + a.id + ' · ' + a.url + ' · ' + f.name + ' · ' + Math.round(f.size / 1024) + ' kB');
    }).catch(function (e) {
      ukaz('Fotku sa nepodarilo nahrať (' + ((e && e.message) || 'chyba') + ').', 9000);
    });
  }

  /* ---------- 8. dialógy: odkaz a voľná požiadavka ---------- */
  function dialog(nadpis, popis, pole, hodnota, tlacidlo, hotovo) {
    var d = document.createElement('div'); d.className = 'pk-dlg';
    var f = document.createElement('form');
    var h = document.createElement('b'); h.textContent = nadpis;
    var p = document.createElement('small'); p.textContent = popis;
    var v = document.createElement(pole); v.id = 'pk-pole'; v.value = hodnota || '';
    var r = document.createElement('div'); r.className = 'pk-r';
    var no = document.createElement('button'); no.type = 'button'; no.className = 'pk-no'; no.textContent = 'Zrušiť';
    var ok = document.createElement('button'); ok.type = 'submit'; ok.className = 'pk-ok'; ok.textContent = tlacidlo;
    r.appendChild(no); r.appendChild(ok);
    [h, p, v, r].forEach(function (x) { f.appendChild(x); });
    d.appendChild(f); document.documentElement.appendChild(d);
    v.focus(); if (v.select) v.select();
    function zavri() { d.remove(); }
    no.addEventListener('click', zavri);
    d.addEventListener('click', function (e) { if (e.target === d) zavri(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') zavri(); });
    f.addEventListener('submit', function (e) { e.preventDefault(); var x = v.value.trim(); zavri(); if (x) hotovo(x); });
  }
  function zmenOdkaz(a) {
    var href = a.getAttribute('href');
    var wa = /wa\.me\/(\d+)/.exec(a.href), tel = /^tel:(.*)/.exec(href);
    var hodnota = wa ? '+' + wa[1] : tel ? tel[1] : href;
    dialog(wa ? 'WhatsApp číslo' : tel ? 'Telefónne číslo' : 'Odkaz',
      'Teraz: ' + hodnota + '. Napíšte nové' + (wa || tel ? ' číslo (napr. +421 907 218 788).' : ' — adresu alebo stránku.'),
      'input', hodnota, 'Uložiť', function (nove) {
        if (nove === hodnota) return;
        a.classList.add('pk-nova');
        posli(a, hlavicka(wa ? 'WhatsApp číslo' : tel ? 'telefón' : 'odkaz', a) + '\nText odkazu: «' + skrat(a.textContent, 200) +
          '»\nPôvodne: ' + href + '\nNové: ' + nove);
      });
  }
  function napisPoziadavku(el) {
    dialog('Čo tu zmeniť?', 'Napíšte vlastnými slovami — napr. „daj sem inú fotku zo sauny“ alebo „toto odstráň“.',
      'textarea', '', 'Poslať', function (text) {
        if (el) el.classList.add('pk-nova');
        posli(el, hlavicka('požiadavka', el || document.body) + (el ? '\nText prvku: «' + skrat(el.innerText || el.alt || '', 600) + '»' : '') +
          '\nPožiadavka: ' + text);
      });
  }

  /* ---------- 9. prechod medzi stránkami bez opustenia náhľadu ---------- */
  function stranka(href) {
    try {
      var u = new URL(href, location.href);
      if (u.origin !== location.origin) return null;
      var meno = u.pathname.split('/').pop() || 'index.html';
      return (STRANKY.indexOf(meno) >= 0 || (/^[a-z0-9-]+\.html$/.test(meno) && meno !== 'domov.html')) ? { meno: meno, hash: u.hash } : null;
    } catch (e) { return null; }
  }
  function nacitajSkript(stary) {
    return new Promise(function (ok) {
      var s = document.createElement('script');
      s.setAttribute('data-pk-skript', '');
      if (stary.src) { s.src = stary.getAttribute('src'); s.onload = s.onerror = function () { ok(); }; document.body.appendChild(s); }
      else { s.textContent = stary.textContent; document.body.appendChild(s); ok(); }
    });
  }
  var prechadzam = false;
  function prejdi(meno, hash) {
    if (prechadzam) return;
    if (meno === aktualna && hash) { var c = document.querySelector(hash); if (c) c.scrollIntoView(); return; }
    prechadzam = true;
    fetch(meno === 'index.html' ? 'domov.html' : meno).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }).then(function (html) {
      var d = new DOMParser().parseFromString(html, 'text/html');
      zaznam.forEach(function (z) { z[0].removeEventListener(z[1], z[2], z[3]); });
      zaznam = [];
      document.title = d.title;
      /* štýly stránky (link aj style) idú do <head>, predchádzajúce stránkové sa odstránia */
      var noveStyly = Array.prototype.slice.call(d.querySelectorAll('link[rel="stylesheet"],style'));
      noveStyly.forEach(function (s) { s.remove(); });
      var stare = Array.prototype.slice.call(document.head.querySelectorAll('[data-pk-styl]'));
      noveStyly.forEach(function (s) {
        var n = document.createElement(s.tagName.toLowerCase());
        Array.prototype.forEach.call(s.attributes, function (at) { n.setAttribute(at.name, at.value); });
        n.textContent = s.textContent; n.setAttribute('data-pk-styl', '');
        document.head.appendChild(n);
      });
      var skripty = Array.prototype.slice.call(d.body.querySelectorAll('script'));
      skripty.forEach(function (s) { s.remove(); });
      /* z body odstráň len obsah stránky — prvky Claude aplikácie a spustené skripty nechaj */
      Array.prototype.slice.call(document.body.childNodes).forEach(function (n) {
        if (n.nodeType === 1) {
          var t = n.tagName;
          if (t === 'SCRIPT' && !n.hasAttribute('data-pk-skript')) return;
          if (t.indexOf('-') >= 0 || n.matches('.pk-menu,.pk-bar,.pk-tip,.pk-dlg') || n === vyber) return;
          if (Array.prototype.some.call(n.attributes, function (at) { return /claude/i.test(at.name + ' ' + (at.name === 'class' || at.name === 'id' ? at.value : '')); })) return;
        }
        n.remove();
      });
      document.body.removeAttribute('style');
      if (d.body.className) document.body.className = d.body.className;
      var frag = document.createRange().createContextualFragment(d.body.innerHTML);
      document.body.insertBefore(frag, document.body.firstChild);
      /* staré stránkové štýly odstráň až po vložení nových (bez bliknutia) */
      setTimeout(function () { stare.forEach(function (s) { s.remove(); }); }, 400);
      var tt = document.querySelector('title'); if (tt) tt.textContent = d.title; else document.title = d.title;
      aktualna = meno;
      try { sessionStorage.setItem('pk-stranka', meno); } catch (e) {}
      scrollTo(0, 0);
      return skripty.reduce(function (p, s) { return p.then(function () { return nacitajSkript(s); }); }, Promise.resolve());
    }).then(function () {
      pripojUI();
      if (hash) { var c = document.querySelector(hash); if (c) c.scrollIntoView(); }
    }).catch(function () {
      ukaz('Stránku sa nepodarilo otvoriť.', 5000);
    }).then(function () { prechadzam = false; });
  }

  /* ---------- 10. štart ---------- */
  function start() {
    nase(function () {
      tip = document.createElement('div'); tip.className = 'pk-tip pk-skry'; tip.setAttribute('data-uncommentable', '');
      menu = document.createElement('div'); menu.className = 'pk-menu'; menu.hidden = true; menu.setAttribute('data-uncommentable', '');
      menu.setAttribute('role', 'menu');
      bar = document.createElement('div'); bar.className = 'pk-bar'; bar.hidden = true; bar.setAttribute('data-uncommentable', '');
      bar.innerHTML = '<button type="button" class="pk-ok">✓ Uložiť</button><button type="button" class="pk-no">Zrušiť</button>';
      vyber = document.createElement('input'); vyber.type = 'file'; vyber.accept = 'image/*'; vyber.hidden = true;
      pripojUI();
      bar.addEventListener('mousedown', function (e) { e.preventDefault(); });
      bar.querySelector('.pk-ok').addEventListener('click', ulozText);
      bar.querySelector('.pk-no').addEventListener('click', zrusText);
      vyber.addEventListener('change', poVybere);

      document.addEventListener('contextmenu', otvorMenu, true);
      document.addEventListener('mousedown', function (e) {
        if (menu && !menu.hidden && !e.target.closest('.pk-menu')) zavriMenu();
      }, true);
      document.addEventListener('keydown', function (e) {
        if (editovany) {
          if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); zrusText(); }
          else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); ulozText(); }
        } else if (e.key === 'Escape' && menu && !menu.hidden) zavriMenu();
      }, true);
      document.addEventListener('click', function (e) {
        if (editovany) {
          if (editovany.contains(e.target)) { e.preventDefault(); e.stopPropagation(); return; }
          if (!e.target.closest('.pk-bar')) ulozText();
          return;
        }
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
        var a = e.target.closest('a[href]');
        if (!a || a.target === '_blank') return;
        var s = stranka(a.getAttribute('href'));
        if (!s) return;
        if (s.meno === aktualna && s.hash) return;
        e.preventDefault(); e.stopPropagation();
        prejdi(s.meno, s.hash);
      }, true);
    });
    ukaz('Pravé tlačidlo myši na čomkoľvek = upraviť (text, fotku, odkaz).', 7000);
    var ulozena = null;
    try { ulozena = sessionStorage.getItem('pk-stranka'); } catch (e) {}
    if (ulozena && ulozena !== 'index.html' && /^[a-z0-9-]+\.html$/.test(ulozena)) prejdi(ulozena, '');
  }
  if (document.readyState === 'loading') nase(function () { document.addEventListener('DOMContentLoaded', start); }); else start();
})();
