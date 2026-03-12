import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { translations } from "@/i18n/translations";

const Hero = () => {
  const { lang } = useLang();
  const t = translations.hero;

  const scrollToProperties = () => {
    const el = document.getElementById("objekty");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url(https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80)",
        }}
      />
      <div className="absolute inset-0 bg-foreground/40" />

      <div className="relative z-10 text-center px-4 max-w-3xl">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight"
        >
          {t.title1[lang]}
          <br />
          {t.title2[lang]}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-lg md:text-xl text-white/80 mb-10"
        >
          {t.subtitle[lang]}
        </motion.p>
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          onClick={scrollToProperties}
          className="animate-bounce mt-8"
        >
          <ChevronDown size={36} className="text-white/70" />
        </motion.button>
      </div>
    </section>
  );
};

export default Hero;
