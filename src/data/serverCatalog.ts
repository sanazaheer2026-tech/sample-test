export interface ServerProductEntry {
  id: string;
  slug: string;
  name: string;
  category: string;
  priceUSD: number;
  priceGBP: number;
  stock: number;
  sku: string;
}

export interface ServerCouponEntry {
  code: string;
  discountPercent: number;
  active: boolean;
  minOrderUSD: number;
  minOrderGBP: number;
  description: string;
}

export const SERVER_COUPONS: ServerCouponEntry[] = [
  {
    code: 'SANA10',
    discountPercent: 10,
    active: true,
    minOrderUSD: 0,
    minOrderGBP: 0,
    description: '10% off your first SANA\'S order',
  },
  {
    code: 'WELCOME10',
    discountPercent: 10,
    active: true,
    minOrderUSD: 0,
    minOrderGBP: 0,
    description: '10% welcome privilege',
  },
  {
    code: 'ATELIER15',
    discountPercent: 15,
    active: true,
    minOrderUSD: 120,
    minOrderGBP: 95,
    description: '15% off orders over $120 / £95',
  },
];

export const SERVER_PRODUCTS: ServerProductEntry[] = [
  { id: 'prod-01', slug: 'elegant-satin-midi-dress', name: 'Elegant Satin Midi Dress', category: 'Dresses', priceUSD: 69, priceGBP: 55, stock: 18, sku: 'SAN-DRS-001' },
  { id: 'prod-02', slug: 'floral-summer-maxi-dress', name: 'Floral Summer Maxi Dress', category: 'Dresses', priceUSD: 79, priceGBP: 63, stock: 14, sku: 'SAN-DRS-002' },
  { id: 'prod-03', slug: 'classic-black-evening-dress', name: 'Classic Black Evening Dress', category: 'Dresses', priceUSD: 89, priceGBP: 71, stock: 4, sku: 'SAN-DRS-003' },
  { id: 'prod-04', slug: 'rose-pink-party-dress', name: 'Rose Pink Party Dress', category: 'Dresses', priceUSD: 75, priceGBP: 60, stock: 11, sku: 'SAN-DRS-004' },
  { id: 'prod-05', slug: 'everyday-white-shirt', name: 'Everyday White Shirt', category: 'Tops & Shirts', priceUSD: 39, priceGBP: 31, stock: 26, sku: 'SAN-TOP-005' },
  { id: 'prod-06', slug: 'satin-wrap-top', name: 'Satin Wrap Top', category: 'Tops & Shirts', priceUSD: 45, priceGBP: 36, stock: 15, sku: 'SAN-TOP-006' },
  { id: 'prod-07', slug: 'elegant-office-blouse', name: 'Elegant Office Blouse', category: 'Tops & Shirts', priceUSD: 49, priceGBP: 39, stock: 19, sku: 'SAN-TOP-007' },
  { id: 'prod-08', slug: 'casual-ribbed-top', name: 'Casual Ribbed Top', category: 'Tops & Shirts', priceUSD: 29, priceGBP: 23, stock: 30, sku: 'SAN-TOP-008' },
  { id: 'prod-09', slug: 'luxury-lounge-co-ord', name: 'Luxury Lounge Co-ord', category: 'Co-ord Sets', priceUSD: 85, priceGBP: 68, stock: 12, sku: 'SAN-CRD-009' },
  { id: 'prod-10', slug: 'chic-summer-two-piece', name: 'Chic Summer Two-Piece', category: 'Co-ord Sets', priceUSD: 95, priceGBP: 76, stock: 3, sku: 'SAN-CRD-010' },
  { id: 'prod-11', slug: 'minimalist-office-co-ord', name: 'Minimalist Office Co-ord', category: 'Co-ord Sets', priceUSD: 89, priceGBP: 71, stock: 16, sku: 'SAN-CRD-011' },
  { id: 'prod-12', slug: 'high-waist-straight-jeans', name: 'High-Waist Straight Jeans', category: 'Jeans & Trousers', priceUSD: 59, priceGBP: 47, stock: 22, sku: 'SAN-BTM-012' },
  { id: 'prod-13', slug: 'wide-leg-tailored-trousers', name: 'Wide-Leg Tailored Trousers', category: 'Jeans & Trousers', priceUSD: 55, priceGBP: 44, stock: 17, sku: 'SAN-BTM-013' },
  { id: 'prod-14', slug: 'classic-beige-pants', name: 'Classic Beige Pants', category: 'Jeans & Trousers', priceUSD: 49, priceGBP: 39, stock: 21, sku: 'SAN-BTM-014' },
  { id: 'prod-15', slug: 'mini-shoulder-bag', name: 'Mini Shoulder Bag', category: 'Bags', priceUSD: 49, priceGBP: 39, stock: 10, sku: 'SAN-BAG-015' },
  { id: 'prod-16', slug: 'classic-everyday-tote', name: 'Classic Everyday Tote', category: 'Bags', priceUSD: 65, priceGBP: 52, stock: 4, sku: 'SAN-BAG-016' },
  { id: 'prod-17', slug: 'elegant-evening-clutch', name: 'Elegant Evening Clutch', category: 'Bags', priceUSD: 45, priceGBP: 36, stock: 13, sku: 'SAN-BAG-017' },
  { id: 'prod-18', slug: 'pearl-drop-earrings', name: 'Pearl Drop Earrings', category: 'Jewelry', priceUSD: 25, priceGBP: 20, stock: 24, sku: 'SAN-JWL-018' },
  { id: 'prod-19', slug: 'gold-layered-necklace', name: 'Gold Layered Necklace', category: 'Jewelry', priceUSD: 29, priceGBP: 23, stock: 20, sku: 'SAN-JWL-019' },
  { id: 'prod-20', slug: 'minimalist-bracelet-set', name: 'Minimalist Bracelet Set', category: 'Jewelry', priceUSD: 22, priceGBP: 18, stock: 28, sku: 'SAN-JWL-020' },
  { id: 'prod-21', slug: 'silk-hair-scarf', name: 'Silk Hair Scarf', category: 'Accessories', priceUSD: 19, priceGBP: 15, stock: 32, sku: 'SAN-ACC-021' },
  { id: 'prod-22', slug: 'classic-sunglasses', name: 'Classic Sunglasses', category: 'Accessories', priceUSD: 35, priceGBP: 28, stock: 15, sku: 'SAN-ACC-022' },
  { id: 'prod-23', slug: 'elegant-leather-belt', name: 'Elegant Leather Belt', category: 'Accessories', priceUSD: 29, priceGBP: 23, stock: 18, sku: 'SAN-ACC-023' },
  { id: 'prod-24', slug: 'premium-hair-clip-set', name: 'Premium Hair Clip Set', category: 'Accessories', priceUSD: 15, priceGBP: 12, stock: 35, sku: 'SAN-ACC-024' },
];
