#!/usr/bin/env python3
"""Vytvorí web/parkovanie.html — nakreslený plán parkovania v areáli Jamy House (Andreja Pavču 476).
Hlavičku, pätičku a tlačidlá berie z web/altanok.html. Spustenie: python3 nastroje/parkovanie.py

Miesta sa menia v zozname MIESTA nižšie (súradnice sú v plániku 1380 × 960, podľa snímky z dronu zhora)."""
import os, re
WEB = os.path.join(os.path.dirname(__file__), '..', 'web')
A = open(os.path.join(WEB, 'altanok.html'), encoding='utf-8').read()
HEAD = A[:A.index('<title>')]
LINKY = A[A.index('</title>\n') + 9:A.index('<header')]
SAUNA = re.search(r'<a class="nav-sauna".*?</a>', A, re.S).group(0)
POV = re.search(r'<a class="nav-pov".*?</a>', A, re.S).group(0)
NAV = re.search(r'<span class="nav-navig">.*?</span></span>', A, re.S).group(0)
PARK = re.search(r'<a class="nav-park".*?</a>', A, re.S).group(0).replace('<a class="nav-park"', '<a class="nav-park" aria-current="page"')
FOOT = A[A.index('<footer>'):A.index('</footer>') + 9]

# skupiny: kľúč, názov, farba autíčka
SKUPINY = [('apartman', 'Apartmán', '#2f6db5'),
           ('penzion', 'Penzión a ostatní', '#a27b48')]
# miesta: skupina, číslo, stred x, stred y, otočenie (stupne; 0 = predok auta hore/na sever), šírka, dĺžka
# súradnice zodpovedajú snímke z dronu zhora (1958 × 1474); miesta sú rovnomerne rozpočítané na plochu
_P = 81.75  # 4 miesta pred domom na šírke 405–732
MIESTA = [('apartman', '1', 405 + 3.5 * _P, 1118, 0, _P, 144), ('apartman', '2', 405 + 2.5 * _P, 1118, 0, _P, 144),
          ('penzion', '3', 405 + 1.5 * _P, 1118, 0, _P, 144), ('penzion', '4', 405 + 0.5 * _P, 1118, 0, _P, 144),
          ('penzion', '5', 539, 793, 180, 66, 140), ('penzion', '6', 473, 793, 180, 66, 140),
          ('penzion', '7', 563, 413, -12.5, 80, 130), ('penzion', '8', 641, 396, -12.5, 80, 130), ('penzion', '9', 719, 378, -12.5, 80, 130)]

def miesto(g, c, x, y, r, w, h):
    farba = dict((k, f) for k, _, f in SKUPINY)[g]
    return ('<g class="pk-miesto" data-g="%s"><g transform="translate(%.1f %.1f) rotate(%.1f)">'
            '<rect class="pk-plocha" x="%.1f" y="%.1f" width="%.1f" height="%.1f"/>'
            '<path class="pk-ciara" d="M%.1f %.1fV%.1fM%.1f %.1fV%.1f"/>'
            '<use href="#pk-auto" x="-25" y="-50" width="50" height="100" style="color:%s"/>%s</g>'
            '<circle class="pk-c" cx="%.1f" cy="%.1f" r="19" style="stroke:%s"/><text class="pk-t" x="%.1f" y="%.1f" style="fill:%s">%s</text></g>'
            ) % (g, x, y, r, -w / 2, -h / 2, w, h, -w / 2, -h / 2, h / 2, w / 2, -h / 2, h / 2,
                 farba, ('<text class="pk-nap" x="0" y="%.1f">APARTMÁN</text>' % (-h / 2 + 18)) if g == 'apartman' else '',
                 x, y, farba, x, y + 7, farba, c)

PLAN = """<svg class="pk-plan" viewBox="230 250 1220 1090" role="img" aria-labelledby="pk-plan-t">
  <title id="pk-plan-t">Plán parkovania v areáli Jamy House — miesta 1 a 2 prednostne pre apartmán, miesta 3 až 9 podľa potreby</title>
  <defs>
    <symbol id="pk-auto" viewBox="0 0 50 100">
      <rect x="3" y="2" width="44" height="96" rx="13" fill="currentColor"/>
      <rect x="8" y="22" width="34" height="16" rx="4" fill="#dfe9f2" opacity=".9"/>
      <rect x="9" y="40" width="32" height="30" rx="5" fill="#000" opacity=".18"/>
      <rect x="9" y="74" width="32" height="10" rx="3" fill="#dfe9f2" opacity=".8"/>
      <rect x="0" y="27" width="4" height="7" rx="2" fill="currentColor"/><rect x="46" y="27" width="4" height="7" rx="2" fill="currentColor"/>
      <rect x="9" y="4" width="9" height="4" rx="2" fill="#fff6c8"/><rect x="32" y="4" width="9" height="4" rx="2" fill="#fff6c8"/>
    </symbol>
    <marker id="pk-sip" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker>
  </defs>
  <image href="img/parkovanie-dron.jpg" x="230" y="250" width="1220" height="1090"/>
  <text class="pk-cesta-t" x="330" y="840" transform="rotate(-90 330 840)">ulica Andreja Pavču</text>
  <text class="pk-cesta-t" x="1040" y="1290">miestna komunikácia</text>
  <g class="pk-dom"><text x="890" y="790">JAMY HOUSE PENZIÓN</text><text x="1075" y="1132">JAMY HOUSE APARTMÁN</text></g>
  <!-- príjazdy -->
  <path class="pk-sipka" d="M300 605H425" marker-end="url(#pk-sip)"/>
  <path class="pk-sipka" d="M585 1315V1215" marker-end="url(#pk-sip)"/>
""" + ''.join(miesto(*m) for m in MIESTA) + """
</svg>"""


