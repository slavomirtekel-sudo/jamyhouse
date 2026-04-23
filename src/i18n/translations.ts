export type Lang = "sk" | "pl" | "en";

export const translations = {
  nav: {
    home: { sk: "Domov", pl: "Strona główna", en: "Home" },
    properties: { sk: "Objekty", pl: "Obiekty", en: "Properties" },
    about: { sk: "O nás", pl: "O nas", en: "About us" },
    contact: { sk: "Kontakt", pl: "Kontakt", en: "Contact" },
  },
  hero: {
    title1: { sk: "Objavte ideálne", pl: "Odkryj idealne", en: "Discover the perfect" },
    title2: { sk: "ubytovanie pre vás", pl: "zakwaterowanie dla Ciebie", en: "accommodation for you" },
    subtitle: {
      sk: "Chaty, apartmány a penzióny na tých najkrajších miestach Slovenska.",
      pl: "Domki, apartamenty i pensjonaty w najpiękniejszych miejscach Słowacji.",
      en: "Cottages, apartments and guesthouses in the most beautiful places of Slovakia.",
    },
  },
  index: {
    sectionTitle: { sk: "Jamy Resort", pl: "Jamy Resort", en: "Jamy Resort" },
    sectionSubtitle: {
      sk: "Vyberte si z našej ponuky starostlivo vybraných ubytovaní.",
      pl: "Wybierz spośród naszej starannie dobranej oferty noclegowej.",
      en: "Choose from our carefully selected accommodation options.",
    },
    capacity: {
      sk: "Celková kapacita ubytovania až 50 osôb.",
      pl: "Całkowita pojemność noclegowa do 50 osób.",
      en: "Total accommodation capacity up to 50 persons.",
    },
  },
  about: {
    title: { sk: "O nás", pl: "O nas", en: "About us" },
    p1: {
      sk: "Už viac ako 10 rokov sa venujeme poskytovaniu kvalitného ubytovania na najkrajších miestach Slovenska. Naše objekty sú starostlivo vybrané a udržiavané tak, aby vám poskytli nezabudnuteľný zážitok.",
      pl: "Od ponad 10 lat zajmujemy się zapewnianiem wysokiej jakości zakwaterowania w najpiękniejszych miejscach Słowacji. Nasze obiekty są starannie dobrane i utrzymane, aby zapewnić Ci niezapomniane wrażenia.",
      en: "For over 10 years, we have been providing quality accommodation in the most beautiful places of Slovakia. Our properties are carefully selected and maintained to give you an unforgettable experience.",
    },
    p2: {
      sk: "Každý objekt má svoju vlastnú atmosféru a charakter – od útulných horských chát cez moderné mestské apartmány až po pokojné penzióny pri vode. Veríme, že dobrý oddych začína správnym ubytovaním.",
      pl: "Każdy obiekt ma swój własny klimat i charakter – od przytulnych górskich chat, przez nowoczesne apartamenty miejskie, po spokojne pensjonaty nad wodą. Wierzymy, że dobry wypoczynek zaczyna się od odpowiedniego zakwaterowania.",
      en: "Each property has its own atmosphere and character – from cozy mountain cottages to modern city apartments to peaceful lakeside guesthouses. We believe great rest starts with the right accommodation.",
    },
  },
  contact: {
    title: { sk: "Kontaktujte nás", pl: "Skontaktuj się z nami", en: "Contact us" },
    subtitle: {
      sk: "Máte otázky? Neváhajte sa ozvať, radi vám pomôžeme.",
      pl: "Masz pytania? Nie wahaj się napisać, chętnie pomożemy.",
      en: "Have questions? Don't hesitate to reach out, we'd love to help.",
    },
    phone: { sk: "Telefón", pl: "Telefon", en: "Phone" },
    email: { sk: "Email", pl: "Email", en: "Email" },
    address: { sk: "Adresa", pl: "Adres", en: "Address" },
    namePlaceholder: { sk: "Vaše meno", pl: "Twoje imię", en: "Your name" },
    emailPlaceholder: { sk: "Váš email", pl: "Twój email", en: "Your email" },
    messagePlaceholder: { sk: "Vaša správa", pl: "Twoja wiadomość", en: "Your message" },
    submit: { sk: "Odoslať správu", pl: "Wyślij wiadomość", en: "Send message" },
    toastTitle: { sk: "Správa odoslaná", pl: "Wiadomość wysłana", en: "Message sent" },
    toastDesc: {
      sk: "Ďakujeme, ozveme sa vám čo najskôr.",
      pl: "Dziękujemy, odezwiemy się jak najszybciej.",
      en: "Thank you, we'll get back to you as soon as possible.",
    },
  },
  footer: {
    rights: {
      sk: "© 2026 Jamy.sk — Všetky práva vyhradené",
      pl: "© 2026 Jamy.sk — Wszelkie prawa zastrzeżone",
      en: "© 2026 Jamy.sk — All rights reserved",
    },
  },
  property: {
    from: { sk: "od", pl: "od", en: "from" },
    perNight: { sk: "/ noc", pl: "/ noc", en: "/ night" },
    priceFrom: { sk: "Cena od", pl: "Cena od", en: "Price from" },
    night: { sk: "objekt/za noc", pl: "za noc", en: "per night" },
    equipment: { sk: "Vybavenie", pl: "Wyposażenie", en: "Amenities" },
    capacity: { sk: "Kapacita", pl: "Pojemność", en: "Capacity" },
    persons: { sk: "osôb", pl: "osób", en: "persons" },
    bedrooms: { sk: "Spálne", pl: "Sypialnie", en: "Bedrooms" },
    area: { sk: "Rozloha", pl: "Powierzchnia", en: "Area" },
    contactBtn: { sk: "Kontaktovať", pl: "Skontaktuj się", en: "Contact us" },
    back: { sk: "Späť na prehľad", pl: "Powrót do przeglądu", en: "Back to overview" },
    notFound: { sk: "Objekt sa nenašiel", pl: "Obiekt nie został znaleziony", en: "Property not found" },
    backHome: { sk: "Späť na hlavnú stránku", pl: "Powrót na stronę główną", en: "Back to homepage" },
    whatsappMsg: {
      sk: "Dobrý deň, mám záujem o {name}. Prosím o viac informácií.",
      pl: "Dzień dobry, jestem zainteresowany/a obiektem {name}. Proszę o więcej informacji.",
      en: "Hello, I'm interested in {name}. Please provide more information.",
    },
  },
  properties: {
    "horska-chata": {
      name: { sk: "Jamy House Penzión", pl: "Jamy House Pensjonat", en: "Jamy House Guesthouse" },
      type: { sk: "Jamy House", pl: "Jamy House", en: "Jamy House" },
      shortDescription: {
        sk: "Izby a samostatná kuchyňa v objekte Penziónu Jamy House.",
        pl: "Pokoje i oddzielna kuchnia w obiekcie Pensjonatu Jamy House.",
        en: "Rooms and a separate kitchen in the Jamy House Guesthouse.",
      },
      description: {
        sk: "Tradičná horská chata s moderným interiérom, obklopená ihličnatými lesmi. Ideálne miesto na relax, turistiku aj lyžovanie. K dispozícii je plne vybavená kuchyňa, krb, sauna a veľká terasa s grilovacím kútikom.",
        pl: "Tradycyjny domek górski z nowoczesnym wnętrzem, otoczony lasami iglastymi. Idealne miejsce na relaks, turystykę i narciarstwo. Do dyspozycji w pełni wyposażona kuchnia, kominek, sauna i duży taras z miejscem do grillowania.",
        en: "Traditional mountain cottage with modern interiors, surrounded by coniferous forests. An ideal place for relaxation, hiking and skiing. A fully equipped kitchen, fireplace, sauna and large terrace with BBQ area are available.",
      },
    },
    "apartman-centrum": {
      name: { sk: "Jamy House Apartmán", pl: "Jamy House Apartament", en: "Jamy House Apartment" },
      type: { sk: "Jamy APARTMAN", pl: "Jamy APARTAMENT", en: "Jamy APARTMENT" },
      shortDescription: {
        sk: "Štýlový apartmán v historickom centre mesta.",
        pl: "Stylowy apartament w historycznym centrum miasta.",
        en: "Stylish apartment in the historic city center.",
      },
      description: {
        sk: "Moderný apartmán s vysokými stropmi a veľkými oknami v srdci starého mesta. Všetko na dosah ruky – reštaurácie, kaviarne, galérie aj pamiatky. Plne zariadený s kompletnou kuchyňou a práčkou.",
        pl: "Nowoczesny apartament z wysokimi sufitami i dużymi oknami w sercu starego miasta. Wszystko w zasięgu ręki – restauracje, kawiarnie, galerie i zabytki. W pełni umeblowany z kompletną kuchnią i pralką.",
        en: "Modern apartment with high ceilings and large windows in the heart of the old town. Everything within reach – restaurants, cafés, galleries and landmarks. Fully furnished with a complete kitchen and washing machine.",
      },
    },
    "penzion-jazero": {
      name: { sk: "Chalupa GABO", pl: "Pensjonat nad jeziorem", en: "Lakeside Guesthouse" },
      type: { sk: "Chalupa GABO", pl: "Chata GABO", en: "Cottage GABO" },
      shortDescription: {
        sk: "Rodinný penzión s priamym prístupom k jazeru.",
        pl: "Rodzinny pensjonat z bezpośrednim dostępem do jeziora.",
        en: "Family guesthouse with direct access to the lake.",
      },
      description: {
        sk: "Chalupa Gabo sa nachádza na okraji obce Habovka. 2 chaty ubytujú 20 osôb v 8 spálňach (5 kúpeľní, 5x WC). Ubytovanie je k dispozícii len pre Vás. Pobyt so psom je povolený za poplatok. Vonku sa nachádza altánok, kotlík, terasa, záhradná hojdačka, gril, ohnisko a vonkajšie posedenie. Ubytovanie je vhodné pre rodiny s deťmi, k dispozícii je hračky, detská postieľka, detská stolička a trampolína. Pozemok je oplotený. Parkovanie je možné pre 5 áut pri objekte.\nUbytovanie Gabo sa nachádza na Orave, v nádhernom prostredí Západných Tatier - Roháčov.\nNachádzame sa v Habovke v okrese Tvrdošín, v Žilinskom kraji.\n\n\nPonúkame ubytovanie v 2 samostatných objektoch s veľkou záhradou a uzavretým parkoviskom. K dispozícii je trampolína,stolný tenis, sauna v prírode, altánok. V chalupe sa nachádzajú v podkroví 2 apartmány s kuchynským kútom, kúpeľňou a televízorom. Na prízemí sú 2 izby, jedáleň, kuchyňa, 2 sociálne zariadenia a televízor. V samostatnom domčeku sú 3 izby, televízor, kuchynka a sociálne zariadenie.",
        pl: "Spokojny pensjonat nad brzegiem jeziora z prywatnym molo i plażą. Każdy pokój ma własny balkon z widokiem na wodę. Śniadanie v cenie, możliwość wypożyczenia łódek i rowerów. Idealny dla rodzin i par.",
        en: "Peaceful guesthouse on the lakeshore with a private pier and beach. Each room has its own balcony with a water view. Breakfast included, boat and bicycle rental available. Ideal for families and couples.",
      },
    },
    "chalupa-vinohrady": {
      name: { sk: "Chalupa vo vinohradoch", pl: "Chata w winnicach", en: "Vineyard Cottage" },
      type: { sk: "Domček Gabko", pl: "Domek Gabko", en: "House Gabko" },
      shortDescription: {
        sk: "Zrekonštruovaná chalupa uprostred viníc s degustačnou pivnicou.",
        pl: "Odrestaurowana chata pośród winnic z piwnicą degustacyjną.",
        en: "Renovated cottage among vineyards with a tasting cellar.",
      },
      description: {
        sk: "Historická chalupa citlivo zrekonštruovaná s dôrazom na autentickosť. Nachádza sa v malebnom prostredí vinohradov s vlastnou degustačnou pivnicou. K dispozícii je záhrada, vonkajšie posedenie a vírivka.",
        pl: "Zabytkowa chata starannie odrestaurowana z naciskiem na autentyczność. Znajduje się w malowniczym otoczeniu winnic z własną piwnicą degustacyjną. Do dyspozycji ogród, miejsce do siedzenia na zewnątrz i jacuzzi.",
        en: "Historic cottage sensitively renovated with an emphasis on authenticity. Located in the picturesque setting of vineyards with its own tasting cellar. A garden, outdoor seating and hot tub are available.",
      },
    },
    restauracia: {
      name: { sk: "Jamy House Reštaurácia", pl: "Jamy House Restauracja", en: "Jamy House Restaurant" },
      type: { sk: "Reštaurácia", pl: "Restauracja", en: "Restaurant" },
      shortDescription: {
        sk: "Reštaurácia s domácou kuchyňou v srdci Jamy House.",
        pl: "Restauracja z domową kuchnią w sercu Jamy House.",
        en: "Restaurant with home-style cooking in the heart of Jamy House.",
      },
      description: {
        sk: "Moderná reštaurácia s industriálnym dizajnom a domácou atmosférou. Podávame tradičné aj moderné jedlá z lokálnych surovín. Priestor je ideálny na rodinné oslavy, firemné akcie aj romantické večere.",
        pl: "Nowoczesna restauracja z industrialnym designem i domową atmosferą. Serwujemy tradycyjne i nowoczesne dania z lokalnych składników. Przestrzeń idealna na rodzinne uroczystości, imprezy firmowe i romantyczne kolacje.",
        en: "Modern restaurant with industrial design and a homely atmosphere. We serve traditional and modern dishes from local ingredients. The space is ideal for family celebrations, corporate events and romantic dinners.",
      },
    },
    wellness: {
      name: { sk: "Jamy House Wellness", pl: "Jamy House Wellness", en: "Jamy House Wellness" },
      type: { sk: "Wellness", pl: "Wellness", en: "Wellness" },
      shortDescription: {
        sk: "Sauna a relaxačná zóna v drevenom zrube Jamy House.",
        pl: "Sauna i strefa relaksu w drewnianym domu Jamy House.",
        en: "Sauna and relaxation zone in the Jamy House log cabin.",
      },
      description: {
        sk: "Wellness zóna v tradičnom drevenom zrube s fínskou saunou, oddychovou miestnosťou a vonkajším posedením. Ideálne miesto na regeneráciu po turistike alebo lyžovaní. K dispozícii celoročne.",
        pl: "Strefa wellness w tradycyjnym drewnianym domu z sauną fińską, pokojem relaksacyjnym i miejscem do siedzenia na zewnątrz. Idealne miejsce na regenerację po turystyce lub narciarstwie. Dostępne przez cały rok.",
        en: "Wellness zone in a traditional log cabin with Finnish sauna, relaxation room and outdoor seating. An ideal place for recovery after hiking or skiing. Available year-round.",
      },
    },
  },
  amenities: {
    WiFi: { sk: "WiFi", pl: "WiFi", en: "WiFi" },
    Parkovanie: { sk: "Parkovanie", pl: "Parking", en: "Parking" },
    Kuchyňa: { sk: "Kuchyňa", pl: "Kuchnia", en: "Kitchen" },
    Krb: { sk: "Krb", pl: "Kominek", en: "Fireplace" },
    Sauna: { sk: "Sauna", pl: "Sauna", en: "Sauna" },
    Terasa: { sk: "Terasa", pl: "Taras", en: "Terrace" },
    Gril: { sk: "Gril", pl: "Grill", en: "BBQ Grill" },
    Práčka: { sk: "Práčka", pl: "Pralka", en: "Washing machine" },
    TV: { sk: "TV", pl: "TV", en: "TV" },
    Klimatizácia: { sk: "Klimatizácia", pl: "Klimatyzacja", en: "Air conditioning" },
    Raňajky: { sk: "Raňajky", pl: "Śniadanie", en: "Breakfast" },
    Balkón: { sk: "Balkón", pl: "Balkon", en: "Balcony" },
    "Požičovňa bicyklov": { sk: "Požičovňa bicyklov", pl: "Wypożyczalnia rowerów", en: "Bicycle rental" },
    Pláž: { sk: "Pláž", pl: "Plaża", en: "Beach" },
    Záhrada: { sk: "Záhrada", pl: "Ogród", en: "Garden" },
    Vírivka: { sk: "Vírivka", pl: "Jacuzzi", en: "Hot tub" },
    Pivnica: { sk: "Pivnica", pl: "Piwnica", en: "Wine cellar" },
    Bar: { sk: "Bar", pl: "Bar", en: "Bar" },
    "Súkromné akcie": { sk: "Súkromné akcie", pl: "Imprezy prywatne", en: "Private events" },
    "Detský kútik": { sk: "Detský kútik", pl: "Kącik dla dzieci", en: "Children's corner" },
    "Fínska sauna": { sk: "Fínska sauna", pl: "Sauna fińska", en: "Finnish sauna" },
    "Oddychová zóna": { sk: "Oddychová zóna", pl: "Strefa relaksu", en: "Relaxation zone" },
    "Vonkajšie posedenie": { sk: "Vonkajšie posedenie", pl: "Miejsce na zewnątrz", en: "Outdoor seating" },
    Sprchy: { sk: "Sprchy", pl: "Prysznice", en: "Showers" },
  },
} as const;

export type Translations = typeof translations;
