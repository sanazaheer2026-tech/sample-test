import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Heart, Minus, Plus, RefreshCw, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { INITIAL_REVIEWS } from '../data/catalog';
import { formatMoney, formatShortDate } from '../lib/format';
import { fetchReviewsForProduct, submitProductReview } from '../lib/storeService';
import { CurrencyCode, Review } from '../types';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { products, currency, country, addToCart, toggleWishlist, isInWishlist, showToast } = useStore();
  const { user, signInWithGoogle } = useAuth();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug),
    [products, slug]
  );

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [sizeError, setSizeError] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'details' | 'shipping' | 'returns'>('details');

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setActiveImageIndex(0);
    setQuantity(1);
    setSizeError('');
    if (product) {
      setSelectedSize(product.requiresSize ? '' : product.sizes[0] || 'One Size');
      setSelectedColor(product.colors[0]?.name || 'Default');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const seeded = INITIAL_REVIEWS.filter((r) => r.productId === product.id);
    setReviews(seeded);

    let active = true;
    (async () => {
      try {
        const remote = await fetchReviewsForProduct(product.id);
        if (active && remote.length > 0) {
          setReviews([...remote, ...seeded]);
        }
      } catch {
        // Use seeded reviews gracefully
      }
    })();
    return () => {
      active = false;
    };
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.category === product.category)
      .slice(0, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <SeoHead title="Piece Not Found — SANA'S" description="Product not found." />
        <h1 className="font-editorial text-4xl text-[#30231F] mb-3">Piece Not Found</h1>
        <p className="text-sm text-[#30231F]/70 mb-6">
          The item you are looking for may have moved or sold out.
        </p>
        <Link
          to="/shop"
          className="inline-block px-7 py-3.5 bg-[#30231F] text-white text-xs tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const price = currency === CurrencyCode.GBP ? product.priceGBP : product.priceUSD;
  const originalPrice =
    currency === CurrencyCode.GBP ? product.originalPriceGBP : product.originalPriceUSD;
  const wishlisted = isInWishlist(product.id);

  const validateSelection = (): boolean => {
    if (product.stock <= 0) {
      showToast('This item is currently out of stock.', 'error');
      return false;
    }
    if (product.requiresSize && !selectedSize) {
      setSizeError('Please select a size before adding this garment to your bag.');
      return false;
    }
    setSizeError('');
    return true;
  };

  const handleAddToCart = () => {
    if (!validateSelection()) return;
    addToCart(product, {
      size: selectedSize || 'One Size',
      color: selectedColor || product.colors[0]?.name || 'Default',
      quantity,
      openDrawer: true,
    });
  };

  const handleBuyNow = () => {
    if (!validateSelection()) return;
    addToCart(product, {
      size: selectedSize || 'One Size',
      color: selectedColor || product.colors[0]?.name || 'Default',
      quantity,
      openDrawer: false,
    });
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (reviewComment.trim().length < 5) {
      showToast('Please write at least 5 characters for your review.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitProductReview({
        productId: product.id,
        userId: user.uid,
        authorName: user.displayName || 'Verified Customer',
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviews((prev) => [
        {
          id: `local-${Date.now()}`,
          productId: product.id,
          userId: user.uid,
          authorName: user.displayName || 'Verified Customer',
          rating: reviewRating,
          comment: reviewComment.trim(),
          createdAtIso: new Date().toISOString(),
          verifiedPurchase: true,
        },
        ...prev,
      ]);
      setReviewComment('');
      showToast('Thank you for sharing your review.', 'success');
    } catch {
      showToast('Unable to save review right now. Please ensure your email is verified.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.description,
    brand: { '@type': 'Brand', name: "SANA'S" },
    offers: {
      '@type': 'Offer',
      priceCurrency: currency,
      price: String(price),
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <SeoHead
        title={`${product.name} — SANA'S`}
        description={product.description.slice(0, 155)}
        structuredData={productSchema}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#30231F]/60 mb-8">
        <Link to="/" className="hover:text-[#30231F]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="hover:text-[#30231F]">
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#30231F] truncate">{product.name}</span>
      </nav>

      {/* Main Contiguous PDP Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Product Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {product.images.length > 1 && (
            <div className="flex sm:flex-col gap-3 sm:w-20 shrink-0">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`aspect-[3/4] w-16 sm:w-full bg-[#E9DED5] overflow-hidden border transition-colors cursor-pointer ${
                    activeImageIndex === idx ? 'border-[#30231F]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <SmartImage src={img} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 aspect-[3/4] bg-[#E9DED5] overflow-hidden">
            <SmartImage
              src={product.images[activeImageIndex] || product.images[0]}
              alt={product.name}
              eager
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.16em] text-[#30231F]/60 mb-2">
            <span>{product.category}</span>
            <span className="tabular-nums">SKU {product.sku}</span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#30231F] mb-3">
            {product.name}
          </h1>

          {/* Rating & Stock */}
          <div className="flex items-center gap-4 text-xs text-[#30231F]/75 mb-5">
            <div className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-[#C5A77D] text-[#C5A77D]" />
              <span className="font-semibold tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="text-[#30231F]/55">({product.reviewCount} reviews)</span>
            </div>
            <span aria-hidden="true">·</span>
            {product.stock === 0 ? (
              <span className="text-[#B77C75] font-semibold">Out of Stock</span>
            ) : product.stock <= 5 ? (
              <span className="text-[#B77C75] font-semibold tabular-nums">
                Limited Stock: Only {product.stock} left
              </span>
            ) : (
              <span>In Stock ({product.stock} available)</span>
            )}
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 tabular-nums mb-6 pb-6 border-b border-[#E9DED5]">
            <span className="text-2xl font-semibold text-[#30231F]">
              {formatMoney(price, currency)}
            </span>
            {originalPrice && originalPrice > price && (
              <>
                <span className="text-base text-[#30231F]/45 line-through">
                  {formatMoney(originalPrice, currency)}
                </span>
                <span className="text-xs font-medium uppercase tracking-wider text-[#B77C75]">
                  Save {product.discountPercent}%
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-[#30231F]/80 leading-relaxed mb-7">
            {product.description}
          </p>

          {/* Colour Selector */}
          <div className="mb-6">
            <p className="text-xs uppercase tracking-[0.14em] text-[#30231F] mb-2.5">
              Colour: <span className="font-semibold">{selectedColor}</span>
            </p>
            <div className="flex items-center gap-2.5">
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(c.name)}
                  aria-label={`Select colour ${c.name}`}
                  className={`w-8 h-8 rounded-full border-2 transition-transform cursor-pointer ${
                    selectedColor === c.name
                      ? 'border-[#30231F] scale-110'
                      : 'border-[#E9DED5] hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Size Selector */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-xs uppercase tracking-[0.14em] text-[#30231F]">
                Size: <span className="font-semibold">{selectedSize || (product.requiresSize ? 'Select a size' : 'One Size')}</span>
              </p>
              {product.requiresSize && (
                <span className="text-xs text-[#30231F]/55">True to US/UK sizing</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setSelectedSize(size);
                    setSizeError('');
                  }}
                  className={`min-w-[48px] px-3.5 py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                    selectedSize === size
                      ? 'bg-[#30231F] text-white border-[#30231F]'
                      : 'bg-white text-[#30231F] border-[#E9DED5] hover:border-[#30231F]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
            {sizeError && (
              <p role="alert" className="text-xs text-[#B77C75] font-medium mt-2">
                {sizeError}
              </p>
            )}
          </div>

          {/* Quantity + Primary CTAs */}
          <div className="flex items-stretch gap-3 mb-3">
            <div className="inline-flex items-center border border-[#E9DED5] bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-12 flex items-center justify-center text-[#30231F]/70 hover:text-[#30231F] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-12 flex items-center justify-center text-[#30231F]/70 hover:text-[#30231F] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleAddToCart}
              className="flex-1 bg-[#30231F] text-white py-3.5 px-6 text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {product.stock > 0 ? 'Add to Bag' : 'Out of Stock'}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className="w-12 h-12 border border-[#E9DED5] bg-white flex items-center justify-center hover:border-[#30231F] transition-colors cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-[#B77C75] text-[#B77C75]' : 'text-[#30231F]'}`} />
            </button>
          </div>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={handleBuyNow}
            className="w-full py-3.5 px-6 border border-[#30231F] text-[#30231F] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#30231F] hover:text-white transition-colors disabled:opacity-50 mb-7 cursor-pointer"
          >
            Buy Now
          </button>

          {/* Information Tabs */}
          <div className="border-t border-[#E9DED5] pt-5">
            <div className="flex items-center gap-6 border-b border-[#E9DED5] mb-4">
              {(
                [
                  { id: 'details', label: 'Product Details' },
                  { id: 'shipping', label: 'Shipping' },
                  { id: 'returns', label: 'Returns' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 text-xs uppercase tracking-[0.14em] border-b-2 transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-[#30231F] text-[#30231F] font-semibold'
                      : 'border-transparent text-[#30231F]/55 hover:text-[#30231F]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'details' && (
              <ul className="space-y-1.5 text-sm text-[#30231F]/80 list-disc pl-5">
                {product.details.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}

            {activeTab === 'shipping' && (
              <div className="space-y-2.5 text-sm text-[#30231F]/80">
                <p className="flex items-start gap-2.5">
                  <Truck className="w-4 h-4 text-[#B77C75] shrink-0 mt-0.5" />
                  <span>
                    {country === 'UK'
                      ? 'Complimentary UK standard delivery on orders over £80 (£6.95 under £80). Express next-business-day delivery £14.95.'
                      : 'Complimentary US standard shipping on orders over $100 ($9.95 under $100). Express 2-day delivery $19.95.'}
                  </span>
                </p>
                <p className="text-xs text-[#30231F]/60">
                  Shipping fees and taxes shown are estimates until carrier &amp; tax configuration is finalized.
                </p>
              </div>
            )}

            {activeTab === 'returns' && (
              <div className="space-y-2.5 text-sm text-[#30231F]/80">
                <p className="flex items-start gap-2.5">
                  <RefreshCw className="w-4 h-4 text-[#B77C75] shrink-0 mt-0.5" />
                  <span>
                    Unworn, unwashed pieces with original tags may be returned within 30 days of delivery for a full refund or size exchange.
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#B77C75] shrink-0 mt-0.5" />
                  <span>For hygiene reasons, pierced earrings are final sale once unsealed.</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-20 pt-14 border-t border-[#E9DED5]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B77C75] mb-2">
              Customer Reviews
            </p>
            <h2 className="font-editorial text-3xl font-medium text-[#30231F] mb-3">
              Verified Impressions
            </h2>
            <p className="text-sm text-[#30231F]/70 mb-6">
              Average rating <strong className="tabular-nums">{product.rating.toFixed(1)} / 5.0</strong> across {product.reviewCount} reviews.
            </p>

            {user ? (
              <form onSubmit={handleReviewSubmit} className="bg-white border border-[#E9DED5] p-5 space-y-4">
                <h3 className="text-xs uppercase tracking-[0.14em] font-semibold text-[#30231F]">
                  Write a Review
                </h3>
                <div>
                  <label className="block text-xs text-[#30231F]/70 mb-1.5">Rating</label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1 cursor-pointer"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= reviewRating ? 'fill-[#C5A77D] text-[#C5A77D]' : 'text-[#E9DED5]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="review-comment" className="block text-xs text-[#30231F]/70 mb-1.5">
                    Your Experience
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share notes on fit, drape, and fabric..."
                    className="w-full border border-[#E9DED5] p-3 text-sm text-[#30231F] focus:outline-none focus:border-[#30231F]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-2.5 bg-[#30231F] text-white text-xs uppercase tracking-[0.14em] hover:bg-[#B77C75] transition-colors cursor-pointer"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <div className="bg-white border border-[#E9DED5] p-5">
                <p className="text-sm text-[#30231F]/75 mb-3">
                  Sign in to share a verified review for this piece.
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="px-4 py-2 border border-[#30231F] text-xs uppercase tracking-[0.14em] hover:bg-[#30231F] hover:text-white transition-colors cursor-pointer"
                >
                  Sign In with Google
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-8 space-y-4">
            {reviews.length === 0 ? (
              <div className="bg-white border border-[#E9DED5] p-8 text-center text-sm text-[#30231F]/65">
                Be the first to review {product.name}.
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="bg-white border border-[#E9DED5] p-6">
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#30231F]">{rev.authorName}</span>
                      {rev.verifiedPurchase && (
                        <span className="text-[11px] uppercase tracking-wider text-[#B77C75]">
                          · Verified Buyer
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#30231F]/50">
                      {formatShortDate(rev.createdAtIso, country)}
                    </span>
                  </div>
                  <div className="flex gap-0.5 mb-2.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? 'fill-[#C5A77D] text-[#C5A77D]' : 'text-[#E9DED5]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[#30231F]/80 leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E9DED5]">
          <h2 className="font-editorial text-3xl font-medium text-[#30231F] mb-8">
            You May Also Love
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
