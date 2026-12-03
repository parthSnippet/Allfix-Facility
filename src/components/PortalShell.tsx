import React, { useState } from 'react';
import { CheckCircle2, LogOut, Menu, RotateCcw, ShieldCheck, X, Zap } from 'lucide-react';
import { useAllfix } from '../context/AllfixContext';
import { DemoAccount } from '../types/allfix';
import { CallAndDoModal } from './CallAndDoModal';

interface PortalShellProps {
  children: React.ReactNode;
}

function getNavLinksForUser(user: DemoAccount): { id: string; label: string }[] {
  switch (user.role) {
    case 'admin':
      return [
        { id: 'dashboard', label: 'Command' },
        { id: 'leads', label: 'Leads & Quotes' },
        { id: 'recruitment', label: 'Recruitment' },
        { id: 'operations', label: 'Operations' },
        { id: 'finance', label: 'Finance & Legal' },
      ];
    case 'staff':
      return user.entityId === 'STF-01'
        ? [
            { id: 'shifts', label: 'Route Roadmap' },
            { id: 'execute', label: 'Check-In & Proof' },
            { id: 'patrol', label: 'Patrol QR' },
            { id: 'earnings', label: 'Attendance & Wages' },
            { id: 'supervisor', label: 'Supervisor Roster' },
          ]
        : [
            { id: 'shifts', label: 'Assigned Shifts' },
            { id: 'execute', label: 'Check-In & Proof' },
            { id: 'patrol', label: 'Patrol QR' },
            { id: 'earnings', label: 'Attendance & Wages' },
          ];
    case 'client':
      return [
        { id: 'overview', label: 'Contracts' },
        { id: 'schedule', label: 'Visit Schedule' },
        { id: 'proofs', label: 'Proof Gallery' },
        { id: 'billing', label: 'Billing & SLA' },
      ];
    case 'partner':
      return [
        { id: 'home', label: 'Dashboard & QR' },
        { id: 'submit', label: 'Submit Referral' },
        { id: 'tracker', label: 'Pipeline Tracker' },
        { id: 'statements', label: 'TDS Statements' },
      ];
    case 'vendor':
      return [
        { id: 'offers', label: 'Job Offers' },
        { id: 'active', label: 'Active Jobs' },
        { id: 'ledger', label: 'Settlement Ledger' },
        { id: 'settings', label: 'Areas & Rate Card' },
      ];
    case 'society':
      if (user.societySubRole === 'gatekeeper') {
        return [
          { id: 'gate', label: 'Visitor & QR Gate' },
          { id: 'patrols', label: 'Guard Patrol Logs' },
        ];
      }
      if (user.societySubRole === 'society_admin') {
        return [
          { id: 'directory', label: 'Flats & Billing' },
          { id: 'notices', label: 'Notices' },
          { id: 'sla', label: 'Complaint SLA' },
        ];
      }
      return [
        { id: 'home', label: 'Flat & Dues' },
        { id: 'services', label: 'Book Verified Pro' },
        { id: 'visitors', label: 'Visitor QR Pass' },
        { id: 'complaints', label: 'Helpdesk' },
      ];
    default:
      return [];
  }
}

