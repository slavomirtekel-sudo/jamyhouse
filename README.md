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

Produkčný build (`npm run build`) vytvorí statické súbory v `dist/`, ktoré sa
dajú hostovať kdekoľvek (Netlify, Vercel, GitHub Pages, vlastný hosting).

> **Pozn.:** Projekt bol pôvodne založený cez Lovable, ktorý sa už nepoužíva.
> Automatický deploy zatiaľ nie je v repozitári nastavený — treba ho doplniť.
