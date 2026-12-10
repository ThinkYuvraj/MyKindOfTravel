import React, { useState } from 'react';
import { CustomSection } from '../types';
import { Sparkles, ChevronDown, ArrowRight, ShieldCheck, Star, HeartHandshake, Compass, Plane, CheckCircle2 } from 'lucide-react';
import { GlassImage } from './GlassImage';

interface CustomSectionRendererProps {
  section: CustomSection;
  onCtaClick?: () => void;
}

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Sparkles,
  ShieldCheck,
  Star,
  HeartHandshake,
  Compass,
  Plane,
  CheckCircle2,
};

export const CustomSectionRenderer: React.FC<CustomSectionRendererProps> = ({
  section,
  onCtaClick,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  if (!section.enabled) return null;

  const getThemeClasses = () => {
    switch (section.theme) {
      case 'dark':
        return {
          bg: 'bg-black text-white border-y border-white/10',
          card: 'bg-neutral-900/90 border-white/10 text-white hover:border-[#E37500]/60',
          badge: 'bg-white/10 text-[#E37500] border-white/15',
          heading: 'text-white',
          subtext: 'text-neutral-300',
          accent: 'text-[#E37500]',
        };
      case 'caramel':
      case 'light':
      default:
        return {
          bg: 'bg-transparent text-neutral-900 dark:text-white border-y border-neutral-200 dark:border-white/10',
          card: 'bg-white/90 dark:bg-[#0E0E0E]/90 border-neutral-200 dark:border-white/10 text-neutral-900 dark:text-white hover:border-[#E37500]/60 dark:hover:border-[#E37500]/60',
          badge: 'bg-neutral-100 dark:bg-white/10 text-[#E37500] border-neutral-200 dark:border-white/10',
          heading: 'text-neutral-900 dark:text-white',
          subtext: 'text-neutral-600 dark:text-neutral-300',
          accent: 'text-[#E37500]',
        };
    }
  };

  const theme = getThemeClasses();

  return (
    <section
      id={`section-${section.id}`}
      className={`py-8 sm:py-10 lg:py-12 relative overflow-hidden transition-colors duration-300 ${theme.bg}`}
    >
      {/* Background Image if configured */}
      {section.backgroundImage && (
        <div className="absolute inset-0 z-0 pointer-events-none">
          <GlassImage
            src={section.backgroundImage}
            alt={section.title}
            className="w-full h-full object-cover filter brightness-40 dark:brightness-25"
          />
          <div className="absolute inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-[2px]" />
        </div>
      )}

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 relative z-10">
        {/* Left-Aligned Section Header */}
        <div className="max-w-4xl text-left space-y-1.5 mb-5 flex flex-col items-start">
          <h2 className={`font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight ${theme.heading}`}>
            {section.title}
          </h2>

          {section.subtitle && (
            <p className={`text-xs sm:text-sm lg:text-base leading-relaxed font-normal max-w-3xl ${theme.subtext}`}>
              {section.subtitle}
            </p>
          )}
        </div>

        {/* Layout: Grid of Cards */}
        {section.layout === 'grid-cards' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {section.items.map((item) => {
              const IconComponent = (item.icon && ICON_MAP[item.icon]) || Sparkles;

              return (
                <div
                  key={item.id}
                  className={`group rounded-2xl overflow-hidden backdrop-blur-xl border transition-all duration-300 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 flex flex-col justify-between ${theme.card}`}
                >
                  {item.image && (
                    <div className="relative w-full h-44 sm:h-48 overflow-hidden border-b border-current/10">
                      <GlassImage
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      {item.badge && (
                        <span className="absolute top-2.5 right-2.5 text-[9.5px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white border border-white/20">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                    <div className="space-y-1.5">
                      {!item.image && (
                        <div className="flex items-center justify-between gap-2">
                          <div className="w-9 h-9 rounded-lg bg-neutral-100 dark:bg-white/10 flex items-center justify-center border border-neutral-200 dark:border-white/10 text-[#E37500] group-hover:scale-105 transition-transform shrink-0">
                            <IconComponent className="w-4.5 h-4.5" />
                          </div>
                          {item.badge && (
                            <span className="text-[9.5px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-[#E37500]/10 text-[#E37500] border border-[#E37500]/20">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      )}

                      <h3 className="font-serif text-base sm:text-lg font-bold leading-snug">{item.title}</h3>
                      {item.subtitle && (
                        <p className="text-[11px] font-semibold text-[#E37500] leading-tight">
                          {item.subtitle}
                        </p>
                      )}
                      <p className={`text-xs sm:text-[13px] leading-relaxed line-clamp-3 ${theme.subtext}`}>
                        {item.description}
                      </p>
                    </div>

                    {item.linkText && (
                      <div className="pt-2.5 border-t border-neutral-200 dark:border-white/10">
                        <button
                          onClick={onCtaClick}
                          className={`text-[11px] font-bold flex items-center gap-1 transition-colors group-hover:underline ${theme.accent}`}
                        >
                          <span>{item.linkText}</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Layout: Banner CTA */}
        {section.layout === 'banner-cta' && (
          <div className="relative rounded-2xl overflow-hidden shadow-lg border border-neutral-200 dark:border-white/20 bg-neutral-900 text-white">
            {section.items[0]?.image && (
              <div className="absolute inset-0 z-0">
                <GlassImage
                  src={section.items[0].image}
                  alt={section.title}
                  className="w-full h-full object-cover filter brightness-75"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/40" />
              </div>
            )}

            <div className="relative z-10 p-4 sm:p-6 lg:p-8 max-w-2xl space-y-3">
              {section.items[0]?.badge && (
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-[#E37500] text-white shadow-md">
                  {section.items[0].badge}
                </span>
              )}

              <h3 className="font-serif text-lg sm:text-2xl lg:text-3xl font-bold leading-tight">
                {section.items[0]?.title || section.title}
              </h3>

              <p className="text-white/90 text-xs sm:text-sm leading-relaxed">
                {section.items[0]?.description || section.subtitle}
              </p>

              <div className="pt-1">
                <button
                  onClick={onCtaClick}
                  className="px-5 py-2 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-all shadow-lg hover:scale-105 active:scale-95 flex items-center gap-1.5 border border-white/20"
                >
                  <span>{section.items[0]?.linkText || 'Enquire About Privileges'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Layout: Accordion FAQs */}
        {section.layout === 'faq' && (
          <div className="max-w-3xl space-y-2.5">
            {section.items.map((item, index) => {
              const isOpen = openFaqIndex === index;

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border backdrop-blur-md overflow-hidden transition-all duration-200 ${theme.card}`}
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 focus:outline-none"
                  >
                    <span className="font-serif font-bold text-xs sm:text-sm">
                      {item.title}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 ' + theme.accent : 'text-neutral-400'
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-3 pt-1 text-xs leading-relaxed border-t border-neutral-200 dark:border-white/10 opacity-90 animate-in fade-in duration-200">
                      <p className={theme.subtext}>{item.description}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Layout: Split Story */}
        {section.layout === 'split-story' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              {section.items[0]?.badge && (
                <span className={`inline-block text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full ${theme.badge}`}>
                  {section.items[0].badge}
                </span>
              )}
              <h3 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold">
                {section.items[0]?.title || section.title}
              </h3>
              <p className={`text-xs sm:text-sm leading-relaxed ${theme.subtext}`}>
                {section.items[0]?.description || section.subtitle}
              </p>
              {section.items[0]?.linkText && (
                <button
                  onClick={onCtaClick}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white text-[11px] font-bold uppercase tracking-wider transition-all shadow-md shadow-[#E37500]/25 border border-white/20 active:scale-95"
                >
                  <span>{section.items[0].linkText}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="lg:col-span-6">
              {section.items[0]?.image ? (
                <div className="rounded-2xl overflow-hidden shadow-xl border border-neutral-200 dark:border-white/20 h-56 sm:h-64">
                  <GlassImage
                    src={section.items[0].image}
                    alt={section.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className={`p-5 rounded-2xl border ${theme.card} space-y-3`}>
                  <p className="font-serif italic text-sm sm:text-base">
                    "Every journey with My Kind of Travel is treated as an intimate masterpiece. We protect your privacy, elevate your stays, and handle every detail with discreet perfection."
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#E37500]">
                    — Founder & Private Travel Curator
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
