import React from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';

interface InfoPageProps {
  topic: 'shipping' | 'returns' | 'privacy' | 'terms' | 'faq';
}

const CONTENT_MAP: Record<
  InfoPageProps['topic'],
  { title: string; eyebrow: string; description: string; sections: Array<{ heading: string; body: string }> }
> = {
  shipping: {
    title: 'Shipping Information',
    eyebrow: 'Delivery & Dispatch',
    description: 'International shipping estimates and timelines for USA and UK orders.',
    sections: [
      {
        heading: 'United States (USD $)',
        body: 'Complimentary standard tracked shipping on orders over $100 ($9.95 flat estimate for orders under $100). Delivery arrives in 3–5 business days. Express 2-day courier is available for $19.95.',
      },
      {
        heading: 'United Kingdom (GBP £)',
        body: 'Complimentary standard tracked delivery on orders over £80 (£6.95 flat estimate for orders under £80). Delivery arrives in 3–5 business days. Express next-business-day delivery is £14.95.',
      },
      {
        heading: 'Estimated Rates Notice',
        body: 'Shipping fees and applicable taxes shown at checkout are estimates until live carrier and tax calculation providers are connected.',
      },
    ],
  },
  returns: {
    title: 'Returns & Refunds',
    eyebrow: '30-Day Promise',
    description: 'Simple 30-day unworn returns and exchanges at SANA\'S.',
    sections: [
      {
        heading: 'Eligibility',
        body: 'Items may be returned within 30 days of delivery provided they are unworn, unwashed, and include all original SANA\'S hangtags.',
      },
      {
        heading: 'Final Sale Hygiene Items',
        body: 'For hygiene reasons, pierced earrings and unsealed hair accessories are final sale unless received damaged or defective.',
      },
      {
        heading: 'Refund Timing',
        body: 'Once your return reaches our US or UK atelier hub, refunds are issued back to your original payment method within 5–7 business days.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    eyebrow: 'Data Stewardship',
    description: 'How SANA\'S protects your personal account, address, and order information.',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We store only the details required to manage your SANA\'S member account, saved shipping addresses, wishlist items, and order history.',
      },
      {
        heading: 'Payment Security',
        body: 'SANA\'S never stores raw credit card numbers in our database. Live card payments are processed via hosted Stripe Checkout when configured.',
      },
      {
        heading: 'Your Rights',
        body: 'You may update or remove your saved shipping addresses at any time from your Account dashboard or contact our client care team for assistance.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    eyebrow: 'Store Terms',
    description: 'Terms governing purchases and storefront usage at SANA\'S.',
    sections: [
      {
        heading: 'Storefront Pricing',
        body: 'All prices are displayed in USD ($) for the United States or GBP (£) for the United Kingdom based on your selected shopping region.',
      },
      {
        heading: 'Demo Storefront Notice',
        body: 'Orders placed without live Stripe payment configuration are recorded as Demo Orders for evaluation and do not charge real payment methods.',
      },
    ],
  },
  faq: {
    title: 'Frequently Asked Questions',
    eyebrow: 'Help Center',
    description: 'Answers about SANA\'S sizing, international shipping, orders, and fabrics.',
    sections: [
      {
        heading: 'What sizes do you carry?',
        body: 'Clothing is offered in XS–XL and denim in waist sizes 24–32. Bags, jewelry, and most accessories are One Size.',
      },
      {
        heading: 'Do you ship internationally?',
        body: 'Yes, we currently serve customers in the United States and the United Kingdom with localized pricing in USD and GBP.',
      },
      {
        heading: 'Can I apply a promo code?',
        body: 'Yes! New newsletter subscribers receive code SANA10 for 10% off their first order, and code ATELIER15 offers 15% off qualifying orders.',
      },
    ],
  },
};

export const InfoPage: React.FC<InfoPageProps> = ({ topic }) => {
  const data = CONTENT_MAP[topic];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <SeoHead title={`${data.title} — SANA'S`} description={data.description} />

      <div className="border-b border-[#E9DED5] pb-6 mb-10">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">{data.eyebrow}</p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#30231F]">
          {data.title}
        </h1>
      </div>

      <div className="space-y-8 bg-white border border-[#E9DED5] p-8 sm:p-10">
        {data.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2">
            <h2 className="font-editorial text-2xl text-[#30231F]">{sec.heading}</h2>
            <p className="text-sm text-[#30231F]/80 leading-relaxed">{sec.body}</p>
          </section>
        ))}

        <div className="pt-6 border-t border-[#E9DED5] flex flex-wrap gap-4">
          <Link
            to="/shop"
            className="px-6 py-3 bg-[#30231F] text-white text-xs uppercase tracking-[0.14em] hover:bg-[#B77C75] transition-colors"
          >
            Browse Boutique
          </Link>
          <Link
            to="/contact"
            className="px-6 py-3 border border-[#30231F] text-xs uppercase tracking-[0.14em] hover:bg-[#F5EDE8] transition-colors"
          >
            Contact Client Care
          </Link>
        </div>
      </div>
    </div>
  );
};
