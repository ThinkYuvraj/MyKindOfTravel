import React, { useRef, useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Plane,
  Compass,
  HeartHandshake,
  ShieldCheck,
  Crown,
} from 'lucide-react';
import { GlassImage } from './GlassImage';
import { VIP_PRIVILEGES, VipPrivilege } from '../data/travelData';
import { CarouselControlPill } from './CarouselControlPill';

interface VipPrivilegesSectionProps {
  customBadge?: string;
  customTitle?: string;
  customSubtitle?: string;
  privileges?: VipPrivilege[];
}

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Plane,
  Sparkles,
  Compass,
  HeartHandshake,
  ShieldCheck,
  Crown,
};

export const VipPrivilegesSection: React.FC<VipPrivilegesSectionProps> = ({
  customBadge,
  customTitle,
  customSubtitle,
  privileges = VIP_PRIVILEGES,
}) => {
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
  }, [privileges]);

  const scrollLeft = () => {
    if (!carouselRef.current) return;
    const card = carouselRef.current.firstElementChild as HTMLElement;
    const scrollAmount = card ? card.offsetWidth + 24 : 380;
    carouselRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  };

  const scrollRight = () => {
    if (!carouselRef.current) return;
    const card = carouselRef.current.firstElementChild as HTMLElement;
    const scrollAmount = card ? card.offsetWidth + 24 : 380;
    carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  return (
    <section
      id="vip-privileges"
      className="py-8 sm:py-10 lg:py-12 bg-transparent text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-white/10 relative transition-colors duration-300"
    >
      <div className="section-container">
        {/* Section Header (Left-aligned) with Caret Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between text-left gap-3 mb-4">
          <div className="space-y-2 flex flex-col items-start">
            {customTitle ? (
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white lg:whitespace-nowrap">
                {customTitle}
              </h2>
            ) : (
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white lg:whitespace-nowrap">
                Signature VIP <span className="italic font-serif text-[#E37500] font-normal">Privileges</span>
              </h2>
            )}

            <p className="text-neutral-600 dark:text-neutral-300 text-xs sm:text-sm lg:text-base leading-relaxed font-normal max-w-3xl">
              {customSubtitle || 'Exclusive perks reserved for our private clients'}
            </p>
          </div>

          {/* Caret Navigation Controls */}
          <div className="flex items-center justify-start lg:justify-end shrink-0">
            <CarouselControlPill
              onPrev={scrollLeft}
              onNext={scrollRight}
              canPrev={canScrollLeft}
              canNext={canScrollRight}
              prevLabel="Previous perk"
              nextLabel="Next perk"
            />
          </div>
        </div>

        {/* ── Caret Carousel with Side Floating Carets on tablet/desktop ── */}
        <div className="relative group/carousel">
          {/* Floating Left Side Caret */}
          <button
            onClick={scrollLeft}
            disabled={!canScrollLeft}
            className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border border-neutral-200 dark:border-white/20 shadow-md text-neutral-900 dark:text-white items-center justify-center hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all disabled:opacity-0 disabled:pointer-events-none active:scale-90 cursor-pointer"
            aria-label="Previous perk"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>

          {/* Floating Right Side Caret */}
          <button
            onClick={scrollRight}
            disabled={!canScrollRight}
            className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border border-neutral-200 dark:border-white/20 shadow-md text-neutral-900 dark:text-white items-center justify-center hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all disabled:opacity-0 disabled:pointer-events-none active:scale-90 cursor-pointer"
            aria-label="Next perk"
          >
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>

          {/* Carousel Track */}
          <div
            ref={carouselRef}
            className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory scroll-smooth no-scrollbar items-stretch touch-carousel"
          >
            {privileges.map((perk) => {
              const IconComponent = (perk.iconName && ICON_MAP[perk.iconName]) || Sparkles;

              return (
                <div
                  key={perk.id}
                  className="rounded-2xl backdrop-blur-xl bg-white border border-neutral-200 hover:border-[#E37500]/60 transition-all duration-300 overflow-hidden flex flex-col justify-between group shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:-translate-y-0.5 relative shrink-0 w-[75vw] xs:w-[255px] sm:w-[275px] lg:w-[295px] snap-start"
                >
                  {/* Top Image & Badge */}
                  <div className="relative w-full h-40 sm:h-44 lg:h-48 overflow-hidden bg-neutral-100 shrink-0">
                    <GlassImage
                      src={perk.image}
                      alt={perk.title}
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent pointer-events-none" />
                    
                    {/* Badge at top right */}
                    <div className="absolute top-2 right-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-[9px] uppercase tracking-widest text-white font-bold border border-white/20">
                        {perk.badge}
                      </span>
                    </div>

                    {/* Floating Icon at bottom left */}
                    <div className="absolute bottom-2 left-2.5">
                      <div className="w-7 h-7 rounded-lg bg-white/95 text-[#E37500] flex items-center justify-center shadow-sm border border-white/30">
                        <IconComponent className="w-4 h-4 stroke-[2.2]" />
                      </div>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <h3 className="font-serif text-base sm:text-[17px] font-bold text-neutral-900 group-hover:text-[#E37500] transition-colors leading-tight line-clamp-1">
                        {perk.title}
                      </h3>

                      {perk.highlight ? (
                        <p className="text-[10.5px] font-semibold text-[#E37500] tracking-wide truncate">
                          {perk.highlight}
                        </p>
                      ) : null}

                      <p className="text-neutral-600 text-xs leading-relaxed font-normal line-clamp-2">
                        {perk.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
