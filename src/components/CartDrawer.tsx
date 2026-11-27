import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { formatMoney, getFreeShippingThreshold } from '../lib/format';
import { CurrencyCode } from '../types';
import { SmartImage } from './SmartImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    currency,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();
  const navigate = useNavigate();

  const freeThreshold = getFreeShippingThreshold(currency);
  const remaining = Math.max(0, freeThreshold - cartSubtotal);
  const progress = Math.min(100, Math.round((cartSubtotal / freeThreshold) * 100));

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setCartDrawerOpen(false)}
            className="fixed inset-0 bg-[#30231F]/40 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-[#F5EDE8] text-[#30231F] h-full flex flex-col shadow-2xl border-l border-[#E9DED5]"
          >
            {/* Header */}
            <div className="px-6 py-5 bg-white border-b border-[#E9DED5] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#30231F]" />
                <h2 className="font-editorial text-2xl font-medium tracking-tight">
                  Your Bag <span className="text-base font-sans text-[#30231F]/60 tabular-nums">({cartCount})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close shopping bag"
                className="p-2 text-[#30231F]/70 hover:text-[#30231F] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free shipping progress indicator */}
            <div className="px-6 py-3.5 bg-[#E9DED5]/60 border-b border-[#E9DED5]">
              <p className="text-xs text-[#30231F] mb-2">
                {remaining === 0 ? (
                  <span className="font-medium text-[#30231F]">
                    You have unlocked complimentary standard shipping.
                  </span>
                ) : (
                  <span>
                    Add <strong className="tabular-nums">{formatMoney(remaining, currency)}</strong> more for complimentary standard shipping.
                  </span>
                )}
              </p>
              <div className="w-full h-1.5 bg-white overflow-hidden">
                <div
                  className="h-full bg-[#B77C75] transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {/* Cart items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="w-10 h-10 text-[#30231F]/30 mb-4" strokeWidth={1.25} />
                  <h3 className="font-editorial text-2xl mb-2">Your bag is empty</h3>
                  <p className="text-sm text-[#30231F]/65 max-w-xs mb-6">
                    Explore our latest silhouettes, satin dresses, and everyday essentials.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/shop');
                    }}
                    className="px-6 py-3 bg-[#30231F] text-white text-xs tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors cursor-pointer"
                  >
                    Shop Collection
                  </button>
                </div>
              ) : (
                cart.map((item) => {
                  const unitPrice = currency === CurrencyCode.GBP ? item.priceGBP : item.priceUSD;
                  return (
                    <div
                      key={item.cartItemId}
                      className="flex gap-4 pb-5 border-b border-[#E9DED5] last:border-b-0"
                    >
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setCartDrawerOpen(false)}
                        className="w-20 h-26 bg-[#E9DED5] shrink-0 overflow-hidden"
                      >
                        <SmartImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${item.slug}`}
                              onClick={() => setCartDrawerOpen(false)}
                              className="text-sm font-medium text-[#30231F] hover:text-[#B77C75] truncate"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.cartItemId)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[#30231F]/40 hover:text-[#B77C75] transition-colors p-0.5 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs text-[#30231F]/60 mt-1">
                            Size: {item.selectedSize} · {item.selectedColor}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-[#E9DED5] bg-white">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center text-[#30231F]/70 hover:text-[#30231F] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-xs tabular-nums font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-[#30231F]/70 hover:text-[#30231F] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-semibold tabular-nums">
                            {formatMoney(unitPrice * item.quantity, currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-6 bg-white border-t border-[#E9DED5] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#30231F]/70">Estimated Subtotal</span>
                  <span className="text-base font-semibold tabular-nums">
                    {formatMoney(cartSubtotal, currency)}
                  </span>
                </div>
                <p className="text-xs text-[#30231F]/60">
                  Shipping estimates & taxes calculated at checkout.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/cart');
                    }}
                    className="py-3 px-4 border border-[#30231F] text-[#30231F] text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#F5EDE8] transition-colors cursor-pointer"
                  >
                    View Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate('/checkout');
                    }}
                    className="py-3 px-4 bg-[#30231F] text-white text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#B77C75] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Checkout
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
