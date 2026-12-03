import React, { useState } from 'react';
import { Calendar, CheckCircle2, Clock, FileText, Image as ImageIcon, MessageSquare } from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { ASSET_DEEP_CLEAN_AFTER, ASSET_SOLAR_AFTER, ASSET_SOLAR_BEFORE } from '../../data/seedData';
import { formatPaise } from '../../utils/formatters';

export const ClientPortal: React.FC = () => {
  const {
    currentUser,
    activeSection,
    clients,
    contracts,
    visits,
    invoices,
    tickets,
    clientRescheduleVisit,
    markInvoicePaid,
    raiseTicket,
  } = useAllfix();

  const client = clients.find((c) => c.id === currentUser?.entityId) || clients[0];
  const [rescheduleVisitId, setRescheduleVisitId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState('12 Dec 2026');
  const [newStart, setNewStart] = useState('10:00 AM');
  const [newEnd, setNewEnd] = useState('01:00 PM');
  const [ticketSubject, setTicketSubject] = useState('');

  const clientContracts = contracts.filter((c) => c.clientId === client.id);
  const clientVisits = visits.filter((v) => v.clientId === client.id);
  const clientInvoices = invoices.filter((i) => i.clientId === client.id);
  const clientTickets = tickets.filter((t) => t.clientId === client.id);
  const completedWithPhotos = clientVisits.filter((v) => v.beforePhotoUrl || v.afterPhotoUrl);

  const section = ['overview', 'schedule', 'proofs', 'billing'].includes(activeSection)
    ? activeSection
    : 'overview';

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    raiseTicket({
      source: 'Client Portal',
      clientId: client.id,
      unitOrSite: client.name,
      subject: ticketSubject.trim(),
      priority: 'Standard',
    });
    setTicketSubject('');
  };

  return (
    <div className="space-y-6">
      {/* Scoped Client Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{client.name}</h1>
          <p className="mt-1 text-xs text-slate-500 font-mono">
            GSTIN: {client.gstin} · Contact: {client.contactName} ({client.phoneE164})
          </p>
        </div>
        <div className="text-xs font-medium text-slate-600">
          Active Contracts: <strong className="font-mono text-slate-900">{clientContracts.length}</strong>
        </div>
      </div>

      {/* Overview / Contracts */}
      {(section === 'overview' || section === 'schedule') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {clientContracts.map((cnt) => {
            const pct = Math.round((cnt.completedVisits / Math.max(1, cnt.totalVisits)) * 100);
            return (
              <div key={cnt.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono text-slate-500">
                      {cnt.id} · {cnt.serviceLine}
                    </div>
                    <h2 className="mt-0.5 text-base font-bold text-slate-900">{cnt.title}</h2>
                  </div>
                  <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                    {cnt.completedVisits} / {cnt.totalVisits} Visits
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full bg-emerald-700 transition-all" style={{ width: `${pct}%` }} />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 font-mono tabular-nums">
                  <span>Monthly Value: {formatPaise(cnt.billingAmountPaise)}</span>
                  <span>{cnt.startDate} to {cnt.endDate}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Visit Schedule & 24h Reschedule */}
      {(section === 'overview' || section === 'schedule') && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Calendar className="h-4 w-4 text-blue-700" />
              <span>Visit Schedule & 24-Hour Rescheduling</span>
            </div>
            <span className="text-xs text-slate-500">Rescheduling auto-releases assigned staff</span>
          </div>

          <div className="divide-y divide-slate-100">
            {clientVisits.map((v) => (
              <div key={v.id} className="p-4 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{v.siteName}</div>
                    <div className="mt-0.5 text-xs text-slate-500 font-mono tabular-nums">
                      {v.dateLabel} · {v.windowStart}–{v.windowEnd} · Staff: {v.staffName || 'Auto-Released'}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      v.state === 'Completed'
                        ? 'text-emerald-700'
                        : v.state === 'Rescheduled'
                        ? 'text-amber-700'
                        : 'text-blue-700'
                    }`}
                  >
                    {v.state}
                  </span>
                </div>

                {v.state !== 'Completed' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-slate-500">Completion OTP: {v.clientOtpCode}</span>
                    <button
                      type="button"
                      onClick={() => setRescheduleVisitId(rescheduleVisitId === v.id ? null : v.id)}
                      className="flex items-center gap-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Clock className="h-3 w-3" />
                      Mark Unavailable / Reschedule
                    </button>
                  </div>
                )}

                {rescheduleVisitId === v.id && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={newStart}
                        onChange={(e) => setNewStart(e.target.value)}
                        className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={newEnd}
                        onChange={(e) => setNewEnd(e.target.value)}
                        className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        clientRescheduleVisit(v.id, newDate, newStart, newEnd);
                        setRescheduleVisitId(null);
                      }}
                      className="rounded-md bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Confirm Reschedule & Release Staff
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Before / After Proof Gallery */}
      {(section === 'overview' || section === 'proofs') && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-900">
            <ImageIcon className="h-4 w-4 text-emerald-700" />
            <span>Attendance & Before/After Proof Reports</span>
          </div>

          <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {(completedWithPhotos.length > 0 ? completedWithPhotos : visits.slice(0, 1)).map((v) => (
              <div key={v.id} className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">
                    {v.siteName} ({v.serviceLine})
                  </span>
                  <span className="text-slate-500 font-mono">
                    {v.checkinTime || 'Verified'} · OTP {v.clientOtpVerified ? 'Verified' : 'Pending'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <img
                      src={v.beforePhotoUrl || ASSET_SOLAR_BEFORE}
                      alt="Before service"
                      referrerPolicy="no-referrer"
                      className="h-40 w-full object-cover"
                    />
                    <div className="px-2.5 py-1.5 text-[11px] font-medium text-slate-600">
                      Before Service · GPS Stamped
                    </div>
                  </div>
                  <div className="overflow-hidden rounded-lg border border-slate-200">
                    <img
                      src={
                        v.afterPhotoUrl ||
                        (v.serviceLine === 'Solar Panel Cleaning' ? ASSET_SOLAR_AFTER : ASSET_DEEP_CLEAN_AFTER)
                      }
                      alt="After service"
                      referrerPolicy="no-referrer"
                      className="h-40 w-full object-cover"
                    />
                    <div className="px-2.5 py-1.5 text-[11px] font-medium text-emerald-700">
                      After Service · Proof Approved
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Billing & SLA Support */}
      {(section === 'overview' || section === 'billing') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-900">
              <FileText className="h-4 w-4 text-blue-700" />
              <span>GST Invoices & Razorpay Payment Links</span>
            </div>
            <div className="divide-y divide-slate-100">
              {clientInvoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{inv.invoiceNumber}</div>
                    <div className="text-slate-500 font-mono tabular-nums mt-0.5">
                      Due {inv.dueDate} · Total {formatPaise(inv.totalPaise)}
                    </div>
                  </div>
                  {inv.status === 'Paid' ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markInvoicePaid(inv.id)}
                      className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Pay via Razorpay
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <MessageSquare className="h-4 w-4 text-blue-700" />
              <span>SLA Support Tickets</span>
            </div>
            <form onSubmit={handleTicketSubmit} className="flex gap-2">
              <input
                type="text"
                placeholder="Raise an SLA complaint or service request..."
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Submit
              </button>
            </form>
            <div className="divide-y divide-slate-100">
              {clientTickets.map((tkt) => (
                <div key={tkt.id} className="py-2.5 text-xs flex items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-slate-900">{tkt.subject}</div>
                    <div className="text-slate-500 mt-0.5">
                      {tkt.id} · {tkt.slaDueLabel}
                    </div>
                  </div>
                  <span className="font-semibold text-blue-700">{tkt.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
