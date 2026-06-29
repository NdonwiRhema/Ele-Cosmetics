import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Star, ShoppingBag, Heart } from "lucide-react";
import { motion, useMotionValue, useTransform, useAnimation } from "framer-motion";
import { useApp, type Product } from "../context/AppContext";

export interface SwipeCardProps {
  product: Product;
  active: boolean;
  visible: boolean;
  zIndex: number;
  canSwipeLeft: boolean;
  canSwipeRight: boolean;
  onSwipe: (direction: "left" | "right") => void;
}

export const SwipeCard: React.FC<SwipeCardProps> = ({
  product,
  active,
  visible,
  zIndex,
  canSwipeLeft,
  canSwipeRight,
  onSwipe,
}) => {
  const { addToCart, toggleFavorite, isFavorite } = useApp();
  const [selectedShade, setSelectedShade] = useState(product.shades[0]);
  const navigate = useNavigate();
  const isDragging = useRef(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const likeOpacity = useTransform(x, [0, 100], [0, 1]);
  const skipOpacity = useTransform(x, [-100, 0], [1, 0]);
  const glowColor = useTransform(
    x,
    [-150, 0, 150],
    ["rgba(212, 175, 55, 0.05)", "rgba(255, 255, 255, 0)", "rgba(212, 175, 55, 0.05)"]
  );

  const controls = useAnimation();

  useEffect(() => {
    if (active) {
      controls.set({ x: 0, y: 0, rotate: 0, opacity: 1 });
      x.set(0);
      y.set(0);
    }
  }, [active, controls, x, y]);

  const handleDragEnd = async (_event: any, info: any) => {
    const threshold = 120;
    if (info.offset.x > threshold) {
      if (canSwipeRight) {
        await controls.start({ x: 400, opacity: 0, rotate: 30, transition: { duration: 0.2 } });
        onSwipe("right");
      } else {
        controls.start({ x: 0, y: 0, rotate: 0, transition: { type: "spring", stiffness: 300, damping: 20 } });
      }
    } else if (info.offset.x < -threshold) {
      if (canSwipeLeft) {
        await controls.start({ x: -400, opacity: 0, rotate: -30, transition: { duration: 0.2 } });
        onSwipe("left");
      } else {
        controls.start({ x: 0, y: 0, rotate: 0, transition: { type: "spring", stiffness: 300, damping: 20 } });
      }
    } else {
      controls.start({ x: 0, y: 0, rotate: 0, transition: { type: "spring", stiffness: 300, damping: 20 } });
    }

    setTimeout(() => {
      isDragging.current = false;
    }, 50);
  };

  const handleCardClick = () => {
    navigate(`/product/${product.id}`);
  };

  if (!visible) return null;

  return (
    <motion.div
      style={{ x, y, rotate, background: glowColor, zIndex }}
      animate={controls}
      drag={active}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.7}
      onDragStart={() => {
        isDragging.current = true;
      }}
      onDragEnd={handleDragEnd}
      onClick={() => {
        if (!isDragging.current) {
          handleCardClick();
        }
      }}
      className="absolute inset-0 w-full h-full bg-white rounded-2xl border border-brand-charcoal/10 shadow-lg flex flex-col overflow-hidden cursor-pointer select-none touch-none"
    >
      {canSwipeRight && (
        <motion.div
          style={{ opacity: likeOpacity }}
          className="absolute top-6 right-6 z-20 border-2 border-brand-gold text-brand-gold font-sans font-bold text-xs uppercase px-3 py-1.5 rounded-md rotate-12 tracking-widest bg-brand-alabaster/90"
        >
          Next
        </motion.div>
      )}
      {canSwipeLeft && (
        <motion.div
          style={{ opacity: skipOpacity }}
          className="absolute top-6 left-6 z-20 border-2 border-brand-charcoal text-brand-charcoal font-sans font-bold text-xs uppercase px-3 py-1.5 rounded-md -rotate-12 tracking-widest bg-brand-alabaster/90"
        >
          Previous
        </motion.div>
      )}

      <div className="relative w-full h-[45%] sm:h-[50%] bg-brand-cream overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover select-none pointer-events-none"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/40 to-transparent p-4 sm:p-5">
          <div className="flex items-center space-x-2 bg-brand-charcoal/40 backdrop-blur-md px-2 py-0.5 rounded text-brand-alabaster text-xs w-max">
            <Star className="w-3.5 h-3.5 fill-brand-gold text-brand-gold" />
            <span className="font-semibold">{product.rating}</span>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-grow flex flex-col justify-between overflow-hidden">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base sm:text-lg font-semibold text-brand-charcoal leading-tight">
              {product.name}
            </h3>
            <span className="font-sans font-bold text-sm sm:text-base text-brand-charcoal">
              ${product.price.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-[9px] uppercase tracking-wider font-semibold text-brand-gold">
              {product.category}
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-brand-charcoal/60 mt-1.5 font-sans leading-relaxed line-clamp-2">
            {product.description}
          </p>
        </div>

        <div className="space-y-1.5 sm:space-y-2 mt-2">
          <label className="text-[10px] uppercase tracking-widest text-brand-charcoal/50 font-bold">
            Select Matching Shade:
          </label>
          <div className="flex flex-wrap gap-1">
            {product.shades.map((shade) => (
              <button
                key={shade}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedShade(shade);
                }}
                className={`px-2.5 py-1 rounded text-[10px] sm:text-[11px] font-medium transition-all duration-200 border ${
                  selectedShade === shade
                    ? "bg-brand-charcoal border-brand-charcoal text-brand-alabaster shadow-sm"
                    : "bg-brand-alabaster border-brand-charcoal/10 text-brand-charcoal hover:bg-brand-cream/35"
                }`}
              >
                {shade}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-brand-charcoal/5 mt-3 gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              addToCart(product, selectedShade, 1);
            }}
            className="flex-grow bg-brand-charcoal hover:bg-brand-gold text-brand-alabaster hover:text-brand-charcoal py-2.5 px-4 rounded-md font-semibold text-[10px] sm:text-[11px] uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all duration-300 shadow-sm"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(product.id);
            }}
            className="p-2 rounded-full hover:bg-brand-cream/40 transition-colors text-brand-charcoal/80 border border-brand-charcoal/10 bg-white"
          >
            <Heart className={`w-4 h-4 ${isFavorite(product.id) ? "fill-brand-gold text-brand-gold" : "text-brand-charcoal/60"}`} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
