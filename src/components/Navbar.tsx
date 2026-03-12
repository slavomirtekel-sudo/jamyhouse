import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { translations } from "@/i18n/translations";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { lang, setLang } = useLang();
  const t = translations.nav;

  const navItems = [
    { label: t.home[lang], path: "/" },
    { label: t.properties[lang], path: "/#objekty" },
    { label: t.about[lang], path: "/#o-nas" },
    { label: t.contact[lang], path: "/#kontakt" },
  ];

  const handleNav = (path: string) => {
    setOpen(false);
    if (path.startsWith("/#")) {
      const id = path.replace("/#", "");
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="text-xl font-semibold tracking-tight text-foreground">
          jamy<span className="text-primary">.</span>sk
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-8">
          <ul className="flex gap-8">
            {navItems.map((item) => (
              <li key={item.path}>
                <button
                  onClick={() => handleNav(item.path)}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>

          {/* Language switcher */}
          <div className="flex items-center gap-1 border border-border rounded-full p-0.5">
            <button
              onClick={() => setLang("sk")}
              className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors ${
                lang === "sk"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              SK
            </button>
            <button
              onClick={() => setLang("pl")}
              className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors ${
                lang === "pl"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              PL
            </button>
          </div>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-background border-b border-border px-4 pb-4">
          <ul className="flex flex-col gap-3">
            {navItems.map((item) => (
              <li key={item.path}>
                <button
                  onClick={() => handleNav(item.path)}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors w-full text-left py-2"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
          {/* Mobile language switcher */}
          <div className="flex items-center gap-1 border border-border rounded-full p-0.5 mt-3 w-fit">
            <button
              onClick={() => { setLang("sk"); setOpen(false); }}
              className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors ${
                lang === "sk"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              SK
            </button>
            <button
              onClick={() => { setLang("pl"); setOpen(false); }}
              className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors ${
                lang === "pl"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              PL
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
