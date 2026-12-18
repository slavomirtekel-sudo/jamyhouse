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
PARK = re.search(r'<a class="nav-park".*?</a>', A, re.S).group(0).replace('<a class="nav-park"', '<a class="nav-park" aria-current="page"')
FOOT = A[A.index('<footer>'):A.index('</footer>') + 9]

# skupiny: kľúč, názov, farba autíčka
SKUPINY = [('apartman', 'Apartmán', '#2f6db5'),
           ('penzion', 'Penzión a ostatní', '#a27b48')]
# miesta: skupina, číslo, stred x, stred y, otočenie (stupne; 0 = predok auta hore/na sever)
# súradnice zodpovedajú snímke z dronu zhora (1958 × 1474), ktorú označil majiteľ
MIESTA = [('apartman', '1', 670, 1116, 0), ('apartman', '2', 586, 1116, 0),
          ('penzion', '3', 503, 1116, 0), ('penzion', '4', 432, 1116, 0),
          ('penzion', '5', 538, 798, 180), ('penzion', '6', 473, 798, 180),
          ('penzion', '7', 515, 417, -13), ('penzion', '8', 614, 390, -13), ('penzion', '9', 713, 363, -13)]

W, H = 62, 124  # rozmer jedného miesta
def miesto(g, c, x, y, r):
    farba = dict((k, f) for k, _, f in SKUPINY)[g]
    return ('<g class="pk-miesto" data-g="%s"><g transform="translate(%d %d) rotate(%d)">'
            '<rect class="pk-ciara" x="%d" y="%d" width="%d" height="%d" rx="4"/>'
            '<use href="#pk-auto" x="-25" y="-50" width="50" height="100" style="color:%s"/></g>'
            '<circle class="pk-c" cx="%d" cy="%d" r="19" style="stroke:%s"/><text class="pk-t" x="%d" y="%d" style="fill:%s">%s</text></g>'
            ) % (g, x, y, r, -W // 2, -H // 2, W, H, farba, x, y, farba, x, y + 7, farba, c)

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
    <pattern id="pk-dlazba" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#e6e2da"/><path d="M0 14h28M14 0v14M7 14v14M21 14v14" stroke="#d6d1c7" stroke-width="1.2"/></pattern>
    <marker id="pk-sip" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1d1712"/></marker>
  </defs>
  <rect x="230" y="250" width="1220" height="1090" fill="#e3ead6"/>
  <!-- cesty -->
  <path class="pk-cesta" d="M240 250H420V1060Q420 1200 560 1200H1450V1330H520Q240 1330 240 1060Z"/>
  <text class="pk-cesta-t" x="330" y="840" transform="rotate(-90 330 840)">ulica Andreja Pavču</text>
  <text class="pk-cesta-t" x="1040" y="1275">miestna komunikácia</text>
  <!-- spevnené plochy -->
  <path fill="url(#pk-dlazba)" d="M418 520H468L470 360L735 300L760 345L940 345L945 505L885 510L888 600L590 640L578 905L440 905L440 690L418 690Z"/>
  <path fill="url(#pk-dlazba)" d="M400 950H760L780 1200H400Z"/>
  <!-- zeleň -->
  <rect x="408" y="250" width="42" height="268" rx="14" fill="#7fa35f"/>
  <rect x="408" y="250" width="180" height="34" rx="14" fill="#7fa35f"/>
  <rect x="356" y="692" width="84" height="258" rx="24" fill="#7fa35f"/>
  <rect x="435" y="996" width="300" height="42" rx="6" fill="#b9cf9c"/>
  <rect x="885" y="505" width="170" height="90" rx="6" fill="#c5d6aa"/>
  <circle cx="512" cy="935" r="44" fill="#8fb36c"/><circle cx="500" cy="922" r="20" fill="#a3c482"/>
  <!-- iná budova (len pre orientáciu) -->
  <path d="M705 250H1185L1215 385L940 455L760 395Z" fill="#cdc6bb"/>
  <!-- budova -->
  <g class="pk-dom">
    <path d="M568 662L1178 592L1210 848L1088 862L1100 922L1385 925L1410 1182L775 1182L770 922L835 922L832 870L598 918Z"/>
    <text x="890" y="770">JAMY HOUSE</text><text class="pk-dom-m" x="1090" y="1065">penzión a apartmán · č. 476</text>
  </g>
  <!-- príjazdy -->
  <path class="pk-sipka" d="M300 605H425" marker-end="url(#pk-sip)"/>
  <path class="pk-sipka" d="M585 1315V1215" marker-end="url(#pk-sip)"/>
""" + ''.join(miesto(*m) for m in MIESTA) + """
</svg>"""

legenda = ''.join(
    '<button type="button" class="pk-leg" data-g="%s" aria-pressed="false"><i style="background:%s"></i><span><b>%s</b> %s</span></button>' % (
        k, f, n, ', '.join(m[1] for m in MIESTA if m[0] == k)) for k, n, f in SKUPINY)

STRANA = HEAD + '''<title>Parkovanie — Jamy House Habovka</title>
<meta name="description" content="Kde zaparkovať v Jamy House v Habovke — nakreslený plán areálu s vyznačenými parkovacími miestami.">
''' + LINKY + '''<header class="nav">
  <div class="wrap">
    <a class="brand" href="/"><img src="img/znacka-cierna.png" alt="" width="190" height="140"><span>JAMY HOUSE</span></a>
    <nav><a href="#plan">Plán</a><a href="#pravidla">Ako parkovať</a></nav>
    ''' + SAUNA + '''
    <a class="call" href="tel:+421911392233">+421 911 392 233</a>
    <span class="nav-ik">''' + POV + PARK + '''</span>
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
    <p class="plans-note">Plán je zjednodušený a pohľad je zhora. Šípky ukazujú, odkiaľ na miesta príjazdu.</p>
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
