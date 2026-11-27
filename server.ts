import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import Stripe from 'stripe';
import { fileURLToPath } from 'url';
import { SERVER_COUPONS, SERVER_PRODUCTS } from './src/data/serverCatalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

interface CheckoutLineInput {
  productId: string;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

interface CheckoutCalculateBody {
  country: 'US' | 'UK';
  shippingMethod: 'standard' | 'express';
  discountCode?: string;
  items: CheckoutLineInput[];
  customer?: {
    name?: string;
    email?: string;
    phone?: string;
    shippingAddress?: string;
    city?: string;
    region?: string;
    postalCode?: string;
  };
}

function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !key.trim()) return null;
  return new Stripe(key.trim());
}

function computeOrderTotals(body: CheckoutCalculateBody) {
  const country: 'US' | 'UK' = body.country === 'UK' ? 'UK' : 'US';
  const currency: 'USD' | 'GBP' = country === 'UK' ? 'GBP' : 'USD';
  const shippingMethod: 'standard' | 'express' = body.shippingMethod === 'express' ? 'express' : 'standard';

  if (!Array.isArray(body.items) || body.items.length === 0) {
    return { error: 'Your shopping bag is empty.' };
  }

  let subtotal = 0;
  const verifiedItems: Array<{
    productId: string;
    name: string;
    sku: string;
    unitPrice: number;
    quantity: number;
    selectedSize: string;
    selectedColor: string;
  }> = [];

  for (const item of body.items) {
    if (!item || typeof item.productId !== 'string') {
      return { error: 'Invalid cart item submitted.' };
    }
    const qty = Math.floor(Number(item.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 20) {
      return { error: 'Invalid item quantity (must be between 1 and 20).' };
    }
    const catalogProduct = SERVER_PRODUCTS.find((p) => p.id === item.productId);
    if (!catalogProduct) {
      return { error: `Unknown product ID: ${item.productId}` };
    }
    const unitPrice = currency === 'GBP' ? catalogProduct.priceGBP : catalogProduct.priceUSD;
    subtotal += unitPrice * qty;
    verifiedItems.push({
      productId: catalogProduct.id,
      name: catalogProduct.name,
      sku: catalogProduct.sku,
      unitPrice,
      quantity: qty,
      selectedSize: String(item.selectedSize || 'One Size').slice(0, 30),
      selectedColor: String(item.selectedColor || 'Default').slice(0, 40),
    });
  }

  let discountAmount = 0;
  let appliedCouponCode = '';
  if (body.discountCode && typeof body.discountCode === 'string' && body.discountCode.trim()) {
    const code = body.discountCode.trim().toUpperCase();
    const coupon = SERVER_COUPONS.find((c) => c.code === code && c.active);
    if (!coupon) {
      return { error: `Discount code "${code}" is invalid or expired.` };
    }
    const minSpend = currency === 'GBP' ? coupon.minOrderGBP : coupon.minOrderUSD;
    if (subtotal < minSpend) {
      const symbol = currency === 'GBP' ? '£' : '$';
      return { error: `Code ${code} requires a minimum subtotal of ${symbol}${minSpend}.` };
    }
    discountAmount = Number(((subtotal * coupon.discountPercent) / 100).toFixed(2));
    appliedCouponCode = coupon.code;
  }

  const discountedSubtotal = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));

  // Country-specific shipping estimates
  const freeThreshold = currency === 'GBP' ? 80 : 100;
  let shippingCost = 0;
  if (shippingMethod === 'express') {
    shippingCost = currency === 'GBP' ? 14.95 : 19.95;
  } else if (discountedSubtotal < freeThreshold) {
    shippingCost = currency === 'GBP' ? 6.95 : 9.95;
  }

  // Estimated taxes (US ~8% state estimate; UK 20% VAT is included in GBP retail prices, 0 extra estimate shown cleanly)
  const taxEstimate = currency === 'USD' ? Number((discountedSubtotal * 0.08).toFixed(2)) : 0;
  const total = Number((discountedSubtotal + shippingCost + taxEstimate).toFixed(2));

  return {
    country,
    currency,
    shippingMethod,
    subtotal: Number(subtotal.toFixed(2)),
    discountCode: appliedCouponCode || undefined,
    discountAmount,
    shippingCost,
    taxEstimate,
    total,
    freeThreshold,
    verifiedItems,
  };
}

