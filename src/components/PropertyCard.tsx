import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Users, BedDouble, Maximize, Phone, MessageCircle } from "lucide-react";
import type { Property } from "@/data/properties";

const PropertyCard = ({ property, index }: { property: Property; index: number }) => (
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
          alt={property.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>
      <div className="p-5">
        <span className="text-xs font-medium text-primary uppercase tracking-wider">
          {property.type}
        </span>
        <h3 className="text-lg font-semibold text-card-foreground mt-1 mb-2">{property.name}</h3>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {property.shortDescription}
        </p>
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
          <span className="text-sm text-muted-foreground">od</span>
          <span className="text-lg font-semibold text-foreground">{property.priceFrom} € / noc</span>
        </div>
        {property.contact && (
          <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
            <Phone size={14} className="text-primary" />
            <a href={`tel:${property.contact.replace(/\s/g, '')}`} className="hover:text-foreground transition-colors" onClick={(e) => e.stopPropagation()}>
              {property.contact}
            </a>
            <a
              href={`https://wa.me/${property.contact.replace(/[\s+]/g, '')}?text=${encodeURIComponent('Dobrý deň, mám záujem o ' + property.name + '. Prosím o viac informácií.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto flex items-center justify-center w-9 h-9 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-md hover:shadow-lg transition-all duration-200 hover:scale-110"
              onClick={(e) => e.stopPropagation()}
              title="Napísať cez WhatsApp"
            >
              <MessageCircle size={20} strokeWidth={2.5} />
            </a>
          </div>
        )}
      </div>
    </Link>
  </motion.div>
);

export default PropertyCard;
