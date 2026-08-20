# Jamy House — web

Zdrojový kód webu **[www.jamy.sk](https://www.jamy.sk)** — ubytovanie Jamy House
(penzión, apartmán, chalupy), reštaurácia a wellness.

Toto je jediný zdroj pravdy pre tento web. Repozitár `jamy-web` je archív a
neobsahuje žiadny kód.

## Technológie

Vite · React 18 · TypeScript · Tailwind CSS · shadcn/ui · React Router · Vitest

## Spustenie lokálne

Potrebuješ Node.js 20+.

```sh
git clone https://github.com/slavomirtekel-sudo/jamyhouse
cd jamyhouse
npm install
npm run dev
```

Dev server beží na **http://localhost:8080**.

## Príkazy

| Príkaz | Čo robí |
|---|---|
| `npm run dev` | Vývojový server s hot reloadom |
| `npm run build` | Produkčný build do `dist/` |
| `npm run preview` | Lokálne zobrazenie produkčného buildu |
| `npm run lint` | ESLint |
| `npm test` | Testy (Vitest) |

## Štruktúra

```
src/
  data/properties.ts     ← ubytovacie objekty (názvy, ceny, kapacity, vybavenie)
  i18n/translations.ts   ← texty webu (SK / PL / EN)
  components/            ← Hero, Navbar, PropertyCard, AboutSection,
                            ContactSection, Footer + shadcn/ui v components/ui
  pages/                 ← Index, PropertyDetail, NotFound
  assets/                ← fotky objektov
public/                  ← favicon, og-image.jpg, robots.txt
```

**Najčastejšie úpravy:** obsah objektov sa mení v `src/data/properties.ts`,
texty a preklady v `src/i18n/translations.ts`.

## Nasadenie

Web beží na hostingu **Websupport**. Nasadzuje sa automaticky: po každej
zmene v vetve `main` sa cez GitHub Actions spustia testy, web sa zbuilduje
a výsledok z `dist/` sa nahrá na hosting cez FTPS.

Workflow: `.github/workflows/deploy.yml`. Dá sa spustiť aj ručne v záložke
**Actions** tlačidlom *Run workflow*.

### Čo treba nastaviť na GitHube (jednorazovo)

V *Settings → Secrets and variables → Actions* pridaj tri **secrets**
s prístupovými údajmi k FTP z Websupportu:

| Secret | Hodnota |
|---|---|
| `FTP_SERVER` | FTP server, napr. `ftp.jamy.sk` |
| `FTP_USERNAME` | FTP prihlasovacie meno |
| `FTP_PASSWORD` | FTP heslo |

Ak sa web na hostingu nenachádza v priečinku `/web/`, pridaj v tej istej
sekcii ešte **variable** `FTP_SERVER_DIR` so správnou cestou.

### Podstránky a `.htaccess`

Súbor `public/.htaccess` je pre funkčnosť webu nutný. Web je jednostránková
aplikácia — adresy ako `/objekt/chalupa-gabo` neexistujú ako súbory a
rozhoduje o nich až JavaScript. Bez tohto súboru by hosting pri priamom
otvorení takej adresy alebo po obnovení stránky (F5) vrátil chybu 404.
Rieši aj kompresiu a cachovanie. Nemazať.
