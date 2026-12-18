#!/usr/bin/env python3
"""Doplní do všetkých web/*.html značky pre náhľad odkazu (Facebook, WhatsApp, Messenger…):
og:title, og:description, og:image (1200×630), og:url a meta description.
Obrázky náhľadov vyrobí do web/img/og/. Spúšťa sa aj pri nasadení (deploy.yml),
takže náhľady ostanú aj po pregenerovaní stránok. Spustenie: python3 nastroje/og.py"""
import os, re, html

WEB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web')
URL = 'https://www.jamy.sk/'

# stránka: (zdrojová fotka, (y-stred výrezu 0..1), titulok, popis)
STRANKY = {
    'index.html': ('img/hero.jpg', 0.44, 'Jamy Resort Habovka — ubytovanie pod Roháčmi',
                   'Penzión, apartmán, chalupa GABO a domček Gabko v Habovke pri Roháčoch. Sauna, reštaurácia, altánok a parkovanie v areáli. Dá sa prenajať aj celý objekt.'),
    'penzion.html': ('img/p/p-hero.jpg', 0.5, 'Jamy House Penzión — Habovka',
                     'Novostavba pri potoku pre 17 hostí, s relaxačnou zónou a výhľadom na západ slnka — kúsok od lyžiarskych svahov. Hodnotenie hostí 9,8 z 10.'),
    'penzion-prizemie.html': ('img/p/p-hero.jpg', 0.5, 'Prízemie penziónu — Jamy House Habovka',
                              'Kuchyňa, jedáleň a obývačka penziónu Jamy House. Kliknite na miestnosť v pôdoryse a pozrite si jej fotky.'),
    'penzion-poschodie.html': ('img/izby/po-4-1.jpg', 0.5, '1. poschodie penziónu — Jamy House Habovka',
                               'Štyri izby s vlastnou kúpeľňou — dve rodinné trojlôžkové a dve Deluxe dvojlôžkové. Kliknite na izbu v pôdoryse a pozrite si jej fotky.'),
    'penzion-podkrovie.html': ('img/p/g-podkrovie.jpg', 0.5, 'Podkrovie penziónu — Jamy House Habovka',
                               'Drevené podkrovie s päťlôžkovou izbou a otvorenou spálňou s dvoma lôžkami — pre partiu alebo väčšiu rodinu.'),
    'apartman.html': ('img/o/apartman-hero.jpg', 0.5, 'Jamy House Apartmán — Habovka',
                      'Celý apartmán pre jednu skupinu — tri spálne, dve kúpeľne, záhrada, sauna v areáli. Hodnotenie hostí 9,9 z 10.'),
    'chalupa-gabo.html': ('img/o/chalupa-hero.jpg', 0.5, 'Chalupa GABO — Habovka',
                          'Samostatný objekt pre skupinu až pätnástich. Dva rodinné apartmány v podkroví, dve izby a jedáleň na prízemí.'),
    'domcek-gabko.html': ('img/o/domcek-hero.jpg', 0.5, 'Domček Gabko — Habovka',
                          'Menšia samostatná chatka na tom istom pozemku ako Chalupa GABO — celá len pre vás.'),
    'restauracia.html': ('img/p/g-jedalen.jpg', 0.5, 'Jamy House Reštaurácia — Habovka',
                         'Industriálny dizajn a domáca atmosféra. Tradičné aj moderné jedlá z lokálnych surovín.'),
    'wellness.html': ('img/o/wellness-hero.jpg', 0.5, 'Jamy House Wellness — Habovka',
                      'Fínska sauna v tradičnom drevenom zrube, oddychová miestnosť a vonkajšie posedenie. Celoročne. Rezervácia online.'),
    'altanok.html': ('img/o/altanok-hero.jpg', 0.5, 'Záhradný altánok — Habovka',
                     'Krytý altánok s krbom v lesíku medzi dvoma riekami. Stôl pre pätnástich, prípojka 230 V.'),
    'parkovanie.html': ('img/parkovanie-dron.jpg', 0.5, 'Parkovanie — Jamy House Habovka',
                        'Kde zaparkovať v Jamy House v Habovke — letecký pohľad na areál s vyznačenými parkovacími miestami.'),
    'povinnosti.html': ('img/hero.jpg', 0.44, 'Online registrácia hostí — Jamy House Habovka',
                        'Zapíšte sa do knihy ubytovaných ešte pred príchodom — doklad stačí naskenovať kamerou telefónu.'),
}


def obrazok(zdroj, stred, ciel):
    """Výrez 1200×630 (1.91:1) zo zdrojovej fotky."""
    if os.path.exists(ciel):  # nový obrázok: zmaž starý súbor v web/img/og a spusti znova
        return
    from PIL import Image
    im = Image.open(zdroj).convert('RGB')
    w, h = im.size
    r = 1200 / 630
    if w / h > r:
        nw = int(h * r); x = (w - nw) // 2
        im = im.crop((x, 0, x + nw, h))
    else:
        nh = int(w / r); y = int(min(max(h * stred - nh / 2, 0), h - nh))
        im = im.crop((0, y, w, y + nh))
    im = im.resize((1200, 630), Image.LANCZOS)
    im.save(ciel, quality=85, optimize=True, progressive=True)


def main():
    os.makedirs(os.path.join(WEB, 'img', 'og'), exist_ok=True)
    for f in sorted(os.listdir(WEB)):
        if not f.endswith('.html'):
            continue
        cesta = os.path.join(WEB, f)
        s = open(cesta, encoding='utf-8').read()
        if '<title>' not in s:
            continue
        zdroj, stred, titul, popis = STRANKY.get(f, STRANKY['index.html'])
        if f not in STRANKY:
            titul = re.search(r'<title>([^<]*)</title>', s).group(1)
        meno = os.path.splitext(f)[0]
        obrazok(os.path.join(WEB, zdroj), stred, os.path.join(WEB, 'img', 'og', meno + '.jpg'))
        adresa = URL if f == 'index.html' else URL + f
        e = lambda t: html.escape(t, quote=True)
        blok = ('<!-- og -->\n'
                '<meta name="description" content="%s">\n' % e(popis) +
                '<meta property="og:type" content="website">\n'
                '<meta property="og:site_name" content="Jamy Resort Habovka">\n'
                '<meta property="og:locale" content="sk_SK">\n'
                '<meta property="og:title" content="%s">\n' % e(titul) +
                '<meta property="og:description" content="%s">\n' % e(popis) +
                '<meta property="og:url" content="%s">\n' % adresa +
                '<meta property="og:image" content="%simg/og/%s.jpg">\n' % (URL, meno) +
                '<meta property="og:image:width" content="1200">\n'
                '<meta property="og:image:height" content="630">\n'
                '<meta property="og:image:alt" content="%s">\n' % e(titul) +
                '<meta name="twitter:card" content="summary_large_image">\n'
                '<!-- /og -->')
        s = re.sub(r'\n?<!-- og -->.*?<!-- /og -->', '', s, flags=re.S)
        s = re.sub(r'\n<meta name="description" content="[^"]*">', '', s)
        s = re.sub(r'(<title>[^<]*</title>)', lambda m: m.group(1) + '\n' + blok, s, count=1)
        open(cesta, 'w', encoding='utf-8').write(s)
        print('og:', f)


if __name__ == '__main__':
    main()
