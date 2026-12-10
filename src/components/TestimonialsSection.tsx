import React, { useState, useRef, useEffect } from 'react';
import { TESTIMONIALS } from '../data/travelData';
import { TestimonialItem } from '../types';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { GlassImage } from './GlassImage';
import { CarouselControlPill } from './CarouselControlPill';

interface TestimonialsSectionProps {
  testimonials?: TestimonialItem[];
  customBadge?: string;
  customTitle?: string;
  customSubtitle?: string;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  testimonials,
  customBadge,
  customTitle,
  customSubtitle,
}) => {
  const activeReviews = testimonials && testimonials.length > 0 ? testimonials : TESTIMONIALS;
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
  }, [activeReviews]);

  const scrollLeft = () => {
    if (!carouselRef.current) return;
    const card = carouselRef.current.firstElementChild as HTMLElement;
    const scrollAmount = card ? card.offsetWidth + 16 : 310;
    carouselRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
  };

  const scrollRight = () => {
    if (!carouselRef.current) return;
    const card = carouselRef.current.firstElementChild as HTMLElement;
    const scrollAmount = card ? card.offsetWidth + 16 : 310;
    carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  return (
    <section id="stories" className="py-7 sm:py-9 lg:py-10 bg-white dark:bg-black text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-white/10 relative transition-colors duration-300">
      <div className="section-container">
        {/* Heading & Caret Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between text-left gap-3 mb-4">
          <div className="max-w-4xl space-y-1.5 flex flex-col items-start">
            {customTitle ? (
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
                {customTitle}
              </h2>
            ) : (
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Trips that <span className="italic font-serif text-[#E37500] font-normal">changed everything</span>
              </h2>
            )}

            <p className="text-neutral-600 dark:text-neutral-300 text-xs sm:text-sm lg:text-base leading-relaxed font-normal max-w-3xl">
              {customSubtitle || 'Honest feedback from couples, corporate leaders, and families who trusted us with their milestones.'}
            </p>
          </div>

          {/* Caret Controls & Link to All Stories */}
          <div className="flex items-center justify-start lg:justify-end shrink-0">
            <CarouselControlPill
              onPrev={scrollLeft}
              onNext={scrollRight}
              canPrev={canScrollLeft}
              canNext={canScrollRight}
              prevLabel="Previous story"
              nextLabel="Next story"
              viewAllLink="/stories"
              viewAllText="VIEW ALL"
            />
          </div>
        </div>

        {/* Stories Carousel with floating side carets */}
        <div className="relative group/carousel">
          <button
            onClick={scrollLeft}
            disabled={!canScrollLeft}
            className="hidden sm:flex absolute -left-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border border-neutral-200 dark:border-white/20 shadow-md text-neutral-900 dark:text-white items-center justify-center hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all disabled:opacity-0 disabled:pointer-events-none active:scale-90 cursor-pointer"
            aria-label="Previous story"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>
          <button
            onClick={scrollRight}
            disabled={!canScrollRight}
            className="hidden sm:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md border border-neutral-200 dark:border-white/20 shadow-md text-neutral-900 dark:text-white items-center justify-center hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all disabled:opacity-0 disabled:pointer-events-none active:scale-90 cursor-pointer"
            aria-label="Next story"
          >
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>

          <div
            ref={carouselRef}
            className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-3 pt-1 snap-x snap-mandatory scroll-smooth no-scrollbar items-stretch touch-carousel"
          >
            {activeReviews.map((review) => (
              <div
                key={review.id}
                className="p-3.5 sm:p-4 rounded-2xl bg-white border border-neutral-200 hover:border-[#E37500]/60 transition-all duration-300 flex flex-col justify-between shadow-[0_3px_12px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 relative group shrink-0 w-[75vw] xs:w-[255px] sm:w-[275px] lg:w-[295px] gap-2.5 snap-start"
              >
                <div className="space-y-2">
                  {/* 5 Stars in vibrant #E37500 */}
                  <div className="flex items-center gap-0.5 text-[#E37500]">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#E37500] text-[#E37500]" />
                    ))}
                  </div>

                  {/* Quote */}
                  <p className="text-neutral-700 text-xs sm:text-[13px] leading-relaxed font-normal italic line-clamp-4">
                    "{review.quote}"
                  </p>
                </div>

                {/* Author & Avatar */}
                <div className="pt-2.5 border-t border-neutral-200 flex items-center gap-2.5">
                  {review.avatar ? (
                    <GlassImage
                      src={review.avatar}
                      alt={review.author}
                      containerClassName="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-neutral-200 shadow-xs"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#E37500]/15 text-[#E37500] font-serif font-bold text-xs flex items-center justify-center border border-[#E37500]/30 shrink-0">
                      {review.initial}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4 className="font-serif font-bold text-neutral-900 text-xs sm:text-sm truncate">
                      {review.author}
                    </h4>
                    <p className="text-[10.5px] text-[#E37500] font-semibold truncate">
                      {review.tripInfo}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
