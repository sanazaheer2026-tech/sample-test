import React, { useEffect, useMemo, useState } from 'react';
import {
  Database,
  Edit3,
  Lock,
  Package,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { BRAND_IMAGES, DEFAULT_COUPONS, INITIAL_CATEGORIES, INITIAL_PRODUCTS } from '../data/catalog';
import { formatMoney, formatShortDate } from '../lib/format';
import {
  deleteCouponInFirestore,
  deleteProductFromFirestore,
  fetchAllOrdersForAdmin,
  fetchAllUsersForAdmin,
  fetchContactMessagesForAdmin,
  fetchCouponsForAdmin,
  fetchNewsletterSubscribersForAdmin,
  saveCouponInFirestore,
  seedCatalogToFirestore,
  updateOrderStatusInFirestore,
  uploadProductImageFile,
  upsertProductInFirestore,
} from '../lib/storeService';
import { CategoryName, CountryCode, Coupon, CurrencyCode, Order, OrderStatus, Product, UserProfile } from '../types';

type AdminTab = 'overview' | 'products' | 'orders' | 'customers' | 'coupons';

export const AdminDashboardPage: React.FC = () => {
  const { user, isAdmin, authReady, signInWithGoogle } = useAuth();
  const { products, categories, setProductsLocal, refreshCatalog, showToast } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>(DEFAULT_COUPONS);
  const [messages, setMessages] = useState<Array<{ id: string; name: string; email: string; subject: string; message: string; createdAtIso: string }>>([]);
  const [subscribers, setSubscribers] = useState<Array<{ id: string; email: string; createdAtIso: string }>>([]);
  const [seeding, setSeeding] = useState(false);

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<CategoryName>(CategoryName.DRESSES);
  const [prodPriceUSD, setProdPriceUSD] = useState('69');
  const [prodPriceGBP, setProdPriceGBP] = useState('55');
  const [prodStock, setProdStock] = useState('15');
  const [prodSku, setProdSku] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImage, setProdImage] = useState(BRAND_IMAGES.dressSatinMidi);
  const [prodIsNew, setProdIsNew] = useState(true);
  const [prodIsBest, setProdIsBest] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Coupon form state
  const [couponCode, setCouponCode] = useState('');
  const [couponPercent, setCouponPercent] = useState('15');
  const [couponMinUSD, setCouponMinUSD] = useState('0');
  const [couponDesc, setCouponDesc] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      try {
        const [allOrders, allUsers, allCoupons, allMsgs, allSubs] = await Promise.all([
          fetchAllOrdersForAdmin().catch(() => []),
          fetchAllUsersForAdmin().catch(() => []),
          fetchCouponsForAdmin().catch(() => DEFAULT_COUPONS),
          fetchContactMessagesForAdmin().catch(() => []),
          fetchNewsletterSubscribersForAdmin().catch(() => []),
        ]);
        setOrders(allOrders);
        setCustomers(allUsers);
        if (allCoupons.length > 0) setCoupons(allCoupons);
        setMessages(allMsgs);
        setSubscribers(allSubs);
      } catch {
        // Handled cleanly
      }
    })();
  }, [isAdmin]);

  const totalRevenueUSD = useMemo(
    () => orders.reduce((sum, o) => sum + (o.currency === CurrencyCode.GBP ? o.total * 1.25 : o.total), 0),
    [orders]
  );

  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[#30231F]/65">
        Verifying administrator session...
      </div>
    );
  }

  // Protected Role-Based Gate (no hardcoded passwords, no bypass)
  if (!user || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <SeoHead title="Restricted Access — SANA'S Admin" description="Protected administrator route." />
        <div className="bg-white border border-[#E9DED5] p-8 sm:p-10 text-center">
          <Lock className="w-10 h-10 text-[#B77C75] mx-auto mb-4" strokeWidth={1.5} />
          <p className="text-xs uppercase tracking-[0.2em] text-[#B77C75] mb-2">
            Role-Based Access Control
          </p>
          <h1 className="font-editorial text-3xl text-[#30231F] mb-3">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#30231F]/70 mb-6 leading-relaxed">
            {user
              ? `Signed in as ${user.email}, which does not hold verified administrator permissions.`
              : 'Please sign in with an authorized administrator Google account to access the SANA\'S management console.'}
          </p>
          {!user && (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-7 py-3.5 bg-[#30231F] text-white text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors cursor-pointer"
            >
              Sign In With Admin Account
            </button>
          )}
        </div>
      </div>
    );
  }

  const handleSeedCatalog = async () => {
    setSeeding(true);
    try {
      await seedCatalogToFirestore(INITIAL_PRODUCTS, INITIAL_CATEGORIES, DEFAULT_COUPONS);
      await refreshCatalog();
      showToast('Full 24-product catalog & coupons synced to Firestore.', 'success');
    } catch {
      showToast('Failed to sync catalog to Firestore. Check permissions.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const openNewProductModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCategory(CategoryName.DRESSES);
    setProdPriceUSD('69');
    setProdPriceGBP('55');
    setProdStock('15');
    setProdSku(`SAN-NEW-${String(products.length + 1).padStart(3, '0')}`);
    setProdDesc('Refined SANA\'S piece crafted for effortless everyday and occasion styling.');
    setProdImage(BRAND_IMAGES.dressSatinMidi);
    setProdIsNew(true);
    setProdIsBest(false);
    setShowProductForm(true);
  };

  const openEditProductModal = (prod: Product) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdCategory(prod.category);
    setProdPriceUSD(String(prod.priceUSD));
    setProdPriceGBP(String(prod.priceGBP));
    setProdStock(String(prod.stock));
    setProdSku(prod.sku);
    setProdDesc(prod.description);
    setProdImage(prod.images[0] || BRAND_IMAGES.dressSatinMidi);
    setProdIsNew(prod.isNewArrival);
    setProdIsBest(prod.isBestSeller);
    setShowProductForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await uploadProductImageFile(file);
      setProdImage(url);
      showToast('Product image uploaded to Firebase Storage.', 'success');
    } catch {
      showToast('Firebase Storage upload unavailable. You can paste an image path or choose a studio preset.', 'info');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const isNew = !editingProduct;
    const id = editingProduct?.id || `prod-${Date.now()}`;
    const slug =
      editingProduct?.slug ||
      prodName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const requiresSize = ![CategoryName.BAGS, CategoryName.JEWELRY].includes(prodCategory);

    const nextProduct: Product = {
      id,
      slug,
      name: prodName.trim(),
      category: prodCategory,
      description: prodDesc.trim(),
      details: editingProduct?.details || ['Crafted by SANA\'S Studio', 'Carefully finished seams'],
      priceUSD: Math.max(1, Number(prodPriceUSD)),
      priceGBP: Math.max(1, Number(prodPriceGBP)),
      images: [prodImage],
      sizes: editingProduct?.sizes || (requiresSize ? ['XS', 'S', 'M', 'L', 'XL'] : ['One Size']),
      requiresSize: editingProduct?.requiresSize ?? requiresSize,
      colors: editingProduct?.colors || [{ name: 'Warm Ivory', hex: '#F5EDE8' }],
      stock: Math.max(0, Math.floor(Number(prodStock))),
      sku: prodSku.trim(),
      rating: editingProduct?.rating || 4.8,
      reviewCount: editingProduct?.reviewCount || 1,
      isNewArrival: prodIsNew,
      isBestSeller: prodIsBest,
      isTrending: editingProduct?.isTrending || false,
    };

    try {
      await upsertProductInFirestore(nextProduct, isNew);
      setProductsLocal((prev) =>
        isNew ? [nextProduct, ...prev] : prev.map((p) => (p.id === id ? nextProduct : p))
      );
      setShowProductForm(false);
      showToast(isNew ? 'Product added to Firestore.' : 'Product updated.', 'success');
    } catch {
      showToast('Could not save product to Firestore.', 'error');
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteProductFromFirestore(productId);
      setProductsLocal((prev) => prev.filter((p) => p.id !== productId));
      showToast('Product removed.', 'info');
    } catch {
      showToast('Unable to delete product from Firestore.', 'error');
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateOrderStatusInFirestore(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      showToast(`Order status updated to ${status}.`, 'success');
    } catch {
      showToast('Failed to update order status.', 'error');
    }
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = couponCode.trim().toUpperCase();
    if (cleanCode.length < 3) return;
    const next: Coupon = {
      code: cleanCode,
      discountPercent: Math.min(90, Math.max(1, Number(couponPercent))),
      active: true,
      minOrderUSD: Math.max(0, Number(couponMinUSD)),
      minOrderGBP: Math.max(0, Math.round(Number(couponMinUSD) * 0.8)),
      description: couponDesc.trim() || `${couponPercent}% promotional discount`,
    };
    try {
      await saveCouponInFirestore(next);
      setCoupons((prev) => [next, ...prev.filter((c) => c.code !== next.code)]);
      setCouponCode('');
      setCouponDesc('');
      showToast(`Coupon ${next.code} saved.`, 'success');
    } catch {
      showToast('Failed to save coupon.', 'error');
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    try {
      await deleteCouponInFirestore(code);
      setCoupons((prev) => prev.filter((c) => c.code !== code));
      showToast(`Coupon ${code} deleted.`, 'info');
    } catch {
      showToast('Failed to delete coupon.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <SeoHead title="Admin Console — SANA'S" description="Protected store management dashboard." />

      <div className="border-b border-[#E9DED5] pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
            Authenticated Admin · {user.email}
          </p>
          <h1 className="font-editorial text-4xl font-medium text-[#30231F]">
            SANA&apos;S Management Console
          </h1>
        </div>

        <button
          type="button"
          disabled={seeding}
          onClick={() => void handleSeedCatalog()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#30231F] text-white text-xs uppercase tracking-[0.14em] hover:bg-[#B77C75] transition-colors cursor-pointer"
        >
          <Database className="w-4 h-4" />
          {seeding ? 'Syncing Firestore...' : 'Sync Catalog to Firestore'}
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E9DED5] pb-4 mb-8">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'products', label: `Products (${products.length})` },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'customers', label: `Customers & Inquiries (${customers.length})` },
            { id: 'coupons', label: `Discounts (${coupons.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#30231F] text-white border-[#30231F]'
                : 'bg-white text-[#30231F] border-[#E9DED5] hover:border-[#30231F]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#E9DED5] p-6">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#30231F]/60 mb-2">
                <span>Total Orders</span>
                <ShoppingBag className="w-4 h-4 text-[#B77C75]" />
              </div>
              <p className="font-editorial text-4xl font-medium tabular-nums">{orders.length}</p>
            </div>
            <div className="bg-white border border-[#E9DED5] p-6">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#30231F]/60 mb-2">
                <span>Order Volume (Est. USD)</span>
                <Tag className="w-4 h-4 text-[#B77C75]" />
              </div>
              <p className="font-editorial text-4xl font-medium tabular-nums">
                {formatMoney(totalRevenueUSD, CurrencyCode.USD)}
              </p>
            </div>
            <div className="bg-white border border-[#E9DED5] p-6">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#30231F]/60 mb-2">
                <span>Total Products</span>
                <Package className="w-4 h-4 text-[#B77C75]" />
              </div>
              <p className="font-editorial text-4xl font-medium tabular-nums">{products.length}</p>
            </div>
            <div className="bg-white border border-[#E9DED5] p-6">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#30231F]/60 mb-2">
                <span>Registered Customers</span>
                <Users className="w-4 h-4 text-[#B77C75]" />
              </div>
              <p className="font-editorial text-4xl font-medium tabular-nums">{customers.length}</p>
            </div>
          </div>

          {/* Categories Overview */}
          <div className="bg-white border border-[#E9DED5] p-6">
            <h2 className="font-editorial text-2xl mb-4">Category Distribution</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {categories.map((cat) => {
                const count = products.filter((p) => p.category === cat.name).length;
                return (
                  <div key={cat.id} className="border border-[#E9DED5] p-3 text-center">
                    <p className="text-xs font-medium text-[#30231F] truncate">{cat.name}</p>
                    <p className="font-editorial text-2xl text-[#B77C75] tabular-nums mt-1">{count}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white border border-[#E9DED5] p-6">
            <h2 className="font-editorial text-2xl mb-4">Recent Orders</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-[#30231F]/65">No Firestore orders recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="border-b border-[#E9DED5] text-xs uppercase tracking-wider text-[#30231F]/60">
                    <tr>
                      <th className="py-3 pr-4">Order</th>
                      <th className="py-3 pr-4">Customer</th>
                      <th className="py-3 pr-4">Country</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9DED5]">
                    {orders.slice(0, 6).map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-4 font-medium">#{o.orderNumber}</td>
                        <td className="py-3 pr-4">{o.customerName}</td>
                        <td className="py-3 pr-4">{o.country}</td>
                        <td className="py-3 pr-4">{o.status}</td>
                        <td className="py-3 text-right tabular-nums font-medium">
                          {formatMoney(o.total, o.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-editorial text-2xl">Catalog &amp; Inventory</h2>
            <button
              type="button"
              onClick={openNewProductModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#30231F] text-white text-xs uppercase tracking-[0.14em] hover:bg-[#B77C75] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>

          {showProductForm && (
            <form onSubmit={handleSaveProduct} className="bg-white border border-[#30231F] p-6 space-y-4">
              <h3 className="font-editorial text-2xl">
                {editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Product'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase text-[#30231F]/70 mb-1">Name</label>
                  <input
                    type="text"
                    required
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full border border-[#E9DED5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#30231F]/70 mb-1">Category</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as CategoryName)}
                    className="w-full border border-[#E9DED5] px-3 py-2 text-sm bg-white"
                  >
                    {Object.values(CategoryName).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#30231F]/70 mb-1">SKU</label>
                  <input
                    type="text"
                    required
                    value={prodSku}
                    onChange={(e) => setProdSku(e.target.value)}
                    className="w-full border border-[#E9DED5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#30231F]/70 mb-1">Price USD ($)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={prodPriceUSD}
                    onChange={(e) => setProdPriceUSD(e.target.value)}
                    className="w-full border border-[#E9DED5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#30231F]/70 mb-1">Price GBP (£)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={prodPriceGBP}
                    onChange={(e) => setProdPriceGBP(e.target.value)}
                    className="w-full border border-[#E9DED5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#30231F]/70 mb-1">Stock</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="w-full border border-[#E9DED5] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-xs uppercase text-[#30231F]/70 mb-1">
                    Image Path or URL
                  </label>
                  <input
                    type="text"
                    required
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    className="w-full border border-[#E9DED5] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="inline-flex items-center gap-2 px-4 py-2 border border-[#E9DED5] bg-[#F5EDE8] text-xs uppercase tracking-wider cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? 'Uploading...' : 'Upload Product Image'}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase text-[#30231F]/70 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full border border-[#E9DED5] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-6 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={prodIsNew} onChange={(e) => setProdIsNew(e.target.checked)} />
                  New Arrival
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={prodIsBest} onChange={(e) => setProdIsBest(e.target.checked)} />
                  Best Seller
                </label>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#30231F] text-white text-xs uppercase tracking-wider cursor-pointer"
                >
                  Save Product
                </button>
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="px-6 py-2.5 border border-[#E9DED5] text-xs uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-[#E9DED5] overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-[#E9DED5] text-xs uppercase tracking-wider text-[#30231F]/60">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">USD / GBP</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9DED5]">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-12 bg-[#E9DED5] shrink-0 overflow-hidden">
                          <SmartImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-medium text-[#30231F]">{p.name}</p>
                          <p className="text-xs text-[#30231F]/55">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs">{p.category}</td>
                    <td className="py-3 px-4 tabular-nums">
                      ${p.priceUSD} / £{p.priceGBP}
                    </td>
                    <td className="py-3 px-4 tabular-nums">{p.stock}</td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditProductModal(p)}
                        aria-label={`Edit ${p.name}`}
                        className="p-1.5 text-[#30231F]/70 hover:text-[#30231F] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteProduct(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="p-1.5 text-[#30231F]/50 hover:text-[#B77C75] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div className="bg-white border border-[#E9DED5] overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="border-b border-[#E9DED5] text-xs uppercase tracking-wider text-[#30231F]/60">
              <tr>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Mode</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9DED5]">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#30231F]/60">
                    No customer orders in Firestore yet.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 px-4 font-medium">#{o.orderNumber}</td>
                    <td className="py-3 px-4">
                      <p>{o.customerName}</p>
                      <p className="text-xs text-[#30231F]/55">{o.customerEmail}</p>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {o.createdAtIso ? formatShortDate(o.createdAtIso, CountryCode.US) : 'Recent'}
                    </td>
                    <td className="py-3 px-4 tabular-nums font-medium">
                      {formatMoney(o.total, o.currency)}
                    </td>
                    <td className="py-3 px-4 text-xs uppercase">{o.paymentMode}</td>
                    <td className="py-3 px-4">
                      <select
                        value={o.status}
                        onChange={(e) => void handleStatusChange(o.id, e.target.value as OrderStatus)}
                        className="border border-[#E9DED5] px-2.5 py-1 text-xs bg-white"
                      >
                        {Object.values(OrderStatus).map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Customers & Inquiries Tab */}
      {activeTab === 'customers' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E9DED5] p-6">
            <h2 className="font-editorial text-2xl mb-4">Registered Customers ({customers.length})</h2>
            <div className="divide-y divide-[#E9DED5] text-sm">
              {customers.length === 0 ? (
                <p className="text-[#30231F]/60 py-4">No registered profiles yet.</p>
              ) : (
                customers.map((c) => (
                  <div key={c.uid} className="py-3">
                    <p className="font-medium">{c.displayName}</p>
                    <p className="text-xs text-[#30231F]/60">{c.email}</p>
                  </div>
                ))
              )}
            </div>

            <h3 className="font-editorial text-xl mt-8 mb-3">Newsletter Subscribers ({subscribers.length})</h3>
            <div className="divide-y divide-[#E9DED5] text-xs">
              {subscribers.map((s) => (
                <div key={s.id} className="py-2 flex justify-between">
                  <span>{s.email}</span>
                  <span className="text-[#30231F]/50">{formatShortDate(s.createdAtIso, CountryCode.US)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E9DED5] p-6">
            <h2 className="font-editorial text-2xl mb-4">Contact Messages ({messages.length})</h2>
            <div className="space-y-4">
              {messages.length === 0 ? (
                <p className="text-sm text-[#30231F]/60">No client inquiries yet.</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="border border-[#E9DED5] p-4 text-sm">
                    <div className="flex justify-between text-xs text-[#30231F]/55 mb-1">
                      <span>{m.name} ({m.email})</span>
                      <span>{formatShortDate(m.createdAtIso, CountryCode.US)}</span>
                    </div>
                    <p className="font-semibold text-[#30231F] mb-1">{m.subject}</p>
                    <p className="text-xs text-[#30231F]/80">{m.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Coupons Tab */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveCoupon} className="lg:col-span-5 bg-white border border-[#E9DED5] p-6 space-y-4 h-fit">
            <h2 className="font-editorial text-2xl">Create Discount Code</h2>
            <div>
              <label className="block text-xs uppercase text-[#30231F]/70 mb-1">Code</label>
              <input
                type="text"
                required
                minLength={3}
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. SPRING20"
                className="w-full border border-[#E9DED5] px-3 py-2 text-sm uppercase"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase text-[#30231F]/70 mb-1">Discount %</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={90}
                  value={couponPercent}
                  onChange={(e) => setCouponPercent(e.target.value)}
                  className="w-full border border-[#E9DED5] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#30231F]/70 mb-1">Min Order ($)</label>
                <input
                  type="number"
                  min={0}
                  value={couponMinUSD}
                  onChange={(e) => setCouponMinUSD(e.target.value)}
                  className="w-full border border-[#E9DED5] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase text-[#30231F]/70 mb-1">Description</label>
              <input
                type="text"
                value={couponDesc}
                onChange={(e) => setCouponDesc(e.target.value)}
                placeholder="Seasonal 20% offer"
                className="w-full border border-[#E9DED5] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-[#30231F] text-white text-xs uppercase tracking-[0.14em] cursor-pointer"
            >
              Save Coupon
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#E9DED5] p-6">
            <h2 className="font-editorial text-2xl mb-4">Active Promo Codes</h2>
            <div className="divide-y divide-[#E9DED5]">
              {coupons.map((c) => (
                <div key={c.code} className="py-3.5 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-sm tracking-wider">{c.code} · {c.discountPercent}% OFF</p>
                    <p className="text-xs text-[#30231F]/65">{c.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCoupon(c.code)}
                    aria-label={`Delete coupon ${c.code}`}
                    className="text-[#30231F]/45 hover:text-[#B77C75] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
