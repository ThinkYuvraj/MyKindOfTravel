import React, { useState, useEffect, useCallback } from 'react';
import { InquiryLead } from '../types';
import { useCms } from '../context/CmsContext';
import {
  Inbox,
  Search,
  MessageCircle,
  Mail,
  Phone,
  Calendar,
  User,
  MapPin,
  RefreshCw,
  CheckCircle2,
  Clock,
  Send,
  AlertCircle,
  Trash2,
} from 'lucide-react';

export const InquiriesManager: React.FC = () => {
  const { adminToken, logoutAdmin } = useCms();
  const [leads, setLeads] = useState<InquiryLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'contacted' | 'quoted' | 'booked'>('all');
  const [selectedLead, setSelectedLead] = useState<InquiryLead | null>(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/inquiries', {
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
      });
      if (res.status === 401 || res.status === 403) {
        logoutAdmin();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setLeads(Array.isArray(data) ? data : []);
      } else {
        setErrorMsg('Failed to load customer inquiries from server.');
      }
    } catch {
      setErrorMsg('Network error loading customer inquiries.');
    } finally {
      setLoading(false);
    }
  }, [adminToken, logoutAdmin]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleUpdateStatus = async (id: string, newStatus: InquiryLead['status']) => {
    setErrorMsg('');
    const previousLeads = leads;
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l))
    );
    if (selectedLead && selectedLead.id === id) {
      setSelectedLead({ ...selectedLead, status: newStatus });
    }
    try {
      const res = await fetch(`/api/inquiries/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.status === 401 || res.status === 403) {
        logoutAdmin();
        return;
      }
      if (!res.ok) {
        setLeads(previousLeads);
        setErrorMsg('Failed to update lead status.');
      }
    } catch {
      setLeads(previousLeads);
      setErrorMsg('Network error updating lead status.');
    }
  };

  const handleDeleteLead = async (id: string) => {
    setErrorMsg('');
    const previousLeads = leads;
    setConfirmDeleteId(null);
    setLeads((prev) => prev.filter((l) => l.id !== id));
    if (selectedLead && selectedLead.id === id) setSelectedLead(null);
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: 'DELETE',
        headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
      });
      if (res.status === 401 || res.status === 403) {
        logoutAdmin();
        return;
      }
      if (!res.ok) {
        setLeads(previousLeads);
        setErrorMsg('Failed to delete inquiry on server.');
      }
    } catch {
      setLeads(previousLeads);
      setErrorMsg('Network error deleting inquiry.');
    }
  };

  const filteredLeads = leads.filter((lead) => {
    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const query = searchQuery.toLowerCase();
    const fullName = `${lead.firstName} ${lead.lastName}`.toLowerCase();
    const matchesSearch =
      fullName.includes(query) ||
      (lead.email || '').toLowerCase().includes(query) ||
      (lead.destination || '').toLowerCase().includes(query) ||
      (lead.phone || '').toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: InquiryLead['status']) => {
    switch (status) {
      case 'new':
        return (
          <span className="px-2.5 py-1 rounded-full bg-[#E37500]/20 text-[#E37500] border border-[#E37500]/30 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3 h-3" /> New Lead
          </span>
        );
      case 'contacted':
        return (
          <span className="px-2.5 py-1 rounded-full bg-[#E37500]/15 text-[#E37500] border border-[#E37500]/25 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Send className="w-3 h-3" /> Contacted
          </span>
        );
      case 'quoted':
        return (
          <span className="px-2.5 py-1 rounded-full bg-[#E37500]/25 text-[#E37500] border border-[#E37500]/35 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-3 h-3" /> Itinerary Sent
          </span>
        );
      case 'booked':
        return (
          <span className="px-2.5 py-1 rounded-full bg-[#E37500] text-white border border-[#E37500] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3" /> Booked & Confirmed
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#262626]">
        <div>
          <div className="flex items-center gap-2 text-[#E37500] font-bold text-xs uppercase tracking-widest mb-1">
            <Inbox className="w-4 h-4" />
            <span>Traveller Concierge CRM</span>
          </div>
          <h3 className="text-xl font-serif font-bold text-white">Inquiries & Custom Itinerary Leads</h3>
          <p className="text-sm text-[#A3A3A3]/70 mt-1">
            Direct enquiries submitted from the homepage booking concierge. Connect with clients in 1-click.
          </p>
        </div>

        <button
          onClick={fetchLeads}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#181818] hover:bg-[#262626] text-[#A3A3A3] text-xs font-bold transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Leads</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Status Filter Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'new', 'contacted', 'quoted', 'booked'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                statusFilter === st
                  ? 'bg-[#E37500] text-white shadow-md'
                  : 'bg-[#121212] text-[#A3A3A3]/70 hover:text-white border border-[#262626]'
              }`}
            >
              {st === 'all' ? `All (${leads.length})` : st}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, place..."
            className="w-full pl-9 pr-4 py-2 bg-[#121212] border border-[#262626] text-white rounded-xl text-xs outline-none focus:border-[#E37500]"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-800/50 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Leads List / Table */}
      {loading && leads.length === 0 ? (
        <div className="p-12 text-center text-sm text-[#A3A3A3]/60 bg-[#121212] rounded-xl border border-[#262626]">
          Loading client leads...
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="p-12 text-center space-y-3 bg-[#121212] rounded-xl border border-[#262626]">
          <AlertCircle className="w-8 h-8 text-[#E37500] mx-auto opacity-60" />
          <p className="text-sm font-bold text-white">No inquiries found</p>
          <p className="text-xs text-[#A3A3A3]/60">
            Enquiries submitted via the website contact form will appear here in real time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredLeads.map((lead) => {
            const cleanPhone = (lead.phone || '').replace(/[^0-9+]/g, '');
            const waNumber = cleanPhone.startsWith('+') ? cleanPhone.slice(1) : `91${cleanPhone}`;
            const waText = encodeURIComponent(
              `Hi ${lead.firstName}, thank you for contacting My Kind of Travel regarding your upcoming trip to ${lead.destination || 'your dream destination'}. I am your dedicated travel designer.`
            );
            const waLink = `https://wa.me/${waNumber}?text=${waText}`;

            return (
              <div
                key={lead.id}
                className="p-5 rounded-2xl bg-[#121212] border border-[#262626] hover:border-[#E37500]/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm"
              >
                {/* Client Info */}
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h4 className="text-base font-serif font-bold text-white flex items-center gap-2">
                      <User className="w-4 h-4 text-[#E37500]" />
                      <span>{lead.firstName} {lead.lastName}</span>
                    </h4>
                    {getStatusBadge(lead.status)}
                    <span className="text-xs font-mono text-[#A3A3A3]/50">
                      Ref: #{lead.refId || lead.id.slice(-6)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#A3A3A3]/80">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#C66500]" />
                      <span className="font-semibold text-white">{lead.destination || 'Flexible Destination'}</span>
                      {lead.tripType && <span>• {lead.tripType}</span>}
                    </div>

                    <div className="flex items-center gap-1.5 text-[#A3A3A3]/60">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(lead.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-neutral-400" />
                      <a href={`tel:${lead.phone}`} className="hover:text-[#C66500] transition-colors">{lead.phone}</a>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-neutral-400" />
                      <a href={`mailto:${lead.email}`} className="hover:text-[#C66500] transition-colors">{lead.email}</a>
                    </div>
                  </div>

                  {lead.message && (
                    <p className="text-xs text-[#A3A3A3]/70 italic bg-[#0A0A0A] p-2.5 rounded-lg border border-[#262626] mt-2">
                      "{lead.message}"
                    </p>
                  )}
                </div>

                {/* Status Switcher & Contact Actions */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#262626]">
                  <select
                    value={lead.status}
                    onChange={(e) => handleUpdateStatus(lead.id, e.target.value as any)}
                    className="px-3 py-2 bg-[#181818] border border-[#262626] text-xs font-bold text-white rounded-xl outline-none focus:border-[#E37500]"
                  >
                    <option value="new">Status: New</option>
                    <option value="contacted">Status: Contacted</option>
                    <option value="quoted">Status: Quoted</option>
                    <option value="booked">Status: Booked</option>
                  </select>

                  {/* Direct WhatsApp Action */}
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-xl bg-[#E37500]/20 hover:bg-[#E37500]/30 text-[#E37500] border border-[#E37500]/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                    title="Open WhatsApp Chat"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  {/* Direct Email Action */}
                  <a
                    href={`mailto:${lead.email}?subject=Personalized%20Journey%20Plan%20-%20My%20Kind%20of%20Travel`}
                    className="px-3 py-2 rounded-xl bg-[#181818] hover:bg-[#262626] text-[#A3A3A3] border border-[#262626] text-xs font-bold flex items-center gap-1.5 transition-all"
                    title="Send Email"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email</span>
                  </a>

                  {/* Delete Lead */}
                  {confirmDeleteId === lead.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleDeleteLead(lead.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold transition-all cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#181818] hover:bg-[#262626] text-neutral-300 text-[11px] font-semibold border border-[#262626] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDeleteId(lead.id)}
                      className="p-2 rounded-xl bg-[#181818]/40 hover:bg-[#E37500]/20 text-[#A3A3A3] hover:text-[#E37500] border border-[#262626] transition-all cursor-pointer"
                      title="Delete Inquiry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
