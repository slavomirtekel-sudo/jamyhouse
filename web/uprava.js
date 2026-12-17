/* Režim úprav jamy.sk - len pre správcov.
   Pravé tlačidlo na texte = prepísať ho priamo na mieste (Enter uloží, Esc zruší).
   Pravé tlačidlo na fotke = vybrať inú fotku z počítača.
   Zmeny sa ukladajú do databázy (tabuľka site_edits) a hneď ich vidia všetci návštevníci.
   Shift + pravé tlačidlo = bežné menu prehliadača. */
(function () {
  'use strict';
  var J = window.JamySk, U = J && J.uprava;
  if (!U || window.__jamyUprava) return;
  window.__jamyUprava = true;

  var SB = U.DB.replace(/\/rest\/v1$/, '');
  var KLUC = U.KLUC, BUCKET = 'property-photos';
  var SEDENIE = null;
  try { SEDENIE = JSON.parse(localStorage.getItem('jamy-sedenie') || 'null'); } catch (e) {}
  var zapnute = true;
  try { zapnute = sessionStorage.getItem('jamy-uprava-vyp') !== '1'; } catch (e) {}

  /* ---------- vzhľad ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.ju-lista{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483000;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;' +
    'background:#1f1f1f;color:#fff;padding:8px 10px 8px 16px;border-radius:999px;font:500 14px/1.3 system-ui,-apple-system,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.35);max-width:calc(100% - 24px)}' +
    '.ju-lista button,.ju-lista input{font:600 13px/1 system-ui,-apple-system,sans-serif;border-radius:999px;border:0;padding:8px 12px}' +
    '.ju-lista button{background:#3a3a3a;color:#fff;cursor:pointer}.ju-lista button.ju-hl{background:#c8862b}' +
    '.ju-lista input{background:#fff;color:#111;width:170px;font-weight:500}' +
    '.ju-pero{position:fixed;right:14px;bottom:14px;z-index:2147483000;width:44px;height:44px;border-radius:50%;border:0;background:#c8862b;color:#fff;font-size:20px;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.3)}' +
    '.ju-edit{outline:2px solid #c8862b!important;outline-offset:3px;background:rgba(200,134,43,.10);border-radius:2px;min-width:1ch;display:inline;white-space:pre-wrap;cursor:text;caret-color:#c8862b}' +
    '.ju-ciel{outline:3px dashed #c8862b!important;outline-offset:2px!important}' +
    'body.ju-on [data-upravene]{box-shadow:0 0 0 2px rgba(200,134,43,.6)}';
  document.head.appendChild(css);

  var lista = document.createElement('div');
  lista.className = 'ju-lista';
  lista.setAttribute('role', 'status');
  var pero = document.createElement('button');
  pero.className = 'ju-pero'; pero.type = 'button'; pero.title = 'Zapnúť režim úprav'; pero.textContent = '✎';
  pero.addEventListener('click', function () { nastavZapnute(true); });

  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function tlacidlo(text, fn, hl) { var b = el('button', text, hl ? 'ju-hl' : ''); b.type = 'button'; b.addEventListener('click', fn); return b; }

  var spravaT = null;
  function zakladnaLista() {
    lista.textContent = '';
    lista.appendChild(el('span', '✎ Režim úprav — pravé tlačidlo na text alebo fotku = zmeniť'));
    lista.appendChild(tlacidlo('Len prezerať', function () { nastavZapnute(false); }));
    lista.appendChild(tlacidlo('Odhlásiť', function () {
      try { localStorage.removeItem('jamy-sedenie'); } catch (e) {}
      SEDENIE = null; lista.remove(); pero.remove(); document.body.classList.remove('ju-on'); zapnute = false;
    }));
  }
  function sprava(text, ms, tl, fn) {
    clearTimeout(spravaT);
    lista.textContent = '';
    lista.appendChild(el('span', text));
    if (tl) lista.appendChild(tlacidlo(tl, fn, true));
    if (ms) spravaT = setTimeout(zakladnaLista, ms);
  }
  function nastavZapnute(z) {
    zapnute = z;
    try { sessionStorage.setItem('jamy-uprava-vyp', z ? '0' : '1'); } catch (e) {}
    document.body.classList.toggle('ju-on', z);
    if (z) { pero.remove(); document.body.appendChild(lista); zakladnaLista(); }
    else { lista.remove(); document.body.appendChild(pero); }
  }

  /* ---------- prihlásenie ---------- */
  function ulozSedenie(s) {
    SEDENIE = s;
    try { if (s) localStorage.setItem('jamy-sedenie', JSON.stringify(s)); else localStorage.removeItem('jamy-sedenie'); } catch (e) {}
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
      var e = new Error('prihlas'); e.neplatne = r.status === 400 || r.status === 401; if (e.neplatne) ulozSedenie(null); throw e;
    }).then(function (d) { obnovaBezi = null; return d; }, function (e) { obnovaBezi = null; throw e; });
    return obnovaBezi;
  }
  window.addEventListener('storage', function (e) { if (e.key === 'jamy-sedenie') SEDENIE = citajUlozene(); });
  function volaj(url, opt, druhy) {
    opt = opt || {};
    var h = { apikey: KLUC, Authorization: 'Bearer ' + (SEDENIE ? SEDENIE.access_token : KLUC) };
    for (var k in (opt.headers || {})) h[k] = opt.headers[k];
    return fetch(url, { method: opt.method || 'GET', headers: h, body: opt.body }).then(function (r) {
      if (r.status === 401 && !druhy && SEDENIE) return obnovToken().then(function () { return volaj(url, opt, true); });
      if (!r.ok) return r.text().then(function (t) { var e = new Error(t || ('HTTP ' + r.status)); e.status = r.status; throw e; });
      if (r.status === 204) return null;
      return r.text().then(function (t) { return t ? JSON.parse(t) : null; });
    });
  }
  function db(cesta, opt) { return volaj(U.DB + cesta, opt); }
  function chyba(e) {
    if (e && e.message === 'prihlas') { prihlasenie('Prihlásenie vypršalo. Prihlás sa znova:'); return; }
    sprava('Nepodarilo sa uložiť. Skús znova.', 6000);
  }

  function prihlasenie(nadpis) {
    document.body.appendChild(lista);
    lista.textContent = '';
    var f = el('form'); f.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center';
    var em = el('input'); em.type = 'email'; em.placeholder = 'e-mail'; em.autocomplete = 'username'; em.required = true;
    var he = el('input'); he.type = 'password'; he.placeholder = 'heslo'; he.autocomplete = 'current-password'; he.required = true;
    var ok = el('button', 'Prihlásiť', 'ju-hl'); ok.type = 'submit';
    f.appendChild(el('span', nadpis || 'Režim úprav — prihlás sa:'));
    f.appendChild(em); f.appendChild(he); f.appendChild(ok);
    f.appendChild(tlacidlo('Zavrieť', function () { lista.remove(); }));
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      ok.disabled = true; ok.textContent = '…';
      fetch(SB + '/auth/v1/token?grant_type=password', {
        method: 'POST', headers: { apikey: KLUC, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: em.value.trim(), password: he.value })
      }).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error('zle'); return d; }); })
        .then(function (d) { ulozSedenie(d); over(); })
        .catch(function () { ok.disabled = false; ok.textContent = 'Prihlásiť'; he.value = ''; he.placeholder = 'nesprávne heslo'; });
    });
    lista.appendChild(f);
    em.focus();
  }

  function over() {
    if (!SEDENIE) { prihlasenie(); return; }
    var uid = SEDENIE.user && SEDENIE.user.id;
    db('/profiles?select=role&id=eq.' + encodeURIComponent(uid)).then(function (r) {
      if (!r || !r.length) { sprava('Tento účet nemá právo upravovať web.', 8000); setTimeout(function () { lista.remove(); }, 8000); return; }
      nastavZapnute(zapnute);
    }).catch(function (e) {
      if (e && e.message === 'prihlas') prihlasenie('Prihlásenie vypršalo. Prihlás sa znova:');
      else { sprava('Režim úprav sa nepodarilo spustiť.', 6000); }
    });
  }

  /* ---------- ukladanie ---------- */
  /* texty platia pre jednu stránku, fotky a ikony pre celý web */
  function stranka(kind) { return kind === 'img' ? '*' : U.stranka; }
  function ulozEdit(kind, lang, key, value) {
    return db('/site_edits?on_conflict=page,lang,kind,key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({ page: stranka(kind), lang: lang, kind: kind, key: key, value: value, updated_at: new Date().toISOString() })
    }).then(function (r) { U.nastavEdit(r[0]); return r[0]; });
  }
  function zmazEdit(kind, lang, key) {
    return db('/site_edits?page=eq.' + encodeURIComponent(stranka(kind)) + '&lang=eq.' + lang + '&kind=eq.' + kind +
              '&key=eq.' + encodeURIComponent('"' + key.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'),
              { method: 'DELETE' })
      .then(function () { U.nastavEdit({ kind: kind, lang: lang, key: key }, true); });
  }

  /* ---------- úprava textu ---------- */
  var edituje = null;

  function textPodKurzorom(e) {
    var n = null, off = 0;
    if (document.caretRangeFromPoint) {
      var rg = document.caretRangeFromPoint(e.clientX, e.clientY);
      if (rg) { n = rg.startContainer; off = rg.startOffset; }
    } else if (document.caretPositionFromPoint) {
      var p = document.caretPositionFromPoint(e.clientX, e.clientY);
      if (p) { n = p.offsetNode; off = p.offset; }
    }
    if (!n || n.nodeType !== 3 || !n.nodeValue.trim()) return null;
    if (lista.contains(n)) return null;
    var r = document.createRange(), len = n.nodeValue.length;
    r.setStart(n, Math.max(0, Math.min(off, len) - 1)); r.setEnd(n, Math.min(len, Math.max(off, 1) + 1));
    var rects = r.getClientRects();
    for (var i = 0; i < rects.length; i++) {
      var q = rects[i];
      if (e.clientX >= q.left - 2 && e.clientX <= q.right + 2 && e.clientY >= q.top - 2 && e.clientY <= q.bottom + 2) return n;
    }
    return null;
  }
  function textovyUzol_(e) {
    var r = null;
    if (document.caretRangeFromPoint) {
      var rg = document.caretRangeFromPoint(e.clientX, e.clientY);
      if (rg) r = rg.startContainer;
    } else if (document.caretPositionFromPoint) {
      var p = document.caretPositionFromPoint(e.clientX, e.clientY);
      if (p) r = p.offsetNode;
    }
    if (r && r.nodeType === 3 && r.nodeValue.trim() && e.target.contains(r)) return r;
    var deti = Array.prototype.filter.call(e.target.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
    return deti.length === 1 ? deti[0] : null;
  }

  function upravText(uzol, zDb) {
    if (edituje) return;
    var span = el('span', null, 'ju-edit');
    span.setAttribute('contenteditable', 'true');
    span.setAttribute('spellcheck', 'true');
    var povodny = zDb ? zDb.textContent : uzol.nodeValue;
    span.textContent = povodny.trim();
    var ciel = zDb || uzol;
    if (zDb) { zDb.textContent = ''; zDb.appendChild(span); }
    else uzol.parentNode.replaceChild(span, uzol);
    edituje = { span: span, uzol: uzol, zDb: zDb, povodny: povodny };
    span.focus();
    var rg = document.createRange(); rg.selectNodeContents(span);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(rg);
    sprava('Píš priamo do textu. Enter = uložiť · Esc = zrušiť · vymaž všetko a Enter = vrátiť pôvodný', 0);
    span.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); dokonci(true); }
      else if (ev.key === 'Escape') { ev.preventDefault(); dokonci(false); }
    });
    span.addEventListener('blur', function () { setTimeout(function () { if (edituje && edituje.span === span) dokonci(true); }, 0); });
    span.addEventListener('paste', function (ev) {
      ev.preventDefault();
      var t = (ev.clipboardData || window.clipboardData).getData('text/plain');
      document.execCommand('insertText', false, t.replace(/\s+/g, ' '));
    });
  }

  function dokonci(ulozit) {
    var x = edituje; if (!x) return;
    edituje = null;
    var nove = x.span.textContent.replace(/\s+/g, ' ').trim();
    var stare = x.povodny.replace(/\s+/g, ' ').trim();
    if (x.zDb) {
      x.zDb.textContent = x.povodny;
      if (!ulozit || nove === stare || !nove) { zakladnaLista(); return; }
      x.zDb.textContent = nove;
      ulozDbPole(x.zDb, nove).then(function () { sprava('Uložené ✓ — vidia to všetci návštevníci.', 4000); }, function (e) { x.zDb.textContent = x.povodny; chyba(e); });
      return;
    }
    x.span.parentNode.replaceChild(x.uzol, x.span);
    if (!ulozit || nove === stare) { zakladnaLista(); return; }
    var lang = J.jazyk(), key = U.kluc(U.povodnyText(x.uzol) || x.povodny);
    var vychodzi = U.kluc(lang === 'sk' ? key : J.tr(key));
    var akcia = (!nove || nove === vychodzi) ? zmazEdit('text', lang, key) : ulozEdit('text', lang, key, nove);
    if (nove) x.uzol.nodeValue = x.povodny.match(/^\s*/)[0] + nove + x.povodny.match(/\s*$/)[0];
    sprava('Ukladám…', 0);
    akcia.then(function () {
      sprava(!nove || nove === vychodzi ? 'Vrátený pôvodný text ✓' : 'Uložené ✓ — vidia to všetci návštevníci.', 4000);
    }, function (e) { x.uzol.nodeValue = x.povodny; chyba(e); });
  }

  /* polia z tabuľky objektov (názov, krátky popis, kapacita, cena...) */
  function ulozDbPole(prvok, hodnota) {
    var objekt = U.objekt, data = U.udaje();
    if (!objekt || !data) return Promise.reject(new Error('bez objektu'));
    var pole, val;
    if (prvok.hasAttribute('data-cena')) {
      pole = 'price_from'; val = parseInt(hodnota.replace(/[^0-9]/g, ''), 10);
      if (!val) return Promise.reject(new Error('cislo'));
    } else {
      pole = prvok.getAttribute('data-db');
      var stare = data[pole];
      if (stare && typeof stare === 'object') { val = {}; for (var k in stare) val[k] = stare[k]; val[J.jazyk()] = hodnota; }
      else if (typeof stare === 'number') { val = parseFloat(hodnota.replace(',', '.').replace(/[^0-9.]/g, '')); if (isNaN(val)) return Promise.reject(new Error('cislo')); }
      else val = hodnota;
    }
    var telo = {}; telo[pole] = val;
    return db('/properties?id=eq.' + encodeURIComponent(objekt), {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(telo)
    }).then(function () { U.nastavUdaje(pole, val); });
  }

  /* ---------- výmena fotky ---------- */
  var vyber = el('input'); vyber.type = 'file'; vyber.accept = 'image/*'; vyber.hidden = true;
  document.body.appendChild(vyber);
  var fotka = null;

  function zmensi(subor) {
    return new Promise(function (ok) {
      var url = URL.createObjectURL(subor), im = new Image();
      im.onload = function () {
        var max = 2000, w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { ok(b || subor); }, 'image/jpeg', 0.86);
      };
      im.onerror = function () { URL.revokeObjectURL(url); ok(subor); };
      im.src = url;
    });
  }

  function nahraj(blob, druhy) {
    var meno = 'web/' + U.stranka.replace(/\.html$/, '') + '/' + Date.now() + '.jpg';
    return fetch(SB + '/storage/v1/object/' + BUCKET + '/' + meno, {
      method: 'POST',
      headers: { apikey: KLUC, Authorization: 'Bearer ' + SEDENIE.access_token, 'Content-Type': blob.type || 'image/jpeg', 'x-upsert': 'true' },
      body: blob
    }).then(function (r) {
      if ((r.status === 401 || r.status === 400 || r.status === 403) && !druhy) return obnovToken().then(function () { return nahraj(blob, true); });
      if (!r.ok) throw new Error('nahratie');
      return SB + '/storage/v1/object/public/' + BUCKET + '/' + meno;
    });
  }

  vyber.addEventListener('change', function () {
    var subor = vyber.files && vyber.files[0], img = fotka;
    if (!subor || !img) return;
    var svg = fotka.tagName && fotka.tagName.toLowerCase() === 'svg' ? fotka : null;
    var key = svg ? U.svgKluc(svg) : (img.getAttribute('data-svg-kluc') || U.povodnySrc(img) || img.getAttribute('src'));
    if (svg) { img = document.createElement('img'); }
    var predtym = img.getAttribute('src');
    if (!svg) {
      img.classList.add('ju-ciel');
      img.removeAttribute('srcset');
      img.src = URL.createObjectURL(subor);
    }
    sprava('Nahrávam…', 0);
    zmensi(subor).then(nahraj).then(function (url) { return ulozEdit('img', '*', key, url); }).then(function () {
      img.classList.remove('ju-ciel');
      sprava((svg || key.indexOf('svg:') === 0 ? 'Ikona vymenená' : 'Fotka vymenená') + ' ✓ — na celom webe.', 10000, 'Vrátiť pôvodnú', function () {
        sprava('Vraciam…', 0);
        zmazEdit('img', '*', key).then(function () { sprava('Vrátené pôvodné ✓', 4000); }, chyba);
      });
    }).catch(function (e) {
      img.classList.remove('ju-ciel'); if (predtym) img.setAttribute('src', predtym);
      if (e && e.message === 'prihlas') chyba(e); else sprava('Fotku sa nepodarilo nahrať. Skús znova.', 6000);
    });
  });

  /* ---------- pravé tlačidlo ---------- */
  document.addEventListener('contextmenu', function (e) {
    if (!zapnute || !SEDENIE || e.shiftKey) return;
    var t = e.target;
    if (lista.contains(t) || t === pero) return;
    if (edituje) { if (edituje.span.contains(t)) return; dokonci(true); }

    var bod = document.elementsFromPoint(e.clientX, e.clientY) || [];
    var uzol = textPodKurzorom(e);
    if (uzol) {
      e.preventDefault();
      var dbPrvok = uzol.parentElement.closest('[data-db],[data-cena]');
      if (dbPrvok) { upravText(null, dbPrvok); return; }
      if (uzol.parentElement.closest('[data-t]')) { sprava('Toto je pevná časť menu — napíš mi, ak to chceš zmeniť.', 5000); return; }
      if (uzol.parentElement.closest(U.neupravovat)) { sprava('Táto časť sa mení inde (kalendár, prepínač jazyka).', 5000); return; }
      upravText(uzol, null);
      return;
    }
    var ikona = (t.closest && t.closest('svg')) || bod.map(function (n) { return n.closest && n.closest('svg'); }).filter(Boolean)[0];
    var img = t.tagName === 'IMG' ? t : bod.filter(function (n) { return n.tagName === 'IMG'; })[0];
    if (ikona && ikona.closest('.ju-lista')) ikona = null;
    if (ikona && (!img || ikona.contains(t) || bod.indexOf(ikona) < bod.indexOf(img))) img = null;
    if (img && img.id === 'lbi') { e.preventDefault(); sprava('Fotku vymeň v galérii — zavri zväčšenie a klikni pravým na malú fotku.', 6000); return; }
    var ciel = img || ikona;
    if (ciel) {
      e.preventDefault();
      fotka = ciel; vyber.value = ''; vyber.click();
      return;
    }
    var dbP = t.closest && t.closest('[data-db],[data-cena]');
    if (dbP) { e.preventDefault(); upravText(null, dbP); }
  }, true);

  /* počas písania nesmie klik v odkaze otvoriť inú stránku */
  document.addEventListener('click', function (e) {
    if (edituje && edituje.span.contains(e.target)) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  window.addEventListener('beforeunload', function () { if (edituje) dokonci(true); });

  over();
})();
