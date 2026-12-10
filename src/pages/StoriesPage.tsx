import React, { useState } from 'react';
import { TestimonialItem } from '../types';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { FloatingWhatsApp } from '../components/FloatingWhatsApp';
import { BackToTop } from '../components/BackToTop';
import { WishlistModal } from '../components/WishlistModal';
import { EnquiryModal } from '../components/EnquiryModal';
import { useCms } from '../context/CmsContext';
import { useScrollPagination } from '../utils/useScrollPagination';
import { ScrollPaginationFooter } from '../components/ScrollPaginationFooter';
import { Star, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function StoriesPage() {
  const navigate = useNavigate();
  const { testimonials, cmsData } = useCms();
  const customTitle = cmsData.sectionHeaders?.testimonials?.title?.trim();
  const customSubtitle = cmsData.sectionHeaders?.testimonials?.subtitle?.trim();
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquiryTripType, setEnquiryTripType] = useState('');

  // Progressive Scroll-based Pagination
  const {
    visibleItems: visibleStories,
    displayedCount,
    totalCount,
    hasMore,
    isLoadingMore,
    loadMore,
    sentinelRef,
  } = useScrollPagination<TestimonialItem>({
    items: testimonials,
    pageSize: 4,
    initialPageSize: 4,
  });

  return (
    <div className="min-h-screen bg-white dark:bg-black text-neutral-900 dark:text-white flex flex-col font-sans transition-colors duration-300">
      <Navbar
        onPlanTrip={() => setIsEnquiryOpen(true)}
        onSelectDestination={() => navigate('/destinations')}
      />

      <main className="flex-1 pt-24 sm:pt-28 pb-16">
        <div className="section-container space-y-6 sm:space-y-8">
          
          {/* Header - Left-aligned matching Homepage config */}
          <div className="max-w-4xl space-y-2 text-left flex flex-col items-start">
            {customTitle ? (
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white">
                {customTitle}
              </h1>
            ) : (
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Trips that <span className="italic font-serif text-[#E37500] font-normal">changed everything</span>
              </h1>
            )}
            <p className="text-xs sm:text-sm lg:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed font-normal max-w-3xl">
              {customSubtitle || 'Honest feedback from couples, corporate leaders, and families who trusted us with their milestones.'}
            </p>
          </div>

          {/* Stories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
            {visibleStories.map((review) => (
              <div
                key={review.id}
                className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0B0B0B] border border-neutral-200 dark:border-white/10 hover:border-[#E37500]/60 dark:hover:border-[#E37500]/60 shadow-[0_3px_12px_rgba(0,0,0,0.04)] flex flex-col justify-between space-y-3 relative group hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="space-y-2 flex-1 flex flex-col">
                  {/* Stars */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-[#E37500]">
                      {Array.from({ length: review.rating || 5 }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-[#E37500] text-[#E37500]" />
                      ))}
                    </div>
                    <span className="text-[10px] font-bold text-[#E37500] px-2 py-0.5 rounded-full bg-[#E37500]/10 border border-[#E37500]/20 shrink-0">
                      Verified
                    </span>
                  </div>

                  {/* Quote matching TestimonialsSection */}
                  <blockquote className="text-xs sm:text-[13px] leading-relaxed text-neutral-700 dark:text-neutral-300 font-normal italic line-clamp-4">
                    "{review.quote}"
                  </blockquote>
                </div>

                {/* Author Info matching TestimonialsSection */}
                <div className="pt-2.5 border-t border-neutral-200 dark:border-white/10 flex items-center gap-2.5">
                  {review.avatar ? (
                    <img
                      src={review.avatar}
                      alt={review.author}
                      className="w-8 h-8 rounded-full object-cover border border-neutral-200 dark:border-white/20 shrink-0 shadow-xs"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#E37500]/15 text-[#E37500] font-serif font-bold text-xs flex items-center justify-center border border-[#E37500]/30 shrink-0">
                      {review.initial || review.author[0]}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4 className="font-serif font-bold text-xs sm:text-sm text-neutral-900 dark:text-white truncate">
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

          {/* Progressive Scroll Pagination Footer */}
          <ScrollPaginationFooter
            displayedCount={displayedCount}
            totalCount={totalCount}
            hasMore={hasMore}
            isLoadingMore={isLoadingMore}
            onLoadMore={loadMore}
            sentinelRef={sentinelRef}
            itemNoun="stories"
            onPlanCustom={() => setIsEnquiryOpen(true)}
          />

          {/* Bottom Banner */}
          <div className="px-5 py-4 sm:px-6 sm:py-5 rounded-2xl bg-neutral-900 dark:bg-[#0A0A0A] border border-neutral-800 dark:border-white/15 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
            <div className="space-y-1 max-w-xl text-center md:text-left">
              <h3 className="font-serif text-lg sm:text-xl font-bold">
                Ready to create your own unforgettable story?
              </h3>
              <p className="text-xs text-neutral-400 leading-snug">
                Connect directly with your private concierge to build an itinerary tailored to your rhythm and milestones.
              </p>
            </div>

            <button
              onClick={() => setIsEnquiryOpen(true)}
              className="px-5 py-2.5 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-[#E37500]/30 transition-all shrink-0 active:scale-95"
            >
              <span>Design Your Trip</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>

        </div>
      </main>

      <EnquiryModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        initialTripType={enquiryTripType}
        companyInfo={cmsData.companyInfo}
      />

      <WishlistModal />

      <Footer
        onNavigate={(path) => {
          if (path === 'destinations') navigate('/destinations');
          else if (path === 'packages') navigate('/packages');
          else if (path === 'contact') setIsEnquiryOpen(true);
          else navigate(`/#${path}`);
        }}
        onSelectDestination={() => setIsEnquiryOpen(true)}
        onSelectTripType={(type) => {
          setEnquiryTripType(type);
          setIsEnquiryOpen(true);
        }}
        onPlanTrip={() => setIsEnquiryOpen(true)}
      />

      <FloatingWhatsApp />
      <BackToTop />
    </div>
  );
}
