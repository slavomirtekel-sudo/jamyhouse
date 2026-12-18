#!/usr/bin/env python3
"""Vytvorí web/povinnosti.html (povinnosti hostí + online registrácia do knihy ubytovaných).
Hlavičku, pätičku a tlačidlo Sauna berie z web/altanok.html. Spustenie: python3 nastroje/povinnosti.py"""
import os, re
WEB = os.path.join(os.path.dirname(__file__), '..', 'web')
A = open(os.path.join(WEB, 'altanok.html'), encoding='utf-8').read()
HEAD = A[:A.index('<title>')]
LINKY = A[A.index('</title>\n') + 9:A.index('<header')]
SAUNA = re.search(r'<a class="nav-sauna".*?</a>', A, re.S).group(0)
POV = re.search(r'<a class="nav-pov".*?</a>', A, re.S).group(0).replace('<a class="nav-pov"', '<a class="nav-pov" aria-current="page"')
NAV = re.search(r'<span class="nav-navig">.*?</span></span>', A, re.S).group(0)
PARK = re.search(r'<a class="nav-park".*?</a>', A, re.S).group(0)
FOOT = A[A.index('<footer>'):A.index('</footer>') + 9]

KAMERA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.8l1.4-2h6.6l1.4 2h1.8A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><circle cx="12" cy="12.5" r="3.6"/></svg>'

SKEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><rect x="7" y="8" width="10" height="8" rx="1"/><path d="M9 13.5h6"/></svg>'

KRAJINY = [('SVK', 'Slovensko'), ('CZE', 'Česko'), ('POL', 'Poľsko'), ('HUN', 'Maďarsko'), ('UKR', 'Ukrajina'),
           ('DEU', 'Nemecko'), ('AUT', 'Rakúsko'), ('GBR', 'Spojené kráľovstvo'), ('INE', 'Iná krajina')]
moznosti = ''.join('<option value="%s">%s</option>' % k for k in KRAJINY)

HOST = '''<template id="reg-host">
  <fieldset class="reg-host">
    <legend><span>Hosť</span> <b class="reg-n">1</b></legend>
    <div class="reg-sken">
      <button type="button" class="btn reg-foto reg-live">''' + SKEN + '''<span>Naskenovať doklad kamerou</span></button>
      <span class="reg-stav" aria-live="polite"></span>
    </div>
    <p class="reg-tip">Podržte doklad pred kamerou — najprv zadnú stranu s riadkami &lt;&lt;&lt;, potom prednú. Nič sa nefotí, neukladá ani neodosiela: text sa číta priamo vo vašom telefóne. Údaje sa vyplnia samy, skontrolujte ich.</p>
    <p class="reg-alt-odkaz">Ak skenovanie nejde, doklad odfoťte — aj fotka sa spracuje iba vo vašom telefóne a nikam sa neposiela:</p>
    <div class="reg-sken reg-alt">
      <label class="btn reg-foto reg-foto2" data-strana="mrz">''' + KAMERA + '''<span>Odfotiť zadnú stranu</span><input type="file" accept="image/*" capture="environment"></label>
      <label class="btn reg-foto reg-foto2" data-strana="druha">''' + KAMERA + '''<span>Odfotiť prednú stranu</span><input type="file" accept="image/*" capture="environment"></label>
    </div>
    <div class="reg-mriezka">
      <label class="sa-pole">Meno<input name="meno" required autocomplete="off"></label>
      <label class="sa-pole">Priezvisko<input name="priezvisko" required autocomplete="off"></label>
      <label class="sa-pole">Dátum narodenia<input name="narodenie" type="date" required></label>
      <label class="sa-pole">Štátna príslušnosť<select name="statna_prislusnost">''' + moznosti + '''</select></label>
      <label class="sa-pole reg-ina" hidden>Krajina<input name="krajina_ina"></label>
      <label class="sa-pole">Druh dokladu<select name="doklad_druh"><option value="OP">Občiansky preukaz</option><option value="PAS">Cestovný pas</option><option value="INY">Iný doklad</option></select></label>
      <label class="sa-pole">Číslo dokladu<input name="doklad_cislo" autocapitalize="characters" autocomplete="off"></label>
    </div>
    <label class="reg-check reg-rovnaka" hidden><input type="checkbox" name="rovnaka" checked> <span>Rovnaká adresa ako prvý hosť</span></label>
    <div class="reg-mriezka reg-adresa">
      <label class="sa-pole reg-siroke">Trvalý pobyt — ulica a číslo domu<input name="ulica" required autocomplete="off"></label>
      <label class="sa-pole">Obec<input name="obec" required autocomplete="off"></label>
      <label class="sa-pole">PSČ<input name="psc" autocomplete="off"></label>
      <label class="sa-pole">Štát<input name="stat" value="Slovensko" required autocomplete="off"></label>
    </div>
    <div class="reg-mriezka reg-cudzinec" hidden>
      <p class="reg-pozn reg-siroke">Hostia bez slovenského občianstva — údaje na hlásenie pobytu pre cudzineckú políciu:</p>
      <label class="sa-pole">Miesto narodenia<input name="miesto_narodenia" autocomplete="off"></label>
      <label class="sa-pole">Účel pobytu<select name="ucel"><option value="turistika">turistika</option><option value="návšteva">návšteva</option><option value="služobná cesta">služobná cesta</option><option value="iný">iný</option></select></label>
      <label class="sa-pole">Číslo víza (ak ho máte)<input name="vizum" autocomplete="off"></label>
    </div>
    <div class="reg-spodok">
      <label class="reg-check"><input type="checkbox" name="ztp"> <span>Držiteľ preukazu ZŤP alebo ZŤP/S</span></label>
      <button type="button" class="reg-odober">Odstrániť hosťa</button>
    </div>
  </fieldset>
</template>'''

