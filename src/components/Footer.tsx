import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { CountryCode } from '../types';

export const Footer: React.FC = () => {
  const { country, setCountry } = useStore();

  return (
    <footer className="bg-[#30231F] text-[#F5EDE8] border-t border-[#30231F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-white/15">
          {/* Brand Column */}
          <div>
            <Link to="/" className="font-editorial text-3xl font-semibold tracking-[0.14em] text-white block mb-3">
              SANA&apos;S
            </Link>
            <p className="text-sm text-[#E9DED5]/80 italic font-editorial text-lg mb-4">
              Style That Speaks You.
            </p>
            <p className="text-xs text-[#E9DED5]/70 leading-relaxed max-w-xs mb-5">
              Modern, affordable-luxury women&apos;s clothing, jewelry, and accessories designed for everyday poise across the United States and United Kingdom.
            </p>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => setCountry(CountryCode.US)}
                className={`px-3 py-1.5 border transition-colors cursor-pointer ${
                  country === CountryCode.US
                    ? 'border-[#C5A77D] text-[#C5A77D]'
                    : 'border-white/20 text-white/70 hover:text-white'
                }`}
              >
                USA · USD ($)
              </button>
              <button
                type="button"
                onClick={() => setCountry(CountryCode.UK)}
                className={`px-3 py-1.5 border transition-colors cursor-pointer ${
                  country === CountryCode.UK
                    ? 'border-[#C5A77D] text-[#C5A77D]'
                    : 'border-white/20 text-white/70 hover:text-white'
                }`}
              >
                UK · GBP (£)
              </button>
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] text-[#C5A77D] mb-4 font-medium">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E9DED5]/80">
              <li><Link to="/shop?filter=new" className="hover:text-white transition-colors">New Arrivals</Link></li>
              <li><Link to="/shop?category=Dresses" className="hover:text-white transition-colors">Dresses</Link></li>
              <li><Link to="/shop?category=Tops+%26+Shirts" className="hover:text-white transition-colors">Tops &amp; Shirts</Link></li>
              <li><Link to="/shop?category=Co-ord+Sets" className="hover:text-white transition-colors">Co-ord Sets</Link></li>
              <li><Link to="/shop?category=Jeans+%26+Trousers" className="hover:text-white transition-colors">Jeans &amp; Trousers</Link></li>
              <li><Link to="/shop?category=Bags" className="hover:text-white transition-colors">Bags &amp; Jewelry</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] text-[#C5A77D] mb-4 font-medium">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E9DED5]/80">
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              <li><Link to="/shipping" className="hover:text-white transition-colors">Shipping Information</Link></li>
              <li><Link to="/returns" className="hover:text-white transition-colors">Returns &amp; Refunds</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link to="/account" className="hover:text-white transition-colors">My Account &amp; Orders</Link></li>
            </ul>
          </div>

          {/* House & Legal */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.18em] text-[#C5A77D] mb-4 font-medium">
              The House
            </h3>
            <ul className="space-y-2.5 text-sm text-[#E9DED5]/80 mb-6">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
            </ul>
            <p className="text-xs uppercase tracking-[0.18em] text-[#C5A77D] mb-3">
              Follow Us
            </p>
            <div className="flex items-center gap-4 text-sm text-[#E9DED5]/80">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                Instagram
              </a>
              <span aria-hidden="true" className="text-white/30">·</span>
              <a href="https://pinterest.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                Pinterest
              </a>
              <span aria-hidden="true" className="text-white/30">·</span>
              <a href="https://tiktok.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                TikTok
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E9DED5]/60">
          <p>&copy; {new Date().getFullYear()} SANA&apos;S. All rights reserved.</p>
          <p>Curated Demo Storefront · Shipping &amp; tax figures shown are estimates.</p>
        </div>
      </div>
    </footer>
  );
};
