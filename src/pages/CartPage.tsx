import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useStore } from '../context/StoreContext';
import { formatMoney, getShippingRates } from '../lib/format';
import { CurrencyCode } from '../types';

export const CartPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    currency,
    country,
    updateCartQuantity,
    updateCartVariant,
    removeFromCart,
    appliedCouponCode,
    discountPercent,
    applyCouponCode,
    removeCouponCode,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState(appliedCouponCode);

  const rates = getShippingRates(currency);
  const discountAmount = Number(((cartSubtotal * discountPercent) / 100).toFixed(2));
  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const estimatedShipping = discountedSubtotal >= rates.freeThreshold || cart.length === 0 ? 0 : rates.standard;
  const estimatedTotal = discountedSubtotal + estimatedShipping;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    showToast(res.message, res.ok ? 'success' : 'error');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <SeoHead
        title="Shopping Bag — SANA'S"
        description="Review your selected SANA'S garments, adjust sizing or quantities, apply promo codes, and proceed to checkout."
      />

      <div className="border-b border-[#E9DED5] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
            Your Selection
          </p>
          <h1 className="font-editorial text-4xl font-medium text-[#30231F]">
            Shopping Bag
          </h1>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#30231F] hover:text-[#B77C75] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Continue Shopping
        </Link>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white border border-[#E9DED5] p-14 text-center max-w-xl mx-auto">
          <ShoppingBag className="w-10 h-10 text-[#30231F]/35 mx-auto mb-4" strokeWidth={1.25} />
          <h2 className="font-editorial text-3xl text-[#30231F] mb-2">Your shopping bag is empty</h2>
          <p className="text-sm text-[#30231F]/65 mb-7">
            Explore our dresses, co-ord sets, and tailored essentials to begin building your order.
          </p>
          <Link
            to="/shop"
            className="inline-block px-7 py-3.5 bg-[#30231F] text-white text-xs tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Bag Items */}
          <div className="lg:col-span-8 space-y-5">
            {cart.map((item) => {
              const unitPrice = currency === CurrencyCode.GBP ? item.priceGBP : item.priceUSD;
              return (
                <div
                  key={item.cartItemId}
                  className="bg-white border border-[#E9DED5] p-5 flex flex-col sm:flex-row gap-5"
                >
                  <Link
                    to={`/product/${item.slug}`}
                    className="w-28 aspect-[3/4] bg-[#E9DED5] shrink-0 overflow-hidden"
                  >
                    <SmartImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#30231F]/55">
                          {item.category}
                        </p>
                        <Link
                          to={`/product/${item.slug}`}
                          className="font-editorial text-2xl text-[#30231F] hover:text-[#B77C75] transition-colors"
                        >
                          {item.name}
                        </Link>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartItemId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#30231F]/45 hover:text-[#B77C75] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Variant selectors (Size & Colour editable directly in cart) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-[#30231F]/60 mb-1">
                          Size
                        </label>
                        <select
                          value={item.selectedSize}
                          onChange={(e) => updateCartVariant(item.cartItemId, { size: e.target.value })}
                          className="w-full border border-[#E9DED5] bg-[#F5EDE8]/40 px-3 py-1.5 text-xs text-[#30231F] focus:outline-none focus:border-[#30231F]"
                        >
                          {item.availableSizes.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] uppercase tracking-wider text-[#30231F]/60 mb-1">
                          Colour
                        </label>
                        <select
                          value={item.selectedColor}
                          onChange={(e) => updateCartVariant(item.cartItemId, { color: e.target.value })}
                          className="w-full border border-[#E9DED5] bg-[#F5EDE8]/40 px-3 py-1.5 text-xs text-[#30231F] focus:outline-none focus:border-[#30231F]"
                        >
                          {item.availableColors.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E9DED5]">
                      <div className="inline-flex items-center border border-[#E9DED5]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#F5EDE8] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm tabular-nums font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#F5EDE8] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right tabular-nums">
                        <p className="text-sm font-semibold text-[#30231F]">
                          {formatMoney(unitPrice * item.quantity, currency)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-[11px] text-[#30231F]/55">
                            {formatMoney(unitPrice, currency)} each
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-[#E9DED5] p-6 lg:sticky lg:top-28 space-y-6">
              <h2 className="font-editorial text-2xl font-medium text-[#30231F] border-b border-[#E9DED5] pb-4">
                Order Summary
              </h2>

              {/* Discount Code */}
              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label htmlFor="cart-coupon" className="block text-xs uppercase tracking-[0.14em] text-[#30231F]/70">
                  Promo Code (Try SANA10 or ATELIER15)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#30231F]/40 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="cart-coupon"
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Enter code"
                      className="w-full border border-[#E9DED5] pl-8 pr-3 py-2 text-sm uppercase focus:outline-none focus:border-[#30231F]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 border border-[#30231F] text-xs uppercase tracking-[0.14em] hover:bg-[#30231F] hover:text-white transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {appliedCouponCode && (
                  <div className="flex items-center justify-between text-xs text-[#B77C75] pt-1">
                    <span>Applied: {appliedCouponCode} ({discountPercent}% off)</span>
                    <button
                      type="button"
                      onClick={() => {
                        removeCouponCode();
                        setCouponInput('');
                      }}
                      className="underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              <div className="space-y-3 text-sm border-t border-[#E9DED5] pt-4">
                <div className="flex justify-between">
                  <span className="text-[#30231F]/70">Subtotal</span>
                  <span className="tabular-nums font-medium">{formatMoney(cartSubtotal, currency)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#B77C75]">
                    <span>Discount ({appliedCouponCode})</span>
                    <span className="tabular-nums">-{formatMoney(discountAmount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#30231F]/70">
                    Estimated Shipping ({country})
                  </span>
                  <span className="tabular-nums font-medium">
                    {estimatedShipping === 0 ? 'Free' : formatMoney(estimatedShipping, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold border-t border-[#E9DED5] pt-3">
                  <span>Estimated Total</span>
                  <span className="tabular-nums">{formatMoney(estimatedTotal, currency)}</span>
                </div>
              </div>

              <p className="text-[11px] text-[#30231F]/60 leading-relaxed">
                Shipping costs and applicable taxes are estimates until carrier and tax providers are finalized at checkout.
              </p>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3.5 px-6 bg-[#30231F] text-white text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
