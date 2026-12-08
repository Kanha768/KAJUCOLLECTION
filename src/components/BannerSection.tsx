import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Banner } from '../types';
import { getBannerImages } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface BannerSectionProps {
  banners: Banner[];
  loading: boolean;
  onSelectCategory: (category: string) => void;
}

const DEFAULT_HERO_IMAGE = '/src/assets/images/hero_festive_collection_1796572506121.jpg';

export function BannerSection({
  banners,
  loading,
  onSelectCategory,
}: BannerSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = banners.flatMap((banner) =>
    getBannerImages(banner).map((imageUrl, idx) => ({
      key: `${banner.id}-${idx}`,
      banner,
      imageUrl,
    }))
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (loading) {
    return (
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4">
        <div className="w-full aspect-[4/3] sm:aspect-[21/8] rounded-xl bg-gray-200 animate-pulse" />
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4">
        <div className="relative w-full aspect-[4/3] sm:aspect-[21/8] rounded-xl overflow-hidden bg-[#2b1026]">
          <ResilientImage
            src={DEFAULT_HERO_IMAGE}
            alt="KAJU COLLECTION seasonal women's dresses"
            eager
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center p-5 sm:p-10 lg:p-14 max-w-xl">
            <span className="inline-block w-fit px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider bg-[#9f2089] text-white rounded-sm mb-3">
              Lowest Wholesale Prices
            </span>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight [text-wrap:balance]">
              Trending Kurtis, Gowns &amp; Ethnic Dresses
            </h1>
            <p className="text-xs sm:text-sm text-white/90 mt-2 hidden sm:block">
              Curated boutique styles with Free Delivery across India and Cash on Delivery.
            </p>
            <div className="mt-4 sm:mt-5">
              <button
                type="button"
                onClick={() => onSelectCategory('all')}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold bg-[#9f2089] hover:bg-[#821970] text-white rounded-md transition-colors cursor-pointer"
              >
                <span>Shop All Collections</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const safeIndex = activeIndex % slides.length;

  return (
    <section
      aria-label="Promotional campaigns"
      className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4"
    >
      <div className="relative w-full aspect-[4/3] sm:aspect-[21/8] rounded-xl overflow-hidden bg-[#2b1026] group">
        {slides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          const isBefore = idx < safeIndex;
          return (
            <button
              key={slide.key}
              type="button"
              onClick={() =>
                onSelectCategory(slide.banner.targetCategory || 'all')
              }
              aria-hidden={!isActive}
              tabIndex={isActive ? 0 : -1}
              className={`absolute inset-0 block w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] transform-gpu transition-[opacity,transform] duration-500 ease-out ${
                isActive
                  ? 'opacity-100 translate-x-0 z-10 pointer-events-auto'
                  : isBefore
                    ? 'opacity-0 -translate-x-full z-0 pointer-events-none'
                    : 'opacity-0 translate-x-full z-0 pointer-events-none'
              }`}
            >
              <ResilientImage
                src={slide.imageUrl}
                alt={slide.banner.title}
                eager={idx === 0}
                fallbackLabel={slide.banner.title}
                className="w-full h-full object-cover object-center sm:transition-transform sm:duration-500 sm:group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />

              <div className="absolute inset-0 flex flex-col justify-center p-5 sm:p-10 lg:p-14 max-w-xl">
                <span className="inline-block w-fit px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider bg-[#9f2089] text-white rounded-sm mb-2.5">
                  {slide.banner.targetCategory &&
                  slide.banner.targetCategory.toLowerCase() !== 'all'
                    ? slide.banner.targetCategory
                    : 'Featured Offer'}
                </span>
                <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight [text-wrap:balance]">
                  {slide.banner.title}
                </h1>
                <div className="mt-4">
                  <span className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold bg-white text-[#9f2089] rounded-md group-hover:bg-[#fdf2fa] transition-colors">
                    <span>
                      {slide.banner.targetCategory &&
                      slide.banner.targetCategory.toLowerCase() !== 'all'
                        ? `Shop ${slide.banner.targetCategory}`
                        : 'Shop Now'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(
                  (prev) => (prev - 1 + slides.length) % slides.length
                );
              }}
              aria-label="Previous banner"
              className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-md flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((prev) => (prev + 1) % slides.length);
              }}
              aria-label="Next banner"
              className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-md flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
              {slides.map((slide, idx) => (
                <button
                  key={slide.key}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveIndex(idx);
                  }}
                  aria-label={`Show banner ${idx + 1}: ${slide.banner.title}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex
                      ? 'w-6 bg-white'
                      : 'w-2 bg-white/55 hover:bg-white/85'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
