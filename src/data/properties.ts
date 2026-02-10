import chataImg from "@/assets/chata.jpg";
import apartmanImg from "@/assets/apartman.jpg";
import penzionImg from "@/assets/penzion.jpg";

export interface Property {
  id: string;
  name: string;
  type: string;
  shortDescription: string;
  description: string;
  capacity: number;
  rooms: number;
  area: number;
  priceFrom: number;
  image: string;
  amenities: string[];
  location: string;
}

export const properties: Property[] = [
  {
    id: "horska-chata",
    name: "Horská chata Smrek",
    type: "Chata",
    shortDescription: "Útulná drevená chata v srdci hôr s výhľadom na panorámu Tatier.",
    description:
      "Horská chata Smrek je ideálnym miestom pre rodiny a skupiny priateľov, ktorí hľadajú pokoj a krásu prírody. Chata je postavená z prírodného dreva a ponúka autentický zážitok z horského bývania. K dispozícii je plne vybavená kuchyňa, krb v obývačke, sauna a terasa s grilovacím kútikom. V okolí nájdete turistické chodníky, lyžiarske stredisko a termálne kúpalisko.",
    capacity: 8,
    rooms: 3,
    area: 120,
    priceFrom: 150,
    image: chataImg,
    amenities: ["wifi", "parking", "kitchen", "fireplace", "sauna", "grill", "garden"],
    location: "Vysoké Tatry, Slovensko",
  },
  {
    id: "apartman-panorama",
    name: "Apartmán Panoráma",
    type: "Apartmán",
    shortDescription: "Moderný apartmán s veľkými oknami a panoramatickým výhľadom.",
    description:
      "Apartmán Panoráma kombinuje moderný dizajn s pohodlím domova. Priestranný obývací priestor s veľkými oknami vás ohúri výhľadom na okolitú prírodu. Apartmán je vybavený kompletnou kuchyňou, modernou kúpeľňou a balkónom. Ideálny pre páry aj malé rodiny, ktoré hľadajú komfortné ubytovanie v blízkosti prírody aj mestských atrakcií.",
    capacity: 4,
    rooms: 2,
    area: 65,
    priceFrom: 90,
    image: apartmanImg,
    amenities: ["wifi", "parking", "kitchen", "tv", "balcony", "washing-machine"],
    location: "Liptovský Mikuláš, Slovensko",
  },
  {
    id: "penzion-pod-lipou",
    name: "Penzión Pod Lipou",
    type: "Penzión",
    shortDescription: "Rodinný penzión s domácou atmosférou a tradičnou kuchyňou.",
    description:
      "Penzión Pod Lipou je miestom, kde sa tradícia stretáva s komfortom. Každá izba je jedinečne zariadená a ponúka pokojné prostredie na oddych. Hostia môžu využiť spoločenskú miestnosť s krbom, záhradu s posedením a ochutnať domáce špeciality z našej kuchyne. Penzión je ideálnym východiskovým bodom pre turistiku, cyklistiku aj poznávanie okolitých pamiatok.",
    capacity: 12,
    rooms: 5,
    area: 200,
    priceFrom: 45,
    image: penzionImg,
    amenities: ["wifi", "parking", "restaurant", "garden", "pets", "bicycle-storage"],
    location: "Banská Štiavnica, Slovensko",
  },
];

export const amenityLabels: Record<string, string> = {
  wifi: "Wi-Fi",
  parking: "Parkovanie",
  kitchen: "Kuchyňa",
  fireplace: "Krb",
  sauna: "Sauna",
  grill: "Gril",
  garden: "Záhrada",
  tv: "TV",
  balcony: "Balkón",
  "washing-machine": "Práčka",
  restaurant: "Reštaurácia",
  pets: "Domáce zvieratá",
  "bicycle-storage": "Úschova bicyklov",
};
