import React from 'react';
import { CheckCircle2, MapPin, Wrench } from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { TRANSLATIONS } from '../../data/translations';
import { LanguageCode } from '../../types/allfix';
import { formatPaise, maskPan } from '../../utils/formatters';

export const VendorPortal: React.FC = () => {
  const {
    currentUser,
    activeSection,
    setActiveSection,
    vendors,
    vendorOffers,
    ledger,
    language,
    setLanguage,
    toggleVendorAvailability,
    respondVendorOffer,
    completeVendorJob,
  } = useAllfix();

  const t = TRANSLATIONS[language];
  const vendor = vendors.find((v) => v.id === currentUser?.entityId) || vendors[0];
  const myOffers = vendorOffers.filter((o) => o.vendorId === vendor.id);
  const newOffers = myOffers.filter((o) => o.status === 'Offered');
  const activeJobs = myOffers.filter((o) => o.status === 'Accepted');
  const myLedger = ledger.filter((l) => l.ownerId === vendor.id);

  const section = ['offers', 'active', 'ledger', 'settings'].includes(activeSection)
    ? activeSection
    : 'offers';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{vendor.name}</h1>
          <p className="mt-1 text-xs text-slate-500 font-mono">
            {vendor.locality} · Pincodes {vendor.pincodes.join(', ')} · Share {Math.round(vendor.revShareBps / 100)}% · PAN {maskPan(vendor.pan)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => toggleVendorAvailability(vendor.id)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold ${
              vendor.available
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'border border-slate-300 bg-white text-slate-700'
            }`}
          >
            {vendor.available ? t.availableOnline : t.unavailableOffline}
          </button>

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
      </div>

      {/* Offers */}
      {section === 'offers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              {t.jobOffers} ({newOffers.length})
            </h2>
            <button
              type="button"
              onClick={() => setActiveSection('active')}
              className="text-xs font-semibold text-blue-700 hover:underline"
            >
              Active Jobs ({activeJobs.length})
            </button>
          </div>

          {newOffers.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No pending area broadcasts in pincodes {vendor.pincodes.join(', ')}.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {newOffers.map((offer) => (
                <div key={offer.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                  <div>
                    {offer.isEmergency && (
                      <div className="text-xs font-bold text-red-700 mb-1">
                        Urgent Call & Do Dispatch
                      </div>
                    )}
                    <h3 className="text-base font-bold text-slate-900">{offer.title}</h3>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>{offer.locality} · {offer.distanceKm} km away</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs font-mono tabular-nums">
                    <span className="text-slate-600">Bill: {formatPaise(offer.customerBillPaise)}</span>
                    <span className="font-bold text-emerald-700">
                      Your Share: {formatPaise(offer.vendorSharePaise)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => respondVendorOffer(offer.id, false)}
                      className="min-h-[42px] rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {t.rejectOffer}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        respondVendorOffer(offer.id, true);
                        setActiveSection('active');
                      }}
                      className="min-h-[42px] rounded-lg bg-blue-700 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      {t.acceptOffer}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Active Jobs */}
      {section === 'active' && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            {t.activeJobs} ({activeJobs.length})
          </h2>
          {activeJobs.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Accept an area job offer to begin execution.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {activeJobs.map((job) => (
                <div key={job.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                  <div>
                    <div className="text-xs font-mono text-slate-500">{job.jobId} · {job.serviceLine}</div>
                    <h3 className="mt-1 text-base font-bold text-slate-900">{job.title}</h3>
                    <div className="mt-1 text-xs text-slate-600">
                      {job.locality} · Customer Bill {formatPaise(job.customerBillPaise)} · Net Share{' '}
                      {formatPaise(job.vendorSharePaise)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      completeVendorJob(job.id);
                      setActiveSection('ledger');
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Upload Completion Bill & Credit Ledger
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Settlement Ledger */}
      {section === 'ledger' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-900">
            {t.settlements} ({myLedger.length})
          </div>
          <div className="divide-y divide-slate-100">
            {myLedger.map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{entry.refLabel}</div>
                  <div className="font-mono text-slate-500 mt-0.5 tabular-nums">
                    Share {formatPaise(entry.grossAmountPaise)} · TDS -{formatPaise(entry.tdsPaise)} · {entry.createdAt}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-emerald-700 tabular-nums">
                    {formatPaise(entry.netAmountPaise)}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500">
                    {entry.state} {entry.utrNumber ? `· UTR ${entry.utrNumber}` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Areas & Rate Cards */}
      {section === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Wrench className="h-4 w-4 text-blue-700" />
              <span>Serviceable Rate Cards</span>
            </div>
            <div className="divide-y divide-slate-100">
              {vendor.rateCards.map((rc) => (
                <div key={rc.service} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="text-slate-700 font-medium">{rc.service}</span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">
                    {formatPaise(rc.pricePaise)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 text-xs">
            <div className="text-sm font-semibold text-slate-900">Payout & Coverage Configuration</div>
            <div>Serviceable Pincodes: <strong className="font-mono">{vendor.pincodes.join(', ')}</strong></div>
            <div>Revenue Share: <strong className="font-mono">{Math.round(vendor.revShareBps / 100)}% Vendor</strong></div>
            <div>Payout UPI: <strong className="font-mono">{vendor.upiId}</strong></div>
            <div>Police Verification: <strong className="text-emerald-700">Verified · Rating ★ {vendor.rating}</strong></div>
          </div>
        </div>
      )}
    </div>
  );
};
