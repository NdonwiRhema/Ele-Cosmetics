import React from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import type { Product } from "../context/AppContext";

interface CatalogGridProps {
  products: Product[];
}

export const CatalogGrid: React.FC<CatalogGridProps> = ({ products }) => {
  if (products.length === 0) {
    return (
      <div className="py-20 text-center space-y-3 bg-white rounded-xl border border-brand-charcoal/5">
        <p className="font-serif text-lg text-brand-charcoal font-medium">No formulas found</p>
        <p className="text-xs text-brand-charcoal/50 max-w-xs mx-auto">
          Try adjusting your spelling or searching for another ingredient like Squalane or Rose.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {products.map((product) => (
        <Link
          key={product.id}
          to={`/product/${product.id}`}
          className="group bg-white rounded-xl overflow-hidden border border-brand-charcoal/5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full"
        >
          {/* Product Image */}
          <div className="aspect-[4/5] bg-brand-cream overflow-hidden relative">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-3 right-3 bg-brand-alabaster/90 backdrop-blur-sm border border-brand-charcoal/5 px-2 py-0.5 rounded flex items-center space-x-1 text-[10px] text-brand-charcoal font-semibold shadow-sm">
              <Star className="w-3 h-3 fill-brand-gold text-brand-gold" />
              <span>{product.rating}</span>
            </div>
          </div>

          {/* Product Info */}
          <div className="p-5 flex-grow flex flex-col justify-between space-y-3">
            <div className="space-y-1">
              <span className="text-[10px] text-brand-gold uppercase tracking-wider font-bold">
                {product.category}
              </span>
              <h3 className="font-serif text-base font-semibold text-brand-charcoal line-clamp-1 group-hover:text-brand-gold transition-colors">
                {product.name}
              </h3>
              <p className="text-xs text-brand-charcoal/50 font-sans leading-relaxed line-clamp-2">
                {product.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-brand-charcoal/5 mt-auto">
              <span className="font-sans font-bold text-sm text-brand-charcoal">
                ${product.price.toFixed(2)}
              </span>
              <span className="text-[10px] text-brand-gold uppercase tracking-widest font-semibold font-sans border-b border-transparent group-hover:border-brand-gold transition-all">
                Discover Formula &rarr;
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};
