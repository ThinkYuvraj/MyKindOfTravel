import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DESTINATIONS } from '../data/travelData';
import { DestinationItem } from '../types';
import { ArrowUpRight, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { GlassImage } from './GlassImage';
import { CarouselControlPill } from './CarouselControlPill';

interface DestinationsSectionProps {
  data?: DestinationItem[];
  onSelectDestination: (dest: DestinationItem) => void;
  onEnquireDestination: (destName: string) => void;
  customBadge?: string;
  customTitle?: string;
  customSubtitle?: string;
}

const DESTINATION_META: Record<string, { code: string; flightTime: string }> = {
  'bali': { code: 'DPS', flightTime: '8h 45m · 1-Stop' },
  'paris': { code: 'CDG', flightTime: '9h 15m · Direct' },
  'switzerland': { code: 'ZRH', flightTime: '8h 30m · Direct' },
  'santorini': { code: 'JTR', flightTime: '10h 30m · 1-Stop' },
  'maldives': { code: 'MLE', flightTime: '2h 45m · Direct' },
  'amalfi': { code: 'NAP', flightTime: '9h 40m · 1-Stop' },
  'kyoto': { code: 'HND', flightTime: '8h 20m · Direct' },
  'cappadocia': { code: 'NAV', flightTime: '8h 15m · 1-Stop' },
  'prague': { code: 'PRG', flightTime: '9h 50m · 1-Stop' },
};

const matchesRegion = (dest: DestinationItem, region: string) => {
  if (region === 'All') return true;
  const regLower = (dest.region || '').toLowerCase();
  const idLower = (dest.id || '').toLowerCase();
  const nameLower = (dest.name || '').toLowerCase();

  if (region === 'Europe') {
    return (
      regLower.includes('europe') ||
      ['paris', 'switzerland', 'amalfi', 'santorini', 'prague', 'cappadocia'].includes(idLower)
    );
  }
  if (region === 'Southeast Asia') {
    return (
      regLower.includes('indonesia') ||
      regLower.includes('south-east') ||
      regLower.includes('southeast') ||
      ['bali'].includes(idLower)
    );
  }
  if (region === 'Islands & Beaches') {
    return (
      ['bali', 'maldives', 'santorini', 'amalfi'].includes(idLower) ||
      regLower.includes('ocean') ||
      regLower.includes('sea') ||
      nameLower.includes('maldives') ||
      nameLower.includes('bali') ||
      nameLower.includes('santorini')
    );
  }
  if (region === 'East Asia') {
    return (
      regLower.includes('east asia') ||
      ['kyoto'].includes(idLower) ||
      nameLower.includes('japan') ||
      nameLower.includes('kyoto') ||
      nameLower.includes('tokyo')
    );
  }
  return true;
};

const REGION_FILTERS = [
  'All',
  'Europe',
  'Southeast Asia',
  'Islands & Beaches',
  'East Asia',
];

export const DestinationsSection: React.FC<DestinationsSectionProps> = ({
  data = DESTINATIONS,
  onSelectDestination,
  onEnquireDestination,
  customBadge,
  customTitle,
  customSubtitle,
}) => {
  const navigate = useNavigate();
  const [selectedRegion, setSelectedRegion] = useState('All');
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
  }, [selectedRegion, data]);

  const scrollLeft = () => {
    if (!carouselRef.current) return;
    const card = carouselRef.current.firstElementChild as HTMLElement;
    const scrollAmount = card ? card.offsetWidth + 16 : 360;
    carouselRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  };

  const scrollRight = () => {
    if (!carouselRef.current) return;
    const card = carouselRef.current.firstElementChild as HTMLElement;
    const scrollAmount = card ? card.offsetWidth + 16 : 360;
    carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  const filtersWithCounts = useMemo(() => {
    return REGION_FILTERS.map((region) => {
      const count = data.filter((dest) => matchesRegion(dest, region)).length;
      return { label: region, count };
    });
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter((dest) => matchesRegion(dest, selectedRegion));
  }, [data, selectedRegion]);

  return (
    <section id="destinations" className="py-8 sm:py-10 lg:py-12 bg-transparent text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-white/10 relative transition-colors duration-300">
      {/* Subtle ambient lighting with website tone */}
      <div className="absolute top-1/4 left-1/3 w-80 h-80 bg-neutral-100/50 dark:bg-[#E37500]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="section-container relative z-10">
        {/* Section Heading - Left-aligned */}
        <div className="text-left space-y-2 mb-5 flex flex-col items-start">
          {customTitle ? (
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white lg:whitespace-nowrap">
              {customTitle}
            </h2>
          ) : (
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white lg:whitespace-nowrap">
              Our Picked <span className="italic font-serif text-[#E37500] font-normal">Locations</span>
            </h2>
          )}

          <p className="text-neutral-600 dark:text-neutral-300 text-sm sm:text-base lg:text-lg leading-relaxed font-normal max-w-4xl">
            {customSubtitle || 'Explore world-renowned wonders, secret terraced hills, private island villas, and bucket-list cultural expeditions.'}
          </p>
        </div>

        {/* ── Category Filters and Caret Navigation ───────────────────────── */}
        <div className="flex flex-row items-center justify-between gap-2 sm:gap-3 mb-4 w-full">
          {/* Continuous category capsule pill container */}
          <div className="min-w-0 flex-1 flex justify-start overflow-x-auto no-scrollbar py-0.5">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white dark:bg-[#0E0E0E] border border-neutral-200 dark:border-white/10 shadow-xs backdrop-blur-md shrink-0">
              {filtersWithCounts.map((f) => {
                const isActive = selectedRegion === f.label;
                return (
                  <button
                    key={f.label}
                    onClick={() => setSelectedRegion(f.label)}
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
              prevLabel="Previous destination"
              nextLabel="Next destination"
              viewAllLink="/destinations"
              viewAllText="VIEW ALL"
            />
          </div>
        </div>

        {/* Pure Caret Carousel of Destinations with side floating carets on tablet/desktop */}
        <div className="relative group/carousel">
          <button
            onClick={scrollLeft}
            disabled={!canScrollLeft}
            className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border border-neutral-200 dark:border-white/20 shadow-md text-neutral-900 dark:text-white items-center justify-center hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all disabled:opacity-0 disabled:pointer-events-none active:scale-90 cursor-pointer"
            aria-label="Previous destination"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>
          <button
            onClick={scrollRight}
            disabled={!canScrollRight}
            className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border border-neutral-200 dark:border-white/20 shadow-md text-neutral-900 dark:text-white items-center justify-center hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all disabled:opacity-0 disabled:pointer-events-none active:scale-90 cursor-pointer"
            aria-label="Next destination"
          >
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>

          <div
            ref={carouselRef}
            className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory scroll-smooth no-scrollbar items-stretch touch-carousel"
          >
          {filteredData.map((dest) => {
            const meta = DESTINATION_META[dest.id] || { code: 'Direct', flightTime: 'Curated Flight Route' };

            return (
              <div
                key={dest.id}
                className="group rounded-2xl overflow-hidden backdrop-blur-xl bg-white border border-neutral-200 hover:border-[#E37500]/60 transition-all duration-300 flex flex-col justify-between shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:-translate-y-0.5 relative shrink-0 w-[75vw] xs:w-[255px] sm:w-[275px] lg:w-[295px] snap-start"
              >
                <div className="flex flex-col flex-1">
                  {/* Image */}
                  <div className="relative h-40 sm:h-44 lg:h-48 overflow-hidden w-full shrink-0 bg-neutral-100">
                    <GlassImage
                      src={dest.image}
                      alt={dest.name}
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-95"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Card Body: Heading on top, pills directly below heading */}
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                    <div className="space-y-2">
                      {/* Destination Heading */}
                      <div className="min-h-[1.75rem] flex items-center">
                        <h3 className="font-serif text-base sm:text-[17px] font-bold text-neutral-900 group-hover:text-[#E37500] transition-colors leading-tight line-clamp-1">
                          {dest.name}
                        </h3>
                      </div>

                      {/* Pills below heading inside card */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-700 text-[10px] font-medium">
                          <Clock className="w-3 h-3 text-[#E37500] shrink-0" />
                          <span className="truncate max-w-[115px]">{meta.flightTime}</span>
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E37500] text-white text-[10px] font-bold shadow-xs whitespace-nowrap">
                          {dest.priceNote.replace('Starting from ', 'From ')}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-neutral-600 text-xs leading-relaxed line-clamp-2">
                        {dest.description}
                      </p>
                    </div>

                    {/* Highlights List */}
                    <div className="space-y-1 pt-2 border-t border-neutral-200 flex flex-col justify-center">
                      <ul className="space-y-1 text-[10.5px] text-neutral-600">
                        {(dest.highlights || []).slice(0, 2).map((hl, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#E37500] shrink-0" />
                            <span className="truncate">{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-2 flex items-center justify-between gap-2 border-t border-neutral-200 shrink-0">
                  <button
                    onClick={() => onSelectDestination(dest)}
                    className="text-[11px] font-semibold text-neutral-600 hover:text-[#E37500] flex items-center gap-1 group/btn transition-colors cursor-pointer"
                  >
                    <span>Itinerary</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform text-[#E37500]" />
                  </button>

                  <button
                    onClick={() => onEnquireDestination(dest.name)}
                    className="px-3.5 py-1.5 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white text-[10px] font-bold uppercase tracking-wider transition-all shadow-xs hover:scale-105 active:scale-95 shrink-0 cursor-pointer"
                  >
                    Enquire
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        </div>

        {/* Compact Bottom Banner to Explore All Destinations */}
        <div className="mt-5 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl bg-neutral-50 dark:bg-[#0B0B0B] border border-neutral-200 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
          <div className="space-y-0.5 text-left">
            <h4 className="font-serif text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
              Looking for a custom multi-country blueprint?
            </h4>
            <p className="text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-400 leading-snug">
              Explore our full portfolio of worldwide destinations with flight times, pricing, and signature inclusions.
            </p>
          </div>
          <button
            onClick={() => navigate('/destinations')}
            className="px-4 py-2 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm shadow-[#E37500]/25 hover:scale-105 active:scale-95 shrink-0"
          >
            <span>Explore All Destinations</span>
            <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </section>
  );
};

