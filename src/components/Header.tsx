import React, { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { CountryCode } from '../types';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'New Arrivals', to: '/shop?filter=new' },
  { label: 'Clothing', to: '/shop?filter=clothing' },
  { label: 'Dresses', to: '/shop?category=Dresses' },
  { label: 'Tops', to: '/shop?category=Tops+%26+Shirts' },
  { label: 'Bottoms', to: '/shop?category=Jeans+%26+Trousers' },
  { label: 'Accessories', to: '/shop?filter=accessories' },
  { label: 'Sale', to: '/shop?filter=sale' },
];

export const Header: React.FC = () => {
  const { country, setCountry, cartCount, wishlistIds, setCartDrawerOpen, setSearchOpen } = useStore();
  const { user } = useAuth();
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E9DED5]">
      {/* Slim Dismissible Announcement Bar */}
      {bannerVisible && (
        <div className="bg-[#30231F] text-[#F5EDE8] px-4 py-1.5 text-[11px] tracking-[0.14em] uppercase">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCountry(CountryCode.US)}
                className={`px-1.5 py-0.5 transition-colors cursor-pointer ${
                  country === CountryCode.US ? 'text-[#C5A77D] font-semibold underline underline-offset-4' : 'text-white/70 hover:text-white'
                }`}
              >
                US ($)
              </button>
              <span aria-hidden="true" className="text-white/30">/</span>
              <button
                type="button"
                onClick={() => setCountry(CountryCode.UK)}
                className={`px-1.5 py-0.5 transition-colors cursor-pointer ${
                  country === CountryCode.UK ? 'text-[#C5A77D] font-semibold underline underline-offset-4' : 'text-white/70 hover:text-white'
                }`}
              >
                UK (£)
              </button>
            </div>

            <Link
              to="/shop?filter=new"
              className="text-center truncate mx-auto hover:text-[#C5A77D] transition-colors"
            >
              FREE SHIPPING ON ORDERS OVER {country === CountryCode.UK ? '£80' : '$100'} | SHOP THE NEW COLLECTION
            </Link>

            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label="Dismiss announcement"
              className="text-white/60 hover:text-white p-0.5 shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main 3-Zone Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Mobile Menu Trigger + Zone 1 Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-2 text-[#30231F] hover:text-[#B77C75] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link
            to="/"
            className="font-editorial text-2xl sm:text-[28px] font-semibold tracking-[0.14em] text-[#30231F] whitespace-nowrap shrink-0"
          >
            SANA&apos;S
          </Link>
        </div>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-6 text-[13px] tracking-[0.06em] uppercase text-[#30231F]/80">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive && item.to === '/'
                    ? 'border-[#30231F] text-[#30231F] font-medium'
                    : 'border-transparent hover:border-[#B77C75] hover:text-[#30231F]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Right Utility Icons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search store"
            className="p-2 text-[#30231F] hover:text-[#B77C75] transition-colors cursor-pointer"
          >
            <Search className="w-5 h-5" strokeWidth={1.6} />
          </button>

          <Link
            to="/account"
            aria-label={user ? 'My Account' : 'Sign In'}
            className="p-2 text-[#30231F] hover:text-[#B77C75] transition-colors"
          >
            <User className="w-5 h-5" strokeWidth={1.6} />
          </Link>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative p-2 text-[#30231F] hover:text-[#B77C75] transition-colors"
          >
            <Heart className="w-5 h-5" strokeWidth={1.6} />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 bg-[#B77C75] text-white text-[10px] font-medium flex items-center justify-center rounded-full tabular-nums">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label={`Shopping bag (${cartCount} items)`}
            className="relative p-2 text-[#30231F] hover:text-[#B77C75] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" strokeWidth={1.6} />
            {cartCount > 0 && (
              <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 bg-[#30231F] text-white text-[10px] font-medium flex items-center justify-center rounded-full tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#30231F]/40"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-80 max-w-[85vw] bg-[#F5EDE8] h-full flex flex-col border-r border-[#E9DED5]"
            >
              <div className="px-6 py-4 bg-white border-b border-[#E9DED5] flex items-center justify-between">
                <span className="font-editorial text-2xl font-semibold tracking-[0.14em] text-[#30231F]">
                  SANA&apos;S
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-[#30231F]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-1">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-3 text-sm tracking-[0.1em] uppercase text-[#30231F] border-b border-[#E9DED5] hover:text-[#B77C75]"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 text-sm tracking-[0.1em] uppercase text-[#30231F] border-b border-[#E9DED5] hover:text-[#B77C75]"
                >
                  About Us
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 text-sm tracking-[0.1em] uppercase text-[#30231F] border-b border-[#E9DED5] hover:text-[#B77C75]"
                >
                  Contact
                </Link>
              </nav>

              <div className="p-6 bg-white border-t border-[#E9DED5] space-y-3">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#30231F]/60">
                  Country & Currency
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCountry(CountryCode.US)}
                    className={`py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                      country === CountryCode.US
                        ? 'bg-[#30231F] text-white border-[#30231F]'
                        : 'bg-white text-[#30231F] border-[#E9DED5]'
                    }`}
                  >
                    United States ($)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCountry(CountryCode.UK)}
                    className={`py-2.5 text-xs font-medium border transition-colors cursor-pointer ${
                      country === CountryCode.UK
                        ? 'bg-[#30231F] text-white border-[#30231F]'
                        : 'bg-white text-[#30231F] border-[#E9DED5]'
                    }`}
                  >
                    United Kingdom (£)
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};