POVINNOSTI = [
  ('Zápis do knihy ubytovaných',
   'Každý ubytovaný musí byť zapísaný v knihe ubytovaných: meno a priezvisko, číslo občianskeho preukazu alebo pasu, adresa trvalého pobytu a doba ubytovania (zákon č. 253/1998 Z. z., § 24). Vyplníte to nižšie online.'),
  ('Preukázanie totožnosti',
   'Pri príchode ukážte platný občiansky preukaz alebo cestovný pas. Deti do 15 rokov doklad mať nemusia.'),
  ('Hlásenie pobytu cudzincov',
   'Hostia bez slovenského občianstva musia byť nahlásení cudzineckej polícii (zákon č. 404/2011 Z. z., § 113). Tlačivo Hlásenie pobytu pripravíme z vašich údajov a pri príchode ho len podpíšete.'),
  ('Daň za ubytovanie',
   'Obec Habovka vyberá miestnu daň za ubytovanie 1 € za osobu a noc. Oslobodené sú deti do 15 rokov, seniori nad 70 rokov a držitelia preukazu ZŤP alebo ZŤP/S.'),
]
karty = ''.join('<article class="pov-karta"><h3>%s</h3><p>%s</p></article>' % p for p in POVINNOSTI)

# Účet na úhradu miestnej dane (iný ako pri saune). Kým je prázdny, sekcia sa na stránke nezobrazí.
DAN_IBAN = 'LT193250033372103991'
DAN_PRIJEMCA = 'TS reality s. r. o.'

