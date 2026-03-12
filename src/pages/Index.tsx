import Navbar from "@/components/Navbar";
import PropertyCard from "@/components/PropertyCard";
import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import { properties } from "@/data/properties";
import { motion } from "framer-motion";
import { useLang } from "@/i18n/LanguageContext";
import { translations } from "@/i18n/translations";

const Index = () => {
  const { lang } = useLang();
  const t = translations.index;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Properties */}
      <section id="objekty" className="pt-28 pb-20 bg-background">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-foreground mb-3">{t.sectionTitle[lang]}</h2>
            <p className="text-muted-foreground max-w-md mx-auto">{t.sectionSubtitle[lang]}</p>
            <p className="text-foreground/80 font-medium max-w-md mx-auto mt-1">{t.capacity[lang]}</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-6">
            {properties.map((p, i) => (
              <PropertyCard key={p.id} property={p} index={i} />
            ))}
          </div>
        </div>
      </section>

      <AboutSection />
      <ContactSection />
      <Footer />
    </div>
  );
};

export default Index;
