import React, { useMemo, useState } from 'react';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../lib/format';
import { CurrencyCode, Product } from '../types';

export const WishlistPage: React.FC = () => {
  const { products, wishlistIds, toggleWishlist, addToCart, currency } = useStore();
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const handleMoveToBag = (product: Product) => {
    const size = selectedSizes[product.id] || product.sizes[0] || 'One Size';
    addToCart(product, {
      size,
      color: product.colors[0]?.name || 'Default',
      quantity: 1,
      openDrawer: true,
    });
    toggleWishlist(product.id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <SeoHead
        title="Wishlist — SANA'S"
        description="View your saved SANA'S fashion pieces and move favorites into your shopping bag."
      />

      <div className="border-b border-[#E9DED5] pb-6 mb-10">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
          Saved Favorites
        </p>
        <h1 className="font-editorial text-4xl font-medium text-[#30231F]">
          Your Wishlist ({wishlistProducts.length})
        </h1>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="bg-white border border-[#E9DED5] p-14 text-center max-w-xl mx-auto">
          <Heart className="w-10 h-10 text-[#30231F]/30 mx-auto mb-4" strokeWidth={1.25} />
          <h2 className="font-editorial text-3xl text-[#30231F] mb-2">No saved items yet</h2>
          <p className="text-sm text-[#30231F]/65 mb-7">
            Tap the heart icon on any piece while browsing to curate your personal edit.
          </p>
          <Link
            to="/shop"
            className="inline-block px-7 py-3.5 bg-[#30231F] text-white text-xs tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors"
          >
            Browse Boutique
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlistProducts.map((product) => {
            const price = currency === CurrencyCode.GBP ? product.priceGBP : product.priceUSD;
            return (
              <div key={product.id} className="bg-white border border-[#E9DED5] flex flex-col">
                <div className="relative aspect-[3/4] bg-[#E9DED5] overflow-hidden">
                  <Link to={`/product/${product.slug}`} className="block w-full h-full">
                    <SmartImage
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute top-3 right-3 w-8 h-8 bg-white/90 flex items-center justify-center text-[#30231F] hover:text-[#B77C75] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#30231F]/55">
                      {product.category}
                    </p>
                    <Link
                      to={`/product/${product.slug}`}
                      className="font-medium text-sm text-[#30231F] hover:text-[#B77C75] block mt-0.5"
                    >
                      {product.name}
                    </Link>
                    <p className="text-sm font-semibold tabular-nums mt-1">
                      {formatMoney(price, currency)}
                    </p>
                  </div>

                  {product.requiresSize && (
                    <select
                      value={selectedSizes[product.id] || product.sizes[0]}
                      onChange={(e) =>
                        setSelectedSizes((prev) => ({ ...prev, [product.id]: e.target.value }))
                      }
                      aria-label={`Select size for ${product.name}`}
                      className="w-full border border-[#E9DED5] px-3 py-2 text-xs text-[#30231F] bg-[#F5EDE8]/40"
                    >
                      {product.sizes.map((s) => (
                        <option key={s} value={s}>
                          Size: {s}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => handleMoveToBag(product)}
                    className="w-full py-2.5 bg-[#30231F] text-white text-xs tracking-[0.14em] uppercase hover:bg-[#B77C75] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    {product.stock > 0 ? 'Move to Bag' : 'Out of Stock'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