DAN = '' if not DAN_IBAN else '''
<section class="band" id="dan">
  <div class="wrap">
    <div class="band-head"><p class="eyebrow">Platba</p><h2>Úhrada miestnej dane</h2>
      <p>Daň za ubytovanie je 1 € za osobu a noc. Deti do 15 rokov, seniori nad 70 rokov a držitelia preukazu ZŤP alebo ZŤP/S ju neplatia. Zadajte počet osôb a nocí alebo rovno sumu — QR kód na platbu sa vytvorí sám.</p></div>
    <div class="dan" data-iban="''' + DAN_IBAN + '''" data-prijemca="''' + DAN_PRIJEMCA + '''">
      <form class="dan-form" novalidate>
        <div class="dan-mriezka">
          <label class="sa-pole">Počet platiacich osôb<input name="osoby" type="number" inputmode="numeric" min="0" max="60" step="1" value="2"></label>
          <label class="sa-pole">Počet nocí<input name="noci" type="number" inputmode="numeric" min="0" max="60" step="1" value="1"></label>
          <label class="sa-pole dan-suma">Suma na úhradu (€)<input name="suma" type="number" inputmode="decimal" min="0" max="5000" step="0.01" value="2"></label>
          <label class="sa-pole">Priezvisko (do správy pre prijímateľa)<input name="meno" type="text" autocomplete="family-name" maxlength="40"></label>
        </div>
        <p class="dan-vypocet" aria-live="polite"></p>
      </form>
      <div class="dan-platba sa-platba" aria-live="polite"></div>
    </div>
  </div>
</section>
'''

