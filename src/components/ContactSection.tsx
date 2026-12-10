import React, { useState, useEffect } from 'react';
import { COMPANY_INFO, DESTINATIONS, EXPERIENCE_PILLARS } from '../data/travelData';
import { Phone, Mail, MessageCircle, CheckCircle2, Clock, ArrowRight } from 'lucide-react';

interface ContactSectionProps {
  initialDestination?: string;
  initialTripType?: string;
  companyInfo?: typeof COMPANY_INFO;
  customBadge?: string;
  customTitle?: string;
  customSubtitle?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  initialDestination = '',
  initialTripType = '',
  companyInfo,
  customBadge,
  customTitle,
  customSubtitle,
}) => {
  const info = companyInfo || COMPANY_INFO;
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState('');
  const [tripType, setTripType] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [refId, setRefId] = useState('');

  useEffect(() => {
    if (initialDestination) setDestination(initialDestination);
    if (initialTripType) setTripType(initialTripType);
  }, [initialDestination, initialTripType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const generatedRef = 'MKT-' + Math.floor(100000 + Math.random() * 900000);
    setRefId(generatedRef);
    setSubmitted(true);

    try {
      await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          refId: generatedRef,
          firstName,
          lastName,
          email,
          phone,
          destination,
          tripType,
          message,
        }),
      });
    } catch (err) {
      console.warn('Could not post inquiry to server', err);
    }
  };

  const whatsappUrl = `https://wa.me/${COMPANY_INFO.phoneRaw}?text=${encodeURIComponent(
    `Hi My Kind of Travel Team, I'm ${firstName || 'a traveller'} interested in planning a ${
      tripType || 'bespoke trip'
    } to ${destination || 'an unforgettable destination'}. Dates & details: ${message || 'Looking for recommendations.'}`
  )}`;

  return (
    <section
      id="contact"
      className="py-7 sm:py-9 lg:py-10 bg-white dark:bg-black text-neutral-900 dark:text-white border-b border-neutral-200 dark:border-white/10 relative transition-colors duration-300"
    >
      <div className="section-container">
        {/* Left-Aligned Section Header */}
        <div className="max-w-4xl text-left space-y-1.5 mb-5 flex flex-col items-start">
          {customTitle ? (
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
              {customTitle}
            </h2>
          ) : (
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white leading-tight">
              Let's design your{' '}
              <span className="italic font-serif text-[#E37500] font-normal">
                perfect trip
              </span>
            </h2>
          )}

          <p className="text-neutral-600 dark:text-neutral-300 text-xs sm:text-sm lg:text-base leading-relaxed font-normal max-w-3xl">
            {customSubtitle || "Share your travel dreams and we'll reply within 24 hours with a custom blueprint."}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          
          {/* Left Column: Quick Contact */}
          <div className="lg:col-span-5 space-y-3.5 sm:space-y-4">
            {/* Quick Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {/* WhatsApp Card */}
              <a
                href={`https://wa.me/${info.phoneRaw || COMPANY_INFO.phoneRaw}?text=Hi%20My%20Kind%20of%20Travel%2C%20I%20am%20interested%20in%20planning%20a%20luxury%20holiday.`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#0E0E0E] border border-neutral-200 dark:border-white/10 hover:border-[#E37500]/50 dark:hover:border-[#E37500]/50 transition-all flex items-center gap-3 group shadow-xs active:scale-[0.98]"
                title="Chat on WhatsApp"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E37500]/10 dark:bg-[#E37500]/20 text-[#E37500] flex items-center justify-center border border-[#E37500]/30 shrink-0 group-hover:scale-105 transition-transform">
                  <svg className="w-4.5 h-4.5 sm:w-5 sm:h-5 fill-current" viewBox="0 0 24 24" aria-label="WhatsApp">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <span className="block text-[10.5px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-bold">
                    WhatsApp
                  </span>
                  <span className="font-sans text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white group-hover:text-[#E37500] transition-colors truncate block">
                    {info.phone}
                  </span>
                </div>
              </a>

              {/* Email Card */}
              <a
                href={`mailto:${info.email}`}
                className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#0E0E0E] border border-neutral-200 dark:border-white/10 hover:border-[#E37500]/50 dark:hover:border-[#E37500]/50 transition-all flex items-center gap-3 group shadow-xs active:scale-[0.98]"
                title="Email us"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E37500]/10 dark:bg-[#E37500]/20 text-[#E37500] flex items-center justify-center border border-[#E37500]/30 shrink-0 group-hover:scale-105 transition-transform">
                  <Mail className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10.5px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-bold">
                    Email
                  </span>
                  <span className="font-sans text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white group-hover:text-[#E37500] transition-colors truncate block">
                    {info.email}
                  </span>
                </div>
              </a>
            </div>

            {/* Micro Support Banner */}
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-100/80 dark:bg-[#0E0E0E] border border-neutral-200 dark:border-white/10 text-xs text-neutral-600 dark:text-neutral-400">
              <Clock className="w-3.5 h-3.5 text-[#E37500] shrink-0" />
              <span>Available {info.supportHours || '9am – 9pm IST'}</span>
              <span className="text-neutral-300 dark:text-white/20">•</span>
              <span className="text-[#E37500] font-semibold">Replies &lt; 24h</span>
            </div>
          </div>

          {/* Right Column: Form Card */}
          <div className="lg:col-span-7">
            <div className="p-5 sm:p-6 md:p-7 rounded-2xl bg-white dark:bg-[#0B0B0B] border border-neutral-200 dark:border-white/10 shadow-[0_6px_22px_rgba(0,0,0,0.05)] dark:shadow-[0_10px_35px_rgba(0,0,0,0.35)] relative">
              {submitted ? (
                <div className="py-6 sm:py-8 text-center space-y-3 animate-in zoom-in-95 duration-300">
                  <div className="w-11 h-11 rounded-xl bg-[#E37500]/10 dark:bg-[#E37500]/20 text-[#E37500] border border-[#E37500]/30 flex items-center justify-center mx-auto shadow-md">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-neutral-900 dark:text-white">
                      Enquiry Received!
                    </h3>
                    <p className="text-[#E37500] font-bold text-xs">
                      Reference #{refId}
                    </p>
                    <p className="text-neutral-600 dark:text-neutral-300 text-xs max-w-md mx-auto leading-relaxed">
                      Thank you, {firstName || 'traveller'}. A dedicated luxury travel specialist has been assigned and will connect within 24 hours.
                    </p>
                  </div>

                  <div className="pt-1.5 flex flex-col sm:flex-row items-center justify-center gap-2">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto px-4 py-2 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors shadow-md active:scale-95"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Chat on WhatsApp</span>
                    </a>

                    <button
                      onClick={() => {
                        setSubmitted(false);
                        setMessage('');
                      }}
                      className="w-full sm:w-auto px-4 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 dark:bg-white/10 dark:hover:bg-white/20 text-neutral-900 dark:text-white text-[11px] font-bold border border-neutral-200 dark:border-white/15 active:scale-95"
                    >
                      Submit Another Trip
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  {/* Name row - 2 cols even on mobile */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                        First Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Rahul"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/15 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 text-xs sm:text-sm focus:outline-none focus:border-[#E37500] focus:ring-1 focus:ring-[#E37500]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                        Last Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Sharma"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/15 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 text-xs sm:text-sm focus:outline-none focus:border-[#E37500] focus:ring-1 focus:ring-[#E37500]"
                      />
                    </div>
                  </div>

                  {/* Email & Phone */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                        Email
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="rahul@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/15 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 text-xs sm:text-sm focus:outline-none focus:border-[#E37500] focus:ring-1 focus:ring-[#E37500]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98000 00000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/15 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 text-xs sm:text-sm focus:outline-none focus:border-[#E37500] focus:ring-1 focus:ring-[#E37500]"
                      />
                    </div>
                  </div>

                  {/* Destination & Trip Type - 2 cols on mobile */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                        Destination
                      </label>
                      <select
                        required
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        className="w-full px-3 py-2.5 sm:px-3.5 rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/15 text-neutral-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:border-[#E37500] focus:ring-1 focus:ring-[#E37500] cursor-pointer"
                      >
                        <option value="">Destination</option>
                        {DESTINATIONS.map((d) => (
                          <option key={d.id} value={d.name}>
                            {d.name}
                          </option>
                        ))}
                        <option value="Europe Grand Tour">Europe Grand Tour</option>
                        <option value="Other / Multiple">Other / Multiple</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                        Trip Type
                      </label>
                      <select
                        required
                        value={tripType}
                        onChange={(e) => setTripType(e.target.value)}
                        className="w-full px-3 py-2.5 sm:px-3.5 rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/15 text-neutral-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:border-[#E37500] focus:ring-1 focus:ring-[#E37500] cursor-pointer"
                      >
                        <option value="">Trip Type</option>
                        {EXPERIENCE_PILLARS.map((p) => (
                          <option key={p.typeKey} value={p.typeKey}>
                            {p.title}
                          </option>
                        ))}
                        <option value="Other Custom Escape">Other Custom Escape</option>
                      </select>
                    </div>
                  </div>

                  {/* Dream Trip Description */}
                  <div className="space-y-1">
                    <label className="block text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                      Trip Details
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Dates, vibes, budget, must-haves..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#141414] border border-neutral-200 dark:border-white/15 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 text-xs sm:text-sm focus:outline-none focus:border-[#E37500] focus:ring-1 focus:ring-[#E37500] resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-[#E37500] hover:bg-[#C66500] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-[#E37500]/25 flex items-center justify-center gap-1.5 active:scale-[0.98] border border-white/20"
                  >
                    <span>Send My Enquiry</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </button>

                  <p className="text-center text-[10.5px] text-neutral-500 dark:text-neutral-400">
                    🔒 No spam. We respect your privacy and will never share your contact details.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
