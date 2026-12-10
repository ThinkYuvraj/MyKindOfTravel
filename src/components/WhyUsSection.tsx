import React from 'react';
import { COMPANY_INFO } from '../data/travelData';
import { UserCheck, ShieldCheck, PhoneCall, Sparkles, CheckCircle2 } from 'lucide-react';

interface WhyUsSectionProps {
  companyInfo?: typeof COMPANY_INFO;
  customBadge?: string;
  customTitle?: string;
  customSubtitle?: string;
  pillars?: { title: string; description: string; iconName?: string; stat?: string }[];
}

export const WhyUsSection: React.FC<WhyUsSectionProps> = ({
  companyInfo,
  customTitle,
  customSubtitle,
  pillars: customPillars,
}) => {
  const info = companyInfo || COMPANY_INFO;

  const defaultPillars = [
    {
      title: 'Dedicated expert',
      description: 'Your own travel specialist, not an impersonal call centre.',
      icon: UserCheck,
      stat: '1-on-1 Advisor',
    },
    {
      title: 'Fully secure',
      description: 'Verified 5-star partners, clear pricing, zero hidden costs.',
      icon: ShieldCheck,
      stat: '100% Verified',
    },
    {
      title: '24/7 on-trip support',
      description: "We're always one call away, wherever you are in the world.",
      icon: PhoneCall,
      stat: '< 5 Min Reply',
    },
    {
      title: 'Truly bespoke',
      description: 'No two itineraries we create are ever the same.',
      icon: Sparkles,
      stat: 'Tailor-Made',
    },
  ];

  const iconOptions = [UserCheck, ShieldCheck, PhoneCall, Sparkles];

  const activePillars = customPillars && customPillars.length > 0
    ? customPillars.map((p, idx) => ({
        title: p.title,
        description: p.description,
        icon: iconOptions[idx % iconOptions.length],
        stat: p.stat,
      }))
    : defaultPillars;

  return (
    <section id="why-us" className="py-7 sm:py-9 lg:py-10 bg-white text-neutral-900 border-b border-neutral-200 relative transition-colors duration-300">
      <div className="section-container">
        {/* Left-Aligned Section Header */}
        <div className="max-w-4xl text-left space-y-1.5 mb-5 flex flex-col items-start">
          {customTitle ? (
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 leading-tight">
              {customTitle}
            </h2>
          ) : (
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 leading-tight">
              The difference you{' '}
              <span className="italic font-serif text-[#E37500] font-normal">
                feel, not just see
              </span>
            </h2>
          )}

          <p className="text-neutral-600 text-xs sm:text-sm lg:text-base leading-relaxed font-normal max-w-3xl">
            {customSubtitle || `Personalised luxury journeys crafted for Indian travellers for over ${info.yearsCrafting || '7+'} years.`}
          </p>
        </div>

        {/* Clean 4-Column Symmetrical Grid of Pillar Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {activePillars.map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={idx}
                className="p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200 hover:border-[#E37500]/60 transition-all duration-300 flex flex-col justify-between gap-2.5 group shadow-[0_3px_12px_rgba(0,0,0,0.04)] hover:-translate-y-0.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-lg bg-neutral-100 text-[#E37500] flex items-center justify-center border border-neutral-200 group-hover:scale-105 transition-transform shrink-0">
                      <IconComp className="w-4.5 h-4.5" />
                    </div>
                    {item.stat && (
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-neutral-50 text-[#E37500] border border-neutral-200 truncate">
                        {item.stat}
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-base sm:text-[17px] font-bold text-neutral-900 group-hover:text-[#E37500] transition-colors leading-snug">
                    {item.title}
                  </h3>
                </div>

                <p className="text-neutral-600 text-xs sm:text-[13px] leading-relaxed font-normal">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Compact Full-Width Our Promise Banner Below */}
        <div className="mt-4 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-1.5 text-[#E37500] font-bold uppercase tracking-wider text-[10px] shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#E37500]" />
            <span>Our Promise</span>
          </div>

          <p className="font-serif text-xs sm:text-sm italic text-neutral-900 font-medium text-left">
            "{info.promise || COMPANY_INFO.promise}"
          </p>

          <span className="text-[10px] text-neutral-500 font-medium shrink-0">
            Guaranteed since {info.establishedYear || '2018'}
          </span>
        </div>
      </div>
    </section>
  );
};
