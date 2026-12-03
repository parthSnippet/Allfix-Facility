import React, { useState } from 'react';
import { CheckCircle2, Download, IndianRupee, Lock, ShieldCheck } from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { downloadCsv, formatPaise, maskPan } from '../../utils/formatters';

export const AdminFinanceComplianceView: React.FC = () => {
  const {
    ledger,
    invoices,
    payoutBatches,
    consents,
    auditLogs,
    staff,
    approveLedgerEntry,
    executeRazorpayPayoutBatch,
    markInvoicePaid,
    withdrawConsent,
  } = useAllfix();

  const [approverNote, setApproverNote] = useState('2FA Verified · Gaurang Patel');
  const [confirmStep2, setConfirmStep2] = useState(false);

  const accruedCount = ledger.filter((l) => l.state === 'Accrued').length;
  const approvedEntries = ledger.filter((l) => l.state === 'Approved');
  const approvedNetPaise = approvedEntries.reduce((s, e) => s + e.netAmountPaise, 0);
  const totalTdsDeductedPaise = ledger.reduce((s, e) => s + e.tdsPaise, 0);

  const handleExportPsara = () => {
    downloadCsv(
      'allfix-psara-guard-register.csv',
      ['Staff ID', 'Name', 'Phone', 'Police Verified', 'PSARA Licence', 'PSARA Expiry', 'UAN', 'ESIC'],
      staff.map((s) => [
        s.id,
        s.name,
        s.phoneE164,
        s.policeVerified ? 'Yes' : 'Pending',
        s.psaraLicenceNo || 'N/A',
        s.psaraExpiry || 'N/A',
        s.uan,
        s.esic,
      ])
    );
  };

  const handleExportTally = () => {
    downloadCsv(
      'allfix-tally-payroll-ledger.csv',
      ['Entry ID', 'Account Type', 'Owner', 'Masked PAN', 'Gross (INR)', 'TDS (INR)', 'Net (INR)', 'State', 'UTR'],
      ledger.map((l) => [
        l.id,
        l.accountType,
        l.ownerName,
        maskPan(l.pan),
        (l.grossAmountPaise / 100).toFixed(2),
        (l.tdsPaise / 100).toFixed(2),
        (l.netAmountPaise / 100).toFixed(2),
        l.state,
        l.utrNumber || '-',
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Statutory Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-6 text-xs">
          <div>
            <span className="text-slate-500">Accrued Pending Review:</span>{' '}
            <strong className="font-mono tabular-nums text-slate-900">{accruedCount}</strong>
          </div>
          <div>
            <span className="text-slate-500">Ready for RazorpayX Batch:</span>{' '}
            <strong className="font-mono tabular-nums text-blue-700">{formatPaise(approvedNetPaise)}</strong>
          </div>
          <div>
            <span className="text-slate-500">FY Statutory TDS Tracked:</span>{' '}
            <strong className="font-mono tabular-nums text-emerald-700">{formatPaise(totalTdsDeductedPaise)}</strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportPsara}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            PSARA Register CSV
          </button>
          <button
            type="button"
            onClick={handleExportTally}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Payroll & Tally CSV
          </button>
        </div>
      </div>

      {/* Append-Only Financial Ledger + 2-Step RazorpayX Batch */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Append-Only Paise Financial Ledger & TDS Engine
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Immutable credit/debit rows · Auto-calculates 2% TDS above ₹20,000 FY threshold (20% without PAN)
            </p>
          </div>

          {approvedEntries.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {!confirmStep2 ? (
                <button
                  type="button"
                  onClick={() => setConfirmStep2(true)}
                  className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <IndianRupee className="h-3.5 w-3.5" />
                  Initiate RazorpayX Batch ({approvedEntries.length})
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5">
                  <Lock className="h-3.5 w-3.5 text-blue-700" />
                  <input
                    type="text"
                    value={approverNote}
                    onChange={(e) => setApproverNote(e.target.value)}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs w-44"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      executeRazorpayPayoutBatch(approverNote);
                      setConfirmStep2(false);
                    }}
                    className="rounded-md bg-emerald-700 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Confirm 2-Step Payout
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmStep2(false)}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-medium">
                <th className="px-4 py-3">Entry & Reference</th>
                <th className="px-4 py-3">Payee & Masked PAN / UPI</th>
                <th className="px-4 py-3 text-right">Gross</th>
                <th className="px-4 py-3 text-right">TDS</th>
                <th className="px-4 py-3 text-right">Net Payable</th>
                <th className="px-4 py-3">State / UTR</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledger.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="font-mono font-semibold text-slate-900">{row.id}</div>
                    <div className="text-slate-500 mt-0.5">{row.refLabel}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">
                      {row.ownerName} · {row.accountType}
                    </div>
                    <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                      PAN {maskPan(row.pan)} · {row.upiId}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                    {formatPaise(row.grossAmountPaise)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-amber-700">
                    -{formatPaise(row.tdsPaise)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-slate-900">
                    {formatPaise(row.netAmountPaise)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-semibold ${
                        row.state === 'Paid'
                          ? 'text-emerald-700'
                          : row.state === 'Approved'
                          ? 'text-blue-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {row.state}
                    </span>
                    {row.utrNumber && (
                      <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                        UTR {row.utrNumber}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {row.state === 'Accrued' ? (
                      <button
                        type="button"
                        onClick={() => approveLedgerEntry(row.id)}
                        className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                      >
                        Approve
                      </button>
                    ) : row.state === 'Approved' ? (
                      <span className="text-[11px] text-blue-700 font-medium">Queued</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                        <CheckCircle2 className="h-3 w-3" /> Settled
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* GST Invoices + Payout Batches + DPDP Consent & Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-900">
            Client GST Invoices & Razorpay Links
          </div>
          <div className="divide-y divide-slate-100">
            {invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between gap-4 px-5 py-3.5 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">
                    {inv.invoiceNumber} · {inv.clientName}
                  </div>
                  <div className="mt-0.5 text-slate-500 font-mono tabular-nums">
                    {inv.serviceLine} · Total {formatPaise(inv.totalPaise)} (incl. GST)
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {inv.status === 'Paid' ? (
                    <span className="font-semibold text-emerald-700">Paid</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markInvoicePaid(inv.id)}
                      className="rounded-md border border-blue-700 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50"
                    >
                      Mark Razorpay Paid
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 px-5 py-3 bg-slate-50 text-xs font-semibold text-slate-700">
            Executed Payout Batches ({payoutBatches.length})
          </div>
          <div className="divide-y divide-slate-100">
            {payoutBatches.map((b) => (
              <div key={b.id} className="px-5 py-3 text-xs">
                <div className="flex items-center justify-between font-semibold text-slate-900">
                  <span className="font-mono">{b.batchCode}</span>
                  <span className="font-mono tabular-nums text-emerald-700">{formatPaise(b.totalNetPaise)}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  {b.count} transfers · TDS {formatPaise(b.totalTdsPaise)} · {b.approvedBy} · {b.executedAt}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* DPDP Compliance & Consent Ledger */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <span className="text-sm font-semibold text-slate-900">
              DPDP 2025/2027 Consent Records & Security Audit
            </span>
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
            {consents.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">
                    {c.personName} · <span className="font-mono">{c.phoneE164}</span>
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    {c.purpose} · {c.version} · {c.timestamp}
                  </div>
                </div>
                {c.status === 'Granted' ? (
                  <button
                    type="button"
                    onClick={() => withdrawConsent(c.id)}
                    className="rounded border border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 shrink-0"
                  >
                    Withdraw
                  </button>
                ) : (
                  <span className="text-[11px] font-semibold text-red-700 shrink-0">Withdrawn</span>
                )}
              </div>
            ))}
          </div>
          <div className="border-t border-slate-200 px-5 py-2.5 bg-slate-50 text-xs font-semibold text-slate-700">
            1-Year Security & Access Audit Log ({auditLogs.length})
          </div>
          <div className="divide-y divide-slate-100 max-h-44 overflow-y-auto">
            {auditLogs.slice(0, 5).map((a) => (
              <div key={a.id} className="px-5 py-2.5 text-[11px]">
                <span className="font-semibold text-slate-800">{a.action}</span> · {a.detail}{' '}
                <span className="text-slate-400">({a.timestamp})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
