import { motion } from "framer-motion";

const AboutSection = () => (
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
            alt="O nás"
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold text-foreground mb-4">O nás</h2>
          <p className="text-muted-foreground mb-4 leading-relaxed">
            Už viac ako 10 rokov sa venujeme poskytovaniu kvalitného ubytovania na najkrajších
            miestach Slovenska. Naše objekty sú starostlivo vybrané a udržiavané tak, aby vám
            poskytli nezabudnuteľný zážitok.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Každý objekt má svoju vlastnú atmosféru a charakter – od útulných horských chát cez
            moderné mestské apartmány až po pokojné penzióny pri vode. Veríme, že dobrý oddych
            začína správnym ubytovaním.
          </p>
        </motion.div>
      </div>
    </div>
  </section>
);

export default AboutSection;
