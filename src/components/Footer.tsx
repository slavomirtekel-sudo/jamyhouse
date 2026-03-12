import { useLang } from "@/i18n/LanguageContext";
import { translations } from "@/i18n/translations";

const Footer = () => {
  const { lang } = useLang();

  return (
    <footer className="py-8 bg-foreground text-background/70">
      <div className="container mx-auto px-4 text-center text-sm">
        <p>{translations.footer.rights[lang]}</p>
      </div>
    </footer>
  );
};

export default Footer;
