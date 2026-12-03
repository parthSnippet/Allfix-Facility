import React, { useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck, UserCheck, Zap } from 'lucide-react';
import { useAllfix } from '../context/AllfixContext';
import { DEMO_ACCOUNTS } from '../data/authAccounts';
import { ASSET_DEEP_CLEAN_AFTER } from '../data/seedData';
import { DemoAccount } from '../types/allfix';
import { CallAndDoModal } from './CallAndDoModal';
import { Button, PrimaryButton } from './ui/Button';
import { DataTable, DataTableColumn } from './ui/DataTable';
import { FormInput, FormSelect } from './ui/FormInput';
import { LoadingIndicator } from './ui/LoadingIndicator';
import { PageLayout } from './ui/PageLayout';

export const LoginView: React.FC = () => {
  const { login, loginAsAccount } = useAllfix();
  const [selectedAccountId, setSelectedAccountId] = useState(DEMO_ACCOUNTS[0].id);
  const [identifier, setIdentifier] = useState(DEMO_ACCOUNTS[0].identifier);
  const [passcode, setPasscode] = useState(DEMO_ACCOUNTS[0].passcode);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [callAndDoOpen, setCallAndDoOpen] = useState(false);

  const handleRoleSelectChange = (accountId: string) => {
    setSelectedAccountId(accountId);
    const acc = DEMO_ACCOUNTS.find((a) => a.id === accountId);
    if (acc) {
      setIdentifier(acc.identifier);
      setPasscode(acc.passcode);
      setErrorMsg(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!identifier.trim() || !passcode.trim()) {
      setErrorMsg('Enter both a login identifier and passcode to continue.');
      return;
    }

    setSigningIn(true);
    setTimeout(() => {
      const res = login(identifier, passcode);
      setSigningIn(false);
      if (!res.ok) {
        setErrorMsg(res.message);
      }
    }, 200);
  };

  const credentialColumns: DataTableColumn<DemoAccount>[] = [
    {
      key: 'role',
      header: 'Role & Identity',
      render: (acc) => (
        <div>
          <div className="font-semibold text-[#14181F]">{acc.roleLabel}</div>
          <div className="text-[#525B68] mt-0.5">{acc.displayName}</div>
        </div>
      ),
    },
    {
      key: 'scope',
      header: 'Workspace Scope',
      className: 'text-[#4E5663] max-w-[220px]',
      render: (acc) => acc.organization,
    },
    {
      key: 'loginId',
      header: 'Login ID',
      className: 'font-mono text-[#14181F] whitespace-nowrap',
      render: (acc) => acc.identifier,
    },
    {
      key: 'passcode',
      header: 'Passcode',
      className: 'font-mono text-[#4E5663] whitespace-nowrap',
      render: (acc) => acc.passcode,
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      className: 'whitespace-nowrap',
      render: (acc) => (
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleRoleSelectChange(acc.id)}
            className="rounded-sm border border-[#C9C4B8] bg-white px-2.5 py-1 text-[11px] font-medium text-[#14181F] hover:bg-[#EFECE5] cursor-pointer"
          >
            Fill
          </button>
          <button
            type="button"
            onClick={() => loginAsAccount(acc.id)}
            className="inline-flex items-center gap-1 rounded-sm bg-[#14181F] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0F3D5E] cursor-pointer"
          >
            <UserCheck className="h-3 w-3" />
            Sign In
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="pb-12 space-y-8">
      <section className="border-b border-[#DCD8CF] bg-[#FAF9F5] af-drafting-grid py-8 sm:py-10">
        <PageLayout>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-2xl">
              <div className="text-xs font-mono font-semibold text-[#92400E] bg-[#FEF3C7] border border-[#F59E0B]/40 rounded-sm px-2.5 py-1 inline-block">
                DEMO ONLY · Role-Based Evaluation Access
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#14181F]">
                Portal Sign-In
              </h1>
              <p className="text-sm text-[#4E5663]">
                Choose a role profile or enter demo credentials below to sign in without OTP verification. Signing out returns you to the public site so you can switch roles anytime.
              </p>
            </div>
          </div>
        </PageLayout>
      </section>

      <PageLayout>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Role-Based Sign-In Form */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-sm border border-[#DCD8CF] bg-white p-6 sm:p-8 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="rounded-sm border border-[#E5BABA] bg-[#FFF5F5] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
                  {errorMsg}
                </div>
              )}

              <FormSelect
                label="Select Role Identity (DEMO ONLY)"
                value={selectedAccountId}
                onChange={(e) => handleRoleSelectChange(e.target.value)}
                options={DEMO_ACCOUNTS.map((acc) => ({
                  value: acc.id,
                  label: `${acc.roleLabel} — ${acc.displayName}`,
                }))}
              />

              <FormInput
                label="Email or Registered Mobile (+91)"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@allfixfacility.com or 9825300101"
                className="font-mono"
              />

              <FormInput
                label="Demo Passcode (No Real OTP Required)"
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter demo passcode"
                className="font-mono"
              />

              <PrimaryButton type="submit" disabled={signingIn} className="w-full">
                {signingIn ? (
                  <LoadingIndicator compact label="Opening Workspace..." />
                ) : (
                  <>
                    Sign In to Role Workspace
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </PrimaryButton>
            </form>

            <div className="border-t border-[#ECE8DF] pt-5 space-y-4">
              <div className="flex items-start gap-2 text-xs text-[#4E5663]">
                <ShieldCheck className="h-4 w-4 text-[#15803D] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#14181F]">DEMO ONLY:</strong> Each login opens a guarded, role-scoped workspace. State changes persist in session memory while testing across accounts.
                </span>
              </div>
              <div className="rounded-sm border border-[#DCD8CF] bg-[#FAF9F5] p-1.5">
                <img
                  src={ASSET_DEEP_CLEAN_AFTER}
                  alt="Allfix Facility commercial facility operations"
                  referrerPolicy="no-referrer"
                  className="h-28 w-full object-cover"
                />
                <div className="bg-[#14181F] px-3 py-2 text-xs text-[#E6E4DE] font-medium">
                  Admin ERP · Field Staff · Client Contracts · Partner/Vendor · Society Portal
                </div>
              </div>
            </div>
          </div>

          {/* Right: DEMO ONLY Role Credentials Directory */}
          <div className="lg:col-span-7 flex flex-col space-y-3">
            <div className="rounded-sm border border-[#DCD8CF] bg-white px-5 py-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#0F3D5E] shrink-0" />
                <h2 className="text-base font-bold text-[#14181F]">
                  DEMO ONLY — Evaluation Credentials Directory
                </h2>
              </div>
              <span className="text-xs font-mono font-medium text-[#92400E]">
                Demo-only accounts · Instant 1-click sign-in
              </span>
            </div>

            <DataTable
              columns={credentialColumns}
              rows={DEMO_ACCOUNTS}
              rowKey={(acc) => acc.id}
            />
          </div>
        </section>
      </PageLayout>

      {/* Public Instant Support Band */}
      <PageLayout>
        <section className="rounded-sm border border-[#2C3440] bg-[#14181F] text-white p-6 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-red-400">
              <Zap className="h-4 w-4" />
              <span>Call & Do — Immediate Roadside & Electrical Dispatch</span>
            </div>
            <p className="text-xs text-[#B7BEC9]">
              Need instant assistance in Surat without signing into a portal account? Request immediate dispatch for tyre punctures, electrical faults, or plumbing leaks.
            </p>
          </div>
          <Button variant="danger" onClick={() => setCallAndDoOpen(true)}>
            <Zap className="h-4 w-4" />
            Request Call & Do
          </Button>
        </section>
      </PageLayout>

      <CallAndDoModal open={callAndDoOpen} onClose={() => setCallAndDoOpen(false)} />
    </div>
  );
};
