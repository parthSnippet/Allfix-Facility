import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ClipboardList,
  IndianRupee,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { formatPaise } from '../../utils/formatters';

interface AdminDashboardViewProps {
  onNavigateTab: (tab: 'dashboard' | 'leads' | 'recruitment' | 'operations' | 'finance') => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onNavigateTab }) => {
  const { leads, contracts, visits, ledger, auditLogs, invoices, jobs } = useAllfix();

  const overdueLeads = leads.filter((l) => l.isOverdue).length;
  const activeContracts = contracts.filter((c) => c.status === 'Active').length;
  const todayVisits = visits.filter((v) => v.dateLabel.includes('Today'));
  const pendingCheckIns = todayVisits.filter((v) => v.state === 'Scheduled').length;
  const pendingPayoutPaise = ledger
    .filter((l) => l.state !== 'Paid')
    .reduce((sum, l) => sum + l.netAmountPaise, 0);
  const totalBilledPaise = invoices.reduce((sum, i) => sum + i.totalPaise, 0);

  const serviceBreakdown = [
    { name: 'Security Guards', revenuePaise: 14500000, marginPct: 24, activeJobs: 8 },
    { name: 'Housekeeping & Deep Cleaning', revenuePaise: 9600000, marginPct: 28, activeJobs: 6 },
    { name: 'Solar Panel Cleaning', revenuePaise: 4800000, marginPct: 34, activeJobs: 4 },
    { name: 'Event Management', revenuePaise: 7200000, marginPct: 26, activeJobs: 3 },
    { name: 'Facility Maintenance & Call & Do', revenuePaise: 3450000, marginPct: 22, activeJobs: jobs.filter((j) => j.source !== 'crm').length + 4 },
    { name: 'Recruitment & Placement', revenuePaise: 5200000, marginPct: 45, activeJobs: 5 },
  ];

  return (
    <div className="space-y-6">
      {/* Ruled 6-Column Architectural KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-6 rounded-sm border border-[#DCD8CF] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#DCD8CF]">
        <button
          type="button"
          onClick={() => onNavigateTab('leads')}
          className="text-left p-4 hover:bg-[#FAF9F5] interactive-surface cursor-pointer"
        >
          <div className="text-xs font-mono text-[#525B68]">Total Inquiries</div>
          <div className="mt-2 text-2xl font-bold text-[#14181F] tabular-nums">{leads.length}</div>
          <div className="mt-1 text-xs text-[#B45309] font-medium tabular-nums">
            {overdueLeads} overdue follow-up
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('operations')}
          className="text-left p-4 hover:bg-[#FAF9F5] interactive-surface cursor-pointer"
        >
          <div className="text-xs font-mono text-[#525B68]">Active Contracts</div>
          <div className="mt-2 text-2xl font-bold text-[#14181F] tabular-nums">{activeContracts}</div>
          <div className="mt-1 text-xs text-[#525B68]">RRULE Auto-Visits</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('operations')}
          className="text-left p-4 hover:bg-[#FAF9F5] interactive-surface cursor-pointer"
        >
          <div className="text-xs font-mono text-[#525B68]">Today&apos;s Deployments</div>
          <div className="mt-2 text-2xl font-bold text-[#14181F] tabular-nums">{todayVisits.length}</div>
          <div className="mt-1 text-xs text-[#525B68]">Surat & Hazira sites</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('operations')}
          className="text-left p-4 hover:bg-[#FAF9F5] interactive-surface cursor-pointer"
        >
          <div className="text-xs font-mono text-[#525B68]">Pending Check-Ins</div>
          <div className="mt-2 text-2xl font-bold text-[#14181F] tabular-nums">{pendingCheckIns}</div>
          <div className="mt-1 text-xs text-[#525B68]">150m Geofence enforced</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('finance')}
          className="text-left p-4 hover:bg-[#FAF9F5] interactive-surface cursor-pointer"
        >
          <div className="text-xs font-mono text-[#525B68]">Monthly Billing</div>
          <div className="mt-2 text-2xl font-bold text-[#14181F] tabular-nums">
            {formatPaise(totalBilledPaise)}
          </div>
          <div className="mt-1 text-xs text-[#15803D] font-medium">GST Invoiced</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('finance')}
          className="text-left p-4 hover:bg-[#FAF9F5] interactive-surface cursor-pointer"
        >
          <div className="text-xs font-mono text-[#525B68]">Pending Payouts</div>
          <div className="mt-2 text-2xl font-bold text-[#14181F] tabular-nums">
            {formatPaise(pendingPayoutPaise)}
          </div>
          <div className="mt-1 text-xs text-[#0F3D5E] font-medium">RazorpayX Queue</div>
        </button>
      </div>

      {/* Main 2-Column Split: Service Verticals Revenue & Margin + Live Audit & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-sm border border-[#DCD8CF] bg-white">
          <div className="flex items-center justify-between border-b border-[#DCD8CF] bg-[#FAF9F5] px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-[#14181F]">
                Service-Wise Revenue & Operating Margin
              </h2>
              <p className="text-xs text-[#525B68] mt-0.5">
                Consolidated across Surat verticals · Integer paise ledger
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('finance')}
              className="flex items-center gap-1 text-xs font-semibold text-[#0F3D5E] hover:text-[#14181F] whitespace-nowrap cursor-pointer"
            >
              Open Ledger <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DCD8CF] bg-[#EFECE5]/65 text-xs font-mono font-medium text-[#525B68]">
                  <th className="px-5 py-3">Service Vertical</th>
                  <th className="px-5 py-3 text-right">Monthly Run-Rate</th>
                  <th className="px-5 py-3 text-right">Gross Margin</th>
                  <th className="px-5 py-3 text-right">Active Deployments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE8DF]">
                {serviceBreakdown.map((row) => (
                  <tr key={row.name} className="hover:bg-[#FAF9F5]">
                    <td className="px-5 py-3 font-medium text-[#14181F]">{row.name}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums text-[#14181F]">
                      {formatPaise(row.revenuePaise)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums text-[#15803D] font-medium">
                      {row.marginPct}%
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums text-[#525B68]">
                      {row.activeJobs}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Supervisor Alerts & Audit Trail */}
        <div className="rounded-sm border border-[#DCD8CF] bg-white flex flex-col">
          <div className="flex items-center justify-between border-b border-[#DCD8CF] bg-[#FAF9F5] px-5 py-4">
            <h2 className="text-base font-semibold text-[#14181F]">System Rules & Audit Stream</h2>
            <ShieldCheck className="h-4 w-4 text-[#15803D]" />
          </div>
          <div className="divide-y divide-[#ECE8DF] flex-1 overflow-y-auto max-h-[340px]">
            {overdueLeads > 0 && (
              <div className="p-4 bg-[#FEF3C7]/45">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#92400E]">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>Supervisor Alert: {overdueLeads} Overdue Lead Follow-Up(s)</span>
                </div>
                <p className="mt-1 text-xs text-[#4E5663]">
                  Auto-flagged for immediate sales callback before SLA breach.
                </p>
              </div>
            )}
            {auditLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="p-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#14181F]">{log.action}</span>
                  <span className="font-mono text-[#787F8A] tabular-nums">{log.timestamp}</span>
                </div>
                <div className="mt-0.5 text-xs text-[#4E5663]">{log.detail}</div>
                <div className="mt-1 text-[11px] font-mono text-[#787F8A]">
                  {log.actor} · {log.target}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* End-to-End Workflow Shortcut Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 rounded-sm border border-[#DCD8CF] bg-white divide-y md:divide-y-0 md:divide-x divide-[#DCD8CF]">
        <button
          type="button"
          onClick={() => onNavigateTab('leads')}
          className="flex items-start gap-3 p-5 text-left hover:bg-[#FAF9F5] interactive-surface cursor-pointer"
        >
          <ClipboardList className="h-5 w-5 text-[#0F3D5E] mt-0.5 shrink-0" />
          <div>
            <div className="text-sm font-semibold text-[#14181F]">Lead-to-Contract Conversion</div>
            <div className="mt-1 text-xs text-[#525B68]">
              Test E.164 phone deduplication, build a GST quote, and convert with OTP into active visits.
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('recruitment')}
          className="flex items-start gap-3 p-5 text-left hover:bg-[#FAF9F5] interactive-surface cursor-pointer"
        >
          <Users className="h-5 w-5 text-[#0F3D5E] mt-0.5 shrink-0" />
          <div>
            <div className="text-sm font-semibold text-[#14181F]">Dual Recruitment Engine</div>
            <div className="mt-1 text-xs text-[#525B68]">
              Search verified guards & technicians, check PSARA expiry, and trigger 30-day retention payouts.
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('finance')}
          className="flex items-start gap-3 p-5 text-left hover:bg-[#FAF9F5] interactive-surface cursor-pointer"
        >
          <IndianRupee className="h-5 w-5 text-[#15803D] mt-0.5 shrink-0" />
          <div>
            <div className="text-sm font-semibold text-[#14181F]">Append-Only Paise Ledger</div>
            <div className="mt-1 text-xs text-[#525B68]">
              Auto-calculate PAN cumulative TDS (2% / 20%) and approve RazorpayX IMPS/UPI batch payouts.
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
