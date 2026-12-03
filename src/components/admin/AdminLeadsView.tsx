import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Kanban,
  List,
  Phone,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { Lead, LeadSource, LeadStage, ServiceLine } from '../../types/allfix';
import { formatPaise } from '../../utils/formatters';

const STAGES: LeadStage[] = ['New', 'Contacted', 'Quote Sent', 'Won', 'Scheduled', 'Done', 'Lost'];
const SERVICE_LINES: ServiceLine[] = [
  'Security Guards',
  'Recruitment',
  'Housekeeping',
  'Deep Cleaning',
  'Solar Panel Cleaning',
  'Event Management',
  'Packers & Movers',
  'Facility Maintenance',
];
const SOURCES: LeadSource[] = [
  'Website Form',
  'Meta WhatsApp',
  'Missed Call Webhook',
  'Staff App Lead',
];

export const AdminLeadsView: React.FC = () => {
  const { leads, submitInquiry, updateLeadStage, generateAndSendQuote, approveQuoteAndConvert } =
    useAllfix();

  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [stageFilter, setStageFilter] = useState<string>('All');
  const [selectedLeadId, setSelectedLeadId] = useState<string>(leads[0]?.id || '');
  const [showNewForm, setShowNewForm] = useState(false);

  // New inquiry form
  const [inqName, setInqName] = useState('');
  const [inqCompany, setInqCompany] = useState('');
  const [inqPhone, setInqPhone] = useState('9825114201'); // Pre-filled to demonstrate E.164 dedupe
  const [inqLocality, setInqLocality] = useState('Mota Varachha');
  const [inqService, setInqService] = useState<ServiceLine>('Security Guards');
  const [inqSource, setInqSource] = useState<LeadSource>('Meta WhatsApp');
  const [inqNotes, setInqNotes] = useState('Need additional night shift guard quotation.');
  const [dedupeBanner, setDedupeBanner] = useState<string | null>(null);

  // Quote builder state
  const [quoteDesc, setQuoteDesc] = useState('Monthly Facility / Guard Deployment');
  const [quoteQty, setQuoteQty] = useState(2);
  const [quoteUnitRupees, setQuoteUnitRupees] = useState(16000);
  const [otpInput, setOtpInput] = useState('');
  const [convertFeedback, setConvertFeedback] = useState<string | null>(null);
  const [lostReason, setLostReason] = useState('Client postponed requirement');

  const filteredLeads = leads.filter((l) => (stageFilter === 'All' ? true : l.stage === stageFilter));
  const selectedLead: Lead | undefined = leads.find((l) => l.id === selectedLeadId) || leads[0];

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inqPhone.trim()) return;
    const res = submitInquiry({
      name: inqName.trim() || 'Repeat Caller',
      companyName: inqCompany.trim() || undefined,
      phone: inqPhone.trim(),
      locality: inqLocality.trim(),
      serviceLine: inqService,
      source: inqSource,
      notes: inqNotes.trim(),
    });
    setSelectedLeadId(res.lead.id);
    setDedupeBanner(
      res.deduplicated
        ? `Phone ${res.lead.phoneE164} matched existing lead ${res.lead.id}. Appended activity instead of creating duplicate.`
        : `Created new lead ${res.lead.id} with DPDP consent logged.`
    );
    setShowNewForm(false);
  };

  const handleSendQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    generateAndSendQuote(selectedLead.id, [
      {
        description: quoteDesc,
        qty: quoteQty,
        unitPricePaise: quoteUnitRupees * 100,
        gstRatePct: 18,
      },
    ]);
  };

  const handleConvert = () => {
    if (!selectedLead) return;
    const res = approveQuoteAndConvert(selectedLead.id, otpInput);
    setConvertFeedback(res.message);
    if (res.ok) setOtpInput('');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
            {['All', ...STAGES].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
                  stageFilter === st
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                viewMode === 'list' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Inbox
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                viewMode === 'kanban' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              <Kanban className="h-3.5 w-3.5" />
              Pipeline
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setDedupeBanner(null);
              setShowNewForm(true);
            }}
            className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Capture Channel Inquiry
          </button>
        </div>
      </div>

      {dedupeBanner && (
        <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-900">
          <span>{dedupeBanner}</span>
          <button type="button" onClick={() => setDedupeBanner(null)} className="text-blue-700 hover:text-blue-900">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Multi-Channel Inquiry Capture Drawer */}
      {showNewForm && (
        <form
          onSubmit={handleInquirySubmit}
          className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Simulate Multi-Channel Inquiry (E.164 +91 Deduplication Active)
              </h3>
              <p className="text-xs text-slate-500">
                Tip: Leave +919825114201 to see automatic deduplication onto Rajesh Desai (LD-1041), or enter a new 10-digit number.
              </p>
            </div>
            <button type="button" onClick={() => setShowNewForm(false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Contact Name (e.g. Alpesh Patel)"
              value={inqName}
              onChange={(e) => setInqName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-blue-700 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Company / Society Name"
              value={inqCompany}
              onChange={(e) => setInqCompany(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-blue-700 focus:outline-none"
            />
            <input
              type="tel"
              required
              placeholder="Mobile (+91...)"
              value={inqPhone}
              onChange={(e) => setInqPhone(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono tabular-nums focus:border-blue-700 focus:outline-none"
            />
            <select
              value={inqSource}
              onChange={(e) => setInqSource(e.target.value as LeadSource)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-blue-700 focus:outline-none"
            >
              {SOURCES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={inqService}
              onChange={(e) => setInqService(e.target.value as ServiceLine)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-blue-700 focus:outline-none"
            >
              {SERVICE_LINES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Surat Locality"
              value={inqLocality}
              onChange={(e) => setInqLocality(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-blue-700 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Requirement summary"
              value={inqNotes}
              onChange={(e) => setInqNotes(e.target.value)}
              className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-blue-700 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Ingest Lead
            </button>
          </div>
        </form>
      )}

      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-7 gap-3 overflow-x-auto pb-2">
          {STAGES.map((stage) => {
            const colLeads = leads.filter((l) => l.stage === stage);
            return (
              <div key={stage} className="rounded-xl border border-slate-200 bg-slate-100/60 p-3 min-w-[200px]">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-3">
                  <span>{stage}</span>
                  <span className="font-mono tabular-nums text-slate-500">{colLeads.length}</span>
                </div>
                <div className="space-y-2.5">
                  {colLeads.map((lead) => (
                    <button
                      key={lead.id}
                      type="button"
                      onClick={() => {
                        setSelectedLeadId(lead.id);
                        setViewMode('list');
                      }}
                      className="w-full text-left rounded-lg border border-slate-200 bg-white p-3 hover:border-blue-700/60"
                    >
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        {lead.companyName || lead.name}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">
                        {lead.serviceLine} · {lead.locality}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-700">
                        <span>{formatPaise(lead.estimatedValuePaise)}</span>
                        {lead.isOverdue && <span className="text-amber-700 font-sans font-semibold">Overdue</span>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Lead List */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600">
              Lead Queue ({filteredLeads.length})
            </div>
            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
              {filteredLeads.map((lead) => {
                const active = selectedLead?.id === lead.id;
                return (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => {
                      setSelectedLeadId(lead.id);
                      setConvertFeedback(null);
                    }}
                    className={`w-full text-left px-4 py-3.5 interactive-surface ${
                      active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {lead.companyName || lead.name}
                      </span>
                      <span className="text-xs font-medium text-blue-700 whitespace-nowrap">
                        {lead.stage}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>{lead.serviceLine}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lead.source}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{lead.phoneE164}</span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs">
                      <span className="font-mono tabular-nums text-slate-700">
                        Est. {formatPaise(lead.estimatedValuePaise)}
                      </span>
                      {lead.isOverdue ? (
                        <span className="flex items-center gap-1 text-amber-700 font-medium">
                          <AlertCircle className="h-3 w-3" /> Follow-up overdue
                        </span>
                      ) : (
                        <span className="text-slate-400">{lead.nextFollowUpAt}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Lead Detail, GST Quote Builder & OTP Conversion */}
          <div className="lg:col-span-7 space-y-5">
            {selectedLead ? (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <div className="text-xs text-slate-500 font-mono">
                      {selectedLead.id} · {selectedLead.source} · Owner: {selectedLead.ownerName}
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">
                      {selectedLead.companyName || selectedLead.name}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span>Contact: {selectedLead.name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Phone className="h-3 w-3" /> {selectedLead.phoneE164}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedLead.locality}, {selectedLead.city}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={selectedLead.stage}
                      onChange={(e) =>
                        updateLeadStage(selectedLead.id, e.target.value as LeadStage, lostReason)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* GST Quotation Builder & OTP Approval */}
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <FileText className="h-4 w-4 text-blue-700" />
                      <span>GST Quotation & Zero-Reentry Conversion</span>
                    </div>
                    {selectedLead.quotation && (
                      <span className="text-xs font-mono font-medium text-slate-600">
                        {selectedLead.quotation.quoteNumber} · {selectedLead.quotation.approvalOtpStatus}
                      </span>
                    )}
                  </div>

                  {selectedLead.quotation ? (
                    <div className="space-y-3">
                      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                              <th className="px-3 py-2 text-left">Line Item</th>
                              <th className="px-3 py-2 text-right">Qty</th>
                              <th className="px-3 py-2 text-right">Rate</th>
                              <th className="px-3 py-2 text-right">GST</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {selectedLead.quotation.items.map((it, idx) => (
                              <tr key={idx}>
                                <td className="px-3 py-2 text-slate-800">{it.description}</td>
                                <td className="px-3 py-2 text-right font-mono tabular-nums">{it.qty}</td>
                                <td className="px-3 py-2 text-right font-mono tabular-nums">
                                  {formatPaise(it.unitPricePaise)}
                                </td>
                                <td className="px-3 py-2 text-right font-mono tabular-nums">{it.gstRatePct}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="text-slate-600 font-mono tabular-nums">
                          Subtotal: {formatPaise(selectedLead.quotation.subtotalPaise)} + GST:{' '}
                          {formatPaise(selectedLead.quotation.gstPaise)} ={' '}
                          <span className="font-bold text-slate-900">
                            {formatPaise(selectedLead.quotation.totalPaise)}
                          </span>
                        </div>
                        {selectedLead.quotation.sentViaWhatsApp && (
                          <span className="text-emerald-700 font-medium">
                            Sent via WhatsApp · Approval OTP: {selectedLead.quotation.approvalOtpCode}
                          </span>
                        )}
                      </div>

                      {selectedLead.quotation.approvalOtpStatus === 'Pending' ? (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                          <input
                            type="text"
                            placeholder={`Enter Client OTP (${selectedLead.quotation.approvalOtpCode})`}
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value)}
                            className="w-52 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono tabular-nums focus:border-blue-700 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleConvert}
                            className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                          >
                            Approve OTP & Convert to Contract
                          </button>
                          <button
                            type="button"
                            onClick={() => setOtpInput(selectedLead.quotation?.approvalOtpCode || '')}
                            className="text-xs font-medium text-blue-700 hover:underline"
                          >
                            Auto-fill OTP
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Converted to Client, Site, Contract, Scheduled Visits & GST Invoice</span>
                        </div>
                      )}
                      {convertFeedback && (
                        <p className="text-xs font-medium text-slate-700">{convertFeedback}</p>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handleSendQuote} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Line Item</label>
                        <input
                          type="text"
                          value={quoteDesc}
                          onChange={(e) => setQuoteDesc(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Qty</label>
                        <input
                          type="number"
                          min={1}
                          value={quoteQty}
                          onChange={(e) => setQuoteQty(Number(e.target.value) || 1)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Unit Rate (₹)</label>
                        <input
                          type="number"
                          min={100}
                          value={quoteUnitRupees}
                          onChange={(e) => setQuoteUnitRupees(Number(e.target.value) || 1000)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        />
                      </div>
                      <div className="sm:col-span-4 flex justify-end">
                        <button
                          type="submit"
                          className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Generate GST Quote & Send via WhatsApp
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Activity Timeline */}
                <div>
                  <h4 className="text-xs font-semibold text-slate-600 mb-3">
                    Channel & Activity Log ({selectedLead.activities.length})
                  </h4>
                  <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {selectedLead.activities.map((act) => (
                      <div key={act.id} className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-700">{act.channel} · {act.actor}</span>
                          <span className="tabular-nums">{act.timestamp}</span>
                        </div>
                        <p className="mt-1 text-slate-800">{act.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedLead.stage !== 'Lost' && selectedLead.stage !== 'Scheduled' && (
                  <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                    <input
                      type="text"
                      value={lostReason}
                      onChange={(e) => setLostReason(e.target.value)}
                      placeholder="Lost reason..."
                      className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => updateLeadStage(selectedLead.id, 'Lost', lostReason)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Mark Lost
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                Select a lead from the inbox to inspect timeline and generate GST quotations.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
