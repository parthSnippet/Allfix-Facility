import React, { useState } from 'react';
import { Copy, Download, QrCode, Send, ShieldCheck } from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { TRANSLATIONS } from '../../data/translations';
import { LanguageCode, ServiceLine } from '../../types/allfix';
import { calculateStatutoryTdsPaise, downloadCsv, formatPaise, maskPan } from '../../utils/formatters';

export const PartnerPortal: React.FC = () => {
  const {
    currentUser,
    activeSection,
    setActiveSection,
    partners,
    referrals,
    ledger,
    language,
    setLanguage,
    submitPartnerReferral,
    notify,
  } = useAllfix();

  const t = TRANSLATIONS[language];
  const partner = partners.find((p) => p.id === currentUser?.entityId) || partners[0];

  const [targetName, setTargetName] = useState('');
  const [targetPhone, setTargetPhone] = useState('');
  const [refType, setRefType] = useState<'Candidate' | 'Corporate Lead'>('Candidate');
  const [serviceLine, setServiceLine] = useState<ServiceLine>('Security Guards');
  const [dpdpAgreed, setDpdpAgreed] = useState(true);
  const [submitFeedback, setSubmitFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const partnerRefs = referrals.filter((r) => r.partnerId === partner.id);
  const partnerLedger = ledger.filter((l) => l.ownerId === partner.id);

  const earnedPaise = partnerLedger
    .filter((l) => l.state === 'Accrued')
    .reduce((s, l) => s + l.netAmountPaise, 0);
  const approvedPaise = partnerLedger
    .filter((l) => l.state === 'Approved')
    .reduce((s, l) => s + l.netAmountPaise, 0);
  const paidPaise = partnerLedger
    .filter((l) => l.state === 'Paid')
    .reduce((s, l) => s + l.netAmountPaise, 0);

  const previewTds = calculateStatutoryTdsPaise(
    350000,
    partner.fyCumulativePaidPaise,
    Boolean(partner.pan)
  );

  const section = ['home', 'submit', 'tracker', 'statements'].includes(activeSection)
    ? activeSection
    : 'home';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dpdpAgreed) {
      setSubmitFeedback({ ok: false, text: 'Please confirm DPDP consent notice before submitting.' });
      return;
    }
    const res = submitPartnerReferral({
      partnerId: partner.id,
      targetName: targetName.trim(),
      phone: targetPhone.trim(),
      type: refType,
      serviceLine,
    });
    setSubmitFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setTargetName('');
      setTargetPhone('');
    }
  };

  const handleDownloadStatement = () => {
    downloadCsv(
      `allfix-partner-${partner.code}-statement.csv`,
      ['Ledger ID', 'Reference', 'Gross (INR)', 'TDS (INR)', 'Net (INR)', 'State', 'UTR'],
      partnerLedger.map((l) => [
        l.id,
        l.refLabel,
        (l.grossAmountPaise / 100).toFixed(2),
        (l.tdsPaise / 100).toFixed(2),
        (l.netAmountPaise / 100).toFixed(2),
        l.state,
        l.utrNumber || 'Pending',
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t.appPartnerTitle}</h1>
          <p className="mt-1 text-xs text-slate-500 font-mono">
            {partner.name} · Code {partner.code} · PAN {maskPan(partner.pan)} · UPI {partner.upiId}
          </p>
        </div>

        <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
          {(['en', 'gu', 'hi'] as LanguageCode[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setLanguage(lang)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                language === lang ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              {lang === 'en' ? 'EN' : lang === 'gu' ? 'ગુજરાતી' : 'हिन्दी'}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">{t.earned}</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-amber-700">
            {formatPaise(earnedPaise)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">{t.approved}</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-blue-700">
            {formatPaise(approvedPaise)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">{t.paid}</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {formatPaise(paidPaise)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">FY Cumulative Paid</div>
          <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {formatPaise(partner.fyCumulativePaidPaise)}
          </div>
        </div>
      </div>

      {/* Home & Submit Split */}
      {(section === 'home' || section === 'submit') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">{t.referralCode}</h2>
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-100 px-4 py-3">
                <span className="font-mono text-base font-bold text-slate-900">{partner.code}</span>
                <button
                  type="button"
                  onClick={() => notify(`Copied referral link: https://allfixfacility.com/r/${partner.code}`)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy WhatsApp Link
                </button>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 shrink-0">
                  <QrCode className="h-10 w-10 text-slate-800" />
                </div>
                <p>
                  First-submitted E.164 phone number automatically locks attribution to your PAN/UPI account.
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                <strong>Tax Rule:</strong> {previewTds.reason}. Placement milestone ₹3,500 &rarr; TDS{' '}
                <span className="font-mono font-semibold">{formatPaise(previewTds.tdsPaise)}</span>.
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">{t.submitReferral}</h2>
                <button
                  type="button"
                  onClick={() => setActiveSection('tracker')}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  View Tracker ({partnerRefs.length})
                </button>
              </div>

              {submitFeedback && (
                <div
                  className={`rounded-lg border p-3 text-xs font-medium ${
                    submitFeedback.ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-red-200 bg-red-50 text-red-900'
                  }`}
                >
                  {submitFeedback.text}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {(['Candidate', 'Corporate Lead'] as const).map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setRefType(tp)}
                    className={`min-h-[42px] rounded-lg border text-xs font-semibold ${
                      refType === tp
                        ? 'border-blue-700 bg-blue-50 text-blue-800'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {tp}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder={refType === 'Candidate' ? 'Candidate Full Name' : 'Company / Contact Name'}
                  value={targetName}
                  onChange={(e) => setTargetName(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="tel"
                  required
                  placeholder="10-Digit Mobile"
                  value={targetPhone}
                  onChange={(e) => setTargetPhone(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono tabular-nums"
                />
                <select
                  value={serviceLine}
                  onChange={(e) => setServiceLine(e.target.value as ServiceLine)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="Security Guards">Security Guards</option>
                  <option value="Recruitment">Recruitment</option>
                  <option value="Solar Panel Cleaning">Solar Panel Cleaning</option>
                  <option value="Housekeeping">Housekeeping</option>
                  <option value="Deep Cleaning">Deep Cleaning</option>
                </select>
              </div>

              <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dpdpAgreed}
                  onChange={(e) => setDpdpAgreed(e.target.checked)}
                  className="mt-0.5 accent-blue-700"
                />
                <span>
                  DPDP Consent ({partner.dpdpConsentVersion}): Individual consented to share phone number for Allfix evaluation.
                </span>
              </label>

              <button
                type="submit"
                className="flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <Send className="h-3.5 w-3.5" />
                Submit & Lock Phone Attribution
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tracker */}
      {(section === 'home' || section === 'tracker') && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-900">
            Referral Attribution Pipeline ({partnerRefs.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500">
                  <th className="px-5 py-3">Referred Entity</th>
                  <th className="px-4 py-3">Type & Service</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Clawback Window</th>
                  <th className="px-5 py-3 text-right">Est. Commission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {partnerRefs.map((ref) => (
                  <tr key={ref.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-slate-900">{ref.targetName}</div>
                      <div className="font-mono text-slate-500">{ref.targetPhoneE164}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {ref.type} · {ref.serviceLine}
                    </td>
                    <td className="px-4 py-3 font-semibold text-blue-700">{ref.status}</td>
                    <td className="px-4 py-3 text-slate-600">{ref.clawbackUntil}</td>
                    <td className="px-5 py-3 text-right font-mono font-bold text-emerald-700 tabular-nums">
                      {formatPaise(ref.commissionPaise)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TDS Statements */}
      {(section === 'home' || section === 'statements') && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <span className="text-sm font-semibold text-slate-900">
              Payout & Statutory TDS Statements
            </span>
            <button
              type="button"
              onClick={handleDownloadStatement}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export Statement CSV
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {partnerLedger.map((l) => (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{l.refLabel}</div>
                  <div className="font-mono text-slate-500 mt-0.5 tabular-nums">
                    Gross {formatPaise(l.grossAmountPaise)} · TDS -{formatPaise(l.tdsPaise)} · {l.createdAt}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-emerald-700 tabular-nums">
                    {formatPaise(l.netAmountPaise)}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    {l.state} {l.utrNumber ? `· UTR ${l.utrNumber}` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
