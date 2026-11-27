import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';
import { CategoryName, CurrencyCode } from '../types';

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'popular';

const ALL_CATEGORIES: CategoryName[] = [
  CategoryName.DRESSES,
  CategoryName.TOPS,
  CategoryName.COORDS,
  CategoryName.BOTTOMS,
  CategoryName.BAGS,
  CategoryName.JEWELRY,
  CategoryName.ACCESSORIES,
];

const CLOTHING_CATEGORIES = [
  CategoryName.DRESSES,
  CategoryName.TOPS,
  CategoryName.COORDS,
  CategoryName.BOTTOMS,
];

const ACCESSORY_CATEGORIES = [
  CategoryName.BAGS,
  CategoryName.JEWELRY,
  CategoryName.ACCESSORIES,
];

export const ShopPage: React.FC = () => {
  const { products, currency } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';
  const initialFilter = searchParams.get('filter') || '';
  const initialSort = (searchParams.get('sort') as SortOption) || 'newest';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [specialFilter, setSpecialFilter] = useState<string>(initialFilter);
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(150);
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setSearchQuery(searchParams.get('q') || '');
    setSpecialFilter(searchParams.get('filter') || '');
    const s = searchParams.get('sort') as SortOption | null;
    if (s) setSortBy(s);
    setVisibleCount(12);
  }, [searchParams]);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [products]);

  const availableColors = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.colors.forEach((c) => set.add(c.name)));
    return Array.from(set).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (specialFilter === 'new' && !p.isNewArrival) return false;
      if (specialFilter === 'trending' && !p.isTrending) return false;
      if (specialFilter === 'sale' && !p.discountPercent) return false;
      if (specialFilter === 'clothing' && !CLOTHING_CATEGORIES.includes(p.category)) return false;
      if (specialFilter === 'accessories' && !ACCESSORY_CATEGORIES.includes(p.category)) return false;

      const price = currency === CurrencyCode.GBP ? p.priceGBP : p.priceUSD;
      if (price > maxPrice) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (selectedSize !== 'All' && !p.sizes.includes(selectedSize)) return false;
      if (selectedColor !== 'All' && !p.colors.some((c) => c.name === selectedColor)) return false;

      if (q) {
        const colorMatch = p.colors.some((c) => c.name.toLowerCase().includes(q));
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          colorMatch;
        if (!matches) return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      const priceA = currency === CurrencyCode.GBP ? a.priceGBP : a.priceUSD;
      const priceB = currency === CurrencyCode.GBP ? b.priceGBP : b.priceUSD;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'popular') return b.reviewCount - a.reviewCount;
      return Number(b.isNewArrival) - Number(a.isNewArrival) || b.rating - a.rating;
    });

    return sorted;
  }, [
    products,
    selectedCategory,
    specialFilter,
    currency,
    maxPrice,
    inStockOnly,
    selectedSize,
    selectedColor,
    searchQuery,
    sortBy,
  ]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSpecialFilter('');
    setSelectedSize('All');
    setSelectedColor('All');
    setInStockOnly(false);
    setMaxPrice(150);
    setSortBy('newest');
    setVisibleCount(12);
    setSearchParams({});
  };

  const pageHeading =
    selectedCategory !== 'All'
      ? selectedCategory
      : specialFilter === 'new'
        ? 'New Arrivals'
        : specialFilter === 'sale'
          ? 'Archive Sale'
          : specialFilter === 'clothing'
            ? 'Clothing Collection'
            : specialFilter === 'accessories'
              ? 'Bags, Jewelry & Accessories'
              : specialFilter === 'trending'
                ? 'Trending Collection'
                : 'All Collections';

  const FilterPanel = (
    <div className="space-y-7">
      {/* Category */}
      <div>
        <h3 className="text-xs uppercase tracking-[0.18em] text-[#30231F] font-semibold mb-3">
          Category
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSpecialFilter('');
            }}
            className={`block w-full text-left text-sm py-1 transition-colors cursor-pointer ${
              selectedCategory === 'All' && !specialFilter
                ? 'text-[#B77C75] font-semibold'
                : 'text-[#30231F]/75 hover:text-[#30231F]'
            }`}
          >
            All Pieces ({products.length})
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setSpecialFilter('');
              }}
              className={`block w-full text-left text-sm py-1 transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'text-[#B77C75] font-semibold'
                  : 'text-[#30231F]/75 hover:text-[#30231F]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Max Price */}
      <div className="pt-5 border-t border-[#E9DED5]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs uppercase tracking-[0.18em] text-[#30231F] font-semibold">
            Max Price
          </h3>
          <span className="text-xs font-medium tabular-nums text-[#30231F]">
            {currency === CurrencyCode.GBP ? `£${maxPrice}` : `$${maxPrice}`}
          </span>
        </div>
        <input
          type="range"
          min={15}
          max={150}
          step={5}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#30231F] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#30231F]/50 tabular-nums mt-1">
          <span>{currency === CurrencyCode.GBP ? '£15' : '$15'}</span>
          <span>{currency === CurrencyCode.GBP ? '£150' : '$150'}</span>
        </div>
      </div>

      {/* Size Filter */}
      <div className="pt-5 border-t border-[#E9DED5]">
        <h3 className="text-xs uppercase tracking-[0.18em] text-[#30231F] font-semibold mb-3">
          Size
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSize('All')}
            className={`px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
              selectedSize === 'All'
                ? 'bg-[#30231F] text-white border-[#30231F]'
                : 'bg-white text-[#30231F] border-[#E9DED5] hover:border-[#30231F]'
            }`}
          >
            All
          </button>
          {availableSizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setSelectedSize(size)}
              className={`px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                selectedSize === size
                  ? 'bg-[#30231F] text-white border-[#30231F]'
                  : 'bg-white text-[#30231F] border-[#E9DED5] hover:border-[#30231F]'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Colour Filter */}
      <div className="pt-5 border-t border-[#E9DED5]">
        <h3 className="text-xs uppercase tracking-[0.18em] text-[#30231F] font-semibold mb-3">
          Colour
        </h3>
        <select
          value={selectedColor}
          onChange={(e) => setSelectedColor(e.target.value)}
          aria-label="Filter by colour"
          className="w-full bg-white border border-[#E9DED5] px-3 py-2 text-sm text-[#30231F] focus:outline-none focus:border-[#30231F]"
        >
          <option value="All">All Colours</option>
          {availableColors.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Availability */}
      <div className="pt-5 border-t border-[#E9DED5]">
        <label className="flex items-center gap-2.5 text-sm text-[#30231F] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 accent-[#30231F]"
          />
          In stock only
        </label>
      </div>

      <button
        type="button"
        onClick={resetAllFilters}
        className="w-full py-2.5 px-4 border border-[#30231F]/30 text-xs uppercase tracking-[0.14em] text-[#30231F] hover:bg-[#30231F] hover:text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <SeoHead
        title={`${pageHeading} — SANA'S Women's Fashion`}
        description={`Shop ${pageHeading} at SANA'S. Filter by category, size, colour, and price in USD or GBP.`}
      />

      {/* Page Header */}
      <div className="border-b border-[#E9DED5] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
            SANA&apos;S Boutique
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#30231F]">
            {pageHeading}
          </h1>
          <p className="text-sm text-[#30231F]/65 mt-2 tabular-nums">
            Showing {displayedProducts.length} of {filteredProducts.length} pieces
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex items-center bg-white border border-[#E9DED5] px-3 py-2 min-w-[240px]">
            <Search className="w-4 h-4 text-[#30231F]/45 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or colour..."
              className="w-full text-sm text-[#30231F] placeholder:text-[#30231F]/40 focus:outline-none bg-transparent"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="text-[#30231F]/50 hover:text-[#30231F] ml-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="lg:hidden px-4 py-2.5 bg-white border border-[#E9DED5] text-xs uppercase tracking-[0.14em] flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filters
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="bg-white border border-[#E9DED5] px-3.5 py-2.5 text-sm text-[#30231F] focus:outline-none focus:border-[#30231F]"
            >
              <option value="newest">Sort: Newest</option>
              <option value="popular">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile collapsible filters */}
      {mobileFiltersOpen && (
        <div className="lg:hidden bg-white border border-[#E9DED5] p-6 mb-8">
          {FilterPanel}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block w-60 shrink-0">{FilterPanel}</aside>

        {/* Product Grid: 2 cols mobile, 3 cols tablet, 4 cols desktop */}
        <div className="flex-1">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E9DED5] p-12 text-center">
              <h2 className="font-editorial text-3xl text-[#30231F] mb-2">
                No matching pieces found
              </h2>
              <p className="text-sm text-[#30231F]/65 mb-6 max-w-md mx-auto">
                No products matched your current filter combination. Reset filters to explore all 24 curated pieces.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-6 py-3 bg-[#30231F] text-white text-xs tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-6">
                {displayedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {visibleCount < filteredProducts.length && (
                <div className="mt-12 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 12)}
                    className="px-8 py-3.5 border border-[#30231F] text-[#30231F] text-xs font-medium tracking-[0.16em] uppercase hover:bg-[#30231F] hover:text-white transition-colors cursor-pointer"
                  >
                    Load More ({filteredProducts.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