DOM = """<svg class="pk-plan" viewBox="340 20 1180 1230" role="img" aria-labelledby="pk-dom-t">
  <title id="pk-dom-t">Dom Jamy House z dronu — ľavá časť je penzión, pravá časť od okien vyššie je apartmán</title>
  <image href="img/parkovanie-dom.jpg" x="0" y="0" width="1650" height="1280"/>
  <path class="pk-zona" style="fill:rgba(162,123,72,.30);stroke:#a27b48" d="M428 772L500 320L690 115L860 300L870 520L860 720L872 965L440 965Z"/>
  <path class="pk-zona" style="fill:rgba(47,109,181,.30);stroke:#2f6db5" d="M912 700L912 630L990 520L1010 300L1215 48L1400 265L1330 665L1325 700Z"/>
  <g class="pk-stitok" style="color:#a27b48"><rect x="425" y="262" width="430" height="64" rx="32"/><text x="640" y="306">JAMY HOUSE PENZIÓN</text></g>
  <g class="pk-stitok" style="color:#2f6db5"><rect x="935" y="300" width="470" height="64" rx="32"/><text x="1170" y="344">JAMY HOUSE APARTMÁN</text></g>
</svg>"""

legenda = ''.join(
    '<button type="button" class="pk-leg" data-g="%s" aria-pressed="false"><i style="background:%s"></i><span><b>%s</b> %s</span></button>' % (
        k, f, n, ', '.join(m[1] for m in MIESTA if m[0] == k)) for k, n, f in SKUPINY)

STRANA = HEAD + '''<title>Parkovanie — Jamy House Habovka</title>
<meta name="description" content="Kde zaparkovať v Jamy House v Habovke — letecký pohľad na areál s vyznačenými parkovacími miestami.">
''' + LINKY + '''<header class="nav">
  <div class="wrap">
    <a class="brand" href="/"><img src="img/znacka-cierna.png" alt="" width="190" height="140"><span>JAMY HOUSE</span></a>
    <nav><a href="#plan">Plán</a><a href="#pravidla">Ako parkovať</a></nav>
    ''' + SAUNA + '''
    <a class="call" href="tel:+421911392233">+421 911 392 233</a>
    <span class="nav-ik">''' + NAV + POV + PARK + '''</span>
  </div>
</header>

<section class="band pov-hlava">
  <div class="wrap">
    <p class="eyebrow">Pre hostí · príchod autom</p>
    <h1>Kde zaparkovať</h1>
    <p class="pos-lede">Každý objekt má v areáli svoje miesta. Na pláne nižšie nájdete, kam patrí vaše auto — parkujte prosím len na svojich miestach.</p>
  </div>
</section>

<section class="band" id="plan" style="padding-top:0">
  <div class="wrap">
    <div class="pk-legenda" role="group" aria-label="Zvýrazniť miesta">''' + legenda + '''</div>
    <figure class="pk-obal" data-zv="">''' + PLAN + '''</figure>
    <p class="plans-note">Pohľad z dronu zhora. Šípky ukazujú, odkiaľ na miesta príjazdu.</p>
  </div>
</section>

<section class="band" id="dom" style="padding-top:0">
  <div class="wrap">
    <div class="band-head"><p class="eyebrow">Jeden dom, dve ubytovania</p><h2>Kde je penzión a kde apartmán</h2></div>
    <figure class="pk-obal pk-dom-foto">''' + DOM + '''</figure>
    <p class="plans-note">Ľavá časť domu je Jamy House Penzión. Pravá časť od okien vyššie je Jamy House Apartmán.</p>
  </div>
</section>

<section class="band band-light" id="pravidla">
  <div class="wrap">
    <div class="band-head"><p class="eyebrow">Aby sa zmestil každý</p><h2>Ako parkovať</h2></div>
    <div class="pov-karty">
      <article class="pov-karta"><h3>Apartmán — miesta 1 a 2</h3><p>Miesta 1 a 2 pred domom sú prednostne pre hostí apartmánu. Prichádza sa na ne priamo z miestnej komunikácie, zaparkujte čelom k domu.</p></article>
      <article class="pov-karta"><h3>Ďalšie miesta 3 až 9</h3><p>Ostatné miesta využívajú hostia podľa potreby: 3 a 4 pred domom, 5 a 6 pri bočnej stene domu a 7 až 9 na dvore. Na dvor sa vchádza z ulice Andreja Pavču.</p></article>
      <article class="pov-karta"><h3>Nie ste si istí?</h3><p>Zavolajte nám na <a href="tel:+421911392233">+421 911 392 233</a> a ukážeme vám, kam auto dať.</p></article>
    </div>
  </div>
</section>

''' + FOOT + '''

<script src="preklady.js"></script>
<script src="jamy.js"></script>
<script>
(function () {
  var obal = document.querySelector('.pk-obal');
  document.querySelectorAll('.pk-leg').forEach(function (b) {
    b.addEventListener('click', function () {
      var g = obal.dataset.zv === b.dataset.g ? '' : b.dataset.g;
      obal.dataset.zv = g;
      document.querySelectorAll('.pk-leg').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.g === g ? 'true' : 'false'); });
    });
  });
})();
</script>
</html>
'''
open(os.path.join(WEB, 'parkovanie.html'), 'w', encoding='utf-8').write(STRANA)
print('zapísané parkovanie.html')
