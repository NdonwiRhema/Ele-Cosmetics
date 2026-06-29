import React from "react";

interface Category {
  id: string;
  label: string;
}

interface CatalogCategoryTabsProps {
  categories: Category[];
  activeCategory: string;
  setActiveCategory: (c: string) => void;
}

export const CatalogCategoryTabs: React.FC<CatalogCategoryTabsProps> = ({
  categories,
  activeCategory,
  setActiveCategory,
}) => {
  return (
    <div className="flex overflow-x-auto pb-2 border-b border-brand-charcoal/5 gap-2 no-scrollbar">
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => setActiveCategory(cat.id)}
          className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 whitespace-nowrap border ${
            activeCategory === cat.id
              ? "bg-brand-charcoal border-brand-charcoal text-brand-alabaster shadow-sm"
              : "bg-white border-brand-charcoal/10 text-brand-charcoal/70 hover:bg-brand-cream/20"
          }`}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
};
