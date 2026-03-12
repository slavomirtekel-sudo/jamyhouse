import { motion } from "framer-motion";
import { useLang } from "@/i18n/LanguageContext";
import { translations } from "@/i18n/translations";

const AboutSection = () => {
  const { lang } = useLang();
  const t = translations.about;

  return (
    <section id="o-nas" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="aspect-square rounded-lg overflow-hidden"
          >
            <img
              src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80"
              alt={t.title[lang]}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-foreground mb-4">{t.title[lang]}</h2>
            <p className="text-muted-foreground mb-4 leading-relaxed">{t.p1[lang]}</p>
            <p className="text-muted-foreground leading-relaxed">{t.p2[lang]}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
