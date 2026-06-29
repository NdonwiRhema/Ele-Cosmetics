import React from "react";
import { Star, ShoppingBag, Heart, Plus, Minus } from "lucide-react";
import type { Product } from "../context/AppContext";

interface ProductPurchaseSectionProps {
  product: Product;
  selectedShade: string;
  setSelectedShade: (s: string) => void;
  quantity: number;
  setQuantity: React.Dispatch<React.SetStateAction<number>>;
  onAddToCart: () => void;
  isFav: boolean;
  onToggleFav: () => void;
}

export const ProductPurchaseSection: React.FC<ProductPurchaseSectionProps> = ({
  product,
  selectedShade,
  setSelectedShade,
  quantity,
  setQuantity,
  onAddToCart,
  isFav,
  onToggleFav,
}) => {
  return (
    <div className="lg:col-span-6 space-y-6 text-left">
      <div className="space-y-2">
        <span className="text-[10px] text-brand-gold uppercase tracking-widest font-bold block">
          Category: {product.category}
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-brand-charcoal font-semibold leading-tight">
          {product.name}
        </h1>
        <div className="flex items-center space-x-3 mt-1.5">
          <div className="flex items-center space-x-1 text-brand-gold bg-brand-cream/80 border border-brand-charcoal/5 px-2 py-0.5 rounded text-xs font-semibold">
            <Star className="w-3.5 h-3.5 fill-brand-gold text-brand-gold" />
            <span>{product.rating}</span>
          </div>
          <span className="text-xs text-brand-charcoal/40 font-sans font-medium">Dermatologically verified formula</span>
        </div>
      </div>

      <div className="font-sans font-bold text-2xl text-brand-charcoal">
        ${product.price.toFixed(2)}
      </div>

      <hr className="border-brand-charcoal/5" />

      {/* Shade Picker */}
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-widest text-brand-charcoal/50 font-bold block">
          Formula Shade / Tone Option:
        </label>
        <div className="flex flex-wrap gap-2">
          {product.shades.map((shade) => (
            <button
              key={shade}
              onClick={() => setSelectedShade(shade)}
              className={`px-4 py-2 rounded text-xs font-medium transition-all border ${
                selectedShade === shade
                  ? "bg-brand-charcoal border-brand-charcoal text-brand-alabaster shadow-sm"
                  : "bg-white border-brand-charcoal/10 text-brand-charcoal hover:bg-brand-cream/25"
              }`}
            >
              {shade}
            </button>
          ))}
        </div>
      </div>

      {/* Quantity selector & Add to Cart */}
      <div className="flex items-center space-x-4 pt-2">
        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-widest text-brand-charcoal/50 font-bold block">
            Quantity:
          </label>
          <div className="flex items-center border border-brand-charcoal/10 rounded-md bg-white p-1">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-1.5 hover:bg-brand-charcoal/5 rounded transition-colors text-brand-charcoal/60"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold px-4 text-brand-charcoal w-12 text-center">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="p-1.5 hover:bg-brand-charcoal/5 rounded transition-colors text-brand-charcoal/60"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-grow space-y-2">
          <label className="text-[10px] uppercase tracking-widest text-transparent block">
            Submit:
          </label>
          <button
            onClick={onAddToCart}
            className="w-full bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal py-3 px-6 font-semibold text-xs uppercase tracking-widest rounded-md transition-all duration-300 flex items-center justify-center space-x-2 shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>

      <div className="pt-2">
        <button
          onClick={onToggleFav}
          className="w-full sm:w-auto px-6 py-2.5 rounded-md border border-brand-charcoal/10 bg-white hover:bg-brand-cream/20 text-brand-charcoal text-xs font-semibold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-colors"
        >
          <Heart className={`w-4 h-4 ${isFav ? "fill-brand-gold text-brand-gold" : "text-brand-charcoal/60"}`} />
          <span>{isFav ? "Favorited Formula" : "Add to Favorites"}</span>
        </button>
      </div>
    </div>
  );
};
