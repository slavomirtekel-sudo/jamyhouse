export type Lang = "sk" | "pl";

export const translations = {
  nav: {
    home: { sk: "Domov", pl: "Strona główna" },
    properties: { sk: "Objekty", pl: "Obiekty" },
    about: { sk: "O nás", pl: "O nas" },
    contact: { sk: "Kontakt", pl: "Kontakt" },
  },
  hero: {
    title1: { sk: "Objavte ideálne", pl: "Odkryj idealne" },
    title2: { sk: "ubytovanie pre vás", pl: "zakwaterowanie dla Ciebie" },
    subtitle: {
      sk: "Chaty, apartmány a penzióny na tých najkrajších miestach Slovenska.",
      pl: "Domki, apartamenty i pensjonaty w najpiękniejszych miejscach Słowacji.",
    },
  },
  index: {
    sectionTitle: { sk: "Jamy Resort", pl: "Jamy Resort" },
    sectionSubtitle: {
      sk: "Vyberte si z našej ponuky starostlivo vybraných ubytovaní.",
      pl: "Wybierz spośród naszej starannie dobranej oferty noclegowej.",
    },
    capacity: {
      sk: "Celková kapacita ubytovania až 50 osôb.",
      pl: "Całkowita pojemność noclegowa do 50 osób.",
    },
  },
  about: {
    title: { sk: "O nás", pl: "O nas" },
    p1: {
      sk: "Už viac ako 10 rokov sa venujeme poskytovaniu kvalitného ubytovania na najkrajších miestach Slovenska. Naše objekty sú starostlivo vybrané a udržiavané tak, aby vám poskytli nezabudnuteľný zážitok.",
      pl: "Od ponad 10 lat zajmujemy się zapewnianiem wysokiej jakości zakwaterowania w najpiękniejszych miejscach Słowacji. Nasze obiekty są starannie dobrane i utrzymane, aby zapewnić Ci niezapomniane wrażenia.",
    },
    p2: {
      sk: "Každý objekt má svoju vlastnú atmosféru a charakter – od útulných horských chát cez moderné mestské apartmány až po pokojné penzióny pri vode. Veríme, že dobrý oddych začína správnym ubytovaním.",
      pl: "Każdy obiekt ma swój własny klimat i charakter – od przytulnych górskich chat, przez nowoczesne apartamenty miejskie, po spokojne pensjonaty nad wodą. Wierzymy, że dobry wypoczynek zaczyna się od odpowiedniego zakwaterowania.",
    },
  },
  contact: {
    title: { sk: "Kontaktujte nás", pl: "Skontaktuj się z nami" },
    subtitle: {
      sk: "Máte otázky? Neváhajte sa ozvať, radi vám pomôžeme.",
      pl: "Masz pytania? Nie wahaj się napisać, chętnie pomożemy.",
    },
    phone: { sk: "Telefón", pl: "Telefon" },
    email: { sk: "Email", pl: "Email" },
    address: { sk: "Adresa", pl: "Adres" },
    namePlaceholder: { sk: "Vaše meno", pl: "Twoje imię" },
    emailPlaceholder: { sk: "Váš email", pl: "Twój email" },
    messagePlaceholder: { sk: "Vaša správa", pl: "Twoja wiadomość" },
    submit: { sk: "Odoslať správu", pl: "Wyślij wiadomość" },
    toastTitle: { sk: "Správa odoslaná", pl: "Wiadomość wysłana" },
    toastDesc: {
      sk: "Ďakujeme, ozveme sa vám čo najskôr.",
      pl: "Dziękujemy, odezwiemy się jak najszybciej.",
    },
  },
  footer: {
    rights: {
      sk: "© 2026 Jamy.sk — Všetky práva vyhradené",
      pl: "© 2026 Jamy.sk — Wszelkie prawa zastrzeżone",
    },
  },
  property: {
    from: { sk: "od", pl: "od" },
    perNight: { sk: "/ noc", pl: "/ noc" },
    priceFrom: { sk: "Cena od", pl: "Cena od" },
    night: { sk: "za noc", pl: "za noc" },
    equipment: { sk: "Vybavenie", pl: "Wyposażenie" },
    capacity: { sk: "Kapacita", pl: "Pojemność" },
    persons: { sk: "osôb", pl: "osób" },
    bedrooms: { sk: "Spálne", pl: "Sypialnie" },
    area: { sk: "Rozloha", pl: "Powierzchnia" },
    contactBtn: { sk: "Kontaktovať", pl: "Skontaktuj się" },
    back: { sk: "Späť na prehľad", pl: "Powrót do przeglądu" },
    notFound: { sk: "Objekt sa nenašiel", pl: "Obiekt nie został znaleziony" },
    backHome: { sk: "Späť na hlavnú stránku", pl: "Powrót na stronę główną" },
    whatsappMsg: {
      sk: "Dobrý deň, mám záujem o {name}. Prosím o viac informácií.",
      pl: "Dzień dobry, jestem zainteresowany/a obiektem {name}. Proszę o więcej informacji.",
    },
  },
  // Property data translations
  properties: {
    "horska-chata": {
      name: { sk: "Jamy House Penzión", pl: "Jamy House Pensjonat" },
      type: { sk: "Jamy House", pl: "Jamy House" },
      shortDescription: {
        sk: "Izby a samostatná kuchyňa v objekte Penziónu Jamy House.",
        pl: "Pokoje i oddzielna kuchnia w obiekcie Pensjonatu Jamy House.",
      },
      description: {
        sk: "Tradičná horská chata s moderným interiérom, obklopená ihličnatými lesmi. Ideálne miesto na relax, turistiku aj lyžovanie. K dispozícii je plne vybavená kuchyňa, krb, sauna a veľká terasa s grilovacím kútikom.",
        pl: "Tradycyjny domek górski z nowoczesnym wnętrzem, otoczony lasami iglastymi. Idealne miejsce na relaks, turystykę i narciarstwo. Do dyspozycji w pełni wyposażona kuchnia, kominek, sauna i duży taras z miejscem do grillowania.",
      },
    },
    "apartman-centrum": {
      name: { sk: "Jamy House Apartmán", pl: "Jamy House Apartament" },
      type: { sk: "Jamy APARTMAN", pl: "Jamy APARTAMENT" },
      shortDescription: {
        sk: "Štýlový apartmán v historickom centre mesta.",
        pl: "Stylowy apartament w historycznym centrum miasta.",
      },
      description: {
        sk: "Moderný apartmán s vysokými stropmi a veľkými oknami v srdci starého mesta. Všetko na dosah ruky – reštaurácie, kaviarne, galérie aj pamiatky. Plne zariadený s kompletnou kuchyňou a práčkou.",
        pl: "Nowoczesny apartament z wysokimi sufitami i dużymi oknami w sercu starego miasta. Wszystko w zasięgu ręki – restauracje, kawiarnie, galerie i zabytki. W pełni umeblowany z kompletną kuchnią i pralką.",
      },
    },
    "penzion-jazero": {
      name: { sk: "Penzión pri jazere", pl: "Pensjonat nad jeziorem" },
      type: { sk: "Chalupa GABo", pl: "Chata GABo" },
      shortDescription: {
        sk: "Rodinný penzión s priamym prístupom k jazeru.",
        pl: "Rodzinny pensjonat z bezpośrednim dostępem do jeziora.",
      },
      description: {
        sk: "Pokojný penzión na brehu jazera so súkromným mólo a pláži. Každá izba má vlastný balkón s výhľadom na vodu. Raňajky v cene, možnosť zapožičania člnov a bicyklov. Ideálne pre rodiny aj páry.",
        pl: "Spokojny pensjonat nad brzegiem jeziora z prywatnym molo i plażą. Każdy pokój ma własny balkon z widokiem na wodę. Śniadanie w cenie, możliwość wypożyczenia łódek i rowerów. Idealny dla rodzin i par.",
      },
    },
    "chalupa-vinohrady": {
      name: { sk: "Chalupa vo vinohradoch", pl: "Chata w winnicach" },
      type: { sk: "Domček Gabko", pl: "Domek Gabko" },
      shortDescription: {
        sk: "Zrekonštruovaná chalupa uprostred viníc s degustačnou pivnicou.",
        pl: "Odrestaurowana chata pośród winnic z piwnicą degustacyjną.",
      },
      description: {
        sk: "Historická chalupa citlivo zrekonštruovaná s dôrazom na autentickosť. Nachádza sa v malebnom prostredí vinohradov s vlastnou degustačnou pivnicou. K dispozícii je záhrada, vonkajšie posedenie a vírivka.",
        pl: "Zabytkowa chata starannie odrestaurowana z naciskiem na autentyczność. Znajduje się w malowniczym otoczeniu winnic z własną piwnicą degustacyjną. Do dyspozycji ogród, miejsce do siedzenia na zewnątrz i jacuzzi.",
      },
    },
    restauracia: {
      name: { sk: "Jamy House Reštaurácia", pl: "Jamy House Restauracja" },
      type: { sk: "Reštaurácia", pl: "Restauracja" },
      shortDescription: {
        sk: "Reštaurácia s domácou kuchyňou v srdci Jamy House.",
        pl: "Restauracja z domową kuchnią w sercu Jamy House.",
      },
      description: {
        sk: "Moderná reštaurácia s industriálnym dizajnom a domácou atmosférou. Podávame tradičné aj moderné jedlá z lokálnych surovín. Priestor je ideálny na rodinné oslavy, firemné akcie aj romantické večere.",
        pl: "Nowoczesna restauracja z industrialnym designem i domową atmosferą. Serwujemy tradycyjne i nowoczesne dania z lokalnych składników. Przestrzeń idealna na rodzinne uroczystości, imprezy firmowe i romantyczne kolacje.",
      },
    },
    wellness: {
      name: { sk: "Jamy House Wellness", pl: "Jamy House Wellness" },
      type: { sk: "Wellness", pl: "Wellness" },
      shortDescription: {
        sk: "Sauna a relaxačná zóna v drevenom zrube Jamy House.",
        pl: "Sauna i strefa relaksu w drewnianym domu Jamy House.",
      },
      description: {
        sk: "Wellness zóna v tradičnom drevenom zrube s fínskou saunou, oddychovou miestnosťou a vonkajším posedením. Ideálne miesto na regeneráciu po turistike alebo lyžovaní. K dispozícii celoročne.",
        pl: "Strefa wellness w tradycyjnym drewnianym domu z sauną fińską, pokojem relaksacyjnym i miejscem do siedzenia na zewnątrz. Idealne miejsce na regenerację po turystyce lub narciarstwie. Dostępne przez cały rok.",
      },
    },
  },
  // Amenities translations
  amenities: {
    WiFi: { sk: "WiFi", pl: "WiFi" },
    Parkovanie: { sk: "Parkovanie", pl: "Parking" },
    Kuchyňa: { sk: "Kuchyňa", pl: "Kuchnia" },
    Krb: { sk: "Krb", pl: "Kominek" },
    Sauna: { sk: "Sauna", pl: "Sauna" },
    Terasa: { sk: "Terasa", pl: "Taras" },
    Gril: { sk: "Gril", pl: "Grill" },
    Práčka: { sk: "Práčka", pl: "Pralka" },
    TV: { sk: "TV", pl: "TV" },
    Klimatizácia: { sk: "Klimatizácia", pl: "Klimatyzacja" },
    Raňajky: { sk: "Raňajky", pl: "Śniadanie" },
    Balkón: { sk: "Balkón", pl: "Balkon" },
    "Požičovňa bicyklov": { sk: "Požičovňa bicyklov", pl: "Wypożyczalnia rowerów" },
    Pláž: { sk: "Pláž", pl: "Plaża" },
    Záhrada: { sk: "Záhrada", pl: "Ogród" },
    Vírivka: { sk: "Vírivka", pl: "Jacuzzi" },
    Pivnica: { sk: "Pivnica", pl: "Piwnica" },
    Bar: { sk: "Bar", pl: "Bar" },
    "Súkromné akcie": { sk: "Súkromné akcie", pl: "Imprezy prywatne" },
    "Detský kútik": { sk: "Detský kútik", pl: "Kącik dla dzieci" },
    "Fínska sauna": { sk: "Fínska sauna", pl: "Sauna fińska" },
    "Oddychová zóna": { sk: "Oddychová zóna", pl: "Strefa relaksu" },
    "Vonkajšie posedenie": { sk: "Vonkajšie posedenie", pl: "Miejsce na zewnątrz" },
    Sprchy: { sk: "Sprchy", pl: "Prysznice" },
  },
} as const;

export type Translations = typeof translations;
