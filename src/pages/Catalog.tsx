import React, { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { CatalogFilters } from "../components/CatalogFilters";
import { CatalogCategoryTabs } from "../components/CatalogCategoryTabs";
import { CatalogGrid } from "../components/CatalogGrid";

export const Catalog: React.FC = () => {
  const { products } = useApp();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const categories = [
    { id: "all", label: "All Formulas" },
    { id: "serum", label: "Serums" },
    { id: "lips", label: "Lips" },
    { id: "highlighter", label: "Highlighters" },
    { id: "cream", label: "Moisturizers" }
  ];

  // Process search, filtering, and sorting
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search filter
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term) ||
          p.ingredients.toLowerCase().includes(term)
      );
    }

    // Category filter
    if (activeCategory !== "all") {
      result = result.filter((p) => p.category === activeCategory);
    }

    // Sort operations
    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [products, searchTerm, activeCategory, sortBy]);

  return (
    <div className="space-y-8 md:space-y-12">
      {/* Editorial Header */}
      <div className="text-left space-y-2 border-b border-brand-charcoal/5 pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl text-brand-charcoal font-semibold">The Formulas</h1>
        <p className="text-sm text-brand-charcoal/60 leading-relaxed font-sans max-w-xl">
          Clean active skincare and skin-enhancing cosmetic gems. Infused with organic extracts, designed to support your natural glow.
        </p>
      </div>

      <CatalogFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />

      <CatalogCategoryTabs
        categories={categories}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
      />

      <CatalogGrid products={filteredProducts} />
    </div>
  );
};
