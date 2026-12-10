import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { POPULAR_PACKAGES } from '../data/travelData';
import { TravelPackage } from '../types';
import { Check, ArrowRight, Eye, Clock, Plane, PackageOpen, ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { GlassImage } from './GlassImage';
import { CarouselControlPill } from './CarouselControlPill';

interface PackagesSectionProps {
  data?: TravelPackage[];
  onEnquirePackage: (pkg: TravelPackage) => void;
  onViewPackageDetails: (pkg: TravelPackage) => void;
  customBadge?: string;
  customTitle?: string;
  customSubtitle?: string;
}

// ── Filter definitions ────────────────────────────────────────────────────────
const FILTER_DEFS: { label: string; match: (pkg: TravelPackage) => boolean }[] = [
  { label: 'All',           match: () => true },
  { label: 'Honeymoon',     match: (p) => p.tag.toLowerCase().includes('honeymoon') },
  { label: 'Europe',        match: (p) =>
      p.destination.includes('France')       ||
      p.destination.includes('Switzerland')  ||
      p.destination.includes('Greece')       ||
      p.tag.toLowerCase().includes('alpine') ||
      p.tag.toLowerCase().includes('europe')
  },
  { label: 'Bali',          match: (p) => p.destination.toLowerCase().includes('bali') },
  { label: 'Luxury Escape', match: (p) => p.tag.toLowerCase().includes('luxury') },
];

// ── Price parser ──────────────────────────────────────────────────────────────
function parsePrice(raw: string): { amount: string; suffix: string } {
  const stripped = raw.replace(/^starting\s+from\s*/i, '').replace(/^from\s*/i, '').trim();
  const match = stripped.match(/^(.*?)\s*(\/pp|per\s*person|\/pax|\/\s*person)?$/i);
  return {
    amount: match?.[1]?.trim() || stripped,
    suffix: '/ Person',
  };
}

export const PackagesSection: React.FC<PackagesSectionProps> = ({
  data = POPULAR_PACKAGES,
  onEnquirePackage,
  onViewPackageDetails,
  customBadge,
  customTitle,
  customSubtitle,
}) => {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const carouselRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!carouselRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = carouselRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    const el = carouselRef.current;
    if (el) {
      el.addEventListener('scroll', checkScroll, { passive: true });
      window.addEventListener('resize', checkScroll);
      return () => {
        el.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      };
    }
  }, [activeFilter, data]);

  const scrollLeft = () => {
    if (!carouselRef.current) return;
    const card = carouselRef.current.firstElementChild as HTMLElement;
    const scrollAmount = card ? card.offsetWidth + 16 : 380;
    carouselRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  };

  const scrollRight = () => {
    if (!carouselRef.current) return;
    const card = carouselRef.current.firstElementChild as HTMLElement;
    const scrollAmount = card ? card.offsetWidth + 16 : 380;
    carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  const filtersWithCounts = FILTER_DEFS.map((f) => ({
    ...f,
    count: data.filter(f.match).length,
  }));

  const filteredPackages = data.filter(
    FILTER_DEFS.find((f) => f.label === activeFilter)?.match ?? (() => true),
  );

  return (
    <section
      id="packages"
      className="py-8 sm:py-10 lg:py-12 bg-transparent text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-white/10 relative transition-colors duration-300"
    >
      {/* Subtle ambient lighting with website tone */}
      <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-neutral-100/50 dark:bg-[#E37500]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="section-container relative z-10">

        {/* ── Section Heading (Left-aligned) ────────────────── */}
        <div className="text-left space-y-2 mb-5 flex flex-col items-start">
          {customTitle ? (
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] xl:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white lg:whitespace-nowrap">
              {customTitle}
            </h2>
          ) : (
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] xl:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white lg:whitespace-nowrap">
              Curated journeys{' '}
              <span className="italic font-serif text-[#E37500] font-normal">
                ready to personalise
              </span>
            </h2>
          )}

          <p className="text-neutral-600 dark:text-neutral-300 text-xs sm:text-sm lg:text-base leading-relaxed font-normal max-w-4xl">
            {customSubtitle || 'Proven itineraries designed for discerning travellers — tailor every stay, date, and experience.'}
          </p>
        </div>

        {/* ── Category Filters & Right-Hand Pill Controls ────────────────────────────────────────────── */}
        <div className="flex flex-row items-center justify-between gap-2 sm:gap-3 mb-4 w-full">
          <div className="min-w-0 flex-1 flex justify-start overflow-x-auto no-scrollbar py-0.5">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white dark:bg-[#0E0E0E] border border-neutral-200 dark:border-white/10 shadow-xs backdrop-blur-md shrink-0">
              {filtersWithCounts.map((f) => {
                const isActive = activeFilter === f.label;
                return (
                  <button
                    key={f.label}
                    onClick={() => setActiveFilter(f.label)}
                    disabled={f.count === 0}
                    aria-pressed={isActive}
                    className={`
                      relative flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full text-[11px] font-bold
                      transition-all duration-200 whitespace-nowrap shrink-0
                      disabled:opacity-35 disabled:cursor-not-allowed
                      ${isActive
                        ? 'bg-[#E37500] text-white shadow-sm shadow-[#E37500]/25'
                        : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
                      }
                    `}
                  >
                    <span>{f.label}</span>
                    {f.label !== 'All' && (
                      <span
                        className={`
                          inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-extrabold
                          transition-colors duration-200
                          ${isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-black/5 dark:bg-white/10 text-neutral-600 dark:text-neutral-300'
                          }
                        `}
                      >
                        {f.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Caret Navigation & View All link - always right of category filters */}
          <div className="shrink-0 flex items-center justify-end">
            <CarouselControlPill
              onPrev={scrollLeft}
              onNext={scrollRight}
              canPrev={canScrollLeft}
              canNext={canScrollRight}
              prevLabel="Previous package"
              nextLabel="Next package"
              viewAllLink="/packages"
              viewAllText="VIEW ALL"
            />
          </div>
        </div>

        {/* ── Pure Caret Carousel of Packages with side floating carets ────────────────────────────── */}
        {filteredPackages.length > 0 ? (
          <div className="relative group/carousel">
            <button
              onClick={scrollLeft}
              disabled={!canScrollLeft}
              className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border border-neutral-200 dark:border-white/20 shadow-md text-neutral-900 dark:text-white items-center justify-center hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all disabled:opacity-0 disabled:pointer-events-none active:scale-90 cursor-pointer"
              aria-label="Previous package"
            >
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
            </button>
            <button
              onClick={scrollRight}
              disabled={!canScrollRight}
              className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border border-neutral-200 dark:border-white/20 shadow-md text-neutral-900 dark:text-white items-center justify-center hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all disabled:opacity-0 disabled:pointer-events-none active:scale-90 cursor-pointer"
              aria-label="Next package"
            >
              <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
            </button>

            <div
              ref={carouselRef}
              className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory scroll-smooth no-scrollbar items-stretch touch-carousel"
            >
            {filteredPackages.map((pkg) => {
              const { amount, suffix } = parsePrice(pkg.startingPrice);
              return (
                <div
                  key={pkg.id}
                  className="rounded-2xl backdrop-blur-xl bg-white border border-neutral-200 hover:border-[#E37500]/60 transition-all duration-300 overflow-hidden flex flex-col justify-between group shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:-translate-y-0.5 relative shrink-0 w-[75vw] xs:w-[255px] sm:w-[275px] lg:w-[295px] snap-start"
                >
                  <div className="flex flex-col flex-1">
                    {/* Image & Badges */}
                    <div className="relative h-40 sm:h-44 lg:h-48 overflow-hidden w-full shrink-0 bg-neutral-100">
                      <GlassImage
                        src={pkg.image}
                        alt={pkg.title}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-95"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

                      <div className="absolute bottom-2 left-2.5 flex items-center gap-1.5 text-[10.5px] text-white font-medium z-10">
                        <Plane className="w-3.5 h-3.5 text-[#E37500] -rotate-45" />
                        <span className="truncate max-w-[215px]">{pkg.destination}</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                      <div className="space-y-1.5">
                        <h3 className="font-serif text-base sm:text-[17px] font-bold text-neutral-900 group-hover:text-[#E37500] transition-colors leading-tight line-clamp-1">
                          {pkg.title}
                        </h3>
                        <div className="flex items-center gap-1.5 text-[10.5px] text-[#E37500] font-semibold">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{pkg.duration}</span>
                        </div>
                        <p className="text-xs text-neutral-500 font-normal line-clamp-2 leading-relaxed">
                          {pkg.subtitle}
                        </p>
                      </div>

                      {/* Features Bullet List */}
                      <div className="space-y-1 pt-2 border-t border-neutral-200 flex flex-col justify-center">
                        {pkg.features.slice(0, 2).map((feat, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 text-[10.5px] text-neutral-800">
                            <Check className="w-3 h-3 text-[#E37500] stroke-[3] shrink-0" />
                            <span className="truncate font-medium">{feat}</span>
                          </div>
                        ))}
                      </div>

                      {/* Pricing Tag */}
                      <div className="pt-1">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-base sm:text-lg font-bold font-sans text-neutral-900 tracking-normal tabular-nums price-tag">
                            {amount}
                          </span>
                          <span className="text-[10.5px] text-neutral-500 font-sans">
                            {suffix}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ── CTA Buttons with #E37500 ───────────────────────────── */}
                  <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-2 border-t border-neutral-200 flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onViewPackageDetails(pkg)}
                      className="flex-1 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200/70 text-neutral-900 text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all border border-neutral-200 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#E37500]" />
                      <span>View</span>
                    </button>

                    <button
                      onClick={() => onEnquirePackage(pkg)}
                      className="flex-1 py-1.5 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white font-bold text-[10px] uppercase tracking-wider flex items-center justify-center gap-1 transition-all shadow-xs active:scale-95 cursor-pointer"
                    >
                      <span>Enquire</span>
                      <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        ) : (
          /* ── Empty state ──────────────────────────────────────────────── */
          <div className="flex flex-col items-center justify-center py-20 gap-5 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#0E0E0E] flex items-center justify-center border border-neutral-200 dark:border-white/10 shadow-xs">
              <PackageOpen className="w-7 h-7 text-[#E37500]" />
            </div>
            <div className="space-y-1">
              <p className="text-neutral-900 dark:text-white font-semibold text-sm">No packages in this category yet</p>
              <p className="text-neutral-500 dark:text-neutral-400 text-xs">Try a different filter or browse all packages below.</p>
            </div>
            <button
              onClick={() => setActiveFilter('All')}
              className="px-5 py-2.5 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-[#E37500]/25 active:scale-95"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Compact Bottom Banner to Explore All Packages */}
        <div className="mt-5 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl bg-neutral-50 dark:bg-[#0B0B0B] border border-neutral-200 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
          <div className="space-y-0.5 text-left">
            <h4 className="font-serif text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
              Want a fully customized multi-city itinerary?
            </h4>
            <p className="text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-400 leading-snug">
              Browse all curated holiday packages with day-by-day highlights, inclusions, and bespoke personalization.
            </p>
          </div>
          <button
            onClick={() => navigate('/packages')}
            className="px-4 py-2 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm shadow-[#E37500]/25 hover:scale-105 active:scale-95 shrink-0"
          >
            <span>Explore All Packages</span>
            <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </section>
  );
};
