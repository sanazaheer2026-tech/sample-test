import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Heart, LogOut, MapPin, Package, Plus, Shield, Trash2, User as UserIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { formatMoney, formatShortDate } from '../lib/format';
import { fetchUserOrdersFromFirestore } from '../lib/storeService';
import { CountryCode, Order, SavedAddress } from '../types';

export const AccountPage: React.FC = () => {
  const {
    user,
    profile,
    isAdmin,
    authReady,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendResetEmail,
    logout,
    saveAddresses,
  } = useAuth();
  const { country, guestOrders, wishlistIds, showToast } = useStore();

  const [authTab, setAuthTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeSection, setActiveSection] = useState<'profile' | 'orders' | 'addresses'>('profile');
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Saved address form
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrRegion, setAddrRegion] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrCountry, setAddrCountry] = useState<CountryCode>(country);

  useEffect(() => {
    if (!user) {
      setOrders(guestOrders);
      return;
    }
    let active = true;
    (async () => {
      try {
        const remoteOrders = await fetchUserOrdersFromFirestore(user.uid);
        if (active) setOrders(remoteOrders);
      } catch {
        if (active) setOrders(guestOrders);
      }
    })();
    return () => {
      active = false;
    };
  }, [user, guestOrders]);

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authTab === 'login') {
        await signInWithEmail(emailInput, passwordInput);
        showToast('Signed in successfully.', 'success');
      } else if (authTab === 'signup') {
        await signUpWithEmail(nameInput, emailInput, passwordInput);
        showToast('Account created! Please verify your email if prompted.', 'success');
      } else {
        await sendResetEmail(emailInput);
        showToast('Password reset link sent to your email.', 'success');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setAuthError(
          'Email/Password sign-in is not yet enabled in Firebase Console (Authentication -> Sign-in method). Please sign in instantly using Google below.'
        );
      } else {
        setAuthError(msg);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const nextAddr: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: addrLabel.trim() || 'Home',
      fullName: profile?.displayName || user.displayName || 'Customer',
      phone: addrPhone.trim(),
      addressLine1: addrLine.trim(),
      city: addrCity.trim(),
      region: addrRegion.trim(),
      postalCode: addrPostal.trim(),
      country: addrCountry,
    };
    const nextList = [...(profile?.savedAddresses || []), nextAddr].slice(0, 5);
    try {
      await saveAddresses(nextList, addrPhone.trim());
      setShowAddressForm(false);
      setAddrLine('');
      setAddrCity('');
      setAddrRegion('');
      setAddrPostal('');
      showToast('Shipping address saved.', 'success');
    } catch {
      showToast('Unable to save address. Please ensure your email is verified.', 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const nextList = (profile?.savedAddresses || []).filter((a) => a.id !== id);
    try {
      await saveAddresses(nextList);
      showToast('Address removed.', 'info');
    } catch {
      showToast('Unable to remove address.', 'error');
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-[#30231F]/65">
        Loading your SANA&apos;S account...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <SeoHead
        title="My Account — SANA'S"
        description="Manage your SANA'S profile, orders, wishlist, and saved international shipping addresses."
      />

      {!user ? (
        <div className="max-w-md mx-auto bg-white border border-[#E9DED5] p-8 sm:p-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[#B77C75] text-center mb-2">
            SANA&apos;S Member Access
          </p>
          <h1 className="font-editorial text-4xl text-center text-[#30231F] mb-6">
            {authTab === 'login' ? 'Sign In' : authTab === 'signup' ? 'Create Account' : 'Reset Password'}
          </h1>

          {/* Recommended Google Sign-In */}
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full py-3.5 px-4 bg-[#30231F] text-white text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#B77C75] transition-colors mb-6 cursor-pointer"
          >
            Continue with Google
          </button>

          <div className="relative flex items-center justify-center my-5">
            <span className="border-t border-[#E9DED5] w-full" />
            <span className="px-3 bg-white text-[11px] uppercase tracking-wider text-[#30231F]/50 shrink-0">
              or via email
            </span>
            <span className="border-t border-[#E9DED5] w-full" />
          </div>

          <div className="flex border-b border-[#E9DED5] mb-5 text-xs uppercase tracking-wider">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setAuthError('');
              }}
              className={`flex-1 pb-2.5 border-b-2 cursor-pointer ${
                authTab === 'login' ? 'border-[#30231F] font-semibold' : 'border-transparent text-[#30231F]/55'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('signup');
                setAuthError('');
              }}
              className={`flex-1 pb-2.5 border-b-2 cursor-pointer ${
                authTab === 'signup' ? 'border-[#30231F] font-semibold' : 'border-transparent text-[#30231F]/55'
              }`}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('forgot');
                setAuthError('');
              }}
              className={`flex-1 pb-2.5 border-b-2 cursor-pointer ${
                authTab === 'forgot' ? 'border-[#30231F] font-semibold' : 'border-transparent text-[#30231F]/55'
              }`}
            >
              Forgot
            </button>
          </div>

          <form onSubmit={handleAuthAction} className="space-y-4">
            {authTab === 'signup' && (
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
              />
            </div>
            {authTab !== 'forgot' && (
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                />
              </div>
            )}
            {authError && (
              <p role="alert" className="text-xs text-[#B77C75] leading-relaxed">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authBusy}
              className="w-full py-3 border border-[#30231F] text-[#30231F] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#30231F] hover:text-white transition-colors cursor-pointer"
            >
              {authBusy
                ? 'Please wait...'
                : authTab === 'login'
                  ? 'Sign In'
                  : authTab === 'signup'
                    ? 'Create Account'
                    : 'Send Reset Link'}
            </button>
          </form>

          {guestOrders.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#E9DED5]">
              <p className="text-xs uppercase tracking-wider text-[#30231F]/60 mb-2">
                Recent Guest Demo Orders ({guestOrders.length})
              </p>
              {guestOrders.slice(0, 2).map((o) => (
                <div key={o.id} className="text-xs flex justify-between py-1.5 border-b border-[#E9DED5]">
                  <span>#{o.orderNumber}</span>
                  <span className="tabular-nums font-medium">{formatMoney(o.total, o.currency)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="border-b border-[#E9DED5] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
                Welcome Back
              </p>
              <h1 className="font-editorial text-4xl font-medium text-[#30231F]">
                {profile?.displayName || user.displayName || 'My Account'}
              </h1>
              <p className="text-sm text-[#30231F]/65 mt-1">{user.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C5A77D] text-[#30231F] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#30231F] hover:text-white transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  Admin Dashboard
                </Link>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#30231F] text-xs uppercase tracking-[0.14em] hover:bg-[#30231F] hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <aside className="lg:col-span-3 space-y-1">
              <button
                type="button"
                onClick={() => setActiveSection('profile')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm border transition-colors cursor-pointer ${
                  activeSection === 'profile'
                    ? 'bg-white border-[#30231F] font-semibold'
                    : 'bg-transparent border-transparent hover:bg-white/60'
                }`}
              >
                <UserIcon className="w-4 h-4" />
                My Profile
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('orders')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm border transition-colors cursor-pointer ${
                  activeSection === 'orders'
                    ? 'bg-white border-[#30231F] font-semibold'
                    : 'bg-transparent border-transparent hover:bg-white/60'
                }`}
              >
                <Package className="w-4 h-4" />
                My Orders ({orders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('addresses')}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm border transition-colors cursor-pointer ${
                  activeSection === 'addresses'
                    ? 'bg-white border-[#30231F] font-semibold'
                    : 'bg-transparent border-transparent hover:bg-white/60'
                }`}
              >
                <MapPin className="w-4 h-4" />
                Saved Addresses ({profile?.savedAddresses?.length || 0})
              </button>
              <Link
                to="/wishlist"
                className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-white/60 transition-colors"
              >
                <Heart className="w-4 h-4" />
                Wishlist ({wishlistIds.length})
              </Link>
            </aside>

            <div className="lg:col-span-9">
              {activeSection === 'profile' && (
                <div className="bg-white border border-[#E9DED5] p-6 sm:p-8 space-y-4">
                  <h2 className="font-editorial text-2xl text-[#30231F] border-b border-[#E9DED5] pb-3">
                    Profile Details
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#30231F]/55 mb-1">Name</p>
                      <p className="font-medium">{profile?.displayName || user.displayName}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#30231F]/55 mb-1">Email</p>
                      <p className="font-medium">{user.email}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#30231F]/55 mb-1">Account Status</p>
                      <p className="font-medium">
                        {user.emailVerified ? 'Verified Member' : 'Pending Email Verification'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-[#30231F]/55 mb-1">Saved Wishlist Pieces</p>
                      <Link to="/wishlist" className="font-medium text-[#B77C75] hover:underline">
                        {wishlistIds.length} items saved
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'orders' && (
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <div className="bg-white border border-[#E9DED5] p-10 text-center">
                      <p className="font-editorial text-2xl mb-2">No orders yet</p>
                      <p className="text-sm text-[#30231F]/65 mb-5">
                        Your completed and demo orders will appear here.
                      </p>
                      <Link
                        to="/shop"
                        className="inline-block px-6 py-3 bg-[#30231F] text-white text-xs uppercase tracking-[0.14em]"
                      >
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    orders.map((order) => {
                      const expanded = expandedOrderId === order.id;
                      return (
                        <div key={order.id} className="bg-white border border-[#E9DED5] p-6">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <p className="text-xs uppercase tracking-wider text-[#30231F]/55">
                                Order #{order.orderNumber} ·{' '}
                                {order.createdAtIso ? formatShortDate(order.createdAtIso, country) : 'Recent'}
                              </p>
                              <p className="text-sm font-semibold text-[#30231F] mt-1">
                                Status: {order.status} ·{' '}
                                <span className="text-[#B77C75]">
                                  {order.paymentMode === 'demo' ? 'Demo Order' : 'Paid'}
                                </span>
                              </p>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-base font-semibold tabular-nums">
                                {formatMoney(order.total, order.currency)}
                              </span>
                              <button
                                type="button"
                                onClick={() => setExpandedOrderId(expanded ? null : order.id)}
                                className="inline-flex items-center gap-1 text-xs uppercase tracking-wider text-[#30231F] hover:text-[#B77C75] cursor-pointer"
                              >
                                Details
                                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>

                          {expanded && (
                            <div className="mt-5 pt-5 border-t border-[#E9DED5] space-y-3 text-sm">
                              <p className="text-xs text-[#30231F]/70">
                                Shipping to: {order.shippingAddress}, {order.city}, {order.region} {order.postalCode} ({order.country})
                              </p>
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between text-xs py-1">
                                  <span>
                                    {item.name} ({item.selectedSize}, {item.selectedColor}) &times; {item.quantity}
                                  </span>
                                  <span className="tabular-nums font-medium">
                                    {formatMoney(item.unitPrice * item.quantity, order.currency)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeSection === 'addresses' && (
                <div className="bg-white border border-[#E9DED5] p-6 sm:p-8 space-y-6">
                  <div className="flex items-center justify-between border-b border-[#E9DED5] pb-4">
                    <h2 className="font-editorial text-2xl text-[#30231F]">Saved Addresses</h2>
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(!showAddressForm)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#30231F] text-white text-xs uppercase tracking-wider cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Address
                    </button>
                  </div>

                  {showAddressForm && (
                    <form onSubmit={handleAddAddress} className="bg-[#F5EDE8]/60 border border-[#E9DED5] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <input
                        type="text"
                        required
                        placeholder="Label (e.g. Home, Office)"
                        value={addrLabel}
                        onChange={(e) => setAddrLabel(e.target.value)}
                        className="border border-[#E9DED5] bg-white px-3 py-2 text-sm"
                      />
                      <select
                        value={addrCountry}
                        onChange={(e) => setAddrCountry(e.target.value as CountryCode)}
                        className="border border-[#E9DED5] bg-white px-3 py-2 text-sm"
                      >
                        <option value={CountryCode.US}>United States</option>
                        <option value={CountryCode.UK}>United Kingdom</option>
                      </select>
                      <input
                        type="text"
                        required
                        placeholder="Street Address"
                        value={addrLine}
                        onChange={(e) => setAddrLine(e.target.value)}
                        className="sm:col-span-2 border border-[#E9DED5] bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        className="border border-[#E9DED5] bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        required
                        placeholder={addrCountry === CountryCode.UK ? 'County' : 'State'}
                        value={addrRegion}
                        onChange={(e) => setAddrRegion(e.target.value)}
                        className="border border-[#E9DED5] bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        required
                        placeholder={addrCountry === CountryCode.UK ? 'Postcode' : 'ZIP Code'}
                        value={addrPostal}
                        onChange={(e) => setAddrPostal(e.target.value)}
                        className="border border-[#E9DED5] bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="Phone"
                        value={addrPhone}
                        onChange={(e) => setAddrPhone(e.target.value)}
                        className="border border-[#E9DED5] bg-white px-3 py-2 text-sm"
                      />
                      <div className="sm:col-span-2 flex gap-3">
                        <button
                          type="submit"
                          className="px-5 py-2.5 bg-[#30231F] text-white text-xs uppercase tracking-wider cursor-pointer"
                        >
                          Save Address
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAddressForm(false)}
                          className="px-5 py-2.5 border border-[#E9DED5] bg-white text-xs uppercase tracking-wider cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {(profile?.savedAddresses?.length || 0) === 0 ? (
                    <p className="text-sm text-[#30231F]/65">No saved addresses yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {profile?.savedAddresses?.map((addr) => (
                        <div key={addr.id} className="border border-[#E9DED5] p-4 flex justify-between items-start">
                          <div className="text-sm">
                            <p className="font-semibold text-[#30231F]">{addr.label}</p>
                            <p className="text-[#30231F]/75 mt-1">{addr.addressLine1}</p>
                            <p className="text-[#30231F]/75">
                              {addr.city}, {addr.region} {addr.postalCode}
                            </p>
                            <p className="text-xs text-[#30231F]/55 mt-1">
                              {addr.country} · {addr.phone}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDeleteAddress(addr.id)}
                            aria-label="Remove address"
                            className="text-[#30231F]/40 hover:text-[#B77C75] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
