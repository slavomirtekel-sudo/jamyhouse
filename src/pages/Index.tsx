import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import PropertyCard from "@/components/PropertyCard";
import About from "@/components/About";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { properties } from "@/data/properties";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />

      {/* Properties section */}
      <section id="objekty" className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-foreground mb-4">
            Naše objekty
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">
            Vyberte si z našej ponuky ubytovacích objektov v najkrajších lokalitách Slovenska
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      <About />
      <Contact />
      <Footer />
    </div>
  );
};

export default Index;
