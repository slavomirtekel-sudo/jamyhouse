import chalupaGaboImg from "@/assets/chalupa-gabo-2.jpg";
import penzionJazeroMainImg from "@/assets/penzion-jazero-main.jpg";
import penzionJazeroInterierImg from "@/assets/penzion-jazero-interier.jpg";
import apartmanCentrumImg from "@/assets/apartman-centrum.webp";
import domcekGabkoImg from "@/assets/domcek-gabko.jpg";
import jamyHouseImg from "@/assets/jamy-house.jpg";
import restauraciaImg from "@/assets/restauracia-jamy.jpg";
import wellnessImg from "@/assets/wellness-jamy.png";

export interface Property {
  id: string;
  name: string;
  type: string;
  shortDescription: string;
  description: string;
  capacity: number;
  bedrooms: number;
  area: number;
  priceFrom: number;
  image: string;
  gallery: string[];
  amenities: string[];
  contact?: string;
}

export const properties: Property[] = [
  {
    id: "horska-chata",
    name: "Jamy House Penzión",
    type: "Jamy House",
    shortDescription: "Izby a samostatná kuchyňa v objekte Penziónu Jamy House.",
    description:
      "Tradičná horská chata s moderným interiérom, obklopená ihličnatými lesmi. Ideálne miesto na relax, turistiku aj lyžovanie. K dispozícii je plne vybavená kuchyňa, krb, sauna a veľká terasa s grilovacím kútikom.",
    capacity: 16,
    bedrooms: 5,
    area: 120,
    priceFrom: 120,
    image: jamyHouseImg,
    gallery: [
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80",
      "https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=800&q=80",
      "https://images.unsplash.com/photo-1595521624992-48a59aef95e3?w=800&q=80",
    ],
    amenities: ["WiFi", "Parkovanie", "Kuchyňa", "Krb", "Sauna", "Terasa", "Gril"],
    contact: "+421 911 392 233",
  },
  {
    id: "apartman-centrum",
    name: "Jamy House Apartmán",
    type: "Jamy APARTMAN",
    shortDescription: "Štýlový apartmán v historickom centre mesta.",
    description:
      "Moderný apartmán s vysokými stropmi a veľkými oknami v srdci starého mesta. Všetko na dosah ruky – reštaurácie, kaviarne, galérie aj pamiatky. Plne zariadený s kompletnou kuchyňou a práčkou.",
    capacity: 4,
    bedrooms: 2,
    area: 65,
    priceFrom: 80,
    image: apartmanCentrumImg,
    gallery: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
    ],
    amenities: ["WiFi", "Kuchyňa", "Práčka", "TV", "Klimatizácia"],
    contact: "+421 907 218 788",
  },
  {
    id: "penzion-jazero",
    name: "Chalupa GABO",
    type: "Chalupa GABO",
    shortDescription: "Rodinný penzión s priamym prístupom k jazeru.",
    description:
      "Chalupa Gabo sa nachádza na okraji obce Habovka. 2 chaty ubytujú 20 osôb v 8 spálňach (5 kúpeľní, 5x WC). Ubytovanie je k dispozícii len pre Vás. Pobyt so psom je povolený za poplatok. Vonku sa nachádza altánok, kotlík, terasa, záhradná hojdačka, gril, ohnisko a vonkajšie posedenie. Ubytovanie je vhodné pre rodiny s deťmi, k dispozícii je hračky, detská postieľka, detská stolička a trampolína. Pozemok je oplotený. Parkovanie je možné pre 5 áut pri objekte.\nUbytovanie Gabo sa nachádza na Orave, v nádhernom prostredí Západných Tatier - Roháčov.\nNachádzame sa v Habovke v okrese Tvrdošín, v Žilinskom kraji.\n\n\nPonúkame ubytovanie v 2 samostatných objektoch s veľkou záhradou a uzavretým parkoviskom. K dispozícii je trampolína,stolný tenis, sauna v prírode, altánok. V chalupe sa nachádzajú v podkroví 2 apartmány s kuchynským kútom, kúpeľňou a televízorom. Na prízemí sú 2 izby, jedáleň, kuchyňa, 2 sociálne zariadenia a televízor. V samostatnom domčeku sú 3 izby, televízor, kuchynka a sociálne zariadenie.",
    capacity: 15,
    bedrooms: 6,
    area: 300,
    priceFrom: 250,
    image: penzionJazeroMainImg,
    gallery: [
      penzionJazeroMainImg,
      penzionJazeroInterierImg,
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
    ],
    amenities: ["WiFi", "Parkovanie", "Raňajky", "Balkón", "Požičovňa bicyklov", "Pláž"],
    contact: "+421 905 514 718",
  },
  {
    id: "chalupa-vinohrady",
    name: "Chalupa vo vinohradoch",
    type: "Domček Gabko",
    shortDescription: "Zrekonštruovaná chalupa uprostred viníc s degustačnou pivnicou.",
    description:
      "Historická chalupa citlivo zrekonštruovaná s dôrazom na autentickosť. Nachádza sa v malebnom prostredí vinohradov s vlastnou degustačnou pivnicou. K dispozícii je záhrada, vonkajšie posedenie a vírivka.",
    capacity: 6,
    bedrooms: 2,
    area: 95,
    priceFrom: 100,
    image: domcekGabkoImg,
    gallery: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80",
    ],
    amenities: ["WiFi", "Parkovanie", "Kuchyňa", "Záhrada", "Vírivka", "Pivnica"],
    contact: "+421 905 514 718",
  },
  {
    id: "restauracia",
    name: "Jamy House Reštaurácia",
    type: "Reštaurácia",
    shortDescription: "Reštaurácia s domácou kuchyňou v srdci Jamy House.",
    description:
      "Moderná reštaurácia s industriálnym dizajnom a domácou atmosférou. Podávame tradičné aj moderné jedlá z lokálnych surovín. Priestor je ideálny na rodinné oslavy, firemné akcie aj romantické večere.",
    capacity: 30,
    bedrooms: 0,
    area: 80,
    priceFrom: 0,
    image: restauraciaImg,
    gallery: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80",
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80",
    ],
    amenities: ["WiFi", "Parkovanie", "Bar", "Terasa", "Súkromné akcie", "Detský kútik"],
    contact: "+421 907 218 788",
  },
  {
    id: "wellness",
    name: "Jamy House Wellness",
    type: "Wellness",
    shortDescription: "Sauna a relaxačná zóna v drevenom zrube Jamy House.",
    description:
      "Wellness zóna v tradičnom drevenom zrube s fínskou saunou, oddychovou miestnosťou a vonkajším posedením. Ideálne miesto na regeneráciu po turistike alebo lyžovaní. K dispozícii celoročne.",
    capacity: 8,
    bedrooms: 0,
    area: 40,
    priceFrom: 0,
    image: wellnessImg,
    gallery: [
      "https://images.unsplash.com/photo-1540555700478-4be289fbec6d?w=800&q=80",
      "https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=800&q=80",
      "https://images.unsplash.com/photo-1612263689425-e9cb5d498982?w=800&q=80",
    ],
    amenities: ["Fínska sauna", "Oddychová zóna", "Vonkajšie posedenie", "Sprchy", "Parkovanie"],
    contact: "+421 907 218 788",
  },
];
