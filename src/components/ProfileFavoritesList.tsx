import React from "react";
import { Link } from "react-router-dom";
import { Heart, Star } from "lucide-react";
import type { Product } from "../context/AppContext";

interface ProfileFavoritesListProps {
  favoriteProducts: Product[];
}

export const ProfileFavoritesList: React.FC<ProfileFavoritesListProps> = ({
  favoriteProducts,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2 border-b border-brand-charcoal/5 pb-3">
        <Heart className="w-5 h-5 text-brand-gold" />
        <h2 className="font-serif text-xl font-semibold text-brand-charcoal">Favorites Catalog</h2>
      </div>

      {favoriteProducts.length === 0 ? (
        <div className="bg-white rounded-xl border border-brand-charcoal/5 p-8 text-center">
          <p className="font-serif text-base text-brand-charcoal font-medium">Your wishlist is empty</p>
          <p className="text-xs text-brand-charcoal/50 mt-1 max-w-xs mx-auto leading-relaxed">
            Save skin matching formulas as you browse to store them in your drawer.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {favoriteProducts.map((p) => (
            <Link
              key={p.id}
              to={`/product/${p.id}`}
              className="group bg-white rounded-xl border border-brand-charcoal/5 p-4 shadow-sm hover:shadow-md transition-all flex items-center space-x-4 text-left"
            >
              <div className="w-16 h-16 bg-brand-cream rounded overflow-hidden flex-shrink-0 border border-brand-charcoal/5">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
              </div>
              <div className="flex-grow space-y-0.5">
                <h4 className="font-serif text-sm font-semibold text-brand-charcoal group-hover:text-brand-gold transition-colors leading-tight line-clamp-1">
                  {p.name}
                </h4>
                <div className="flex items-center space-x-1.5">
                  <Star className="w-3 h-3 fill-brand-gold text-brand-gold" />
                  <span className="text-[10px] text-brand-charcoal/50 font-semibold">{p.rating}</span>
                </div>
                <span className="font-sans font-bold text-xs text-brand-charcoal block">${p.price.toFixed(2)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
