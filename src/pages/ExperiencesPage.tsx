import React, { useState, useMemo } from 'react';
import { ExperiencePillar } from '../types';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { EnquiryModal } from '../components/EnquiryModal';
import { WishlistModal } from '../components/WishlistModal';
import { FloatingWhatsApp } from '../components/FloatingWhatsApp';
import { BackToTop } from '../components/BackToTop';
import { useCms } from '../context/CmsContext';
import { useScrollPagination } from '../utils/useScrollPagination';
import { ScrollPaginationFooter } from '../components/ScrollPaginationFooter';
import { Check, ArrowRight, Compass, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ExperiencesPage() {
  const navigate = useNavigate();
  const { experiencePillars, cmsData } = useCms();
  const customTitle = cmsData.sectionHeaders?.experiences?.title?.trim();
  const customSubtitle = cmsData.sectionHeaders?.experiences?.subtitle?.trim();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquiryTripType, setEnquiryTripType] = useState('');

  const types = ['All', 'Honeymoon', 'Luxury Europe', 'Corporate', 'Family', 'Wellness', 'Rail', 'Gourmet'];

  const allExperiences = useMemo(() => {
    const additional = [
      {
        number: '07',
        title: 'Alpine Rail & Glacier Expeditions',
        subtitle: 'Panoramic mountain routes and top-of-the-world summits',
        description: 'First-class Glacier Express, Bernina Express, and Jungfraujoch cogwheel journeys carved across Swiss peaks, viaducts, and pristine alpine lakes.',
        ctaText: 'Explore rail trips',
        typeKey: 'Alpine Rail',
        image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1000&q=80',
        highlights: ['First-class panoramic glass dome seats', 'Matterhorn view chalet accommodations', 'Luggage transfer between Swiss stations', 'Private glacier guides & chocolate tasting'],
      },
      {
        number: '08',
        title: 'Michelin Dining & Private Wine Trails',
        subtitle: 'Epicurean journeys for discerning palates',
        description: 'After-hours access to Bordeaux vineyards, private Tuscan olive mills, and reserved chef’s tables facing iconic skylines in Paris and Tokyo.',
        ctaText: 'Discover gourmet',
        typeKey: 'Gourmet & Wine',
        image: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1000&q=80',
        highlights: ['Private sommelier vineyard tastings', 'Eiffel Tower private terrace dinner', 'Truffle hunting in Piedmont', 'Michelin 3-star omakase dining in Kyoto'],
      },
    ];

    const existingNumbers = new Set(experiencePillars.map((p) => p.number));
    const extraToAdd = additional.filter((a) => !existingNumbers.has(a.number));
    return [...experiencePillars, ...extraToAdd];
  }, [experiencePillars]);

  const filtersWithCounts = useMemo(() => {
    return types.map((type) => {
      let count = 0;
      if (type === 'All') {
        count = allExperiences.length;
      } else {
        count = allExperiences.filter((exp) => {
          const text = (exp.title + ' ' + exp.typeKey).toLowerCase();
          return text.includes(type.toLowerCase());
        }).length;
      }
      return { label: type, count };
    });
  }, [allExperiences]);

  const filteredExperiences = useMemo(() => {
    return allExperiences.filter((exp) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        exp.title.toLowerCase().includes(q) ||
        exp.description.toLowerCase().includes(q) ||
        exp.highlights.some((h) => h.toLowerCase().includes(q));

      let matchesType = true;
      if (selectedType !== 'All') {
        const text = (exp.title + ' ' + exp.typeKey).toLowerCase();
        matchesType = text.includes(selectedType.toLowerCase());
      }

      return matchesSearch && matchesType;
    });
  }, [allExperiences, searchQuery, selectedType]);

  // Progressive Scroll-based Pagination
  const {
    visibleItems: visibleExperiences,
    displayedCount,
    totalCount,
    hasMore,
    isLoadingMore,
    loadMore,
    sentinelRef,
  } = useScrollPagination<ExperiencePillar>({
    items: filteredExperiences,
    pageSize: 6,
    initialPageSize: 6,
    resetDeps: [searchQuery, selectedType],
  });

  const handleStartPlanning = (tripType: string) => {
    setEnquiryTripType(tripType);
    setIsEnquiryOpen(true);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-neutral-900 dark:text-white flex flex-col font-sans transition-colors duration-300">
      {/* Navbar */}
      <Navbar
        onPlanTrip={() => setIsEnquiryOpen(true)}
        onSelectDestination={() => navigate('/destinations')}
      />

      <main className="flex-1 pt-24 sm:pt-28 pb-16">
        <div className="section-container space-y-6 sm:space-y-8">
          
          {/* Header - Left-aligned matching Homepage config */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2 text-left flex flex-col items-start">
              {customTitle ? (
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white">
                  {customTitle}
                </h1>
              ) : (
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white">
                  Every kind of <span className="italic font-serif text-[#E37500] font-normal">extraordinary</span>
                </h1>
              )}
              <p className="text-xs sm:text-sm lg:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed font-normal max-w-3xl">
                {customSubtitle || 'Tailored journeys for personal celebrations, cultural quests, executive retreats, and luxury getaways.'}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => navigate('/places')}
                className="px-4 py-2 rounded-full bg-white dark:bg-[#0E0E0E] hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-900 dark:text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all border border-neutral-200 dark:border-white/10 shadow-xs"
              >
                <Compass className="w-3.5 h-3.5 text-[#E37500]" />
                <span>Explore Curated Places</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-white dark:bg-[#0E0E0E] border border-neutral-200 dark:border-white/10 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search experiences (e.g., honeymoon, villa, rail, corporate)..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#E37500]"
              />
            </div>

            {/* Filter Pills in continuous capsule */}
            <div className="flex items-center gap-1 p-1 rounded-full bg-neutral-50/80 dark:bg-[#141414] border border-neutral-200/80 dark:border-white/10 overflow-x-auto no-scrollbar shrink-0 max-w-full">
              {filtersWithCounts.map((f) => {
                const isActive = selectedType === f.label;
                return (
                  <button
                    key={f.label}
                    onClick={() => setSelectedType(f.label)}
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

          {/* Experiences Grid */}
          {filteredExperiences.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
                {visibleExperiences.map((exp) => (
                  <div
                    key={exp.number}
                    className="rounded-2xl overflow-hidden backdrop-blur-xl bg-white dark:bg-[#0B0B0B] border border-neutral-200 dark:border-white/10 hover:border-[#E37500]/60 dark:hover:border-[#E37500]/60 shadow-[0_4px_16px_rgba(0,0,0,0.05)] flex flex-col justify-between group hover:-translate-y-0.5 transition-all duration-300 relative"
                  >
                    <div className="flex flex-col flex-1">
                      {/* Pillar Image Header matching Homepage */}
                      {exp.image && (
                        <div className="relative w-full h-44 sm:h-48 overflow-hidden border-b border-neutral-200 dark:border-white/10 shrink-0">
                          <img
                            src={exp.image}
                            alt={exp.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                        </div>
                      )}

                      {/* Body matching Homepage ExperiencesSection */}
                      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                        <div className="space-y-1.5">
                          <h3 className="font-serif text-base sm:text-[17px] font-bold text-neutral-900 dark:text-white group-hover:text-[#E37500] transition-colors leading-tight line-clamp-1">
                            {exp.title}
                          </h3>
                          <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed font-normal line-clamp-2">
                            {exp.description}
                          </p>

                          {/* Micro Highlights */}
                          <div className="flex flex-col justify-center pt-2 space-y-1 border-t border-neutral-200 dark:border-white/10">
                            {exp.highlights.slice(0, 2).map((h, i) => (
                              <div key={i} className="flex items-center gap-1.5 text-[10.5px] text-neutral-700 dark:text-neutral-300">
                                <Check className="w-3 h-3 text-[#E37500] shrink-0" />
                                <span className="truncate font-medium">{h}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Action Link matching Homepage ExperiencesSection */}
                        <div className="pt-2 border-t border-neutral-100 dark:border-white/10">
                          <button
                            onClick={() => handleStartPlanning(exp.typeKey)}
                            className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#E37500] hover:text-[#C66500] transition-colors group/link cursor-pointer"
                          >
                            <span>{exp.ctaText}</span>
                            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5] group-hover/link:translate-x-1 transition-transform" />
                          </button>
                        </div>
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
                itemNoun="experiences"
                onPlanCustom={() => handleStartPlanning('Custom Experience')}
              />
            </>
          ) : (
            <div className="text-center py-20 bg-neutral-50 dark:bg-[#0B0B0B] rounded-3xl border border-neutral-200 dark:border-white/10 p-8 space-y-4">
              <Compass className="w-12 h-12 text-neutral-400 mx-auto mb-2 opacity-50" />
              <h3 className="font-serif text-xl font-bold text-neutral-900 dark:text-white">
                No matching experiences found
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 max-w-md mx-auto">
                We couldn’t find pillars matching your current query. Try resetting your search or exploring all categories.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedType('All');
                }}
                className="px-6 py-2.5 rounded-full bg-[#E37500] text-white text-xs font-bold uppercase tracking-wider shadow-sm hover:bg-[#C66500] transition-all"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Bottom Banner */}
          <div className="px-5 py-4 sm:px-6 sm:py-5 rounded-2xl bg-neutral-900 dark:bg-[#0A0A0A] border border-neutral-800 dark:border-white/15 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
            <div className="space-y-1 max-w-xl text-center md:text-left">
              <h3 className="font-serif text-lg sm:text-xl font-bold">
                Have a completely custom travel concept in mind?
              </h3>
              <p className="text-xs text-neutral-400 leading-snug">
                Our private concierge crafts unique itineraries blending multiple experiences, private aviation, and luxury villas.
              </p>
            </div>

            <button
              onClick={() => handleStartPlanning('Custom Itinerary')}
              className="px-5 py-2.5 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-md shadow-[#E37500]/30 transition-all shrink-0 active:scale-95"
            >
              <span>Design Your Blueprint</span>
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
          else if (path === 'places') navigate('/places');
          else if (path === 'stories') navigate('/stories');
          else if (path === 'contact') setIsEnquiryOpen(true);
          else navigate(`/#${path}`);
        }}
        onSelectDestination={(name) => {
          setIsEnquiryOpen(true);
        }}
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
