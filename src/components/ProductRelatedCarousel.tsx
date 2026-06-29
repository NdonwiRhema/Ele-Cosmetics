import React from "react";
import { Link } from "react-router-dom";
import type { Product } from "../context/AppContext";

interface ProductRelatedCarouselProps {
  relatedProducts: Product[];
}

export const ProductRelatedCarousel: React.FC<ProductRelatedCarouselProps> = ({
  relatedProducts,
}) => {
  return (
    <section className="border-t border-brand-charcoal/5 pt-12 space-y-6">
      <h2 className="font-serif text-2xl text-brand-charcoal font-semibold text-left">
        Complementary Formulations
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
        {relatedProducts.map((p) => (
          <Link
            key={p.id}
            to={`/product/${p.id}`}
            className="group bg-white rounded-xl overflow-hidden border border-brand-charcoal/5 shadow-sm hover:shadow-md transition-all duration-300 flex p-4 items-center space-x-4"
          >
            <div className="w-24 h-24 bg-brand-cream rounded-lg overflow-hidden flex-shrink-0 border border-brand-charcoal/5">
              <img
                src={p.image}
                alt={p.name}
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
              />
            </div>
            <div className="flex-grow text-left space-y-1">
              <span className="text-[9px] text-brand-gold uppercase tracking-wider font-bold">
                {p.category}
              </span>
              <h3 className="font-serif text-sm font-semibold text-brand-charcoal line-clamp-1 group-hover:text-brand-gold transition-colors leading-tight">
                {p.name}
              </h3>
              <p className="font-sans font-bold text-xs text-brand-charcoal">
                ${p.price.toFixed(2)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
