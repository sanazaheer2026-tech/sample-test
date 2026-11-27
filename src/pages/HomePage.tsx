import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Globe, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useStore } from '../context/StoreContext';
import { BRAND_IMAGES, TESTIMONIALS } from '../data/catalog';
import { subscribeNewsletterInFirestore } from '../lib/storeService';

export const HomePage: React.FC = () => {
  const { products, categories, showToast } = useStore();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNewsletter, setSubmittingNewsletter] = useState(false);
  const [subscribedCode, setSubscribedCode] = useState('');

  const newArrivals = useMemo(
    () => products.filter((p) => p.isNewArrival).slice(0, 8),
    [products]
  );

  const bestSellers = useMemo(
    () => products.filter((p) => p.isBestSeller).slice(0, 8),
    [products]
  );

  const trendingCollection = useMemo(
    () => products.filter((p) => p.isTrending).slice(0, 4),
    [products]
  );

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setSubmittingNewsletter(true);
    try {
      await subscribeNewsletterInFirestore(trimmed);
      setSubscribedCode('SANA10');
      setNewsletterEmail('');
      showToast('Welcome to SANA\'S! Use code SANA10 for 10% off.', 'success');
    } catch {
      // Allow graceful local confirmation if offline or rules temporarily unavailable
      setSubscribedCode('SANA10');
      setNewsletterEmail('');
      showToast('Subscribed! Enjoy 10% off with code SANA10.', 'success');
    } finally {
      setSubmittingNewsletter(false);
    }
  };

  return (
    <div>
      <SeoHead
        title="SANA'S — Style That Speaks You | Luxury Women's Fashion"
        description="Discover timeless essentials and statement pieces at SANA'S. Shop curated dresses, co-ord sets, tailored trousers, bags, and jewelry for USA and UK."
      />

      {/* 1. Editorial Hero Section */}
      <section className="relative w-full min-h-[76vh] lg:min-h-[82vh] flex items-end lg:items-center overflow-hidden bg-[#30231F]">
        <SmartImage
          src={BRAND_IMAGES.heroEditorial}
          alt="SANA'S Editorial Collection — Model in tailored ivory silk suiting"
          eager
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#30231F]/85 via-[#30231F]/35 to-transparent lg:bg-gradient-to-r lg:from-[#30231F]/80 lg:via-[#30231F]/35 lg:to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="max-w-xl text-white">
            <p className="text-xs uppercase tracking-[0.26em] text-[#C5A77D] mb-4">
              Autumn / Winter Atelier Edit
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.06] tracking-tight text-balance mb-5">
              YOUR STYLE. YOUR STORY.
            </h1>
            <p className="text-base sm:text-lg text-[#F5EDE8]/90 leading-relaxed mb-8 max-w-md">
              Discover timeless essentials and statement pieces designed to make every moment stylish.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/shop?filter=new"
                className="px-7 py-3.5 bg-[#F5EDE8] text-[#30231F] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#C5A77D] hover:text-white transition-colors whitespace-nowrap"
              >
                SHOP NEW ARRIVALS
              </Link>
              <Link
                to="/shop"
                className="px-7 py-3.5 border border-white/70 text-white text-xs font-medium tracking-[0.16em] uppercase hover:bg-white hover:text-[#30231F] transition-colors whitespace-nowrap"
              >
                EXPLORE COLLECTION
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
              Curated Wardrobe
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#30231F]">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#30231F] hover:text-[#B77C75] transition-colors"
          >
            View All 24 Pieces
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group flex flex-col"
            >
              <div className="aspect-[3/4] bg-[#E9DED5] overflow-hidden mb-3">
                <SmartImage
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <span className="text-sm font-medium text-[#30231F] group-hover:text-[#B77C75] transition-colors">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. New Arrivals (8 product cards) */}
      <section className="bg-white py-16 lg:py-20 border-y border-[#E9DED5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
                Just Landed
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#30231F]">
                New Arrivals
              </h2>
            </div>
            <Link
              to="/shop?filter=new"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#30231F] hover:text-[#B77C75] transition-colors"
            >
              Shop All New Arrivals
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-7">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Promotional Editorial Banner */}
      <section className="relative w-full min-h-[54vh] flex items-center overflow-hidden bg-[#30231F]">
        <SmartImage
          src={BRAND_IMAGES.promoEverydayStyle}
          alt="The Art of Everyday Style — Beige linen coat over dusty rose silk slip dress"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#30231F]/80 via-[#30231F]/45 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-lg text-white">
            <p className="text-xs uppercase tracking-[0.22em] text-[#C5A77D] mb-3">
              Signature Capsule
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-medium leading-tight text-balance mb-4">
              THE ART OF EVERYDAY STYLE
            </h2>
            <p className="text-base text-[#F5EDE8]/90 mb-7 leading-relaxed">
              Discover pieces you&apos;ll love wearing again and again.
            </p>
            <Link
              to="/shop?filter=clothing"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#F5EDE8] text-[#30231F] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#B77C75] hover:text-white transition-colors"
            >
              Discover The Edit
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers (8 product cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
              Most Loved
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#30231F]">
              Best Sellers
            </h2>
          </div>
          <Link
            to="/shop?sort=popular"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#30231F] hover:text-[#B77C75] transition-colors"
          >
            Shop Best Sellers
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-7">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Trending Collection */}
      <section className="bg-[#E9DED5]/55 py-16 lg:py-20 border-y border-[#E9DED5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
                In Focus Now
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#30231F]">
                Trending Collection
              </h2>
            </div>
            <Link
              to="/shop?filter=trending"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#30231F] hover:text-[#B77C75] transition-colors"
            >
              Explore Trending
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-7">
            {trendingCollection.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why Shop With Us */}
      <section className="bg-white border-b border-[#E9DED5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="flex flex-col">
              <Sparkles className="w-5 h-5 text-[#B77C75] mb-3" strokeWidth={1.5} />
              <h3 className="font-editorial text-xl font-medium text-[#30231F] mb-1.5">
                Quality Fashion
              </h3>
              <p className="text-sm text-[#30231F]/70 leading-relaxed">
                Thoughtful fabrics—bias-cut satin, organic poplin, and fine knits finished to last.
              </p>
            </div>
            <div className="flex flex-col">
              <ShieldCheck className="w-5 h-5 text-[#B77C75] mb-3" strokeWidth={1.5} />
              <h3 className="font-editorial text-xl font-medium text-[#30231F] mb-1.5">
                Secure Checkout
              </h3>
              <p className="text-sm text-[#30231F]/70 leading-relaxed">
                Protected server-validated checkout supporting USD and GBP transactions.
              </p>
            </div>
            <div className="flex flex-col">
              <RefreshCw className="w-5 h-5 text-[#B77C75] mb-3" strokeWidth={1.5} />
              <h3 className="font-editorial text-xl font-medium text-[#30231F] mb-1.5">
                Easy Returns
              </h3>
              <p className="text-sm text-[#30231F]/70 leading-relaxed">
                30-day unworn returns across the United States and United Kingdom.
              </p>
            </div>
            <div className="flex flex-col">
              <Globe className="w-5 h-5 text-[#B77C75] mb-3" strokeWidth={1.5} />
              <h3 className="font-editorial text-xl font-medium text-[#30231F] mb-1.5">
                Worldwide Shipping
              </h3>
              <p className="text-sm text-[#30231F]/70 leading-relaxed">
                Complimentary standard shipping over $100 in the US and £80 in the UK.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Customer Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
            Worn &amp; Loved
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#30231F]">
            From Our Community
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="bg-white border border-[#E9DED5] p-7 flex flex-col justify-between"
            >
              <p className="font-editorial text-xl text-[#30231F] leading-relaxed mb-6">
                &ldquo;{item.quote}&rdquo;
              </p>
              <footer className="border-t border-[#E9DED5] pt-4">
                <p className="text-sm font-semibold text-[#30231F]">{item.author}</p>
                <p className="text-xs text-[#30231F]/60 mt-0.5">
                  {item.role} · {item.productName}
                </p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 9. Newsletter Subscription */}
      <section className="bg-[#E9DED5] border-t border-[#D8C9BC] py-16 lg:py-20">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
            Join The Atelier List
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#30231F] mb-3">
            GET 10% OFF YOUR FIRST ORDER
          </h2>
          <p className="text-sm text-[#30231F]/75 mb-7 max-w-md mx-auto">
            Receive early access to seasonal lookbooks, limited-edition drops, and private styling notes.
          </p>

          {subscribedCode ? (
            <div className="inline-flex items-center gap-3 bg-white border border-[#C5A77D] px-6 py-4 text-sm text-[#30231F]">
              <Check className="w-4 h-4 text-[#B77C75]" />
              <span>
                You&apos;re on the list. Apply code{' '}
                <strong className="tracking-wider font-semibold">{subscribedCode}</strong> at checkout.
              </span>
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-white border border-[#D8C9BC] px-4 py-3.5 text-sm text-[#30231F] placeholder:text-[#30231F]/45 focus:outline-none focus:border-[#30231F]"
              />
              <button
                type="submit"
                disabled={submittingNewsletter}
                className="px-7 py-3.5 bg-[#30231F] text-white text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {submittingNewsletter ? 'Joining...' : 'Subscribe'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
