import { Link } from "react-router-dom";
import { Users, ArrowRight } from "lucide-react";
import type { Property } from "@/data/properties";

const PropertyCard = ({ property }: { property: Property }) => {
  return (
    <Link
      to={`/objekt/${property.id}`}
      className="group block bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300"
    >
      <div className="aspect-[4/3] overflow-hidden">
        <img
          src={property.image}
          alt={property.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>
      <div className="p-6">
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {property.type}
        </span>
        <h3 className="text-xl font-semibold mt-1 mb-2 text-card-foreground group-hover:text-primary transition-colors font-['Playfair_Display']">
          {property.name}
        </h3>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {property.shortDescription}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Users size={16} />
            <span>do {property.capacity} osôb</span>
          </div>
          <div className="flex items-center gap-1 text-sm font-medium text-primary">
            <span>od {property.priceFrom}€</span>
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;