export const PortalShell: React.FC<PortalShellProps> = ({ children }) => {
  const {
    currentUser,
    activeSection,
    setActiveSection,
    logout,
    toastMessage,
    resetAllData,
  } = useAllfix();
  const [callAndDoOpen, setCallAndDoOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  if (!currentUser) return null;

  const navLinks = getNavLinksForUser(currentUser);
  const canUseCallAndDo =
    currentUser.role === 'admin' ||
    currentUser.role === 'client' ||
    (currentUser.role === 'society' && currentUser.societySubRole === 'resident');

  const activeNavLabel =
    navLinks.find((l) => l.id === activeSection)?.label || navLinks[0]?.label || currentUser.roleLabel;

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#14181F] flex">
      {/* Desktop Left Operations Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between bg-[#14181F] text-[#E6E4DE] border-r border-[#2C3440]">
        <div className="space-y-6 p-5">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => navLinks[0] && setActiveSection(navLinks[0].id)}
            className="text-left text-lg font-display font-bold tracking-tight text-white whitespace-nowrap cursor-pointer"
          >
            Allfix Facility
          </button>

          {/* Signed-In Role Ledger Card */}
          <div className="rounded-sm border border-[#2C3440] bg-[#1C222B] p-3.5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>{currentUser.roleLabel}</span>
            </div>
            <div className="text-sm font-semibold text-white">{currentUser.displayName}</div>
            <div className="text-xs text-[#9BA3B0] leading-snug">{currentUser.organization}</div>
          </div>

          {/* Role Navigation Links */}
          <nav className="space-y-1">
            {navLinks.map((link) => {
              const active = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => setActiveSection(link.id)}
                  className={`w-full text-left rounded-sm px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F3D5E] text-white font-semibold'
                      : 'text-[#B7BEC9] hover:bg-[#1C222B] hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Workspace Actions */}
        <div className="border-t border-[#2C3440] p-4 space-y-2">
          {canUseCallAndDo && (
            <button
              type="button"
              onClick={() => setCallAndDoOpen(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-sm bg-[#B91C1C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#991B1B] whitespace-nowrap cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5" />
              Call & Do SOS
            </button>
          )}

          <button
            type="button"
            onClick={resetAllData}
            className="flex w-full items-center justify-center gap-1.5 rounded-sm border border-[#2C3440] bg-[#1C222B] px-3 py-2 text-xs font-medium text-[#CBD2DC] hover:text-white whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Data
          </button>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-1.5 rounded-sm border border-[#3B4454] bg-transparent px-3 py-2 text-xs font-semibold text-white hover:bg-[#1C222B] whitespace-nowrap cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Context Bar */}
        <header className="sticky top-0 z-40 border-b border-[#DCD8CF] bg-white">
          <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen((v) => !v)}
                className="lg:hidden flex h-9 w-9 items-center justify-center rounded-sm border border-[#C9C4B8] text-[#14181F] hover:bg-[#EFECE5] shrink-0 cursor-pointer"
                aria-label={mobileDrawerOpen ? 'Close menu' : 'Open menu'}
              >
                {mobileDrawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>

              <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0 truncate">
                <button
                  type="button"
                  onClick={() => navLinks[0] && setActiveSection(navLinks[0].id)}
                  className="lg:hidden font-display font-bold text-[#14181F] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Allfix Facility
                </button>
                <span className="lg:hidden text-[#9BA3B0]" aria-hidden="true">/</span>
                <span className="font-semibold text-[#14181F] truncate">{activeNavLabel}</span>
                <span className="hidden sm:inline text-[#9BA3B0]" aria-hidden="true">·</span>
                <span className="hidden sm:inline text-xs font-mono text-[#525B68] truncate">
                  {currentUser.displayName} ({currentUser.roleLabel})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {canUseCallAndDo && (
                <button
                  type="button"
                  onClick={() => setCallAndDoOpen(true)}
                  className="lg:hidden flex items-center gap-1 rounded-sm bg-[#B91C1C] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#991B1B] whitespace-nowrap cursor-pointer"
                >
                  <Zap className="h-3 w-3" />
                  Call & Do SOS
                </button>
              )}

              <button
                type="button"
                onClick={resetAllData}
                className="lg:hidden hidden sm:flex items-center gap-1 rounded-sm border border-[#C9C4B8] bg-white px-2.5 py-1.5 text-xs font-medium text-[#525B68] hover:text-[#14181F] whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Data
              </button>

              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-1.5 rounded-sm border border-[#C9C4B8] bg-white px-3 py-1.5 text-xs font-semibold text-[#14181F] hover:bg-[#EFECE5] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileDrawerOpen && (
            <div className="lg:hidden border-t border-[#DCD8CF] bg-[#14181F] text-white px-4 py-4 space-y-3">
              <div className="text-xs text-[#9BA3B0]">
                <strong className="text-white">{currentUser.displayName}</strong> · {currentUser.organization}
              </div>
              <div className="grid grid-cols-1 gap-1">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(link.id);
                      setMobileDrawerOpen(false);
                    }}
                    className={`w-full text-left rounded-sm px-3 py-2 text-xs font-medium cursor-pointer ${
                      activeSection === link.id
                        ? 'bg-[#0F3D5E] text-white font-semibold'
                        : 'text-[#CBD2DC] hover:bg-[#1C222B]'
                    }`}
                  >
                    {link.label}
                  </button>
                ))}
              </div>
              <div className="pt-2 border-t border-[#2C3440] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    resetAllData();
                    setMobileDrawerOpen(false);
                  }}
                  className="flex items-center gap-1.5 rounded-sm border border-[#2C3440] bg-[#1C222B] px-3 py-1.5 text-xs font-medium text-[#CBD2DC] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset Data
                </button>
              </div>
            </div>
          )}

          {/* Mobile Compact Quick Tabs */}
          <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto border-t border-[#ECE8DF] bg-[#FAF9F5] px-4 py-2">
            {navLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => setActiveSection(link.id)}
                className={`rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  activeSection === link.id
                    ? 'bg-[#14181F] text-white'
                    : 'bg-white text-[#4E5663] border border-[#DCD8CF]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
        </header>

        {/* Live Action Notification Toast */}
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 flex max-w-md items-center gap-2.5 rounded-sm border border-[#2C3440] bg-[#14181F] px-4 py-3 text-sm text-white shadow-lg">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Active Role Viewport */}
        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 sm:px-6 py-6">
          {children}
        </main>

        <footer className="border-t border-[#DCD8CF] bg-white py-4 px-6 text-xs text-[#525B68]">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2">
            <span>Allfix Facility · Mota Varachha, Surat · Signed in as {currentUser.roleLabel}</span>
            <span className="font-mono">+91 90817 67681 · hello.allfix@gmail.com · allfixfacility.com</span>
          </div>
        </footer>
      </div>

      <CallAndDoModal open={callAndDoOpen} onClose={() => setCallAndDoOpen(false)} />
    </div>
  );
};
