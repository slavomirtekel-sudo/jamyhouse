#!/usr/bin/env python3
"""Vygeneruje podstránky poschodí penziónu (penzion-prizemie/poschodie/podkrovie.html)
a doplní ich texty do preklady.js. Spustenie: python3 nastroje/poschodia.py"""
import os, re, json
WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web')
pen = open(os.path.join(WEB, 'penzion.html'), encoding='utf-8').read()
SAUNA_A = re.search(r'<a class="nav-sauna".*?</a>', pen, re.S).group(0)
BOOK = re.search(r'<section class="book" id="rezervacia">.*?</section>', pen, re.S).group(0)
WA_SVG = ''

POSCHODIA = [
  dict(subor='penzion-prizemie.html', kratko='Prízemie', h1='Prízemie',
    titul='Prízemie penziónu — Jamy House Habovka',
    lede='Kuchyňa, jedáleň s dlhým stolom a obývačka so sedačkou — miesto, kde sa stretne celá partia.',
    video='prizemie-otacanie', plan='pod-0-prizemie-full',
    popis_videa='Prízemie penziónu v 3D — otáča sa dookola, aby ste videli celé rozloženie.',
    obsah=['Plne vybavená kuchyňa', 'Jedáleň s dlhým stolom', 'Obývačka so sedačkou', 'Toaleta s umývadlom', 'Úložné skrine pri vstupe', 'Schodisko na poschodie'],
    pohlady=[('prizemie-%02d' % i, 'Prízemie penziónu v 3D — pohľad %d' % i) for i in range(1, 7)],
    fotky=[('img/p/g-kuchyna.jpg', 'Priestranná kuchyňa s jedálenským stolom'),
           ('img/p/g-jedalen.jpg', 'Jedáleň s dlhým stolom pre celú skupinu'),
           ('img/p/g-obyvacka.jpg', 'Kuchyňa a obývacia časť so sedačkou')]),
  dict(subor='penzion-poschodie.html', kratko='1. poschodie', h1='1. poschodie',
    titul='1. poschodie penziónu — Jamy House Habovka',
    lede='Štyri izby — dve Deluxe dvojlôžkové a dve rodinné trojlôžkové, každá s vlastnou kúpeľňou.',
    video='poschodie-otacanie', plan='pod-1-poschodie-full',
    popis_videa='Prvé poschodie v 3D — otáča sa dookola, aby ste videli celé rozloženie.',
    obsah=['Deluxe dvojlôžková izba s balkónom', 'Deluxe dvojlôžková izba', 'Rodinná trojlôžková izba s výhľadom', 'Rodinná trojlôžková izba', 'Vlastná kúpeľňa pri každej izbe', 'Televízor v izbách'],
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
    lede='Drevené podkrovie so strešnými oknami — päťlôžková a dvojlôžková izba pre partiu alebo väčšiu rodinu.',
    video='podkrovie-otacanie', plan='podkrovie-11',
    popis_videa='Podkrovie v 3D — otáča sa dookola, aby ste videli celé rozloženie.',
    obsah=['Päťlôžková podkrovná izba', 'Dvojlôžková podkrovná izba', 'Strešné okná', 'Vlastné sociálne zariadenie'],
    pohlady=[('podkrovie-%02d' % i, 'Podkrovie penziónu v 3D — pohľad %d' % i) for i in range(1, 11)] + [('pod-2-podkrovie-full', 'Pôdorys podkrovia penziónu')],
    fotky=[('img/p/g-podkrovie.jpg', 'Podkrovná izba s dreveným obkladom a strešnými oknami'),
           ('img/p/g-viac.jpg', 'Viaclôžková podkrovná izba pre partiu')]),
]

def tabs(aktivny):
    out = []
    for p in POSCHODIA:
        cls = ' class="je"' if p['subor'] == aktivny else ''
        cur = ' aria-current="page"' if p['subor'] == aktivny else ''
        out.append('<a%s%s href="%s"><img src="img/pod/%s.jpg" alt="" width="1680" height="1120" loading="lazy"><span>%s</span></a>' % (
            cls, cur, p['subor'], {'penzion-prizemie.html': 'pod-0-prizemie', 'penzion-poschodie.html': 'pod-1-poschodie', 'penzion-podkrovie.html': 'pod-2-podkrovie-zhora'}[p['subor']], p['kratko']))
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
<title>%(titul)s</title>
<link rel="icon" href="/favicon.ico?v=2" sizes="any">
<link rel="icon" type="image/png" href="/favicon-32.png?v=2">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&family=Inter+Tight:wght@400;500;600&display=swap">
<link rel="stylesheet" href="styl.css">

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
    <span class="call">+421 911 392 233</span>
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
    <div class="otoc-okno" tabindex="0" role="application" aria-label="3D model — potiahnite pre otočenie, dvojklik priblíži">
      <div class="otoc-scena">
        <video src="img/pod/%(video)s.mp4" poster="img/pod/%(video)s-poster.jpg" autoplay muted loop playsinline preload="metadata" width="1200" height="800" aria-label="%(popis_videa)s"></video>
        <img class="otoc-snimka" src="img/pod/%(video)s-poster.jpg" alt="%(popis_videa)s" width="1200" height="800" draggable="false" hidden>
      </div>
      <p class="otoc-tip">Potiahnite pre otočenie · dvojklik priblíži</p>
    </div>
    <div class="otoc-ovl">
      <button type="button" data-a="hraj" title="Zastaviť / spustiť otáčanie" aria-label="Zastaviť / spustiť otáčanie"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pauza" d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/><path class="i-hraj" d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg></button>
      <button type="button" data-a="vlavo" class="otoc-krok" title="Otočiť doľava" aria-label="Otočiť doľava"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <input class="otoc-uhol" type="range" min="0" max="47" step="1" value="0" aria-label="Uhol pohľadu">
      <button type="button" data-a="vpravo" class="otoc-krok" title="Otočiť doprava" aria-label="Otočiť doprava"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button type="button" data-a="minus" title="Oddialiť" aria-label="Oddialiť"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <span class="otoc-zoom" aria-hidden="true">100 %%</span>
      <button type="button" data-a="plus" title="Priblížiť" aria-label="Priblížiť"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <button type="button" data-a="znova" title="Pôvodná veľkosť" aria-label="Pôvodná veľkosť"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button type="button" data-a="cela" title="Na celú obrazovku" aria-label="Na celú obrazovku"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>
    <p class="plans-note">Potiahnutím otočíte model z ktorejkoľvek strany. Priblížite tlačidlom +, dvojklikom, dvoma prstami alebo kolieskom so stlačeným Ctrl.</p>
  </div></div>
</section>
%(sekcia_pohlady)s
<section class="band" id="galeria" style="padding-top:0">
  <div class="wrap">
    <div class="band-head"><p class="eyebrow">Fotogaléria</p><h2>Fotky z tohto poschodia</h2></div>
    <div class="gal" id="gal">%(fotky)s</div>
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
<script src="otacanie.js"></script>
<script src="preklady.js"></script>
<script src="jamy.js"></script>
</html>
''' % dict(p, snimky=p['video'].split('-')[0], sauna=SAUNA_A, tabs=tabs(p['subor']), obsah=obsah, sekcia_pohlady=sekcia_pohlady,
           fotky=fotky, book=BOOK, js=js)

for p in POSCHODIA:
    open(os.path.join(WEB, p['subor']), 'w', encoding='utf-8').write(strana(p))
    print('zapísané', p['subor'])
