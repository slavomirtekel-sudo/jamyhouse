import chalupaGaboImg from "@/assets/chalupa-gabo.webp";
import apartmanCentrumImg from "@/assets/apartman-centrum.webp";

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
}

export const properties: Property[] = [
  {
    id: "horska-chata",
    name: "Horská chata Smrek",
    type: "Jamy House",
    shortDescription: "Útulná drevená chata v lone prírody s výhľadom na hory.",
    description:
      "Tradičná horská chata s moderným interiérom, obklopená ihličnatými lesmi. Ideálne miesto na relax, turistiku aj lyžovanie. K dispozícii je plne vybavená kuchyňa, krb, sauna a veľká terasa s grilovacím kútikom.",
    capacity: 16,
    bedrooms: 3,
    area: 120,
    priceFrom: 120,
    image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=800&q=80",
      "https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=800&q=80",
      "https://images.unsplash.com/photo-1595521624992-48a59aef95e3?w=800&q=80",
    ],
    amenities: ["WiFi", "Parkovanie", "Kuchyňa", "Krb", "Sauna", "Terasa", "Gril"],
  },
  {
    id: "apartman-centrum",
    name: "Apartmán v centre",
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
  },
  {
    id: "penzion-jazero",
    name: "Penzión pri jazere",
    type: "Chalupa GABo",
    shortDescription: "Rodinný penzión s priamym prístupom k jazeru.",
    description:
      "Pokojný penzión na brehu jazera so súkromným mólo a pláži. Každá izba má vlastný balkón s výhľadom na vodu. Raňajky v cene, možnosť zapožičania člnov a bicyklov. Ideálne pre rodiny aj páry.",
    capacity: 2,
    bedrooms: 1,
    area: 35,
    priceFrom: 55,
    image: chalupaGaboImg,
    gallery: [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
    ],
    amenities: ["WiFi", "Parkovanie", "Raňajky", "Balkón", "Požičovňa bicyklov", "Pláž"],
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
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80",
    ],
    amenities: ["WiFi", "Parkovanie", "Kuchyňa", "Záhrada", "Vírivka", "Pivnica"],
  },
];
