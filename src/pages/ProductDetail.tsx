import React, { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Heart } from "lucide-react";
import { useApp } from "../context/AppContext";
import { ProductPurchaseSection } from "../components/ProductPurchaseSection";
import { ProductInfoTabs } from "../components/ProductInfoTabs";
import { ProductRelatedCarousel } from "../components/ProductRelatedCarousel";
import { AuthGateModal } from "../components/AuthGateModal";

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, addToCart, toggleFavorite, isFavorite, pendingFavorite, setPendingFavorite } = useApp();

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);

  const [selectedShade, setSelectedShade] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"description" | "ingredients" | "usage">("description");
  const [showAuthGate, setShowAuthGate] = useState(false);

  // Watch for pending favorite trigger
  React.useEffect(() => {
    if (pendingFavorite && product && pendingFavorite === product.id) {
      setShowAuthGate(true);
    }
  }, [pendingFavorite, product]);

  // Reset states when product changes
  React.useEffect(() => {
    if (product) {
      setSelectedShade(product.shades[0]);
      setQuantity(1);
    }
  }, [product]);

  // Complementary recommendations
  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products.filter((p) => p.id !== product.id).slice(0, 2);
  }, [products, product]);

  if (!product) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl text-brand-charcoal font-semibold">Formula Not Found</h2>
        <button
          onClick={() => navigate("/catalog")}
          className="bg-brand-charcoal text-brand-alabaster hover:bg-brand-gold hover:text-brand-charcoal px-6 py-2.5 text-xs font-semibold uppercase tracking-wider rounded"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, selectedShade, quantity);
  };

  return (
    <div className="space-y-12 md:space-y-16">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-brand-charcoal/50 hover:text-brand-charcoal transition-colors self-start"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      {/* Main Info Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
        {/* Product Image Column */}
        <div className="lg:col-span-6 relative aspect-[4/5] bg-brand-cream rounded-2xl overflow-hidden border border-brand-charcoal/5 shadow-md">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {/* Favorite Trigger */}
          <button
            onClick={() => toggleFavorite(product.id)}
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/90 backdrop-blur-sm border border-brand-charcoal/5 text-brand-charcoal shadow-sm hover:scale-105 transition-all"
            aria-label="Add to favorites"
          >
            <Heart className={`w-5 h-5 ${isFavorite(product.id) ? "fill-brand-gold text-brand-gold" : "text-brand-charcoal/60"}`} />
          </button>
        </div>

        {/* Purchase Options & Tabs Column */}
        <div className="lg:col-span-6 space-y-6">
          <ProductPurchaseSection
            product={product}
            selectedShade={selectedShade}
            setSelectedShade={setSelectedShade}
            quantity={quantity}
            setQuantity={setQuantity}
            onAddToCart={handleAddToCart}
            isFav={isFavorite(product.id)}
            onToggleFav={() => toggleFavorite(product.id)}
          />
          <hr className="border-brand-charcoal/5" />
          <ProductInfoTabs
            product={product}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
        </div>
      </div>

      {/* Related Products Recommendation */}
      <ProductRelatedCarousel relatedProducts={relatedProducts} />

      {/* Auth Gate Modal */}
      {showAuthGate && (
        <AuthGateModal
          reason="Sign in to save this formula to your favorites"
          onSuccess={() => setShowAuthGate(false)}
          onDismiss={() => {
            setShowAuthGate(false);
            setPendingFavorite(null);
          }}
        />
      )}
    </div>
  );
};
