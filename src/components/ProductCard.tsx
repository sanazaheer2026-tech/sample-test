import React, { useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../lib/format';
import { CurrencyCode, Product } from '../types';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { currency, isInWishlist, toggleWishlist, addToCart } = useStore();
  const [hovered, setHovered] = useState(false);

  const wishlisted = isInWishlist(product.id);
  const price = currency === CurrencyCode.GBP ? product.priceGBP : product.priceUSD;
  const originalPrice =
    currency === CurrencyCode.GBP ? product.originalPriceGBP : product.originalPriceUSD;

  const primaryImage = product.images[0] || '';
  const secondaryImage = product.images[1] || primaryImage;

  const statusTag = product.discountPercent
    ? `Save ${product.discountPercent}%`
    : product.isNewArrival
      ? 'New Arrival'
      : product.isBestSeller
        ? 'Best Seller'
        : null;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    if (!product.requiresSize) {
      addToCart(product, {
        size: product.sizes[0] || 'One Size',
        color: product.colors[0]?.name || 'Default',
        quantity: 1,
      });
    }
  };

  return (
    <article
      className="group flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E9DED5]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <SmartImage
            src={hovered && secondaryImage !== primaryImage ? secondaryImage : primaryImage}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Quiet top-left editorial text tag (never badge spam) */}
        {statusTag && (
          <span className="absolute top-3 left-3 bg-[#F5EDE8]/95 text-[#30231F] px-2.5 py-1 text-[11px] font-medium tracking-[0.1em] uppercase">
            {statusTag}
          </span>
        )}

        {/* Wishlist Heart Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-white/90 text-[#30231F] hover:text-[#B77C75] transition-all cursor-pointer active:scale-90"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              wishlisted ? 'fill-[#B77C75] text-[#B77C75]' : 'text-[#30231F]'
            }`}
          />
        </button>

        {/* Subtle bottom hover action */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hidden sm:block">
          {product.requiresSize ? (
            <Link
              to={`/product/${product.slug}`}
              className="w-full flex items-center justify-center gap-2 bg-[#30231F]/95 text-white py-2.5 px-4 text-xs tracking-[0.14em] uppercase hover:bg-[#B77C75] transition-colors"
            >
              Select Size
            </Link>
          ) : (
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleQuickAdd}
              className="w-full flex items-center justify-center gap-2 bg-[#30231F]/95 text-white py-2.5 px-4 text-xs tracking-[0.14em] uppercase hover:bg-[#B77C75] transition-colors disabled:opacity-50 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {product.stock > 0 ? 'Quick Add' : 'Sold Out'}
            </button>
          )}
        </div>
      </div>

      {/* Product Metadata: uniform field order across all cards */}
      <div className="pt-3.5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em] text-[#30231F]/60 mb-1">
          <span className="truncate">{product.category}</span>
          {product.stock > 0 && product.stock <= 5 && (
            <span className="text-[#B77C75] font-medium shrink-0">Only {product.stock} left</span>
          )}
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="font-medium text-[15px] text-[#30231F] hover:text-[#B77C75] transition-colors line-clamp-1 mb-1"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline gap-2 tabular-nums text-[14px] mb-2">
          <span className="font-semibold text-[#30231F]">{formatMoney(price, currency)}</span>
          {originalPrice && originalPrice > price && (
            <span className="text-[#30231F]/45 line-through text-xs">
              {formatMoney(originalPrice, currency)}
            </span>
          )}
        </div>

        {/* Color Swatches */}
        <div className="flex items-center gap-1.5 mt-auto pt-1">
          {product.colors.slice(0, 4).map((color) => (
            <span
              key={color.name}
              title={color.name}
              className="w-3 h-3 rounded-full border border-[#30231F]/20"
              style={{ backgroundColor: color.hex }}
            />
          ))}
        </div>
      </div>
    </article>
  );
};
