import { useParams, Link } from "react-router-dom";
import { properties } from "@/data/properties";
import { ArrowLeft, Users, BedDouble, Maximize, Check } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const PropertyDetail = () => {
  const { id } = useParams();
  const property = properties.find((p) => p.id === id);
  const [activeImg, setActiveImg] = useState(0);

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Objekt sa nenašiel</h1>
          <Link to="/" className="text-primary hover:underline">
            Späť na hlavnú stránku
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft size={16} /> Späť na prehľad
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {/* Gallery */}
            <div className="rounded-lg overflow-hidden mb-4">
              <img
                src={property.gallery[activeImg]}
                alt={property.name}
                className="w-full aspect-[16/9] object-cover"
              />
            </div>
            <div className="flex gap-2 mb-8">
              {property.gallery.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`rounded-md overflow-hidden border-2 transition-colors ${
                    i === activeImg ? "border-primary" : "border-transparent"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${property.name} ${i + 1}`}
                    className="w-20 h-14 object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Info */}
            <div className="grid md:grid-cols-3 gap-8">
              <div className="md:col-span-2">
                <span className="text-xs font-medium text-primary uppercase tracking-wider">
                  {property.type}
                </span>
                <h1 className="text-3xl font-bold text-foreground mt-1 mb-4">{property.name}</h1>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  {property.description}
                </p>

                <h3 className="text-lg font-semibold text-foreground mb-3">Vybavenie</h3>
                <div className="grid grid-cols-2 gap-2">
                  {property.amenities.map((a) => (
                    <div key={a} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Check size={14} className="text-primary" /> {a}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-card border border-border rounded-lg p-6 h-fit">
                <div className="text-center mb-6">
                  <p className="text-sm text-muted-foreground">Cena od</p>
                  <p className="text-3xl font-bold text-foreground">{property.priceFrom} €</p>
                  <p className="text-sm text-muted-foreground">za noc</p>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="flex items-center gap-2">
                      <Users size={16} /> Kapacita
                    </span>
                    <span className="font-medium text-foreground">{property.capacity} osôb</span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="flex items-center gap-2">
                      <BedDouble size={16} /> Spálne
                    </span>
                    <span className="font-medium text-foreground">{property.bedrooms}</span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="flex items-center gap-2">
                      <Maximize size={16} /> Rozloha
                    </span>
                    <span className="font-medium text-foreground">{property.area} m²</span>
                  </div>
                </div>

                <a
                  href="#kontakt"
                  className="block mt-6 py-3 text-center rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity"
                >
                  Kontaktovať
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PropertyDetail;
