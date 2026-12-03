import React, { useState } from 'react';
import {
  Bell,
  Building2,
  CheckCircle2,
  CreditCard,
  QrCode,
  ShieldCheck,
  Star,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { formatPaise } from '../../utils/formatters';

const HYPERLOCAL_CATALOG = [
  {
    id: 'hl-elec',
    category: 'Electrician (Verified)',
    provider: 'Patel Electro & AC Services',
    priceBand: '₹299 – ₹599',
    pricePaise: 49900,
    rating: 4.9,
  },
  {
    id: 'hl-plumb',
    category: 'Plumber & Tank Care',
    provider: 'Shreeji Plumbing & Civil Care',
    priceBand: '₹349 – ₹699',
    pricePaise: 39900,
    rating: 4.7,
  },
  {
    id: 'hl-ac',
    category: 'AC Jet Service & Gas',
    provider: 'Patel Electro & AC Services',
    priceBand: '₹599 – ₹1,499',
    pricePaise: 149900,
    rating: 4.9,
  },
  {
    id: 'hl-clean',
    category: 'Home Deep Cleaning',
    provider: 'Allfix Verified Squad',
    priceBand: '₹1,499 – ₹3,200',
    pricePaise: 199900,
    rating: 4.8,
  },
];

export const SocietyPortal: React.FC = () => {
  const {
    currentUser,
    activeSection,
    societies,
    societyUnits,
    visitors,
    notices,
    patrolLogs,
    tickets,
    jobs,
    createHyperlocalBooking,
    logGateVisitor,
    updateVisitorStatus,
    recordPatrolScan,
    paySocietyDues,
    postSocietyNotice,
    raiseTicket,
    updateTicketStatus,
  } = useAllfix();

  const society = societies.find((s) => s.id === currentUser?.entityId) || societies[0];
  const subRole = currentUser?.societySubRole || 'resident';

  const [guestName, setGuestName] = useState('');
  const [guestPurpose, setGuestPurpose] = useState<'Guest' | 'Delivery' | 'Technician' | 'Cab'>('Guest');
  const [bookingSlot, setBookingSlot] = useState('Today, 04:00 PM – 05:30 PM');
  const [complaintText, setComplaintText] = useState('');

  const [gateVisitorName, setGateVisitorName] = useState('');
  const [gateUnit, setGateUnit] = useState('B-402');
  const [gatePurpose, setGatePurpose] = useState<'Guest' | 'Delivery' | 'Technician' | 'Cab'>('Delivery');
  const [qrInput, setQrInput] = useState('');

  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');

  const units = societyUnits.filter((u) => u.societyId === society.id);
  const myUnit = units.find((u) => u.id === currentUser?.unitId) || units[0];
  const socVisitors = visitors.filter((v) => v.societyId === society.id);
  const socNotices = notices.filter((n) => n.societyId === society.id);
  const socPatrols = patrolLogs.filter((p) => p.societyId === society.id);
  const socTickets = tickets.filter((t) => t.societyId === society.id);
  const socJobs = jobs.filter((j) => j.source === 'society');

  const handleQrVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const match = socVisitors.find((v) => v.qrCode.toLowerCase() === qrInput.trim().toLowerCase());
    if (match) {
      updateVisitorStatus(match.id, 'Inside');
      setQrInput('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{society.name}</h1>
          <p className="mt-1 text-xs text-slate-500">
            {society.locality}, {society.city} {society.pincode} · Role: {currentUser?.roleLabel}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Building2 className="h-4 w-4 text-blue-700" />
          <span>Tenant Isolated ({society.tenantId})</span>
        </div>
      </div>

      {/* RESIDENT ROLE */}
      {subRole === 'resident' && (
        <>
          {(activeSection === 'home' || !['services', 'visitors', 'complaints'].includes(activeSection)) && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-5">
                <div className="rounded-xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-500">
                      Monthly Maintenance ({myUnit.tower} · Flat {myUnit.flatNo})
                    </div>
                    <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                      {formatPaise(myUnit.duesPendingPaise)}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">Last paid: {myUnit.lastPaidDate}</div>
                  </div>
                  {myUnit.duesPendingPaise > 0 ? (
                    <button
                      type="button"
                      onClick={() => paySocietyDues(myUnit.id)}
                      className="flex min-h-[42px] items-center gap-1.5 rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      <CreditCard className="h-3.5 w-3.5" /> Pay Dues
                    </button>
                  ) : (
                    <span className="font-semibold text-emerald-700 text-xs">Cleared</span>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <Bell className="h-4 w-4 text-blue-700" />
                    <span>Society Notices</span>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {socNotices.map((n) => (
                      <div key={n.id} className="py-3 text-xs">
                        <div className="font-semibold text-slate-900">{n.title}</div>
                        <p className="mt-1 text-slate-600">{n.body}</p>
                        <div className="mt-1 text-[11px] text-slate-400">
                          {n.author} · {n.postedAt}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">
                    Recent Hyperlocal Bookings ({socJobs.length})
                  </h2>
                  <span className="text-xs text-slate-500">Unified Allfix Dispatch</span>
                </div>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                  {socJobs.map((j) => (
                    <div key={j.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                      <div>
                        <div className="font-semibold text-slate-900">{j.title}</div>
                        <div className="text-slate-500 font-mono mt-0.5">
                          {j.id} · {j.serviceLine} · {j.createdAt}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-slate-900 tabular-nums">
                          {formatPaise(j.amountPaise)}
                        </div>
                        <div className="text-blue-700 font-semibold">{j.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'services' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-slate-900">
                  Verified Hyperlocal Providers · {society.locality}
                </h2>
                <select
                  value={bookingSlot}
                  onChange={(e) => setBookingSlot(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium"
                >
                  <option>Today, 04:00 PM – 05:30 PM</option>
                  <option>Today, 06:30 PM – 08:00 PM</option>
                  <option>Tomorrow, 10:00 AM – 11:30 AM</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {HYPERLOCAL_CATALOG.map((svc) => (
                  <div key={svc.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <ShieldCheck className="h-3.5 w-3.5" /> Verified
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-800">
                          <Star className="h-3.5 w-3.5 text-amber-600 fill-amber-500" /> {svc.rating}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-bold text-slate-900">{svc.category}</h3>
                      <p className="mt-0.5 text-xs text-slate-500">{svc.provider}</p>
                      <div className="mt-2 text-sm font-mono font-bold text-slate-900">{svc.priceBand}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        createHyperlocalBooking({
                          societyId: society.id,
                          unitLabel: myUnit.flatNo,
                          residentName: myUnit.residentName,
                          category: svc.category,
                          pricePaise: svc.pricePaise,
                          slotLabel: bookingSlot,
                        })
                      }
                      className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-blue-700 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      Book Slot ({formatPaise(svc.pricePaise)} Base)
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'visitors' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!guestName.trim()) return;
                  logGateVisitor({
                    societyId: society.id,
                    visitorName: guestName.trim(),
                    purpose: guestPurpose,
                    unitLabel: myUnit.flatNo,
                    preApprove: true,
                  });
                  setGuestName('');
                }}
                className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <h2 className="text-base font-bold text-slate-900">Pre-Approve Visitor QR Pass</h2>
                <input
                  type="text"
                  required
                  placeholder="Visitor or Delivery Name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <select
                  value={guestPurpose}
                  onChange={(e) => setGuestPurpose(e.target.value as typeof guestPurpose)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="Guest">Guest</option>
                  <option value="Delivery">Delivery</option>
                  <option value="Technician">Technician</option>
                  <option value="Cab">Cab</option>
                </select>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Generate Pre-Approved QR
                </button>
              </form>

              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                {socVisitors.map((v) => (
                  <div key={v.id} className="p-4 text-xs flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-900">{v.visitorName}</div>
                      <div className="font-mono text-slate-500 mt-0.5">
                        QR: {v.qrCode} · {v.purpose} · {v.entryTime}
                      </div>
                    </div>
                    <span className="font-semibold text-blue-700">{v.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'complaints' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!complaintText.trim()) return;
                  raiseTicket({
                    source: 'Society Resident',
                    societyId: society.id,
                    unitOrSite: `${society.name} · ${myUnit.flatNo}`,
                    subject: complaintText.trim(),
                    priority: 'Urgent',
                  });
                  setComplaintText('');
                }}
                className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3"
              >
                <h2 className="text-base font-bold text-slate-900">Raise Society Helpdesk Ticket</h2>
                <input
                  type="text"
                  required
                  placeholder="Describe issue (e.g. Lift #1 fan noise)..."
                  value={complaintText}
                  onChange={(e) => setComplaintText(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-700 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Submit SLA Ticket
                </button>
              </form>

              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                {socTickets.map((tkt) => (
                  <div key={tkt.id} className="p-4 text-xs flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-900">{tkt.subject}</div>
                      <div className="text-slate-500 mt-0.5">
                        {tkt.id} · {tkt.slaDueLabel}
                      </div>
                    </div>
                    <span className="font-semibold text-blue-700">{tkt.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* GATEKEEPER ROLE */}
      {subRole === 'gatekeeper' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(activeSection === 'gate' || activeSection !== 'patrols') && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <h2 className="text-base font-semibold text-slate-900">Gate Visitor & QR Pass Console</h2>

              <form onSubmit={handleQrVerify} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Scan or enter Visitor QR (e.g. GV-GST-4410)"
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
                >
                  <QrCode className="h-3.5 w-3.5" /> Verify Entry
                </button>
              </form>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!gateVisitorName.trim()) return;
                  logGateVisitor({
                    societyId: society.id,
                    visitorName: gateVisitorName.trim(),
                    purpose: gatePurpose,
                    unitLabel: gateUnit,
                    preApprove: false,
                  });
                  setGateVisitorName('');
                }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-200"
              >
                <input
                  type="text"
                  required
                  placeholder="Visitor / Courier Name"
                  value={gateVisitorName}
                  onChange={(e) => setGateVisitorName(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={gateUnit}
                  onChange={(e) => setGateUnit(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
                />
                <select
                  value={gatePurpose}
                  onChange={(e) => setGatePurpose(e.target.value as typeof gatePurpose)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="Delivery">Delivery</option>
                  <option value="Guest">Guest</option>
                  <option value="Technician">Technician</option>
                  <option value="Cab">Cab</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-4 rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white"
                >
                  Log Gate Entry & Trigger Resident Push
                </button>
              </form>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {socVisitors.map((v) => (
                  <div key={v.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {v.visitorName} · Flat {v.unitLabel}
                      </div>
                      <div className="text-slate-500 font-mono">
                        {v.qrCode} · {v.purpose} · {v.entryTime}
                      </div>
                    </div>
                    {v.status === 'Pre-Approved' ? (
                      <button
                        type="button"
                        onClick={() => updateVisitorStatus(v.id, 'Inside')}
                        className="rounded bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white"
                      >
                        Check In
                      </button>
                    ) : v.status === 'Inside' ? (
                      <button
                        type="button"
                        onClick={() => updateVisitorStatus(v.id, 'Exited')}
                        className="rounded border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-700"
                      >
                        Mark Exit
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-500 font-medium">Exited</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Guard QR Patrol Checkpoints</h2>
              <button
                type="button"
                onClick={() =>
                  recordPatrolScan(
                    society.id,
                    'Ashok Jadeja',
                    'Terrace Water Tank QR-05',
                    `AFX-PATROL-${Math.floor(100 + Math.random() * 899)}`
                  )
                }
                className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Log Patrol Scan
              </button>
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {socPatrols.map((p) => (
                <div key={p.id} className="flex items-center justify-between px-4 py-3 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{p.checkpoint}</div>
                    <div className="font-mono text-slate-500 mt-0.5">
                      {p.guardName} · {p.qrCode} · {p.scannedAt}
                    </div>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SOCIETY COMMITTEE ADMIN ROLE */}
      {subRole === 'society_admin' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(activeSection === 'directory' || activeSection === 'notices' || activeSection !== 'sla') && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">
                  Tower/Flat Directory & Maintenance Billing
                </h2>
                <UserCheck className="h-4 w-4 text-blue-700" />
              </div>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {units.map((u) => (
                  <div key={u.id} className="flex items-center justify-between px-4 py-3 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {u.tower} · {u.flatNo} ({u.residentName})
                      </div>
                      <div className="font-mono text-slate-500 mt-0.5">{u.phoneE164}</div>
                    </div>
                    <div className="font-mono tabular-nums font-semibold">
                      {u.duesPendingPaise > 0 ? (
                        <span className="text-amber-700">Due {formatPaise(u.duesPendingPaise)}</span>
                      ) : (
                        <span className="text-emerald-700">Cleared</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noticeTitle.trim()) return;
                  postSocietyNotice(society.id, noticeTitle.trim(), noticeBody.trim() || 'See society board.');
                  setNoticeTitle('');
                  setNoticeBody('');
                }}
                className="space-y-2.5 pt-3 border-t border-slate-200"
              >
                <div className="text-xs font-semibold text-slate-700">Publish Society Notice</div>
                <input
                  type="text"
                  required
                  placeholder="Notice headline..."
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Details..."
                  value={noticeBody}
                  onChange={(e) => setNoticeBody(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  Publish Notice
                </button>
              </form>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Complaint SLA Board</h2>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {socTickets.map((tkt) => (
                <div key={tkt.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{tkt.subject}</div>
                    <div className="text-slate-500 mt-0.5">
                      {tkt.unitOrSite} · {tkt.slaDueLabel}
                    </div>
                  </div>
                  <select
                    value={tkt.status}
                    onChange={(e) => updateTicketStatus(tkt.id, e.target.value as typeof tkt.status)}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium"
                  >
                    <option value="Open">Open</option>
                    <option value="Assigned">Assigned</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
