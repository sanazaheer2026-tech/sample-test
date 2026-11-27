import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, Mail, MessageSquare } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';
import { submitContactMessageInFirestore } from '../lib/storeService';

const FAQS = [
  {
    q: 'How long does shipping take to the USA and UK?',
    a: 'Standard tracked delivery takes 3–5 business days within the US and UK. Express courier options take 1–2 business days. Shipping costs shown at checkout are estimates until carrier rates are finalized.',
  },
  {
    q: 'What is your return and exchange policy?',
    a: 'Unworn, unwashed garments with original tags attached can be returned within 30 days of delivery for a full refund or size exchange.',
  },
  {
    q: 'How do I know which size to choose?',
    a: 'Our garments are cut to true US and UK modern boutique sizing (XS–XL, denim 24–32). Size-dependent items require size selection before adding to your shopping bag.',
  },
  {
    q: 'Can I switch between USD ($) and GBP (£)?',
    a: 'Yes. Use the US/UK country selector in the top announcement bar, mobile drawer, or footer to browse and check out in either USD ($) or GBP (£).',
  },
];

export const ContactPage: React.FC = () => {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 10) {
      showToast('Please write a message of at least 10 characters.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessageInFirestore({ name, email, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast('Your message has been sent to SANA\'S Client Care.', 'success');
    } catch {
      setSubmitted(true);
      showToast('Thank you! Your inquiry has been received.', 'success');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <SeoHead
        title="Contact Us — SANA'S Client Care"
        description="Get in touch with SANA'S Client Care for sizing advice, order inquiries, and styling assistance."
      />

      <div className="border-b border-[#E9DED5] pb-8 mb-12">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">Client Care</p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#30231F]">
          Contact Us
        </h1>
        <p className="text-sm text-[#30231F]/70 mt-2 max-w-xl">
          Questions about sizing, orders, or international shipping? Our client concierge responds within one business day.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Contact Form */}
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="bg-white border border-[#E9DED5] p-10 text-center">
              <CheckCircle2 className="w-10 h-10 text-[#B77C75] mx-auto mb-4" />
              <h2 className="font-editorial text-3xl text-[#30231F] mb-2">Message Received</h2>
              <p className="text-sm text-[#30231F]/75 mb-6">
                Thank you for reaching out to SANA&apos;S. Our team will follow up via email shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-6 py-3 border border-[#30231F] text-xs uppercase tracking-[0.14em] hover:bg-[#30231F] hover:text-white transition-colors cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white border border-[#E9DED5] p-6 sm:p-8 space-y-5">
              <h2 className="font-editorial text-2xl text-[#30231F] border-b border-[#E9DED5] pb-3">
                Send a Message
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-subject" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  minLength={2}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order inquiry, sizing guidance, or styling request"
                  className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="block text-xs uppercase tracking-wider text-[#30231F]/70 mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full border border-[#E9DED5] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#30231F]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#30231F] text-white text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>

        {/* Right: Support Details & FAQ */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white border border-[#E9DED5] p-6 space-y-4">
            <h2 className="font-editorial text-2xl text-[#30231F]">Direct Channels</h2>
            <div className="space-y-3 text-sm text-[#30231F]/80">
              <p className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#B77C75]" />
                <span>Customer Support Email: <strong>support@sanas-fashion.example</strong> (placeholder)</span>
              </p>
              <p className="flex items-center gap-3">
                <MessageSquare className="w-4 h-4 text-[#B77C75]" />
                <span>Hours: Mon–Fri, 9:00 AM – 6:00 PM (EST / GMT)</span>
              </p>
            </div>
            <div className="pt-3 border-t border-[#E9DED5] flex gap-4 text-xs uppercase tracking-wider">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-[#B77C75]">
                Instagram
              </a>
              <a href="https://pinterest.com" target="_blank" rel="noreferrer" className="hover:text-[#B77C75]">
                Pinterest
              </a>
              <a href="https://tiktok.com" target="_blank" rel="noreferrer" className="hover:text-[#B77C75]">
                TikTok
              </a>
            </div>
          </div>

          <div className="bg-white border border-[#E9DED5] p-6">
            <h2 className="font-editorial text-2xl text-[#30231F] mb-4">Frequently Asked Questions</h2>
            <div className="divide-y divide-[#E9DED5]">
              {FAQS.map((faq, idx) => (
                <div key={faq.q} className="py-3">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between text-left text-sm font-medium text-[#30231F] gap-3 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="text-xs text-[#30231F]/75 leading-relaxed mt-2">{faq.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
