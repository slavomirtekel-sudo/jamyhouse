# Jamy House — web jamy.sk

Zdrojové súbory webu **[www.jamy.sk](https://www.jamy.sk)** — Jamy Resort v Habovke
(penzión, apartmán, Chalupa GABO, Domček Gabko, reštaurácia, wellness, záhradný altánok).

**Toto je jediný zdroj pravdy.** Čo je v priečinku `web/` na vetve `main`, to je na webe.
Súbory sa na hosting nenahrávajú ručne.

## Ako sa robí zmena

1. Upraví sa súbor v `web/` (text v HTML, štýl v `styl.css`, fotka v `web/img/`).
2. Zmena sa uloží do vetvy `main`.
3. GitHub Actions skontroluje odkazy a nahrá web na hosting (cca 1–2 minúty).

## Štruktúra

```
web/
  index.html            hlavná stránka
  penzion.html          podstránky objektov
  apartman.html
  chalupa-gabo.html
  domcek-gabko.html
  restauracia.html
  wellness.html
  altanok.html
  styl.css              vzhľad celého webu
  preklady.js           preklady textov stránok do PL a EN (kľúč = slovenský text)
  jamy.js               prepínač jazyka SK/PL/EN, kalendár obsadenosti (Supabase), WhatsApp
  img/                  titulné fotky objektov, logo
  img/o/                fotogalérie (meno-01.jpg …) a titulky podstránok
  img/p/                fotogaléria penziónu
  img/pod/              pôdorysy penziónu
  sprava/               administrácia (prihlásenie e-mailom, úpravy v databáze)
```

Fotogaléria podstránky je zoznam `FOTKY` v jej HTML; fotka `["chalupa-05", …]`
sa načíta z `img/o/chalupa-05.jpg`.

Ceny, čísla objektov a obsadenosť sa načítavajú naživo zo Supabase (`jamy.js`) a menia sa
cez administráciu na **jamy.sk/sprava/**, nie v HTML.

## Preklady (SK / PL / EN)

Slovenský text je priamo v HTML. Poľský a anglický preklad každej vety je
v `web/preklady.js` — kľúčom je slovenský text presne tak, ako je na stránke.
Keď zmeníte alebo pridáte slovenský text, doplňte/zmeňte ho aj v `preklady.js`.
Kontrola `nastroje/kontrola-prekladov.py` beží pri každom nasadení a chýbajúce
preklady vypíše ako upozornenie. Návštevník z Poľska dostane web po poľsky,
zo Slovenska/Česka po slovensky, ostatní po anglicky; prepnúť sa dá vpravo hore.

## Nasadenie

Workflow `.github/workflows/deploy.yml` nahráva `web/` cez FTPS na Websupport.
Potrebuje v *Settings → Secrets and variables → Actions*:

| Secret | Hodnota |
|---|---|
| `FTP_SERVER` | FTP server z Websupportu |
| `FTP_USERNAME` | FTP meno |
| `FTP_PASSWORD` | FTP heslo |

Cieľový priečinok na FTP je `/jamy.sk/web/` (overené – odtiaľ Websupport zobrazuje jamy.sk).
Ak by sa zmenil, nastav **variable** `FTP_SERVER_DIR`.

Na Websupporte musí byť pre FTP vypnutá **GEO ochrana** (alebo povolené USA) —
GitHub nahráva zo serverov v zahraničí.

## Lokálny náhľad

```sh
cd web && python3 -m http.server 8080
```
