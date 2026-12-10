import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { EXPERIENCE_PILLARS } from '../data/travelData';
import { ExperiencePillar } from '../types';
import { ArrowRight, Check, ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { CarouselControlPill } from './CarouselControlPill';

interface ExperiencesSectionProps {
  pillars?: ExperiencePillar[];
  customBadge?: string;
  customTitle?: string;
  customSubtitle?: string;
  onPlanTripType: (tripType: string) => void;
}

export const ExperiencesSection: React.FC<ExperiencesSectionProps> = ({
  pillars,
  customBadge,
  customTitle,
  customSubtitle,
  onPlanTripType,
}) => {
  const navigate = useNavigate();
  const activePillars = pillars && pillars.length > 0 ? pillars : EXPERIENCE_PILLARS;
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
  }, [activePillars]);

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
    <section id="experiences" className="py-8 sm:py-10 lg:py-12 bg-transparent text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-white/10 relative transition-colors duration-300">
      <div className="section-container">
        {/* Section Heading (Left-aligned) & Caret Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between text-left gap-3 mb-4">
          <div className="space-y-2 flex flex-col items-start">
            {customTitle ? (
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white lg:whitespace-nowrap">
                {customTitle}
              </h2>
            ) : (
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white lg:whitespace-nowrap">
                Every kind of <span className="italic font-serif text-[#E37500] font-normal">extraordinary</span>
              </h2>
            )}

            <p className="text-neutral-600 dark:text-neutral-300 text-xs sm:text-sm lg:text-base leading-relaxed font-normal max-w-3xl">
              {customSubtitle || 'Tailored journeys for personal celebrations, cultural quests, executive retreats, and luxury getaways.'}
            </p>
          </div>

          {/* Caret Controls & Link to All Experiences */}
          <div className="flex items-center justify-start lg:justify-end shrink-0">
            <CarouselControlPill
              onPrev={scrollLeft}
              onNext={scrollRight}
              canPrev={canScrollLeft}
              canNext={canScrollRight}
              prevLabel="Previous experience"
              nextLabel="Next experience"
              viewAllLink="/experiences"
              viewAllText="VIEW ALL"
            />
          </div>
        </div>

        {/* Pure Caret Carousel of Experiences with Floating Side Carets on tablet/desktop */}
        <div className="relative group/carousel">
          <button
            onClick={scrollLeft}
            disabled={!canScrollLeft}
            className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border border-neutral-200 dark:border-white/20 shadow-md text-neutral-900 dark:text-white items-center justify-center hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all disabled:opacity-0 disabled:pointer-events-none active:scale-90 cursor-pointer"
            aria-label="Previous experience"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>
          <button
            onClick={scrollRight}
            disabled={!canScrollRight}
            className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border border-neutral-200 dark:border-white/20 shadow-md text-neutral-900 dark:text-white items-center justify-center hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all disabled:opacity-0 disabled:pointer-events-none active:scale-90 cursor-pointer"
            aria-label="Next experience"
          >
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>

          <div
            ref={carouselRef}
            className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory scroll-smooth no-scrollbar items-stretch touch-carousel"
          >
          {activePillars.map((exp) => (
            <div
              key={exp.number}
              className="rounded-2xl backdrop-blur-xl bg-white border border-neutral-200 hover:border-[#E37500]/60 overflow-hidden flex flex-col justify-between group transition-all duration-300 shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:-translate-y-0.5 relative shrink-0 w-[75vw] xs:w-[255px] sm:w-[275px] lg:w-[295px] snap-start"
            >
              {/* Pillar Image Header */}
              {exp.image && (
                <div className="relative w-full h-40 sm:h-44 lg:h-48 overflow-hidden border-b border-neutral-200 shrink-0">
                  <img
                    src={exp.image}
                    alt={exp.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                </div>
              )}

              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 relative z-10">
                <div className="space-y-1.5">
                  <h3 className="font-serif text-base sm:text-[17px] font-bold text-neutral-900 group-hover:text-[#E37500] transition-colors leading-tight line-clamp-1">
                    {exp.title}
                  </h3>

                  <p className="text-neutral-600 text-xs leading-relaxed font-normal line-clamp-2">
                    {exp.description}
                  </p>

                  {/* Micro Highlights */}
                  <div className="flex flex-col justify-center pt-2 space-y-1 border-t border-neutral-200">
                    {exp.highlights.slice(0, 2).map((item, idx) => (
                      <div key={idx} className="flex items-center gap-1.5 text-[10.5px] text-neutral-700">
                        <Check className="w-3 h-3 text-[#E37500] shrink-0" />
                        <span className="truncate font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Link with #E37500 */}
                <div className="pt-2 border-t border-neutral-100 relative z-10">
                  <button
                    onClick={() => onPlanTripType(exp.typeKey)}
                    className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#E37500] hover:text-[#C66500] transition-colors group/link cursor-pointer"
                  >
                    <span>{exp.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[2.5] group-hover/link:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          </div>
        </div>

        {/* Compact Bottom Banner to Explore All Experiences */}
        <div className="mt-5 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl bg-neutral-50 dark:bg-[#0B0B0B] border border-neutral-200 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
          <div className="space-y-0.5 text-left">
            <h4 className="font-serif text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
              Curious about our complete range of holiday styles?
            </h4>
            <p className="text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-400 leading-snug">
              Explore all pillars — from panoramic alpine rail and luxury villas to private culinary masterclasses.
            </p>
          </div>
          <button
            onClick={() => navigate('/experiences')}
            className="px-4 py-2 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm shadow-[#E37500]/25 hover:scale-105 active:scale-95 shrink-0"
          >
            <span>Explore All Experiences</span>
            <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </section>
  );
};
