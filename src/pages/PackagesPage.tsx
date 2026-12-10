import React, { useState, useMemo } from 'react';
import { TravelPackage } from '../types';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PackageModal } from '../components/PackageModal';
import { EnquiryModal } from '../components/EnquiryModal';
import { FloatingWhatsApp } from '../components/FloatingWhatsApp';
import { BackToTop } from '../components/BackToTop';
import { GlassImage } from '../components/GlassImage';
import { useWishlist } from '../context/WishlistContext';
import { WishlistModal } from '../components/WishlistModal';
import { useCms } from '../context/CmsContext';
import { useScrollPagination } from '../utils/useScrollPagination';
import { ScrollPaginationFooter } from '../components/ScrollPaginationFooter';
import { Search, Clock, Check, Plane, Heart, Eye, ArrowRight, Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const parsePrice = (priceStr: string) => {
  const cleaned = priceStr.replace('Starting from ', '');
  const parts = cleaned.split('/');
  return {
    amount: parts[0]?.trim() || cleaned,
    suffix: parts[1] ? `/ ${parts[1].trim()}` : '',
  };
};

const CATEGORIES = ['All', 'Honeymoon', 'Alpine Luxury', 'Scenic Rail', 'Cultural & Heritage', 'Tropical & Beach'];

const checkPackageCategory = (pkg: TravelPackage, category: string) => {
  if (category === 'All') return true;
  if (category === 'Honeymoon') {
    return pkg.tag?.toLowerCase().includes('honeymoon') || pkg.title.toLowerCase().includes('honeymoon') || pkg.destination.includes('Santorini') || pkg.destination.includes('Maldives');
  }
  if (category === 'Alpine Luxury') {
    return pkg.destination.includes('Switzerland') || (pkg.tag && pkg.tag.toLowerCase().includes('alpine'));
  }
  if (category === 'Scenic Rail') {
    return pkg.title.toLowerCase().includes('rail') || pkg.features.some(f => f.toLowerCase().includes('train') || f.toLowerCase().includes('rail'));
  }
  if (category === 'Cultural & Heritage') {
    return pkg.destination.includes('Paris') || pkg.destination.includes('Prague') || pkg.destination.includes('Kyoto');
  }
  if (category === 'Tropical & Beach') {
    return pkg.destination.includes('Bali') || pkg.destination.includes('Maldives');
  }
  return true;
};

export default function PackagesPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPackage, setSelectedPackage] = useState<TravelPackage | null>(null);
  const [enquiryDestination, setEnquiryDestination] = useState('');
  const [enquiryTripType, setEnquiryTripType] = useState('');
  const [enquiryPackageName, setEnquiryPackageName] = useState('');
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const { togglePackageWishlist, isPackageSaved } = useWishlist();
  const { packages, cmsData } = useCms();
  const customTitle = cmsData.sectionHeaders?.packages?.title?.trim();
  const customSubtitle = cmsData.sectionHeaders?.packages?.subtitle?.trim();

  const filtersWithCounts = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const count = packages.filter((pkg) => checkPackageCategory(pkg, cat)).length;
      return { label: cat, count };
    });
  }, [packages]);

  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      const matchesSearch =
        pkg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pkg.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (pkg.tag && pkg.tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = checkPackageCategory(pkg, selectedCategory);
      return matchesSearch && matchesCategory;
    });
  }, [packages, searchQuery, selectedCategory]);

  // Progressive Scroll-based Pagination
  const {
    visibleItems: visiblePackages,
    displayedCount,
    totalCount,
    hasMore,
    isLoadingMore,
    loadMore,
    sentinelRef,
  } = useScrollPagination<TravelPackage>({
    items: filteredPackages,
    pageSize: 6,
    initialPageSize: 6,
    resetDeps: [searchQuery, selectedCategory],
  });

  const handleEnquire = (pkg: TravelPackage) => {
    setEnquiryDestination(pkg.destination);
    setEnquiryTripType(pkg.tag.includes('Honeymoon') ? 'Honeymoon' : 'Luxury Europe Tour');
    setEnquiryPackageName(pkg.title);
    setIsEnquiryOpen(true);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-neutral-900 dark:text-white flex flex-col font-sans transition-colors duration-300">
      <Navbar
        onPlanTrip={() => setIsEnquiryOpen(true)}
        onSelectDestination={(destId) => {
          const found = cmsData.destinations?.find((d) => d.id === destId);
          if (found) {
            setEnquiryDestination(found.name);
            setIsEnquiryOpen(true);
          } else {
            navigate('/destinations');
          }
        }}
      />

      <main className="flex-1 pt-24 sm:pt-28 pb-16">
        <div className="section-container space-y-6 sm:space-y-8">
          
          {/* Header - Left-aligned matching Homepage config */}
          <div className="max-w-4xl space-y-2 text-left flex flex-col items-start">
            {customTitle ? (
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] xl:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white">
                {customTitle}
              </h1>
            ) : (
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] xl:text-5xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Curated journeys{' '}
                <span className="italic font-serif text-[#E37500] font-normal">
                  ready to personalise
                </span>
              </h1>
            )}
            <p className="text-xs sm:text-sm lg:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed font-normal max-w-3xl">
              {customSubtitle || 'Proven itineraries designed for discerning travellers — tailor every stay, date, and experience.'}
            </p>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-white dark:bg-[#0E0E0E] border border-neutral-200 dark:border-white/10 shadow-[0_4px_16px_rgba(0,0,0,0.04)]">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search packages (e.g. Swiss Glacier, Maldives Lagoon, Paris Chic)..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/10 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#E37500]"
              />
            </div>

            {/* Category Pills in continuous capsule */}
            <div className="flex items-center gap-1 p-1 rounded-full bg-neutral-50/80 dark:bg-[#141414] border border-neutral-200/80 dark:border-white/10 overflow-x-auto no-scrollbar shrink-0 max-w-full">
              {filtersWithCounts.map((f) => {
                const isActive = selectedCategory === f.label;
                return (
                  <button
                    key={f.label}
                    onClick={() => setSelectedCategory(f.label)}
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

          {/* Packages Grid */}
          {filteredPackages.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
                {visiblePackages.map((pkg) => {
                  const isSaved = isPackageSaved(pkg.id);
                  const { amount, suffix } = parsePrice(pkg.startingPrice);

                  return (
                    <div
                      key={pkg.id}
                      className="group rounded-2xl overflow-hidden backdrop-blur-xl bg-white dark:bg-[#0B0B0B] border border-neutral-200 dark:border-white/10 hover:border-[#E37500]/60 dark:hover:border-[#E37500]/60 shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
                    >
                    {/* Image Header */}
                    <div className="flex flex-col flex-1">
                      <div className="relative h-44 sm:h-48 overflow-hidden w-full shrink-0 bg-neutral-100 dark:bg-[#111111]">
                        <GlassImage
                          src={pkg.image}
                          alt={pkg.title}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-95"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

                        {/* Top Badges */}
                        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-end gap-1 z-10">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePackageWishlist(pkg.id);
                            }}
                            className={`p-1.5 rounded-full backdrop-blur-md border border-white/20 transition-all cursor-pointer ${
                              isSaved
                                ? 'bg-[#E37500] text-white'
                                : 'bg-black/50 text-white hover:bg-black/75'
                            }`}
                            title={isSaved ? 'Remove from shortlist' : 'Save to shortlist'}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        {/* Bottom Tag */}
                        <div className="absolute bottom-2 left-2.5 flex items-center gap-1.5 text-[10.5px] text-white font-medium z-10">
                          <Plane className="w-3.5 h-3.5 text-[#E37500] -rotate-45" />
                          <span className="truncate">{pkg.destination}</span>
                        </div>
                      </div>

                      {/* Content matching Homepage PackagesSection */}
                      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2">
                        <div className="space-y-1.5">
                          <h3 className="font-serif text-base sm:text-[17px] font-bold text-neutral-900 dark:text-white group-hover:text-[#E37500] transition-colors leading-tight line-clamp-1">
                            {pkg.title}
                          </h3>
                          <div className="flex items-center gap-1.5 text-[10.5px] text-[#E37500] font-semibold">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{pkg.duration}</span>
                          </div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-300 font-normal leading-relaxed line-clamp-2">
                            {pkg.subtitle}
                          </p>
                        </div>

                        {/* Features Bullet List */}
                        <div className="space-y-1 pt-2 border-t border-neutral-200 dark:border-white/10 flex flex-col justify-center">
                          {pkg.features.slice(0, 2).map((feat, idx) => (
                            <div key={idx} className="flex items-center gap-1.5 text-[10.5px] text-neutral-800 dark:text-neutral-300">
                              <Check className="w-3 h-3 text-[#E37500] stroke-[3] shrink-0" />
                              <span className="truncate font-medium">{feat}</span>
                            </div>
                          ))}
                        </div>

                        {/* Pricing */}
                        <div className="pt-1">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-base sm:text-lg font-bold font-sans text-neutral-900 dark:text-white tracking-normal tabular-nums price-tag">
                              {amount}
                            </span>
                            <span className="text-[10.5px] text-neutral-500 dark:text-neutral-400 font-sans">
                              {suffix}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-2 border-t border-neutral-200 dark:border-white/10 flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setSelectedPackage(pkg)}
                        className="flex-1 py-1.5 rounded-full bg-neutral-100 dark:bg-white/10 hover:bg-neutral-200/70 dark:hover:bg-white/15 text-neutral-900 dark:text-white text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all border border-neutral-200 dark:border-white/20 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-[#E37500]" />
                        <span>View</span>
                      </button>

                      <button
                        onClick={() => handleEnquire(pkg)}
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

            {/* Progressive Scroll Pagination Footer */}
            <ScrollPaginationFooter
              displayedCount={displayedCount}
              totalCount={totalCount}
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              onLoadMore={loadMore}
              sentinelRef={sentinelRef}
              itemNoun="packages"
              onPlanCustom={() => {
                setEnquiryDestination('Custom Package');
                setEnquiryTripType('Bespoke Package');
                setIsEnquiryOpen(true);
              }}
            />
          </>
        ) : (
            <div className="text-center py-20 bg-neutral-50 dark:bg-neutral-900/60 rounded-3xl border border-neutral-200 dark:border-white/10 p-8">
              <Compass className="w-10 h-10 text-neutral-400 mx-auto mb-3" />
              <h3 className="font-serif text-lg font-bold text-neutral-900 dark:text-white">No packages match your search</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-1 mb-4">
                Try resetting your filters or search keywords.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-5 py-2 rounded-full bg-[#E37500] text-white text-xs font-bold uppercase tracking-wider"
              >
                Reset Filters
              </button>
            </div>
          )}

        </div>
      </main>

      {/* Package Modal */}
      {selectedPackage && (
        <PackageModal
          pkg={selectedPackage}
          onClose={() => setSelectedPackage(null)}
          onCustomise={(pkg) => {
            setSelectedPackage(null);
            handleEnquire(pkg);
          }}
        />
      )}

      {/* Popup Enquiry Card */}
      <EnquiryModal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        initialDestination={enquiryDestination}
        initialTripType={enquiryTripType}
        initialPackageName={enquiryPackageName}
        companyInfo={cmsData.companyInfo}
      />

      {/* Wishlist Drawer */}
      <WishlistModal />

      <Footer
        onNavigate={(path) => {
          if (path === 'contact') setIsEnquiryOpen(true);
          else if (path === 'destinations') navigate('/destinations');
          else if (path === 'places') navigate('/places');
          else if (path === 'stories') navigate('/stories');
          else navigate(`/#${path}`);
        }}
        onSelectDestination={(name) => {
          setEnquiryDestination(name);
          setEnquiryPackageName('');
          setIsEnquiryOpen(true);
        }}
        onSelectTripType={(type) => {
          setEnquiryTripType(type);
          setEnquiryPackageName('');
          setIsEnquiryOpen(true);
        }}
        onPlanTrip={() => setIsEnquiryOpen(true)}
      />

      <FloatingWhatsApp />
      <BackToTop />
    </div>
  );
}
