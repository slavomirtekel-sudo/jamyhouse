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
  jamy.js               preklady SK/PL/EN, kalendár obsadenosti (Supabase), WhatsApp
  img/                  titulné fotky objektov, logo
  img/o/                fotogalérie (meno-01.jpg …) a titulky podstránok
  img/pod/              pôdorysy penziónu
```

Fotogaléria podstránky je zoznam `FOTKY` v jej HTML; fotka `["chalupa-05", …]`
sa načíta z `img/o/chalupa-05.jpg`.

Obsadenosť sa načítava naživo zo Supabase (`jamy.js`); v HTML sa nemení.

## Nasadenie

Workflow `.github/workflows/deploy.yml` nahráva `web/` cez FTPS na Websupport.
Potrebuje v *Settings → Secrets and variables → Actions*:

| Secret | Hodnota |
|---|---|
| `FTP_SERVER` | FTP server z Websupportu |
| `FTP_USERNAME` | FTP meno |
| `FTP_PASSWORD` | FTP heslo |

Cieľový priečinok je `/jamy.sk/web/`; ak je na FTP iný, nastav **variable**
`FTP_SERVER_DIR`.

Na Websupporte musí byť pre FTP vypnutá **GEO ochrana** (alebo povolené USA) —
GitHub nahráva zo serverov v zahraničí.

## Lokálny náhľad

```sh
cd web && python3 -m http.server 8080
```
