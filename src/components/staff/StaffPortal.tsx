import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  MapPin,
  Navigation,
  QrCode,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { ASSET_DEEP_CLEAN_AFTER, ASSET_SOLAR_AFTER, ASSET_SOLAR_BEFORE, ASSET_TECHNICIAN } from '../../data/seedData';
import { TRANSLATIONS } from '../../data/translations';
import { LanguageCode } from '../../types/allfix';
import { formatPaise } from '../../utils/formatters';

export const StaffPortal: React.FC = () => {
  const {
    currentUser,
    activeSection,
    setActiveSection,
    visits,
    staff,
    patrolLogs,
    language,
    setLanguage,
    staffCheckIn,
    syncOfflineQueue,
    toggleChecklistItem,
    completeVisit,
    recordPatrolScan,
  } = useAllfix();

  const t = TRANSLATIONS[language];
  const currentStaff = staff.find((s) => s.id === currentUser?.entityId) || staff[0];
  const myVisits = visits.filter((v) => v.staffId === currentStaff.id);
  const [selectedVisitId, setSelectedVisitId] = useState(myVisits[0]?.id || visits[0]?.id || '');

  const [distanceM, setDistanceM] = useState(48);
  const [isOffline, setIsOffline] = useState(false);
  const [mockLocation, setMockLocation] = useState(false);
  const [checkInMsg, setCheckInMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [clientOtp, setClientOtp] = useState('');
  const [completeMsg, setCompleteMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [overrideReason, setOverrideReason] = useState('');
  const [patrolCheckpoint, setPatrolCheckpoint] = useState('North Gate Transformer QR-04');

  const activeVisit = myVisits.find((v) => v.id === selectedVisitId) || myVisits[0];
  const offlineCount = visits.filter((v) => v.offlinePendingSync).length;

  const section = ['shifts', 'execute', 'patrol', 'earnings', 'supervisor'].includes(activeSection)
    ? activeSection
    : 'shifts';

  const handleCheckIn = (method: 'GPS + Selfie' | 'GPS + Site QR' | 'Supervisor Override') => {
    const target = activeVisit || visits[0];
    if (!target) return;
    const res = staffCheckIn(
      target.id,
      method,
      distanceM,
      isOffline,
      mockLocation,
      overrideReason
    );
    setCheckInMsg({ ok: res.ok, text: res.message });
    if (res.ok) setActiveSection('execute');
  };

  const handleComplete = () => {
    if (!activeVisit) return;
    const res = completeVisit(activeVisit.id, clientOtp);
    setCompleteMsg({ ok: res.ok, text: res.message });
    if (res.ok) setClientOtp('');
  };

  return (
    <div className="space-y-6">
      {/* Staff Profile & Multilingual Web Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-4">
          <img
            src={currentStaff.avatarUrl || ASSET_TECHNICIAN}
            alt={currentStaff.name}
            referrerPolicy="no-referrer"
            className="h-12 w-12 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">{t.appStaffTitle}</h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">{currentStaff.name}</span>
              <span aria-hidden="true">·</span>
              <span>{currentStaff.role}</span>
              <span aria-hidden="true">·</span>
              <span>{currentStaff.locality}, {currentStaff.city}</span>
              {currentStaff.psaraLicenceNo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-emerald-700 font-medium">
                    PSARA {currentStaff.psaraLicenceNo}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsOffline((v) => !v)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold border ${
              isOffline
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            {isOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5 text-emerald-700" />}
            {isOffline ? t.offlineMode : t.onlineMode}
          </button>

          {offlineCount > 0 && !isOffline && (
            <button
              type="button"
              onClick={syncOfflineQueue}
              className="flex items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-2 text-xs font-semibold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {t.syncQueue} ({offlineCount})
            </button>
          )}

          <div className="flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
            {(['en', 'gu', 'hi'] as LanguageCode[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                  language === lang ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'en' ? 'EN' : lang === 'gu' ? 'ગુજરાતી' : 'हिन्दी'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section: Today's Shift Roadmap */}
      {section === 'shifts' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">{t.todayShifts}</h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {myVisits.length} assigned shift(s)
            </span>
          </div>

          {myVisits.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No visits currently assigned to {currentStaff.name}. Wait for Operations Dispatch to assign your shift.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {myVisits.map((v) => (
                <div
                  key={v.id}
                  className={`rounded-xl border bg-white p-5 flex flex-col justify-between space-y-4 ${
                    activeVisit?.id === v.id ? 'border-blue-700' : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-500 tabular-nums">
                        {v.dateLabel} · {v.windowStart}–{v.windowEnd}
                      </span>
                      <span
                        className={`font-semibold ${
                          v.state === 'Completed'
                            ? 'text-emerald-700'
                            : v.state === 'Checked In'
                            ? 'text-blue-700'
                            : 'text-slate-600'
                        }`}
                      >
                        {v.state}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900">{v.siteName}</h3>
                    <p className="mt-1 text-xs text-slate-600">{v.siteAddress}</p>
                    <div className="mt-2 text-xs text-slate-500">
                      {v.id} · {v.serviceLine}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(v.siteAddress)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Navigation className="h-3.5 w-3.5 text-blue-700" />
                      {t.navigateMap}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVisitId(v.id);
                        setActiveSection('execute');
                      }}
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      {v.state === 'Checked In' ? t.completeJob : t.checkInNow}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Section: Check-In, Digital Checklist & Proof Uploader */}
      {section === 'execute' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-5">
            {activeVisit ? (
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div>
                  <div className="text-xs font-mono text-slate-500">
                    {activeVisit.id} · {activeVisit.serviceLine}
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">{activeVisit.siteName}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">{activeVisit.siteAddress}</p>
                </div>

                {/* Geofence & Anti-Spoof Controls */}
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-700">GPS Distance from Site (150m Limit)</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        distanceM <= 150 ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {distanceM} m
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={300}
                    value={distanceM}
                    onChange={(e) => setDistanceM(Number(e.target.value))}
                    className="w-full accent-blue-700"
                  />
                  <label className="flex items-center justify-between text-xs text-slate-700 cursor-pointer">
                    <span>Simulate Android Mock-Location Spoofing</span>
                    <input
                      type="checkbox"
                      checked={mockLocation}
                      onChange={(e) => setMockLocation(e.target.checked)}
                      className="h-4 w-4 accent-red-700"
                    />
                  </label>
                </div>

                {checkInMsg && (
                  <div
                    className={`rounded-lg border p-3 text-xs font-medium ${
                      checkInMsg.ok
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-red-200 bg-red-50 text-red-900'
                    }`}
                  >
                    {checkInMsg.text}
                  </div>
                )}

                {activeVisit.state === 'Scheduled' || activeVisit.state === 'Rescheduled' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleCheckIn('GPS + Selfie')}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      <Camera className="h-4 w-4" />
                      GPS + Selfie
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCheckIn('GPS + Site QR')}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    >
                      <QrCode className="h-4 w-4" />
                      Scan Site QR
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      {t.checkedIn} ({activeVisit.checkinMethod} · {activeVisit.checkinTime})
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                No active visit selected.
              </div>
            )}
          </div>

          {/* Right: Checklist + Before/After Photo Uploader + Client OTP */}
          <div className="lg:col-span-7 space-y-5">
            {activeVisit && (
              <>
                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900">Service Digital Checklist</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {activeVisit.checklist.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleChecklistItem(activeVisit.id, item.id)}
                        className="flex min-h-[44px] items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2 text-left text-xs hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={item.done}
                          readOnly
                          className="h-4 w-4 accent-blue-700"
                        />
                        <span className={item.done ? 'line-through text-slate-400' : 'text-slate-800 font-medium'}>
                          {item.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    Before / After Proof & Client OTP Verification
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="overflow-hidden rounded-lg border border-slate-200">
                      <img
                        src={activeVisit.beforePhotoUrl || ASSET_SOLAR_BEFORE}
                        alt="Before service"
                        referrerPolicy="no-referrer"
                        className="h-36 w-full object-cover"
                      />
                      <div className="px-3 py-1.5 text-xs font-medium text-slate-600">
                        Before Photo · Compressed Upload Ready
                      </div>
                    </div>
                    <div className="overflow-hidden rounded-lg border border-slate-200">
                      <img
                        src={
                          activeVisit.afterPhotoUrl ||
                          (activeVisit.serviceLine === 'Solar Panel Cleaning'
                            ? ASSET_SOLAR_AFTER
                            : ASSET_DEEP_CLEAN_AFTER)
                        }
                        alt="After service"
                        referrerPolicy="no-referrer"
                        className="h-36 w-full object-cover"
                      />
                      <div className="px-3 py-1.5 text-xs font-medium text-emerald-700">
                        After Photo · Compressed Upload Ready
                      </div>
                    </div>
                  </div>

                  {completeMsg && (
                    <div
                      className={`rounded-lg border p-3 text-xs font-medium ${
                        completeMsg.ok
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-red-200 bg-red-50 text-red-900'
                      }`}
                    >
                      {completeMsg.text}
                    </div>
                  )}

                  {activeVisit.state !== 'Completed' ? (
                    <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
                      <input
                        type="text"
                        placeholder={`Enter Client OTP (Demo: ${activeVisit.clientOtpCode})`}
                        value={clientOtp}
                        onChange={(e) => setClientOtp(e.target.value)}
                        className="w-60 min-h-[44px] rounded-lg border border-slate-300 px-3 text-sm font-mono tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={handleComplete}
                        className="min-h-[44px] rounded-lg bg-emerald-700 px-5 text-xs font-semibold text-white hover:bg-emerald-800"
                      >
                        Verify OTP & Complete Visit
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
                      Visit Completed & Synced! Client contract progress & proof gallery updated.
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Section: Security QR Patrol */}
      {section === 'patrol' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900">{t.patrolScan}</h2>
            <input
              type="text"
              value={patrolCheckpoint}
              onChange={(e) => setPatrolCheckpoint(e.target.value)}
              className="w-full min-h-[44px] rounded-lg border border-slate-300 px-3 text-xs"
            />
            <button
              type="button"
              onClick={() =>
                recordPatrolScan(
                  'SOC-01',
                  currentStaff.name,
                  patrolCheckpoint,
                  `AFX-QR-${Math.floor(100 + Math.random() * 899)}`
                )
              }
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <QrCode className="h-4 w-4" />
              Scan Patrol Checkpoint QR
            </button>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-900">
              Verified Patrol Checkpoint Logs ({patrolLogs.length})
            </div>
            <div className="divide-y divide-slate-100">
              {patrolLogs.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-5 py-3.5 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{p.checkpoint}</div>
                    <div className="mt-0.5 font-mono text-slate-500">
                      {p.guardName} · {p.qrCode} · {p.scannedAt}
                    </div>
                  </div>
                  <span className="font-semibold text-emerald-700">Verified</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Section: Attendance & Wages */}
      {section === 'earnings' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs text-slate-500">Daily Wage Rate</div>
            <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900">
              {formatPaise(currentStaff.dailyWagePaise)}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-xs text-slate-500">Approved Shifts (Dec 2026)</div>
            <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-emerald-700">
              {currentStaff.shiftsThisWeek + 12}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1.5 text-xs">
            <div className="font-semibold text-slate-900">Statutory Labour & KYC</div>
            <div className="font-mono text-slate-600">UAN: {currentStaff.uan}</div>
            <div className="font-mono text-slate-600">ESIC: {currentStaff.esic}</div>
            <div className="text-emerald-700 font-medium">
              Police KYC: {currentStaff.policeVerified ? 'Verified' : 'Pending'}
            </div>
          </div>
        </div>
      )}

      {/* Section: Supervisor Roster (Only visible for Supervisor role) */}
      {section === 'supervisor' && currentStaff.isSupervisor && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">{t.supervisorView}</h2>
              <p className="text-xs text-slate-500">
                Missing-guard alerts & manual check-in override with mandatory audit logging
              </p>
            </div>
            <UserCheck className="h-4 w-4 text-blue-700" />
          </div>

          {visits.some((v) => !v.staffId) && (
            <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>
                Alert: {visits.filter((v) => !v.staffId).length} site shift(s) currently unassigned.
              </span>
            </div>
          )}

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
            {visits.map((v) => (
              <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{v.siteName}</div>
                  <div className="text-slate-500 font-mono">
                    {v.id} · {v.staffName || 'Unassigned'} · {v.dateLabel}
                  </div>
                </div>
                <span className="font-semibold text-blue-700">{v.state}</span>
              </div>
            ))}
          </div>

          {activeVisit && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-800">
                Manual Override Check-In ({activeVisit.id})
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="Mandatory audit reason (e.g. Basement zero GPS signal)"
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  className="flex-1 min-w-[240px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleCheckIn('Supervisor Override')}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Force Override Check-In
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
