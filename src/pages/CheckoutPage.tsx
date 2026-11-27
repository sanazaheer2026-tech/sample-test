import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, Lock, ShieldCheck, Truck } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatMoney, getShippingRates } from '../lib/format';
import { createOrderInFirestore } from '../lib/storeService';
import { CountryCode, CurrencyCode, Order, OrderStatus } from '../types';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    country,
    setCountry,
    currency,
    appliedCouponCode,
    discountPercent,
    applyCouponCode,
    clearCart,
    showToast,
    addGuestOrder,
  } = useStore();
  const { user, profile } = useAuth();
  const [searchParams] = useSearchParams();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');
  const [couponInput, setCouponInput] = useState(appliedCouponCode);

  const [stripeConfigured, setStripeConfigured] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [stripeSuccessInfo, setStripeSuccessInfo] = useState<{
    email: string;
    amount: number;
    currency: string;
  } | null>(null);

  useEffect(() => {
    if (profile) {
      setCustomerName((prev) => prev || profile.displayName || '');
      setCustomerEmail((prev) => prev || profile.email || '');
      setCustomerPhone((prev) => prev || profile.phone || '');
      const defaultAddr = profile.savedAddresses?.[0];
      if (defaultAddr) {
        setShippingAddress((prev) => prev || defaultAddr.addressLine1);
        setCity((prev) => prev || defaultAddr.city);
        setRegion((prev) => prev || defaultAddr.region);
        setPostalCode((prev) => prev || defaultAddr.postalCode);
      }
    }
  }, [profile]);

  useEffect(() => {
    fetch('/api/config/payment')
      .then((r) => r.json())
      .then((data: { stripeConfigured?: boolean }) => {
        setStripeConfigured(Boolean(data.stripeConfigured));
      })
      .catch(() => setStripeConfigured(false));
  }, []);

  // Verify Stripe return session if present
  useEffect(() => {
    const sessionId = searchParams.get('stripe_session_id');
    if (!sessionId) return;
    fetch(`/api/checkout/verify-session?session_id=${encodeURIComponent(sessionId)}`)
      .then((r) => r.json())
      .then((data: { verified?: boolean; customerEmail?: string; amountTotal?: number; currency?: string }) => {
        if (data.verified) {
          setStripeSuccessInfo({
            email: data.customerEmail || '',
            amount: data.amountTotal || 0,
            currency: data.currency || 'USD',
          });
          clearCart();
        }
      })
      .catch(() => {});
  }, [searchParams, clearCart]);

  const rates = getShippingRates(currency);
  const discountAmount = Number(((cartSubtotal * discountPercent) / 100).toFixed(2));
  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const shippingCost =
    shippingMethod === 'express'
      ? rates.express
      : discountedSubtotal >= rates.freeThreshold
        ? 0
        : rates.standard;
  const taxEstimate = currency === CurrencyCode.USD ? Number((discountedSubtotal * 0.08).toFixed(2)) : 0;
  const orderTotal = Number((discountedSubtotal + shippingCost + taxEstimate).toFixed(2));

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    if (cart.length === 0) {
      setServerError('Your shopping bag is empty.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          country,
          shippingMethod,
          discountCode: appliedCouponCode || undefined,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedSize: item.selectedSize,
            selectedColor: item.selectedColor,
          })),
          customer: {
            name: customerName,
            email: customerEmail,
            phone: customerPhone,
            shippingAddress,
            city,
            region,
            postalCode,
          },
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        mode?: 'stripe' | 'demo';
        url?: string;
        calculation?: {
          subtotal: number;
          shippingCost: number;
          taxEstimate: number;
          discountAmount: number;
          discountCode?: string;
          total: number;
          currency: CurrencyCode;
          verifiedItems: Array<{
            productId: string;
            name: string;
            sku: string;
            unitPrice: number;
            quantity: number;
            selectedSize: string;
            selectedColor: string;
          }>;
        };
      };

      if (!response.ok || data.error) {
        setServerError(data.error || 'Please check your shipping information and try again.');
        setSubmitting(false);
        return;
      }

      if (data.mode === 'stripe' && data.url) {
        window.location.assign(data.url);
        return;
      }

      // Demo checkout mode (no real payment collected)
      const calc = data.calculation;
      const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const orderNumber = `SAN-${String(Date.now()).slice(-6)}`;

      const orderRecord: Order = {
        id: orderId,
        orderNumber,
        userId: user?.uid || 'guest',
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        city: city.trim(),
        region: region.trim(),
        postalCode: postalCode.trim(),
        country,
        shippingMethod,
        currency: calc?.currency || currency,
        subtotal: calc?.subtotal ?? cartSubtotal,
        shippingCost: calc?.shippingCost ?? shippingCost,
        taxEstimate: calc?.taxEstimate ?? taxEstimate,
        discountCode: calc?.discountCode,
        discountAmount: calc?.discountAmount ?? discountAmount,
        total: calc?.total ?? orderTotal,
        items: cart.map((c) => ({
          productId: c.productId,
          name: c.name,
          sku: c.productId.toUpperCase(),
          image: c.image,
          selectedSize: c.selectedSize,
          selectedColor: c.selectedColor,
          quantity: c.quantity,
          unitPrice: currency === CurrencyCode.GBP ? c.priceGBP : c.priceUSD,
        })),
        paymentMode: 'demo',
        paymentStatus: 'demo_unpaid',
        status: OrderStatus.PENDING,
        createdAtIso: new Date().toISOString(),
      };

      if (user && user.emailVerified) {
        await createOrderInFirestore(orderRecord);
      } else {
        addGuestOrder(orderRecord);
      }

      clearCart();
      setConfirmedOrder(orderRecord);
      showToast(`Demo order ${orderNumber} recorded.`, 'success');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to process checkout request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (stripeSuccessInfo) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <SeoHead title="Order Confirmed — SANA'S" description="Your SANA'S order has been confirmed." />
        <div className="bg-white border border-[#E9DED5] p-8 sm:p-10 text-center">
          <CheckCircle2 className="w-12 h-12 text-[#B77C75] mx-auto mb-4" />
          <p className="text-xs uppercase tracking-[0.2em] text-[#B77C75] mb-2">Payment Verified</p>
          <h1 className="font-editorial text-4xl text-[#30231F] mb-3">Thank You for Your Order</h1>
          <p className="text-sm text-[#30231F]/75 mb-6">
            Stripe confirmed your test-mode payment of{' '}
            <strong className="tabular-nums">
              {stripeSuccessInfo.amount.toFixed(2)} {stripeSuccessInfo.currency}
            </strong>
            {stripeSuccessInfo.email ? ` for ${stripeSuccessInfo.email}` : ''}.
          </p>
          <Link
            to="/shop"
            className="inline-block px-7 py-3.5 bg-[#30231F] text-white text-xs tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14">
        <SeoHead title="Demo Order Recorded — SANA'S" description="Demo order confirmation summary." />
        <div className="bg-white border border-[#E9DED5] p-8 sm:p-10">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle2 className="w-8 h-8 text-[#B77C75]" />
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#B77C75]">
                Demo Checkout Confirmation (No Real Payment Charged)
              </p>
              <h1 className="font-editorial text-3xl text-[#30231F]">
                Order #{confirmedOrder.orderNumber} Recorded
              </h1>
            </div>
          </div>

          <div className="bg-[#F5EDE8] border border-[#E9DED5] p-4 text-xs text-[#30231F]/80 mb-6 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#B77C75] shrink-0 mt-0.5" />
            <span>
              Stripe payment credentials are not configured, so this order was created in{' '}
              <strong>Demo Mode</strong> without collecting or charging any payment card.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm mb-6 pb-6 border-b border-[#E9DED5]">
            <div>
              <p className="text-xs uppercase tracking-wider text-[#30231F]/55 mb-1">Ship To</p>
              <p className="font-medium text-[#30231F]">{confirmedOrder.customerName}</p>
              <p className="text-[#30231F]/75">{confirmedOrder.shippingAddress}</p>
              <p className="text-[#30231F]/75">
                {confirmedOrder.city}, {confirmedOrder.region} {confirmedOrder.postalCode}
              </p>
              <p className="text-[#30231F]/75">
                {confirmedOrder.country === 'UK' ? 'United Kingdom' : 'United States'}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#30231F]/55 mb-1">Summary</p>
              <p className="text-[#30231F]/75">Status: {confirmedOrder.status}</p>
              <p className="text-[#30231F]/75">
                Shipping: {confirmedOrder.shippingMethod === 'express' ? 'Express' : 'Standard'}
              </p>
              <p className="font-semibold text-[#30231F] mt-1 tabular-nums">
                Estimated Total: {formatMoney(confirmedOrder.total, confirmedOrder.currency)}
              </p>
            </div>
          </div>

          <div className="space-y-3 mb-8">
            {confirmedOrder.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-16 bg-[#E9DED5] overflow-hidden shrink-0">
                    <SmartImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="font-medium text-[#30231F]">{item.name}</p>
                    <p className="text-xs text-[#30231F]/60">
                      Size: {item.selectedSize} · {item.selectedColor} · Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="tabular-nums font-medium">
                  {formatMoney(item.unitPrice * item.quantity, confirmedOrder.currency)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/account"
              className="px-6 py-3 bg-[#30231F] text-white text-xs tracking-[0.14em] uppercase hover:bg-[#B77C75] transition-colors"
            >
              View My Orders
            </Link>
            <Link
              to="/shop"
              className="px-6 py-3 border border-[#30231F] text-[#30231F] text-xs tracking-[0.14em] uppercase hover:bg-[#F5EDE8] transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <SeoHead
        title="Checkout — SANA'S"
        description="Complete your SANA'S order with US and UK international shipping and server-validated pricing."
      />

      <div className="border-b border-[#E9DED5] pb-6 mb-10">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">Secure Checkout</p>
        <h1 className="font-editorial text-4xl font-medium text-[#30231F]">
          Shipping &amp; Payment
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white border border-[#E9DED5] p-12 text-center max-w-lg mx-auto">
          <h2 className="font-editorial text-2xl mb-2">Your bag is currently empty</h2>
          <p className="text-sm text-[#30231F]/65 mb-6">Add items to your bag before checking out.</p>
          <Link
            to="/shop"
            className="inline-block px-7 py-3 bg-[#30231F] text-white text-xs tracking-[0.16em] uppercase"
          >
            Shop Collection
          </Link>
        </div>
      ) : (
        <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Shipping Form */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white border border-[#E9DED5] p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E9DED5] pb-4">
                <h2 className="font-editorial text-2xl text-[#30231F]">1. Contact &amp; Shipping</h2>
                <span className="text-xs uppercase tracking-wider text-[#30231F]/60">
                  {country === CountryCode.UK ? 'UK (£ GBP)' : 'USA ($ USD)'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-country" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                    Country / Region
                  </label>
                  <select
                    id="checkout-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value as CountryCode)}
                    className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:border-[#30231F]"
                  >
                    <option value={CountryCode.US}>United States (USD $)</option>
                    <option value={CountryCode.UK}>United Kingdom (GBP £)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="checkout-name" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Sophia Bennett"
                    className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-email" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="sophia@example.com"
                    className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder={country === CountryCode.UK ? '+44 7700 900077' : '+1 (555) 234-5678'}
                    className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="checkout-address" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                    Street Address
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder={country === CountryCode.UK ? '42 Kensington High Street' : '742 Mercer Street, Apt 4B'}
                    className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-city" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                    {country === CountryCode.UK ? 'Town / City' : 'City'}
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={country === CountryCode.UK ? 'London' : 'New York'}
                    className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-region" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                    {country === CountryCode.UK ? 'County / Region' : 'State'}
                  </label>
                  <input
                    id="checkout-region"
                    type="text"
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder={country === CountryCode.UK ? 'Greater London' : 'NY'}
                    className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                    {country === CountryCode.UK ? 'Postcode' : 'ZIP Code'}
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder={country === CountryCode.UK ? 'W8 4EP' : '10012'}
                    className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                  />
                </div>
              </div>
            </div>

            {/* 2. Shipping Method */}
            <div className="bg-white border border-[#E9DED5] p-6 sm:p-8 space-y-4">
              <h2 className="font-editorial text-2xl text-[#30231F] border-b border-[#E9DED5] pb-4">
                2. Delivery Method
              </h2>

              <label className="flex items-center justify-between p-4 border border-[#E9DED5] cursor-pointer hover:border-[#30231F] transition-colors">
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    className="accent-[#30231F]"
                  />
                  <div>
                    <p className="text-sm font-medium text-[#30231F]">
                      Standard Tracked Delivery (3–5 business days)
                    </p>
                    <p className="text-xs text-[#30231F]/60">
                      Complimentary over {formatMoney(rates.freeThreshold, currency)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold tabular-nums">
                  {discountedSubtotal >= rates.freeThreshold
                    ? 'Free'
                    : formatMoney(rates.standard, currency)}
                </span>
              </label>

              <label className="flex items-center justify-between p-4 border border-[#E9DED5] cursor-pointer hover:border-[#30231F] transition-colors">
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shippingMethod"
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    className="accent-[#30231F]"
                  />
                  <div>
                    <p className="text-sm font-medium text-[#30231F]">
                      Express Courier (1–2 business days)
                    </p>
                    <p className="text-xs text-[#30231F]/60">Priority dispatch with signature</p>
                  </div>
                </div>
                <span className="text-sm font-semibold tabular-nums">
                  {formatMoney(rates.express, currency)}
                </span>
              </label>
            </div>

            {/* 3. Payment Notice */}
            <div className="bg-white border border-[#E9DED5] p-6 sm:p-8 space-y-3">
              <div className="flex items-center justify-between border-b border-[#E9DED5] pb-4">
                <h2 className="font-editorial text-2xl text-[#30231F]">3. Payment Method</h2>
                <Lock className="w-4 h-4 text-[#B77C75]" />
              </div>

              {stripeConfigured ? (
                <div className="p-4 bg-[#F5EDE8] border border-[#E9DED5] text-sm text-[#30231F]">
                  <p className="font-medium mb-1">Stripe Checkout (Test Mode Active)</p>
                  <p className="text-xs text-[#30231F]/70">
                    You will be redirected to Stripe&apos;s hosted secure payment page to complete your transaction.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-[#F5EDE8] border border-[#E9DED5] text-sm text-[#30231F]">
                  <p className="font-semibold mb-1">Demo Checkout Mode Active</p>
                  <p className="text-xs text-[#30231F]/75 leading-relaxed">
                    Stripe API credentials are not configured on the server. Submitting this form records a{' '}
                    <strong>Demo Order</strong> for testing without collecting real credit card information or processing a live payment.
                  </p>
                </div>
              )}

              {serverError && (
                <p role="alert" className="text-sm text-[#B77C75] font-medium pt-1">
                  {serverError}
                </p>
              )}
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#E9DED5] p-6 sm:p-8 lg:sticky lg:top-28 space-y-5">
              <h2 className="font-editorial text-2xl text-[#30231F] border-b border-[#E9DED5] pb-4">
                Order Summary
              </h2>

              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {cart.map((item) => {
                  const unit = currency === CurrencyCode.GBP ? item.priceGBP : item.priceUSD;
                  return (
                    <div key={item.cartItemId} className="flex items-center gap-3.5">
                      <div className="w-14 h-18 bg-[#E9DED5] shrink-0 overflow-hidden">
                        <SmartImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#30231F] truncate">{item.name}</p>
                        <p className="text-xs text-[#30231F]/60">
                          Size: {item.selectedSize} · {item.selectedColor} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-medium tabular-nums">
                        {formatMoney(unit * item.quantity, currency)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Coupon */}
              <div className="flex gap-2 pt-3 border-t border-[#E9DED5]">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo code (e.g. SANA10)"
                  className="flex-1 border border-[#E9DED5] px-3 py-2 text-xs uppercase focus:outline-none focus:border-[#30231F]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = applyCouponCode(couponInput);
                    showToast(res.message, res.ok ? 'success' : 'error');
                  }}
                  className="px-4 py-2 border border-[#30231F] text-xs uppercase tracking-wider hover:bg-[#30231F] hover:text-white transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>

              <div className="space-y-2.5 text-sm border-t border-[#E9DED5] pt-4">
                <div className="flex justify-between">
                  <span className="text-[#30231F]/70">Subtotal</span>
                  <span className="tabular-nums">{formatMoney(cartSubtotal, currency)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#B77C75]">
                    <span>Discount ({appliedCouponCode})</span>
                    <span className="tabular-nums">-{formatMoney(discountAmount, currency)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#30231F]/70">Estimated Shipping</span>
                  <span className="tabular-nums">
                    {shippingCost === 0 ? 'Free' : formatMoney(shippingCost, currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#30231F]/70">
                    {currency === CurrencyCode.GBP ? 'VAT Included (20% est.)' : 'Estimated Tax (8%)'}
                  </span>
                  <span className="tabular-nums">
                    {currency === CurrencyCode.GBP ? 'Included' : formatMoney(taxEstimate, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold border-t border-[#E9DED5] pt-3">
                  <span>Estimated Total</span>
                  <span className="tabular-nums">{formatMoney(orderTotal, currency)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#30231F] text-white text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? 'Validating Order...'
                  : stripeConfigured
                    ? 'Proceed to Stripe Checkout'
                    : 'Place Demo Order'}
              </button>

              <div className="pt-2 space-y-2 text-xs text-[#30231F]/65">
                <p className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#B77C75] shrink-0" />
                  Server-validated pricing &amp; secure customer data handling.
                </p>
                <p className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#B77C75] shrink-0" />
                  Shipping costs and taxes are estimates until provider confirmation.
                </p>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
