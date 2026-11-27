import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from '../data/catalog';
import { SERVER_COUPONS } from '../data/serverCatalog';
import { getCurrencyForCountry } from '../lib/format';
import {
  fetchProductsFromFirestore,
  fetchWishlistFromFirestore,
  saveWishlistToFirestore,
} from '../lib/storeService';
import {
  CartItem,
  CategoryInfo,
  CountryCode,
  CurrencyCode,
  Order,
  Product,
  ToastMessage,
} from '../types';
import { useAuth } from './AuthContext';

const CART_STORAGE_KEY = 'sanas_cart_v1';
const WISHLIST_STORAGE_KEY = 'sanas_wishlist_v1';
const COUNTRY_STORAGE_KEY = 'sanas_country_v1';
const COUPON_STORAGE_KEY = 'sanas_coupon_v1';
const GUEST_ORDERS_KEY = 'sanas_guest_orders_v1';

interface StoreContextValue {
  products: Product[];
  categories: CategoryInfo[];
  loadingCatalog: boolean;
  refreshCatalog: () => Promise<void>;
  setProductsLocal: React.Dispatch<React.SetStateAction<Product[]>>;
  country: CountryCode;
  currency: CurrencyCode;
  setCountry: (country: CountryCode) => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product, options: { size: string; color: string; quantity?: number; openDrawer?: boolean }) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  updateCartVariant: (cartItemId: string, updates: { size?: string; color?: string }) => void;
  clearCart: () => void;
  appliedCouponCode: string;
  discountPercent: number;
  applyCouponCode: (code: string) => { ok: boolean; message: string };
  removeCouponCode: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  guestOrders: Order[];
  addGuestOrder: (order: Order) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady } = useAuth();

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories] = useState<CategoryInfo[]>(INITIAL_CATEGORIES);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [country, setCountryState] = useState<CountryCode>(() => {
    const saved = localStorage.getItem(COUNTRY_STORAGE_KEY);
    return saved === CountryCode.UK ? CountryCode.UK : CountryCode.US;
  });

  const [cart, setCart] = useState<CartItem[]>(() => safeReadJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    safeReadJson<string[]>(WISHLIST_STORAGE_KEY, [])
  );
  const [appliedCouponCode, setAppliedCouponCode] = useState<string>(
    () => localStorage.getItem(COUPON_STORAGE_KEY) || ''
  );
  const [guestOrders, setGuestOrders] = useState<Order[]>(() =>
    safeReadJson<Order[]>(GUEST_ORDERS_KEY, [])
  );

  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const currency = useMemo(() => getCurrencyForCountry(country), [country]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const firestoreProducts = await fetchProductsFromFirestore();
      if (firestoreProducts.length > 0) {
        setProducts(firestoreProducts);
      } else {
        setProducts(INITIAL_PRODUCTS);
      }
    } catch {
      setProducts(INITIAL_PRODUCTS);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(COUNTRY_STORAGE_KEY, country);
    } catch {
      // Ignore storage quota errors
    }
  }, [country]);

  useEffect(() => {
    try {
      if (appliedCouponCode) {
        localStorage.setItem(COUPON_STORAGE_KEY, appliedCouponCode);
      } else {
        localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [appliedCouponCode]);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    (async () => {
      try {
        const remote = await fetchWishlistFromFirestore(user.uid);
        if (!active) return;
        setWishlistIds((local) => {
          const merged = Array.from(new Set([...remote, ...local])).slice(0, 50);
          if (merged.length !== remote.length && user.emailVerified) {
            void saveWishlistToFirestore(user.uid, merged).catch(() => {});
          }
          return merged;
        });
      } catch {
        // Keep local wishlist if Firestore fetch fails
      }
    })();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const setCountry = useCallback(
    (next: CountryCode) => {
      setCountryState(next);
      showToast(
        next === CountryCode.UK
          ? 'Shopping region set to United Kingdom (GBP £)'
          : 'Shopping region set to United States (USD $)',
        'info'
      );
    },
    [showToast]
  );

  const addToCart = useCallback(
    (
      product: Product,
      options: { size: string; color: string; quantity?: number; openDrawer?: boolean }
    ) => {
      const qty = Math.max(1, options.quantity || 1);
      const size = options.size || product.sizes[0] || 'One Size';
      const color = options.color || product.colors[0]?.name || 'Default';
      const cartItemId = `${product.id}__${size}__${color}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.cartItemId === cartItemId);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + qty);
          return prev.map((item) =>
            item.cartItemId === cartItemId ? { ...item, quantity: nextQty } : item
          );
        }
        return [
          ...prev,
          {
            cartItemId,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            category: product.category,
            image: product.images[0],
            priceUSD: product.priceUSD,
            priceGBP: product.priceGBP,
            selectedSize: size,
            selectedColor: color,
            availableSizes: product.sizes,
            availableColors: product.colors,
            requiresSize: product.requiresSize,
            quantity: Math.min(product.stock, qty),
            maxStock: product.stock,
          },
        ];
      });

      showToast(`${product.name} added to your bag`, 'success');
      if (options.openDrawer !== false) {
        setCartDrawerOpen(true);
      }
    },
    [showToast]
  );

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const updateCartQuantity = useCallback((cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartItemId === cartItemId
          ? { ...item, quantity: Math.min(item.maxStock, quantity) }
          : item
      )
    );
  }, []);

  const updateCartVariant = useCallback(
    (cartItemId: string, updates: { size?: string; color?: string }) => {
      setCart((prev) => {
        const target = prev.find((i) => i.cartItemId === cartItemId);
        if (!target) return prev;
        const nextSize = updates.size ?? target.selectedSize;
        const nextColor = updates.color ?? target.selectedColor;
        const nextKey = `${target.productId}__${nextSize}__${nextColor}`;

        const duplicate = prev.find((i) => i.cartItemId === nextKey && i.cartItemId !== cartItemId);
        if (duplicate) {
          return prev
            .filter((i) => i.cartItemId !== cartItemId)
            .map((i) =>
              i.cartItemId === nextKey
                ? { ...i, quantity: Math.min(i.maxStock, i.quantity + target.quantity) }
                : i
            );
        }

        return prev.map((i) =>
          i.cartItemId === cartItemId
            ? { ...i, cartItemId: nextKey, selectedSize: nextSize, selectedColor: nextColor }
            : i
        );
      });
    },
    []
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCouponCode('');
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const unit = currency === CurrencyCode.GBP ? item.priceGBP : item.priceUSD;
        return sum + unit * item.quantity;
      }, 0),
    [cart, currency]
  );

  const discountPercent = useMemo(() => {
    if (!appliedCouponCode) return 0;
    const found = SERVER_COUPONS.find((c) => c.code === appliedCouponCode && c.active);
    if (!found) return 0;
    const minReq = currency === CurrencyCode.GBP ? found.minOrderGBP : found.minOrderUSD;
    if (cartSubtotal < minReq) return 0;
    return found.discountPercent;
  }, [appliedCouponCode, cartSubtotal, currency]);

  const applyCouponCode = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const code = rawCode.trim().toUpperCase();
      if (!code) return { ok: false, message: 'Please enter a discount code.' };
      const found = SERVER_COUPONS.find((c) => c.code === code && c.active);
      if (!found) {
        return { ok: false, message: `Code "${code}" is invalid or expired.` };
      }
      const minReq = currency === CurrencyCode.GBP ? found.minOrderGBP : found.minOrderUSD;
      if (cartSubtotal < minReq) {
        const sym = currency === CurrencyCode.GBP ? '£' : '$';
        return {
          ok: false,
          message: `Code ${code} requires a minimum subtotal of ${sym}${minReq}.`,
        };
      }
      setAppliedCouponCode(found.code);
      return { ok: true, message: `Applied ${found.code} (${found.discountPercent}% off)` };
    },
    [cartSubtotal, currency]
  );

  const removeCouponCode = useCallback(() => {
    setAppliedCouponCode('');
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev].slice(0, 50);
        if (user && user.emailVerified) {
          void saveWishlistToFirestore(user.uid, next).catch(() => {});
        }
        showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
        return next;
      });
    },
    [showToast, user]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const addGuestOrder = useCallback((order: Order) => {
    setGuestOrders((prev) => {
      const next = [order, ...prev].slice(0, 20);
      try {
        localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        loadingCatalog,
        refreshCatalog,
        setProductsLocal: setProducts,
        country,
        currency,
        setCountry,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        updateCartVariant,
        clearCart,
        appliedCouponCode,
        discountPercent,
        applyCouponCode,
        removeCouponCode,
        wishlistIds,
        toggleWishlist,
        isInWishlist,
        cartDrawerOpen,
        setCartDrawerOpen,
        searchOpen,
        setSearchOpen,
        toasts,
        showToast,
        dismissToast,
        guestOrders,
        addGuestOrder,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