function validateCustomerFields(customer: CheckoutCalculateBody['customer'], country: 'US' | 'UK'): string | null {
  if (!customer) return 'Customer shipping details are required.';
  if (!customer.name || customer.name.trim().length < 2) return 'Please enter your full name.';
  if (!customer.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
    return 'Please enter a valid email address.';
  }
  if (!customer.phone || customer.phone.trim().length < 6) return 'Please enter a valid phone number.';
  if (!customer.shippingAddress || customer.shippingAddress.trim().length < 5) {
    return 'Please enter your street address.';
  }
  if (!customer.city || customer.city.trim().length < 2) return 'Please enter your city.';
  if (!customer.region || customer.region.trim().length < 1) {
    return country === 'UK' ? 'Please enter your county or region.' : 'Please enter your state.';
  }
  if (!customer.postalCode || customer.postalCode.trim().length < 3) {
    return country === 'UK' ? 'Please enter a valid UK postcode.' : 'Please enter a valid US ZIP code.';
  }
  return null;
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: "SANA'S", timestamp: new Date().toISOString() });
});

app.get('/api/config/payment', (_req, res) => {
  res.json({
    stripeConfigured: Boolean(getStripeClient()),
  });
});

app.post('/api/checkout/calculate', (req, res) => {
  const result = computeOrderTotals(req.body as CheckoutCalculateBody);
  if ('error' in result) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json(result);
});

app.post('/api/checkout/create-session', async (req, res) => {
  try {
    const body = req.body as CheckoutCalculateBody;
    const calc = computeOrderTotals(body);
    if ('error' in calc) {
      res.status(400).json({ error: calc.error });
      return;
    }

    const customerError = validateCustomerFields(body.customer, calc.country);
    if (customerError) {
      res.status(400).json({ error: customerError });
      return;
    }

    const stripe = getStripeClient();
    if (!stripe) {
      res.json({
        mode: 'demo',
        stripeConfigured: false,
        calculation: calc,
        message: 'Stripe credentials are not configured. Demo checkout mode is active and no real payment will be charged.',
      });
      return;
    }

    const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const currencyLower = calc.currency.toLowerCase();

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = calc.verifiedItems.map((item) => ({
      price_data: {
        currency: currencyLower,
        product_data: {
          name: `${item.name} (${item.selectedSize}, ${item.selectedColor})`,
        },
        unit_amount: Math.round(item.unitPrice * 100),
      },
      quantity: item.quantity,
    }));

    if (calc.shippingCost > 0) {
      lineItems.push({
        price_data: {
          currency: currencyLower,
          product_data: {
            name: `${calc.shippingMethod === 'express' ? 'Express' : 'Standard'} Shipping Estimate (${calc.country})`,
          },
          unit_amount: Math.round(calc.shippingCost * 100),
        },
        quantity: 1,
      });
    }

    if (calc.taxEstimate > 0) {
      lineItems.push({
        price_data: {
          currency: currencyLower,
          product_data: {
            name: 'Estimated Tax',
          },
          unit_amount: Math.round(calc.taxEstimate * 100),
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: body.customer?.email?.trim(),
      line_items: lineItems,
      success_url: `${origin}/checkout?stripe_session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?canceled=true`,
      metadata: {
        country: calc.country,
        discountCode: calc.discountCode || '',
      },
    });

    res.json({
      mode: 'stripe',
      stripeConfigured: true,
      sessionId: session.id,
      url: session.url,
      calculation: calc,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to initiate checkout session.';
    res.status(500).json({ error: message });
  }
});

app.get('/api/checkout/verify-session', async (req, res) => {
  try {
    const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id : '';
    if (!sessionId) {
      res.status(400).json({ error: 'Missing session_id' });
      return;
    }
    const stripe = getStripeClient();
    if (!stripe) {
      res.status(400).json({ error: 'Stripe is not configured on the server.' });
      return;
    }
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    res.json({
      verified: session.payment_status === 'paid',
      paymentStatus: session.payment_status,
      customerEmail: session.customer_email,
      amountTotal: session.amount_total ? session.amount_total / 100 : 0,
      currency: session.currency?.toUpperCase(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to verify Stripe session.';
    res.status(500).json({ error: message });
  }
});

// SEO: Robots.txt and Sitemap.xml
app.get('/robots.txt', (req, res) => {
  const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /checkout\nSitemap: ${origin}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req, res) => {
  const origin = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  const staticPaths = ['/', '/shop', '/about', '/contact', '/wishlist', '/faq', '/shipping', '/returns', '/privacy-policy', '/terms'];
  const productUrls = SERVER_PRODUCTS.map((p) => `/product/${p.slug}`);
  const allUrls = [...staticPaths, ...productUrls];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${origin}${u}</loc>
    <changefreq>${u.startsWith('/product/') ? 'weekly' : 'daily'}</changefreq>
    <priority>${u === '/' ? '1.0' : u.startsWith('/product/') ? '0.8' : '0.7'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
  res.type('application/xml').send(xml);
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SANA'S server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
