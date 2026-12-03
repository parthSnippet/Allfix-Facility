import React, { useState } from 'react';
import { Calendar, CheckCircle2, MapPin, ShieldAlert, ShieldCheck, UserPlus, WifiOff } from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';

export const AdminOperationsView: React.FC = () => {
  const { visits, contracts, staff, assignStaffToVisit } = useAllfix();
  const [selectedVisitId, setSelectedVisitId] = useState<string>(
    visits.find((v) => !v.staffId)?.id || visits[0]?.id || ''
  );
  const [assignMessage, setAssignMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const selectedVisit = visits.find((v) => v.id === selectedVisitId) || visits[0];

  // Rank staff by rule-based heuristics: skill match, PSARA eligibility, leave, distance, fairness
  const rankedStaff = [...staff].sort((a, b) => {
    if (!selectedVisit) return 0;
    const aSkill = a.skills.includes(selectedVisit.serviceLine) ? 1 : 0;
    const bSkill = b.skills.includes(selectedVisit.serviceLine) ? 1 : 0;
    if (aSkill !== bSkill) return bSkill - aSkill;
    if (a.onLeave !== b.onLeave) return a.onLeave ? 1 : -1;
    return a.distanceKm - b.distanceKm;
  });

  const handleAssign = (staffId: string) => {
    if (!selectedVisit) return;
    const res = assignStaffToVisit(selectedVisit.id, staffId);
    setAssignMessage({ ok: res.ok, text: res.message });
  };

  return (
    <div className="space-y-6">
      {/* Recurring AMC Contracts Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {contracts.map((cnt) => {
          const pct = Math.round((cnt.completedVisits / Math.max(1, cnt.totalVisits)) * 100);
          return (
            <div key={cnt.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono text-slate-500">
                    {cnt.id} · {cnt.serviceLine}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">{cnt.title}</div>
                </div>
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  {cnt.completedVisits}/{cnt.totalVisits}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-blue-700 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>{cnt.rrule}</span>
                <span>{cnt.startDate} – {cnt.endDate}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dispatch Calendar + Smart Staff Recommender */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-700" />
              <h3 className="text-sm font-semibold text-slate-900">
                Multi-Site Visit Dispatch Queue ({visits.length})
              </h3>
            </div>
            <span className="text-xs text-slate-500">Select a visit to assign or replace staff</span>
          </div>

          <div className="divide-y divide-slate-100 max-h-[540px] overflow-y-auto">
            {visits.map((v) => {
              const active = selectedVisit?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setSelectedVisitId(v.id);
                    setAssignMessage(null);
                  }}
                  className={`w-full text-left px-5 py-3.5 interactive-surface ${
                    active ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-slate-900">{v.siteName}</div>
                    <span
                      className={`text-xs font-semibold ${
                        v.state === 'Completed'
                          ? 'text-emerald-700'
                          : v.state === 'Checked In'
                          ? 'text-blue-700'
                          : v.state === 'Rescheduled'
                          ? 'text-amber-700'
                          : 'text-slate-600'
                      }`}
                    >
                      {v.state}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono">{v.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{v.serviceLine}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{v.dateLabel} ({v.windowStart}–{v.windowEnd})</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-700">
                      Assigned:{' '}
                      <strong className={v.staffName || v.vendorName ? 'text-slate-900' : 'text-red-700'}>
                        {v.staffName || v.vendorName || 'Unassigned — Standby Needed'}
                      </strong>
                    </span>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500">
                      {v.checkinLatLng && (
                        <span className="inline-flex items-center gap-1 font-mono">
                          <MapPin className="h-3 w-3 text-emerald-700" /> {v.checkinMethod}
                        </span>
                      )}
                      {v.offlinePendingSync && (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                          <WifiOff className="h-3 w-3" /> Offline Pending Sync
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rule-Based Smart Assignment Panel */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          {selectedVisit ? (
            <>
              <div className="border-b border-slate-200 pb-3">
                <div className="text-xs font-mono text-slate-500">
                  Smart Recommender · {selectedVisit.id}
                </div>
                <h3 className="mt-0.5 text-base font-bold text-slate-900">{selectedVisit.siteName}</h3>
                <div className="mt-1 text-xs text-slate-600">
                  Required Vertical: <span className="font-semibold">{selectedVisit.serviceLine}</span>
                  {selectedVisit.serviceLine === 'Security Guards' && (
                    <span className="text-emerald-700 font-medium"> · PSARA & Police KYC Enforced</span>
                  )}
                </div>
              </div>

              {assignMessage && (
                <div
                  className={`flex items-start gap-2 rounded-lg border p-3 text-xs font-medium ${
                    assignMessage.ok
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-red-200 bg-red-50 text-red-900'
                  }`}
                >
                  {assignMessage.ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                  )}
                  <span>{assignMessage.text}</span>
                </div>
              )}

              <div className="space-y-2.5">
                {rankedStaff.map((member) => {
                  const hasSkill = member.skills.includes(selectedVisit.serviceLine);
                  const psaraBlocked =
                    selectedVisit.serviceLine === 'Security Guards' &&
                    (!member.policeVerified || !member.psaraLicenceNo);
                  const isAssigned = selectedVisit.staffId === member.id;

                  return (
                    <div
                      key={member.id}
                      className={`rounded-lg border p-3.5 ${
                        psaraBlocked
                          ? 'border-red-200 bg-red-50/40'
                          : isAssigned
                          ? 'border-blue-700 bg-blue-50/50'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{member.name}</div>
                          <div className="text-xs text-slate-500">{member.role}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAssign(member.id)}
                          className={`flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                            psaraBlocked
                              ? 'border border-red-300 bg-white text-red-700 hover:bg-red-50'
                              : isAssigned
                              ? 'bg-emerald-700 text-white'
                              : 'bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          <UserPlus className="h-3 w-3" />
                          {isAssigned ? 'Assigned' : psaraBlocked ? 'Test PSARA Block' : 'Assign'}
                        </button>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-600 font-mono tabular-nums">
                        <span>{member.distanceKm} km away</span>
                        <span aria-hidden="true">·</span>
                        <span>{member.shiftsThisWeek} shifts/wk</span>
                        <span aria-hidden="true">·</span>
                        <span>{hasSkill ? 'Skill Match' : 'Cross-Skill'}</span>
                        <span aria-hidden="true">·</span>
                        {member.policeVerified ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-sans font-medium">
                            <ShieldCheck className="h-3 w-3" />
                            {member.psaraLicenceNo ? `PSARA ${member.psaraExpiry}` : 'Police Verified'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-700 font-sans font-medium">
                            <ShieldAlert className="h-3 w-3" /> Unverified (Blocked for Security)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
