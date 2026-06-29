import React from "react";
import { Info, ClipboardList, HelpCircle } from "lucide-react";
import type { Product } from "../context/AppContext";

interface ProductInfoTabsProps {
  product: Product;
  activeTab: "description" | "ingredients" | "usage";
  setActiveTab: (t: "description" | "ingredients" | "usage") => void;
}

export const ProductInfoTabs: React.FC<ProductInfoTabsProps> = ({
  product,
  activeTab,
  setActiveTab,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex border-b border-brand-charcoal/5 text-xs font-semibold uppercase tracking-wider font-sans">
        <button
          onClick={() => setActiveTab("description")}
          className={`pb-2.5 pr-4 relative flex items-center space-x-1.5 ${
            activeTab === "description" ? "text-brand-gold" : "text-brand-charcoal/40"
          }`}
        >
          <Info className="w-3.5 h-3.5" />
          <span>Description</span>
          {activeTab === "description" && (
            <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-brand-gold rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("ingredients")}
          className={`pb-2.5 px-4 relative flex items-center space-x-1.5 ${
            activeTab === "ingredients" ? "text-brand-gold" : "text-brand-charcoal/40"
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          <span>Ingredients</span>
          {activeTab === "ingredients" && (
            <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-brand-gold rounded-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("usage")}
          className={`pb-2.5 px-4 relative flex items-center space-x-1.5 ${
            activeTab === "usage" ? "text-brand-gold" : "text-brand-charcoal/40"
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>How to Use</span>
          {activeTab === "usage" && (
            <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-brand-gold rounded-full" />
          )}
        </button>
      </div>

      <div className="py-2 min-h-[100px]">
        {activeTab === "description" && (
          <p className="text-sm text-brand-charcoal/70 leading-relaxed font-sans">
            {product.description}
          </p>
        )}
        {activeTab === "ingredients" && (
          <p className="text-sm text-brand-charcoal/70 leading-relaxed font-sans italic text-left">
            {product.ingredients}
          </p>
        )}
        {activeTab === "usage" && (
          <p className="text-sm text-brand-charcoal/70 leading-relaxed font-sans text-left">
            {product.usage}
          </p>
        )}
      </div>
    </div>
  );
};
