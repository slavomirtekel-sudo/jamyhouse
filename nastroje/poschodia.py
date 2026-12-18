#!/usr/bin/env python3
"""Vygeneruje podstránky poschodí penziónu (penzion-prizemie/poschodie/podkrovie.html)
a doplní ich texty do preklady.js. Spustenie: python3 nastroje/poschodia.py"""
import os, re, json
WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web')
pen = open(os.path.join(WEB, 'penzion.html'), encoding='utf-8').read()
SAUNA_A = re.search(r'<a class="nav-sauna".*?</a>', pen, re.S).group(0)
POV_A = re.search(r'<a class="nav-pov".*?</a>', pen, re.S).group(0)
NAV_A = re.search(r'<span class="nav-navig">.*?</span></span>', pen, re.S).group(0)
PARK_A = re.search(r'<a class="nav-park".*?</a>', pen, re.S).group(0)
BOOK = re.search(r'<section class="book" id="rezervacia">.*?</section>', pen, re.S).group(0)
WA_SVG = ''

POSCHODIA = [
  dict(subor='penzion-prizemie.html', kratko='Prízemie', h1='Prízemie',
    titul='Prízemie penziónu — Jamy House Habovka',
    lede='Kuchyňa, jedáleň s dlhým stolom a obývačka so sedačkou — miesto, kde sa stretne celá partia.',
    video='prizemie-otacanie', plan='pod-0-prizemie-zhora',
    popis_videa='Prízemie penziónu v 3D — otáča sa dookola, aby ste videli celé rozloženie.',
    obsah=['Plne vybavená kuchyňa', 'Jedáleň s dlhým stolom', 'Obývačka so sedačkou', 'Toaleta s umývadlom', 'Úložné skrine pri vstupe', 'Schodisko na poschodie'],
    pohlady=[],
    izby={"plan": "img/pod/pod-0-prizemie-zhora.jpg", "w": 1600, "h": 1215, "alt": "Pôdorys prízemia zhora", "prva": "obyvacka", "izby": [{"id": "obyvacka", "nazov": "Obývačka", "body": "40,35 393,35 393,351 40,351", "fotky": ["img/izby/pr-obyvacka-1.jpg", "img/izby/pr-obyvacka-2.jpg"]}, {"id": "jedalen", "nazov": "Jedáleň", "body": "40,351 393,351 393,742 40,742", "fotky": ["img/izby/pr-jedalen-1.jpg", "img/izby/pr-jedalen-2.jpg"]}, {"id": "kuchyna", "nazov": "Kuchyňa", "body": "393,35 472,35 472,630 393,630", "fotky": ["img/izby/pr-kuchyna-1.jpg", "img/izby/pr-kuchyna-2.jpg"]}, {"id": "wc", "nazov": "Toaleta", "body": "476,393 684,393 684,625 476,625", "fotky": ["img/izby/pr-wc-1.jpg"]}, {"id": "chodba", "nazov": "Chodba so šatníkom", "body": "393,630 888,630 888,517 1100,517 1100,746 813,746 393,746", "fotky": ["img/izby/pr-chodba-1.jpg"]}, {"id": "hala", "nazov": "Vstupná hala", "body": "813,746 1461,746 1461,1000 1262,1000 1262,1166 559,1166 559,941 813,941", "fotky": ["img/izby/pr-hala-1.jpg", "img/izby/pr-hala-2.jpg"]}]},
    fotky=[('img/p/g-kuchyna.jpg', 'Priestranná kuchyňa s jedálenským stolom'),
           ('img/p/g-jedalen.jpg', 'Jedáleň s dlhým stolom pre celú skupinu'),
           ('img/p/g-obyvacka.jpg', 'Kuchyňa a obývacia časť so sedačkou')]),
  dict(subor='penzion-poschodie.html', kratko='1. poschodie', h1='1. poschodie',
    titul='1. poschodie penziónu — Jamy House Habovka',
    lede='Štyri izby — dve Deluxe dvojlôžkové a dve rodinné trojlôžkové, každá s vlastnou kúpeľňou.',
    video='poschodie-otacanie', plan='pod-1-poschodie-zhora',
    popis_videa='Prvé poschodie v 3D — otáča sa dookola, aby ste videli celé rozloženie.',
    obsah=['Deluxe dvojlôžková izba s balkónom', 'Deluxe dvojlôžková izba', 'Rodinná trojlôžková izba s výhľadom', 'Rodinná trojlôžková izba', 'Vlastná kúpeľňa pri každej izbe', 'Televízor v izbách'],
    izby={"plan": "img/pod/pod-1-poschodie-zhora.jpg", "w": 1600, "h": 746, "alt": "Pôdorys 1. poschodia zhora", "prva": "izba3", "izby": [{"id": "izba1", "nazov": "Rodinná izba (3 lôžka)", "body": "40,38 705,38 705,300 40,300", "fotky": []}, {"id": "izba2", "nazov": "Izba č. 3 · rodinná (3 lôžka)", "body": "40,300 712,300 712,582 40,582", "fotky": ["img/p/g-izba5.jpg", "img/izby/po-izba3-2.jpg"]}, {"id": "izba3", "nazov": "Izba č. 6 · Deluxe (2 lôžka)", "body": "858,38 1390,38 1390,305 858,305", "fotky": ["img/izby/po-6-1.jpg", "img/izby/po-6-2.jpg", "img/izby/po-6-3.jpg", "img/izby/po-6-4.jpg", "img/izby/po-6-5.jpg", "img/izby/po-6-6.jpg", "img/izby/po-6-7.jpg", "img/izby/po-6-8.jpg", "img/izby/po-6-9.jpg"]}, {"id": "izba4", "nazov": "Izba č. 4 · Deluxe (2 lôžka)", "body": "858,305 1390,305 1390,580 858,580", "fotky": ["img/izby/po-4-1.jpg", "img/izby/po-4-2.jpg", "img/izby/po-4-3.jpg", "img/izby/po-4-4.jpg", "img/izby/po-4-5.jpg", "img/izby/po-4-6.jpg", "img/izby/po-4-7.jpg", "img/izby/po-4-8.jpg", "img/izby/po-4-9.jpg", "img/izby/po-4-10.jpg", "img/izby/po-4-11.jpg"]}, {"id": "chodba", "nazov": "Chodba a schodisko", "body": "705,38 858,38 858,582 705,582", "fotky": []}, {"id": "balkon", "nazov": "Balkón", "body": "1390,38 1545,38 1545,580 1390,580", "fotky": []}]},
    pohlady=[],
    fotky=[('img/p/g-deluxe.jpg', 'Izba Deluxe s manželskou posteľou a pripravenými uterákmi'),
           ('img/p/g-izba2.jpg', 'Dvojlôžková izba s bielym povlečením a televízorom'),
           ('img/p/g-izba3.jpg', 'Izba s kreslom a dreveným pultom pri posteli'),
           ('img/p/g-izba4.jpg', 'Izba s toaletným stolíkom a kreslom'),
           ('img/p/g-izba5.jpg', 'Izba s veľkým oknom, televízorom a posedením'),
           ('img/p/g-kupelna1.jpg', 'Kúpeľňa s okrúhlym zrkadlom a dreveným pultom'),
           ('img/p/g-kupelna2.jpg', 'Kúpeľňa so sprchovým kútom a umývadlom')]),
  dict(subor='penzion-podkrovie.html', kratko='2. poschodie', h1='2. poschodie — podkrovie',
    titul='Podkrovie penziónu — Jamy House Habovka',
    lede='Drevené podkrovie so strešnými oknami — päťlôžková izba a otvorená spálňa s dvoma lôžkami, pre partiu alebo väčšiu rodinu.',
    video='podkrovie-otacanie', plan='podkrovie-11',
    popis_videa='Podkrovie v 3D — otáča sa dookola, aby ste videli celé rozloženie.',
    obsah=['Päťlôžková podkrovná izba', 'Otvorená spálňa s 2 lôžkami (bez dverí)', 'Strešné okná', 'Vlastné sociálne zariadenie'],
    pohlady=[],
    izby={"plan": "img/pod/pod-2-podkrovie-zhora.jpg", "w": 1479, "h": 402, "alt": "Pôdorys podkrovia zhora", "prva": "spalna", "izby": [{"id": "spalna", "nazov": "Podkrovná izba (5 lôžok)", "body": "45,55 735,55 735,352 45,352", "fotky": ["img/izby/pk-spalna-1.jpg", "img/izby/pk-spalna-2.jpg", "img/izby/pk-spalna-3.jpg", "img/izby/pk-spalna-4.jpg"]}, {"id": "druha", "nazov": "Druhá časť podkrovia (2 lôžka)", "body": "740,55 1432,55 1432,352 1110,352 1110,160 950,160 950,352 740,352", "fotky": []}, {"id": "wc", "nazov": "Toaleta", "body": "950,160 1110,160 1110,290 950,290", "fotky": ["img/izby/pk-wc-1.jpg"]}]},
    fotky=[('img/p/g-podkrovie.jpg', 'Podkrovná izba s dreveným obkladom a strešnými oknami'),
           ('img/p/g-viac.jpg', 'Viaclôžková podkrovná izba pre partiu')]),
]

