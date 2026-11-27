import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { SmartImage } from '../components/SmartImage';
import { BRAND_IMAGES } from '../data/catalog';

export const AboutPage: React.FC = () => {
  return (
    <div>
      <SeoHead
        title="About Us — SANA'S Women's Fashion"
        description="FASHION THAT FEELS LIKE YOU. Discover the story, craftsmanship, and everyday elegance behind SANA'S."
      />

      {/* Editorial Intro */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-3">
              Our House Story
            </p>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-medium text-[#30231F] leading-[1.08] mb-6 text-balance">
              FASHION THAT FEELS LIKE YOU.
            </h1>
            <p className="text-base text-[#30231F]/80 leading-relaxed mb-5">
              Founded with a quiet conviction that luxury should feel effortless rather than distant, SANA&apos;S creates considered womenswear and accessories for modern life across New York, London, and beyond.
            </p>
            <p className="text-base text-[#30231F]/80 leading-relaxed mb-8">
              Every silhouette is designed to celebrate individuality, confidence, and calm elegance—whether you are stepping into a morning boardroom, meeting friends over espresso, or dressing for an unforgettable evening celebration.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#30231F] text-white text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#B77C75] transition-colors"
            >
              Explore The Collection
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] bg-[#E9DED5] overflow-hidden">
              <SmartImage
                src={BRAND_IMAGES.aboutAtelier}
                alt="SANA'S design studio draping champagne silk on a linen tailor form"
                eager
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship Principles */}
      <section className="bg-white border-y border-[#E9DED5] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs uppercase tracking-[0.22em] text-[#B77C75] mb-2">
              Design Philosophy
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#30231F]">
              Built Around Real Women&apos;s Lives
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border-t border-[#E9DED5] pt-6">
              <p className="text-xs uppercase tracking-[0.16em] text-[#B77C75] mb-2">01 · Tactile Fabrics</p>
              <h3 className="font-editorial text-2xl text-[#30231F] mb-2">
                Breathable &amp; Fluid
              </h3>
              <p className="text-sm text-[#30231F]/75 leading-relaxed">
                From luminous bias-cut satin and European flax linen to crisp organic cotton poplin, our textiles are selected for comfort and lasting drape.
              </p>
            </div>
            <div className="border-t border-[#E9DED5] pt-6">
              <p className="text-xs uppercase tracking-[0.16em] text-[#B77C75] mb-2">02 · Considered Fit</p>
              <h3 className="font-editorial text-2xl text-[#30231F] mb-2">
                Tailored Confidence
              </h3>
              <p className="text-sm text-[#30231F]/75 leading-relaxed">
                Every neckline, pleat, and trouser rise is calibrated to flatter real proportions without sacrificing ease of movement.
              </p>
            </div>
            <div className="border-t border-[#E9DED5] pt-6">
              <p className="text-xs uppercase tracking-[0.16em] text-[#B77C75] mb-2">03 · Attainable Luxury</p>
              <h3 className="font-editorial text-2xl text-[#30231F] mb-2">
                Transparent Value
              </h3>
              <p className="text-sm text-[#30231F]/75 leading-relaxed">
                We partner directly with specialist workshops to bring editorial-grade pieces to women in the USA and UK without traditional luxury markups.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Story Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-[#E9DED5]/60 p-6 sm:p-10">
          <div className="aspect-[16/10] overflow-hidden bg-[#E9DED5]">
            <SmartImage
              src={BRAND_IMAGES.promoEverydayStyle}
              alt="Woman walking on sunlit terrace in SANA'S linen trench and dusty rose slip dress"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-4 sm:pl-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#B77C75]">Style That Speaks You</p>
            <h2 className="font-editorial text-3xl text-[#30231F]">
              Wardrobe Pieces You Return To Season After Season
            </h2>
            <p className="text-sm text-[#30231F]/75 leading-relaxed">
              Rather than chasing fleeting micro-trends, our capsules center on warm neutrals, dusty rose accents, and sculpted gold details that mix effortlessly across work, travel, and celebration.
            </p>
            <Link
              to="/contact"
              className="inline-block text-xs uppercase tracking-[0.16em] text-[#30231F] border-b border-[#30231F] pb-1 hover:text-[#B77C75] hover:border-[#B77C75]"
            >
              Speak With Our Stylists
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
