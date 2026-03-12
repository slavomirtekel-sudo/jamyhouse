import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Users, BedDouble, Maximize, Phone, MessageCircle } from "lucide-react";
import type { Property } from "@/data/properties";
import { useLang } from "@/i18n/LanguageContext";
import { translations } from "@/i18n/translations";

const PropertyCard = ({ property, index }: { property: Property; index: number }) => {
  const { lang } = useLang();
  const t = translations.property;
  const pt = translations.properties[property.id as keyof typeof translations.properties];

  const name = pt?.name[lang] ?? property.name;
  const type = pt?.type[lang] ?? property.type;
  const shortDesc = pt?.shortDescription[lang] ?? property.shortDescription;
  const whatsappMsg = t.whatsappMsg[lang].replace("{name}", name);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link
        to={`/objekt/${property.id}`}
        className="group block bg-card rounded-lg overflow-hidden border border-border hover:shadow-lg transition-shadow"
      >
        <div className="aspect-[4/3] overflow-hidden">
          <img
            src={property.image}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>
        <div className="p-5">
          <span className="text-xs font-medium text-primary uppercase tracking-wider">
            {type}
          </span>
          <h3 className="text-lg font-semibold text-card-foreground mt-1 mb-2">{name}</h3>
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{shortDesc}</p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users size={14} /> {property.capacity}
            </span>
            <span className="flex items-center gap-1">
              <BedDouble size={14} /> {property.bedrooms}
            </span>
            <span className="flex items-center gap-1">
              <Maximize size={14} /> {property.area} m²
            </span>
          </div>
          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{t.from[lang]}</span>
            <span className="text-lg font-semibold text-foreground">
              {property.priceFrom} € {t.perNight[lang]}
            </span>
          </div>
          {property.contact && (
            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Phone size={14} className="text-primary" />
              <a
                href={`tel:${property.contact.replace(/\s/g, "")}`}
                className="hover:text-foreground transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                {property.contact}
              </a>
              <a
                href={`https://wa.me/${property.contact.replace(/[\s+]/g, "")}?text=${encodeURIComponent(whatsappMsg)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto flex items-center justify-center w-9 h-9 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110"
                onClick={(e) => e.stopPropagation()}
                title="WhatsApp"
              >
                <MessageCircle size={20} strokeWidth={2.5} />
              </a>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

export default PropertyCard;