def tabs(aktivny):
    out = []
    for p in POSCHODIA:
        cls = ' class="je"' if p['subor'] == aktivny else ''
        cur = ' aria-current="page"' if p['subor'] == aktivny else ''
        out.append('<a%s%s href="%s"><img src="img/pod/%s.jpg" alt="" width="1680" height="1120" loading="lazy"><span>%s</span></a>' % (
            cls, cur, p['subor'], {'penzion-prizemie.html': 'pod-0-prizemie-zhora', 'penzion-poschodie.html': 'pod-1-poschodie-zhora', 'penzion-podkrovie.html': 'pod-2-podkrovie-zhora'}[p['subor']], p['kratko']))
    return '<nav class="poschodia" aria-label="Poschodia penziónu">' + ''.join(out) + '</nav>'

def strana(p):
    obrazky = [('img/pod/%s.jpg' % p['plan'], 'Pôdorys — ' + p['h1'])] + [('img/pod/%s.jpg' % n, a) for n, a in p['pohlady']] + p['fotky']
    js = json.dumps(obrazky, ensure_ascii=False)
    pohlady = ''.join('<button type="button" class="pohlad" data-i="%d"><img src="%s" alt="%s" loading="lazy" decoding="async"></button>' % (i, s, a)
                      for i, (s, a) in enumerate(obrazky[:1 + len(p['pohlady'])]))
    zac = 1 + len(p['pohlady'])
    fotky = '<button type="button" class="wide pos-plan-tile" data-i="0"><img src="%s" alt="%s" loading="lazy" decoding="async"></button>' % obrazky[0] + ''.join('<button type="button" data-i="%d"%s><img src="%s" alt="%s" loading="lazy" decoding="async"></button>' % (
        zac + i, '', s, a) for i, (s, a) in enumerate(p['fotky']))
    obsah = ''.join('<li>%s</li>' % x for x in p['obsah'])
    sekcia_pohlady = ('''
<section class="band" id="pohlady" style="padding-top:0">
  <div class="wrap">
    <div class="band-head"><p class="eyebrow">Pohľady</p><h2>Rozloženie zo všetkých strán</h2><p>Ťuknutím sa obrázok zväčší.</p></div>
    <div class="pohlady">%s</div>
  </div>
</section>''' % pohlady) if p['pohlady'] else ''
    return '''<!doctype html>
<html lang="sk">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="format-detection" content="telephone=no,email=no,address=no,date=no">
<title>%(titul)s</title>
<link rel="icon" href="/favicon.ico?v=2" sizes="any">
<link rel="icon" type="image/png" href="/favicon-32.png?v=2">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&family=Inter+Tight:wght@400;500;600&display=swap">
<link rel="stylesheet" href="styl.css">%(izby_css)s

<header class="nav" data-objekt="horska-chata">
  <div class="wrap">
    <a class="brand" href="/"><img src="img/znacka-cierna.png" alt="" width="190" height="140"><span>JAMY HOUSE</span></a>
    <nav>
      <a href="penzion.html">← Penzión</a>
      <a href="#podorys">Pôdorys</a>
      <a href="#prehliadka">3D prehliadka</a>
      <a href="#rezervacia"><span data-t="rezervacia">Rezervácia</span></a>
    </nav>
    %(sauna)s
    <a class="call" href="tel:+421911392233">+421 911 392 233</a>
    <span class="nav-ik">%(navig)s%(pov)s%(park)s</span>
  </div>
</header>

<section class="band pos-hlava">
  <div class="wrap">
    <p class="eyebrow"><a href="penzion.html">Penzión</a> · Pôdorysy</p>
    <h1>%(h1)s</h1>
    <p class="pos-lede">%(lede)s</p>
    %(tabs)s
  </div>
</section>


<section class="band" id="podorys" style="padding-top:0">
  <div class="wrap">
    <div class="intro">
      <div>
        <div class="band-head" style="margin-bottom:1.2rem"><p class="eyebrow">Pôdorys</p><h2>Čo tu nájdete</h2></div>
        <ul class="amen">%(obsah)s</ul>
      </div>
      <button type="button" class="pos-plan" data-i="0"><img src="img/pod/%(plan)s.jpg" alt="Pôdorys — %(h1)s" width="1680" height="1120" loading="lazy"><span>Zväčšiť pôdorys</span></button>
    </div>
    <p class="plans-note">Pôdorysy sú orientačné — rozmiestnenie nábytku sa môže mierne líšiť.</p>
  </div>
</section>
<section class="band" id="prehliadka" style="padding-top:0">
  <div class="wrap"><div class="otoc" data-snimky="img/pod/3d-%(snimky)s/" data-pocet="48">
    <div class="otoc-okno" tabindex="0" role="application" aria-label="3D model — kliknutím zastavíte, potiahnutím otočíte, kolieskom priblížite">
      <div class="otoc-scena">
        <video src="img/pod/%(video)s.mp4" poster="img/pod/%(video)s-poster.jpg" autoplay muted loop playsinline preload="metadata" width="1200" height="800" aria-label="%(popis_videa)s"></video>
        <img class="otoc-snimka" src="img/pod/%(video)s-poster.jpg" alt="%(popis_videa)s" width="1200" height="800" draggable="false" hidden>
      </div>
      <p class="otoc-tip"><span class="t-hra">Kliknutím otáčanie zastavíte</span><span class="t-stoj">Potiahnutím otočíte · kolieskom myši priblížite</span></p>
    </div>
    <div class="otoc-ovl">
      <button type="button" data-a="hraj" title="Zastaviť / spustiť otáčanie" aria-label="Zastaviť / spustiť otáčanie"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pauza" d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path class="i-hraj" d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg></button>
      <button type="button" data-a="znova" class="otoc-znova" title="Pôvodná veľkosť" aria-label="Pôvodná veľkosť"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
    <p class="plans-note">Kliknutím na obrázok otáčanie zastavíte alebo znova spustíte. Keď je zastavený, potiahnutím myši ho otočíte z ktorejkoľvek strany a kolieskom myši priblížite alebo oddialite. Na mobile prstom otočíte a dvoma prstami priblížite.</p>
  </div></div>
</section>
%(sekcia_pohlady)s
<section class="band" id="galeria" style="padding-top:0">
  <div class="wrap">
    <div class="band-head"><p class="eyebrow">Fotogaléria</p><h2>Fotky z tohto poschodia</h2></div>
    %(galeria)s
  </div>
</section>

<section class="band" style="padding-top:0">
  <div class="wrap">
    <div class="band-head" style="margin-bottom:1.2rem"><p class="eyebrow">Ďalšie poschodia</p><h2>Prejdite na iné poschodie</h2></div>
    %(tabs)s
  </div>
</section>

%(book)s

<footer>
  <div class="wrap">
    <img class="foot-logo" src="img/logo-cierne.png" alt="" width="760" height="541">
    <span><a href="penzion.html" style="color:inherit">← Späť na penzión</a> · Andreja Pavču 476, 027 32 Habovka</span>
    <a class="foot-pov" href="povinnosti.html">Povinnosti hostí a online registrácia</a>
    <nav class="soc" aria-label="Sociálne siete"><a href="https://www.facebook.com/profile.php?id=61553026911026" target="_blank" rel="noopener" aria-label="Jamy House na Facebooku" title="Facebook"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"/></svg><span>Facebook</span></a><a href="https://www.instagram.com/jamyresort/" target="_blank" rel="noopener" aria-label="Jamy Resort na Instagrame" title="Instagram"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.12 1.38A5.86 5.86 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.12a5.86 5.86 0 0 0 2.13 1.39c.76.29 1.64.5 2.91.55C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.55a5.86 5.86 0 0 0 2.12-1.39 5.86 5.86 0 0 0 1.39-2.12c.29-.76.5-1.64.55-2.91.06-1.28.08-1.69.08-4.95s-.01-3.67-.08-4.95c-.06-1.27-.26-2.15-.55-2.91a5.86 5.86 0 0 0-1.39-2.13A5.86 5.86 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z"/></svg><span>Instagram</span></a></nav>
  </div>
</footer>

<div class="lb" id="lb" hidden role="dialog" aria-modal="true" aria-label="Zväčšená fotografia">
  <button class="x" id="lbx" aria-label="Zavrieť">✕</button>
  <button class="pv" id="lbp" aria-label="Predchádzajúca">‹</button>
  <img id="lbi" alt="">
  <button class="nx" id="lbn" aria-label="Ďalšia">›</button>
  <span class="cnt" id="lbc"></span>
</div>

<script>
(function () {
  var OBRAZKY = %(js)s;
  var lb = document.getElementById('lb'), lbi = document.getElementById('lbi'),
      lbc = document.getElementById('lbc'), cur = 0, last = null;
  function show(i) {
    cur = (i + OBRAZKY.length) %% OBRAZKY.length;
    lbi.src = window.JamySk ? JamySk.obr(OBRAZKY[cur][0]) : OBRAZKY[cur][0];
    lbi.alt = window.JamySk ? JamySk.tr(OBRAZKY[cur][1]) : OBRAZKY[cur][1];
    lbc.textContent = (cur + 1) + ' / ' + OBRAZKY.length;
  }
  function open(i) {
    last = document.activeElement; show(i); lb.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('lbx').focus();
  }
  function close() {
    lb.hidden = true; document.body.style.overflow = '';
    if (last && last.focus) last.focus();
  }
  document.querySelectorAll('[data-i]').forEach(function (b) {
    b.addEventListener('click', function () { open(+b.dataset.i); });
  });
  document.getElementById('lbx').addEventListener('click', close);
  document.getElementById('lbp').addEventListener('click', function () { show(cur - 1); });
  document.getElementById('lbn').addEventListener('click', function () { show(cur + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
  });
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 45) show(cur + (d < 0 ? 1 : -1));
    x0 = null;
  }, { passive: true });
})();
</script>
%(izby_js)s<script src="otacanie.js"></script>
<script src="preklady.js"></script>
<script src="jamy.js"></script>
</html>
''' % dict(p, snimky=p['video'].split('-')[0], sauna=SAUNA_A, pov=POV_A, park=PARK_A, navig=NAV_A, tabs=tabs(p['subor']), obsah=obsah, sekcia_pohlady=sekcia_pohlady,
           fotky=fotky, book=BOOK, js=js,
           galeria=('<p class="izby-tip">Kliknite na miestnosť v pôdoryse a zobrazí sa jej fotka.</p>\n    <div class="izby-obal"><script type="application/json" class="izby-data">'
                    + json.dumps(p['izby'], ensure_ascii=False).replace('<', '\\u003c') + '</script></div>') if p.get('izby')
                   else '<div class="gal" id="gal">' + fotky + '</div>',
           izby_js='<script src="izby.js"></script>\n' if p.get('izby') else '',
           izby_css='\n<link rel="stylesheet" href="izby.css">' if p.get('izby') else '')

for p in POSCHODIA:
    open(os.path.join(WEB, p['subor']), 'w', encoding='utf-8').write(strana(p))
    print('zapísané', p['subor'])
