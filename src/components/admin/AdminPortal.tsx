import React from 'react';
import { CalendarClock, ClipboardList, IndianRupee, LayoutGrid, Users } from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { AdminDashboardView } from './AdminDashboardView';
import { AdminFinanceComplianceView } from './AdminFinanceComplianceView';
import { AdminLeadsView } from './AdminLeadsView';
import { AdminOperationsView } from './AdminOperationsView';
import { AdminRecruitmentView } from './AdminRecruitmentView';

type AdminTab = 'dashboard' | 'leads' | 'recruitment' | 'operations' | 'finance';

const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Executive Command', icon: LayoutGrid },
  { id: 'leads', label: 'Leads & Quotes', icon: ClipboardList },
  { id: 'recruitment', label: 'Recruitment & HR', icon: Users },
  { id: 'operations', label: 'Dispatch & Shifts', icon: CalendarClock },
  { id: 'finance', label: 'Finance & Compliance', icon: IndianRupee },
];

export const AdminPortal: React.FC = () => {
  const { activeSection, setActiveSection } = useAllfix();
  const activeTab: AdminTab = TABS.some((t) => t.id === activeSection)
    ? (activeSection as AdminTab)
    : 'dashboard';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCD8CF] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#14181F]">
            Super Admin & Operations Command
          </h1>
          <p className="mt-1 text-xs text-[#525B68]">
            Surat HQ · Unified Lead, Workforce, Recruitment, Ledger & Compliance Engine
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-sm border border-[#DCD8CF] bg-[#EFECE5] p-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 interactive-surface cursor-pointer ${
                  active
                    ? 'bg-[#14181F] text-white'
                    : 'text-[#4E5663] hover:text-[#14181F]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'dashboard' && <AdminDashboardView onNavigateTab={setActiveSection} />}
      {activeTab === 'leads' && <AdminLeadsView />}
      {activeTab === 'recruitment' && <AdminRecruitmentView />}
      {activeTab === 'operations' && <AdminOperationsView />}
      {activeTab === 'finance' && <AdminFinanceComplianceView />}
    </div>
  );
};
