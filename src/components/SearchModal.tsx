import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../lib/format';
import { CurrencyCode } from '../types';
import { SmartImage } from './SmartImage';

const SUGGESTED_TERMS = [
  'Satin Dress',
  'Co-ord',
  'Tailored Trousers',
  'White Shirt',
  'Tote Bag',
  'Pearl Earrings',
  'Silk Scarf',
];

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, products, currency } = useStore();
  const [queryText, setQueryText] = useState('');
  const navigate = useNavigate();

  const matches = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter((p) => {
        const colorMatch = p.colors.some((c) => c.name.toLowerCase().includes(q));
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          colorMatch
        );
      })
      .slice(0, 8);
  }, [products, queryText]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/shop?q=${encodeURIComponent(queryText.trim())}`);
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4" role="dialog" aria-modal="true" aria-label="Search Products">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 bg-[#30231F]/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-3xl bg-white border border-[#E9DED5] shadow-2xl overflow-hidden"
          >
            <form onSubmit={handleSubmit} className="flex items-center border-b border-[#E9DED5] px-5 py-4 gap-3">
              <Search className="w-5 h-5 text-[#30231F]/50 shrink-0" />
              <input
                type="text"
                autoFocus
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search dresses, co-ord sets, satin, beige, gold..."
                className="flex-1 text-base text-[#30231F] placeholder:text-[#30231F]/40 focus:outline-none bg-transparent"
              />
              {queryText && (
                <button
                  type="button"
                  onClick={() => setQueryText('')}
                  className="text-xs uppercase tracking-wider text-[#30231F]/60 hover:text-[#30231F] px-2 py-1 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-1.5 text-[#30231F]/60 hover:text-[#30231F] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            {/* Quick suggestions */}
            <div className="px-5 py-3 bg-[#F5EDE8]/60 border-b border-[#E9DED5] flex flex-wrap items-center gap-2">
              <span className="text-[11px] uppercase tracking-[0.14em] text-[#30231F]/55 mr-1">
                Popular:
              </span>
              {SUGGESTED_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQueryText(term)}
                  className="text-xs text-[#30231F]/80 hover:text-[#B77C75] underline underline-offset-4 cursor-pointer px-1"
                >
                  {term}
                </button>
              ))}
            </div>

            {/* Results */}
            <div className="p-5 max-h-[60vh] overflow-y-auto">
              {matches.length === 0 ? (
                <div className="text-center py-10">
                  <p className="font-editorial text-2xl text-[#30231F] mb-2">
                    No pieces found for &ldquo;{queryText}&rdquo;
                  </p>
                  <p className="text-sm text-[#30231F]/65 mb-5">
                    Try searching by category (Dresses, Bags), fabric (Satin, Silk), or color (Rose, Espresso).
                  </p>
                  <button
                    type="button"
                    onClick={() => setQueryText('')}
                    className="px-5 py-2.5 bg-[#30231F] text-white text-xs tracking-[0.14em] uppercase cursor-pointer"
                  >
                    Clear Search
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs uppercase tracking-[0.14em] text-[#30231F]/60">
                      {queryText.trim() ? `${matches.length} Matching Pieces` : 'Featured Suggestions'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/shop${queryText.trim() ? `?q=${encodeURIComponent(queryText.trim())}` : ''}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#30231F] hover:text-[#B77C75] cursor-pointer"
                    >
                      View all in Shop
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {matches.map((p) => {
                      const price = currency === CurrencyCode.GBP ? p.priceGBP : p.priceUSD;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            navigate(`/product/${p.slug}`);
                          }}
                          className="text-left group cursor-pointer"
                        >
                          <div className="aspect-[3/4] bg-[#E9DED5] overflow-hidden mb-2">
                            <SmartImage
                              src={p.images[0]}
                              alt={p.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <p className="text-[11px] uppercase tracking-wider text-[#30231F]/55">
                            {p.category}
                          </p>
                          <p className="text-sm font-medium text-[#30231F] group-hover:text-[#B77C75] truncate">
                            {p.name}
                          </p>
                          <p className="text-xs font-semibold tabular-nums text-[#30231F]">
                            {formatMoney(price, currency)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
