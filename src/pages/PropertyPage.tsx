import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Users, DoorOpen, Ruler, MapPin, Wifi, Car, CookingPot, Flame, Waves, Utensils, TreePine, Tv, PawPrint, Bike } from "lucide-react";
import { properties, amenityLabels } from "@/data/properties";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const amenityIcons: Record<string, React.ReactNode> = {
  wifi: <Wifi size={20} />,
  parking: <Car size={20} />,
  kitchen: <CookingPot size={20} />,
  fireplace: <Flame size={20} />,
  sauna: <Waves size={20} />,
  grill: <Utensils size={20} />,
  garden: <TreePine size={20} />,
  tv: <Tv size={20} />,
  balcony: <DoorOpen size={20} />,
  "washing-machine": <Waves size={20} />,
  restaurant: <Utensils size={20} />,
  pets: <PawPrint size={20} />,
  "bicycle-storage": <Bike size={20} />,
};

const PropertyPage = () => {
  const { id } = useParams();
  const property = properties.find((p) => p.id === id);

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Objekt nebol nájdený</h1>
          <Link to="/" className="text-primary hover:underline">Späť na úvod</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-16">
        {/* Hero image */}
        <div className="relative h-[50vh] min-h-[300px]">
          <img src={property.image} alt={property.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
            <div className="container mx-auto max-w-5xl">
              <span className="text-sm uppercase tracking-wider text-white/70">{property.type}</span>
              <h1 className="text-3xl md:text-5xl font-bold text-white mt-1">{property.name}</h1>
              <div className="flex items-center gap-2 text-white/80 mt-2">
                <MapPin size={16} />
                <span className="text-sm">{property.location}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto max-w-5xl px-4 py-12">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
            <ArrowLeft size={16} />
            Späť na prehľad
          </Link>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-12">
            <div className="bg-secondary/50 rounded-xl p-5 text-center">
              <Users size={24} className="mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold text-foreground">{property.capacity}</div>
              <div className="text-xs text-muted-foreground">Kapacita</div>
            </div>
            <div className="bg-secondary/50 rounded-xl p-5 text-center">
              <DoorOpen size={24} className="mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold text-foreground">{property.rooms}</div>
              <div className="text-xs text-muted-foreground">Izby</div>
            </div>
            <div className="bg-secondary/50 rounded-xl p-5 text-center">
              <Ruler size={24} className="mx-auto mb-2 text-primary" />
              <div className="text-2xl font-bold text-foreground">{property.area} m²</div>
              <div className="text-xs text-muted-foreground">Rozloha</div>
            </div>
          </div>

          {/* Description */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-4">O objekte</h2>
            <p className="text-muted-foreground leading-relaxed">{property.description}</p>
          </div>

          {/* Amenities */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-4">Vybavenie</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {property.amenities.map((amenity) => (
                <div key={amenity} className="flex items-center gap-3 bg-secondary/50 rounded-lg p-3">
                  <span className="text-primary">{amenityIcons[amenity]}</span>
                  <span className="text-sm text-foreground">{amenityLabels[amenity]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Price */}
          <div className="bg-primary/5 border border-primary/10 rounded-xl p-6 text-center">
            <p className="text-sm text-muted-foreground mb-1">Cena od</p>
            <p className="text-3xl font-bold text-primary">{property.priceFrom}€ <span className="text-base font-normal text-muted-foreground">/ noc</span></p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PropertyPage;
