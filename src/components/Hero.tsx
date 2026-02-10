import heroImg from "@/assets/hero.jpg";

const Hero = () => {
  const scrollToProperties = () => {
    document.getElementById("objekty")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative h-[85vh] min-h-[500px] flex items-center justify-center overflow-hidden">
      <img
        src={heroImg}
        alt="Krásna príroda s ubytovaním"
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/60" />
      <div className="relative z-10 text-center px-4 max-w-3xl">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
          Objavte dokonalé ubytovanie
        </h1>
        <p className="text-lg md:text-xl text-white/90 mb-8 font-light drop-shadow">
          Útulné chaty, moderné apartmány a rodinné penzióny v najkrajších kútoch Slovenska
        </p>
        <button
          onClick={scrollToProperties}
          className="bg-white/95 text-foreground px-8 py-3 rounded-full font-medium hover:bg-white transition-colors shadow-lg"
        >
          Zobraziť objekty
        </button>
      </div>
    </section>
  );
};

export default Hero;
