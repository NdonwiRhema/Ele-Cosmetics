import React from "react";
import { Search, SlidersHorizontal } from "lucide-react";

interface CatalogFiltersProps {
  searchTerm: string;
  setSearchTerm: (s: string) => void;
  sortBy: string;
  setSortBy: (s: string) => void;
}

export const CatalogFilters: React.FC<CatalogFiltersProps> = ({
  searchTerm,
  setSearchTerm,
  sortBy,
  setSortBy,
}) => {
  return (
    <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
      {/* Search */}
      <div className="relative flex-grow max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-charcoal/40" />
        <input
          type="text"
          placeholder="Search formulas or active ingredients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border border-brand-charcoal/10 pl-10 pr-4 py-2.5 rounded-md text-sm text-brand-charcoal placeholder-brand-charcoal/40 focus:outline-none focus:border-brand-gold transition-colors"
        />
      </div>

      {/* Sort Controls */}
      <div className="flex items-center space-x-3 self-end lg:self-auto">
        <div className="flex items-center space-x-2 text-xs text-brand-charcoal/50 uppercase tracking-wider font-semibold font-sans">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Sort By</span>
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-white border border-brand-charcoal/10 rounded-md py-2 px-3 text-xs font-medium text-brand-charcoal focus:outline-none focus:border-brand-gold cursor-pointer"
        >
          <option value="default">Default Catalog</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>
    </div>
  );
};
