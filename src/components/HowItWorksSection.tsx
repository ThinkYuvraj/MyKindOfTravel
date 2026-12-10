import React, { useState, useEffect, useRef, useCallback } from 'react';
import { HOW_IT_WORKS_STEPS } from '../data/travelData';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface HowItWorksSectionProps {
  onStartPlanning: () => void;
  steps?: typeof HOW_IT_WORKS_STEPS;
  customBadge?: string;
  customTitle?: string;
  customSubtitle?: string;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  onStartPlanning,
  steps,
  customBadge,
  customTitle,
  customSubtitle,
}) => {
  const activeSteps = steps && steps.length > 0 ? steps : HOW_IT_WORKS_STEPS;
  const N = activeSteps.length;

  // Tripled items array for seamless infinite sliding in both directions
  const extendedSteps = [...activeSteps, ...activeSteps, ...activeSteps];

  // Start in the middle section (index N)
  const [currentIndex, setCurrentIndex] = useState<number>(N);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(true);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [itemsPerView, setItemsPerView] = useState<number>(3);

  // Responsive items-per-view tracking (1 card on mobile, 2 on tablet, 3 on desktop)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setItemsPerView(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2);
      } else {
        setItemsPerView(Math.min(3, Math.max(1, N)));
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [N]);

  const handleNext = useCallback(() => {
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev + 1);
  }, []);

  const handlePrev = useCallback(() => {
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev - 1);
  }, []);

  // Seamless infinite repositioning when transition ends
  const handleTransitionEnd = () => {
    if (currentIndex >= 2 * N) {
      setIsTransitioning(false);
      setCurrentIndex(currentIndex - N);
    } else if (currentIndex < N) {
      setIsTransitioning(false);
      setCurrentIndex(currentIndex + N);
    }
  };

  // Re-enable transition after instantaneous repositioning
  useEffect(() => {
    if (!isTransitioning) {
      const frame = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsTransitioning(true);
        });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [isTransitioning]);

  // Auto-swipe functionality: auto-slides smoothly every 3.5s unless hovered or dragging
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      handleNext();
    }, 3500);
    return () => clearInterval(timer);
  }, [isPaused, handleNext]);

  // Touch & pointer swipe drag support
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
    }
  };

  const handleTouchEnd = () => {
    if (Math.abs(touchDeltaX.current) > 40) {
      if (touchDeltaX.current < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
    setIsPaused(false);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsPaused(true);
    setIsDragging(true);
    touchStartX.current = e.clientX;
    touchDeltaX.current = 0;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && touchStartX.current !== null) {
      touchDeltaX.current = e.clientX - touchStartX.current;
    }
  };

  const handleMouseUp = () => {
    if (isDragging) {
      if (Math.abs(touchDeltaX.current) > 50) {
        if (touchDeltaX.current < 0) {
          handleNext();
        } else {
          handlePrev();
        }
      }
      setIsDragging(false);
      touchStartX.current = null;
      touchDeltaX.current = 0;
      setIsPaused(false);
    }
  };

  // Determine current active step (0 to N-1) for indicators
  const activeDotIndex = ((currentIndex % N) + N) % N;

  const handleSelectDot = (targetIdx: number) => {
    setIsTransitioning(true);
    setCurrentIndex(N + targetIdx);
  };

  return (
    <section
      id="how-it-works"
      className="py-8 sm:py-10 lg:py-12 bg-transparent text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-white/10 relative transition-colors duration-300"
    >
      <div className="section-container relative">
        {/* Section Header (Left-aligned) */}
        <div className="mb-5 text-left">
          <div className="space-y-2 flex flex-col items-start">
            {customTitle ? (
              <h2 className="font-serif text-[22px] xs:text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white lg:whitespace-nowrap">
                {customTitle}
              </h2>
            ) : (
              <h2 className="font-serif text-[22px] xs:text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white lg:whitespace-nowrap">
                From dream to <span className="italic font-serif text-[#E37500] font-normal">departure</span>
              </h2>
            )}

            <p className="text-neutral-600 dark:text-neutral-300 text-xs sm:text-sm lg:text-base leading-relaxed font-normal max-w-3xl">
              {customSubtitle ||
                'A seamless process from your first call to your flight home — we handle every detail.'}
            </p>
          </div>
        </div>

        {/* Interactive Caret Carousel Container with Side Floating Carets on tablet/desktop */}
        <div className="relative group/carousel">
          {/* Floating Left Side Caret */}
          <button
            onClick={handlePrev}
            className="hidden sm:flex absolute -left-3 lg:-left-4 top-1/2 -translate-y-1/2 z-30 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-[#111111]/95 border border-neutral-200 dark:border-white/20 text-neutral-900 dark:text-white hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all items-center justify-center shadow-lg active:scale-90 cursor-pointer backdrop-blur-md group-hover/carousel:opacity-100 opacity-90 sm:opacity-80"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>

          {/* Floating Right Side Caret */}
          <button
            onClick={handleNext}
            className="hidden sm:flex absolute -right-3 lg:-right-4 top-1/2 -translate-y-1/2 z-30 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white dark:bg-[#111111]/95 border border-neutral-200 dark:border-white/20 text-neutral-900 dark:text-white hover:bg-[#E37500] hover:text-white hover:border-[#E37500] transition-all items-center justify-center shadow-lg active:scale-90 cursor-pointer backdrop-blur-md group-hover/carousel:opacity-100 opacity-90 sm:opacity-80"
            aria-label="Next slide"
          >
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
          </button>

          {/* Overflow Track Viewport */}
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => {
              setIsPaused(false);
              handleMouseUp();
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            className={`relative overflow-hidden py-3 select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Sliding Track with exact responsive 1-card offset translation */}
            <div
              onTransitionEnd={handleTransitionEnd}
              className={`flex ${
                isTransitioning
                  ? 'transition-transform duration-500 ease-out'
                  : 'transition-none'
              }`}
              style={{
                transform: `translateX(-${(currentIndex * 100) / itemsPerView}%)`,
              }}
            >
              {extendedSteps.map((step, index) => {
                const stepIdx = index % N;
                const isCurrentActive = stepIdx === activeDotIndex;

                return (
                  <div
                    key={`${step.step}-${index}`}
                    className={`w-full sm:w-1/2 ${N >= 3 ? 'lg:w-1/3' : ''} shrink-0 px-2 sm:px-2.5`}
                  >
                    <div
                      className={`h-full p-4 sm:p-5 rounded-2xl backdrop-blur-xl bg-white border transition-all duration-300 flex flex-col justify-start relative group ${
                        isCurrentActive
                          ? 'border-[#E37500]/70 shadow-[0_8px_24px_rgba(227,117,0,0.12)] -translate-y-0.5'
                          : 'border-neutral-200 hover:border-[#E37500]/40 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:-translate-y-0.5'
                      }`}
                    >
                      <div className="space-y-2">
                        {/* Step Number */}
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-serif text-2xl sm:text-3xl font-bold transition-colors leading-none ${
                              isCurrentActive
                                ? 'text-[#E37500]'
                                : 'text-[#E37500]/90 group-hover:text-[#E37500]'
                            }`}
                          >
                            {step.step}
                          </span>
                        </div>

                        {/* Title & Subtitle */}
                        <div>
                          <h3 className="font-serif text-base sm:text-lg font-bold text-neutral-900 group-hover:text-[#E37500] transition-colors leading-tight line-clamp-1">
                            {step.title}
                          </h3>
                          {step.subtitle && (
                            <p className="text-[10.5px] font-semibold text-neutral-500 mt-0.5 uppercase tracking-wider truncate">
                              {step.subtitle}
                            </p>
                          )}
                        </div>

                        {/* Description */}
                        <p className="text-neutral-600 text-xs sm:text-[13px] leading-relaxed font-normal line-clamp-3">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Compact Bottom CTA Banner */}
        <div className="mt-4 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl sm:rounded-2xl backdrop-blur-xl bg-white dark:bg-[#0B0B0B]/90 border border-neutral-200 dark:border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-xs">
          <div className="space-y-0.5 text-left">
            <h4 className="font-serif text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
              Ready to take the first step?
            </h4>
            <p className="text-neutral-600 dark:text-neutral-300 text-[11px] sm:text-xs font-normal leading-snug">
              A 15-minute consultation is all it takes to turn ideas into a bespoke itinerary.
            </p>
          </div>

          <button
            onClick={onStartPlanning}
            className="px-4 py-2 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white font-bold text-[10px] sm:text-[11px] uppercase tracking-wider transition-all flex items-center gap-1.5 shrink-0 shadow-sm shadow-[#E37500]/25 active:scale-95 border border-white/20 cursor-pointer"
          >
            <span>Start Planning Now</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </section>
  );
};