STRANA = HEAD + '''<title>Povinnosti hostí a online registrácia — Jamy House</title>
<meta name="description" content="Online registrácia hostí Jamy House v Habovke — zápis do knihy ubytovaných, hlásenie pobytu cudzincov a daň za ubytovanie.">
''' + LINKY + '''<header class="nav">
  <div class="wrap">
    <a class="brand" href="/"><img src="img/znacka-cierna.png" alt="" width="190" height="140"><span>JAMY HOUSE</span></a>
    <nav><a href="#povinnosti">Povinnosti</a><a href="#registracia">Registrácia</a>''' + ('<a href="#dan">Miestna daň</a>' if DAN_IBAN else '') + '''<a href="#osobne-udaje">Osobné údaje</a></nav>
    ''' + SAUNA + '''
    <a class="call" href="tel:+421911392233">+421 911 392 233</a>
    <span class="nav-ik">''' + NAV + POV + PARK + '''</span>
  </div>
</header>

<section class="band pov-hlava">
  <div class="wrap">
    <p class="eyebrow">Pre hostí · pred príchodom</p>
    <h1>Povinnosti hostí a online registrácia</h1>
    <p class="pos-lede">Slovenské zákony vyžadujú od každého ubytovaného niekoľko údajov. Vyplňte ich pred príchodom tu na stránke — zaberie to pár minút a pri príchode už len ukážete doklad.</p>
    <a class="btn fill pov-cta" href="#registracia">Vyplniť registráciu</a>
  </div>
</section>

<section class="band" id="povinnosti" style="padding-top:0">
  <div class="wrap">
    <div class="band-head"><p class="eyebrow">Čo treba splniť</p><h2>Povinnosti pri ubytovaní</h2></div>
    <div class="pov-karty">''' + karty + '''</div>
  </div>
</section>

<section class="band band-light" id="registracia">
  <div class="wrap">
    <div class="band-head"><p class="eyebrow">Online registrácia</p><h2>Kniha ubytovaných</h2>
      <p>Údaje zadajte za každého hosťa vrátane detí. Tlačidlom Naskenovať doklad kamerou sa meno, dátum narodenia, číslo dokladu aj adresa vyplnia samy — stačí podržať doklad pred kamerou.</p></div>
    <form class="reg" id="registracia-form" novalidate>
      <fieldset class="reg-pobyt">
        <legend>Pobyt</legend>
        <div class="reg-mriezka">
          <label class="sa-pole reg-siroke">Ubytovanie<select name="objekt" required><option value="horska-chata">Jamy House Penzión</option><option value="apartman-centrum">Jamy House Apartmán</option><option value="penzion-jazero">Chalupa GABO</option><option value="chalupa-vinohrady">Domček Gabko</option></select></label>
          <label class="sa-pole">Príchod<input name="prichod" type="date" required></label>
          <label class="sa-pole">Odchod<input name="odchod" type="date" required></label>
          <label class="sa-pole">E-mail<input name="email" type="email" required autocomplete="email"></label>
          <label class="sa-pole">Telefón<input name="telefon" type="tel" autocomplete="tel"></label>
        </div>
      </fieldset>
      <div class="reg-hostia"></div>
      <button type="button" class="btn reg-pridaj">+ Pridať ďalšieho hosťa</button>
      <p class="reg-suhrn" aria-live="polite"></p>
      <label class="reg-check reg-suhlas"><input type="checkbox" name="pravdive" required> <span>Potvrdzujem, že údaje sú pravdivé a úplné. Beriem na vedomie <a href="#osobne-udaje">informácie o spracúvaní osobných údajov</a>.</span></label>
      <p class="reg-chyba" role="alert" hidden></p>
      <button type="submit" class="btn fill reg-odoslat">Odoslať registráciu</button>
    </form>
    <div class="reg-hotovo" hidden>
      <div class="sa-ok" aria-hidden="true">✓</div>
      <h3>Registrácia je odoslaná</h3>
      <p>Číslo registrácie: <b class="reg-kod"></b></p>
      <p>Ďakujeme. Pri príchode ukážte doklady totožnosti. Hostia bez slovenského občianstva podpíšu pripravené tlačivo Hlásenie pobytu.</p>
      <button type="button" class="btn reg-znova">Registrovať ďalší pobyt</button>
    </div>
''' + HOST + '''
  </div>
</section>

''' + DAN + '''<section class="band" id="osobne-udaje">
  <div class="wrap pov-gdpr">
    <div class="band-head"><p class="eyebrow">GDPR</p><h2>Ochrana osobných údajov</h2></div>
    <dl>
      <dt>Prevádzkovateľ</dt><dd>TS reality s. r. o., Andreja Pavču 333/6, 027 32 Habovka, IČO 52130851, DIČ 2120908746, IČ DPH SK2120908746 — prevádzkovateľ ubytovania Jamy House, penzionjamy@gmail.com</dd>
      <dt>Účel</dt><dd>vedenie knihy ubytovaných, hlásenie pobytu cudzincov a správa miestnej dane za ubytovanie</dd>
      <dt>Právny základ</dt><dd>splnenie zákonnej povinnosti — čl. 6 ods. 1 písm. c) nariadenia GDPR, zákon č. 253/1998 Z. z., zákon č. 404/2011 Z. z. a zákon č. 582/2004 Z. z.</dd>
      <dt>Príjemcovia</dt><dd>cudzinecká polícia (len pri cudzincoch), obec Habovka ako správca dane a štátne orgány, ak o údaje požiadajú podľa zákona</dd>
      <dt>Doklad pri skenovaní</dt><dd>kamera iba číta text priamo vo vašom zariadení — nič sa nefotí, neukladá ani neodosiela a kópiu dokladu si nerobíme</dd>
      <dt>Uloženie</dt><dd>zabezpečená databáza v Európskej únii, prístup majú len správcovia ubytovania</dd>
      <dt>Doba uchovávania</dt><dd>po dobu potrebnú na splnenie zákonných povinností, najviac 5 rokov od konca roka, v ktorom sa pobyt skončil</dd>
      <dt>Vaše práva</dt><dd>prístup k údajom, oprava, obmedzenie spracúvania a podanie sťažnosti na Úrad na ochranu osobných údajov SR. Bez týchto údajov vás podľa zákona nemôžeme ubytovať.</dd>
    </dl>
  </div>
</section>

''' + FOOT + '''

<script src="preklady.js"></script>
<script src="jamy.js"></script>
''' + ('<script src="platba-qr.js"></script>\n' if DAN_IBAN else '') + '''<script src="mrz.js"></script>
<script src="registracia.js"></script>
</html>
'''
open(os.path.join(WEB, 'povinnosti.html'), 'w', encoding='utf-8').write(STRANA)
print('zapísané povinnosti.html')
