import React from "react";
import { Link } from "react-router-dom";
import type { Product } from "../context/AppContext";

interface HomeFormulationsProps {
  products: Product[];
}

export const HomeFormulations: React.FC<HomeFormulationsProps> = ({ products }) => {
  return (
    <section className="space-y-8 text-center reveal-trigger">
      <div className="space-y-2">
        <h2 className="font-serif text-3xl font-semibold text-brand-charcoal reveal-item">The Active Formulations</h2>
        <p className="text-sm text-brand-charcoal/60 leading-relaxed font-sans max-w-lg mx-auto reveal-item">
          Explore our curated line of premium cosmetics, crafted with organic ingredients.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 reveal-item">
        {products.map((product) => (
          <Link
            key={product.id}
            to={`/product/${product.id}`}
            className="group bg-white rounded-xl overflow-hidden border border-brand-charcoal/5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full text-left"
          >
            <div className="aspect-[4/5] bg-brand-cream overflow-hidden relative">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-4 flex-grow flex flex-col justify-between space-y-2">
              <div>
                <span className="text-[10px] text-brand-gold uppercase tracking-wider font-semibold">
                  {product.category}
                </span>
                <h3 className="font-serif text-sm font-semibold text-brand-charcoal line-clamp-1 group-hover:text-brand-gold transition-colors mt-0.5">
                  {product.name}
                </h3>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-brand-charcoal/5">
                <span className="text-xs font-semibold text-brand-charcoal">
                  ${product.price.toFixed(2)}
                </span>
                <span className="text-[10px] text-brand-charcoal/50 font-medium">
                  {product.shades.length} Shades
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
