import React, { useState } from 'react';
import { MapPin, Phone, ShieldCheck, Wrench, X, Zap } from 'lucide-react';
import { useAllfix } from '../context/AllfixContext';
import { formatPaise } from '../utils/formatters';

interface CallAndDoModalProps {
  open: boolean;
  onClose: () => void;
}

const EMERGENCY_PRESETS = [
  {
    id: 'elec',
    label: 'Electricity Gone / MCB Trip',
    service: 'Emergency Electrician Dispatch (3-Phase / Inverter / MCB)',
    pricePaise: 49900,
    eta: '18 mins',
  },
  {
    id: 'bike-puncture',
    label: 'Bike Tyre Puncture (Roadside)',
    service: 'Mobile Tubeless Bike Puncture & Air Squad',
    pricePaise: 24900,
    eta: '15 mins',
  },
  {
    id: 'car-puncture',
    label: 'Car Tyre Puncture (Roadside)',
    service: 'Mobile Car Tyre Puncture + Jack & Compressor',
    pricePaise: 44900,
    eta: '22 mins',
  },
  {
    id: 'plumb',
    label: 'Burst Pipe / Water Leak SOS',
    service: 'Emergency Plumber Valve & Leak Arrest',
    pricePaise: 39900,
    eta: '25 mins',
  },
];

export const CallAndDoModal: React.FC<CallAndDoModalProps> = ({ open, onClose }) => {
  const { createCallAndDoDispatch, currentUser, loginAsAccount } = useAllfix();
  const [selectedId, setSelectedId] = useState(EMERGENCY_PRESETS[0].id);
  const [callerName, setCallerName] = useState('Parth Makwana');
  const [phone, setPhone] = useState('9825109988');
  const [locality, setLocality] = useState('Mota Varachha, Near Sudama Chowk');
  const [pincode, setPincode] = useState('394101');
  const [dispatchedResult, setDispatchedResult] = useState<{ jobId: string; vendorName: string } | null>(null);

  if (!open) return null;

  const preset = EMERGENCY_PRESETS.find((p) => p.id === selectedId) || EMERGENCY_PRESETS[0];

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callerName.trim() || !phone.trim()) return;
    const res = createCallAndDoDispatch({
      callerName: callerName.trim(),
      phone: phone.trim(),
      locality: locality.trim(),
      pincode: pincode.trim(),
      emergencyType: preset.service,
      pricePaise: preset.pricePaise,
    });
    setDispatchedResult(res);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14181F]/70 p-4">
      <div className="w-full max-w-xl rounded-sm border border-[#DCD8CF] bg-white">
        <div className="flex items-center justify-between border-b border-[#DCD8CF] border-t-2 border-t-[#B91C1C] px-6 py-4 bg-[#FAF9F5]">
          <div className="flex items-center gap-2.5">
            <Zap className="h-5 w-5 text-[#B91C1C]" />
            <h2 className="text-lg font-semibold text-[#14181F]">Call & Do — Instant Need Dispatch</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setDispatchedResult(null);
              onClose();
            }}
            className="flex h-9 w-9 items-center justify-center rounded-sm text-[#525B68] hover:bg-[#EFECE5] hover:text-[#14181F] cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {dispatchedResult ? (
          <div className="space-y-5 p-6">
            <div className="rounded-sm border border-emerald-300 bg-emerald-50/70 p-4">
              <p className="text-sm font-semibold text-emerald-950">
                Emergency Job {dispatchedResult.jobId} Dispatched
              </p>
              <p className="mt-1 text-sm text-emerald-900">
                Assigned & broadcast to <span className="font-semibold">{dispatchedResult.vendorName}</span>.
                CRM inquiry logged, Vendor offer triggered, and Operations calendar updated.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {!currentUser && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setDispatchedResult(null);
                      loginAsAccount('ACC-VENDOR');
                      onClose();
                    }}
                    className="rounded-sm bg-[#0F3D5E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#14181F] whitespace-nowrap cursor-pointer"
                  >
                    Sign In as Vendor to Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDispatchedResult(null);
                      loginAsAccount('ACC-ADMIN');
                      onClose();
                    }}
                    className="rounded-sm border border-[#C6C1B6] bg-white px-4 py-2.5 text-sm font-medium text-[#14181F] hover:bg-[#EFECE5] whitespace-nowrap cursor-pointer"
                  >
                    Sign In as Admin
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setDispatchedResult(null);
                  onClose();
                }}
                className="ml-auto rounded-sm bg-[#14181F] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0F3D5E] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleDispatch} className="space-y-5 p-6">
            <div>
              <label className="block text-xs font-semibold text-[#525B68] mb-2">
                Select Urgent Service Need
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {EMERGENCY_PRESETS.map((item) => {
                  const active = item.id === selectedId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`text-left rounded-sm border p-3 interactive-surface cursor-pointer ${
                        active
                          ? 'border-[#0F3D5E] bg-[#F0F5F9] text-[#14181F]'
                          : 'border-[#DCD8CF] bg-white text-[#4E5663] hover:border-[#A9A396]'
                      }`}
                    >
                      <div className="text-sm font-semibold">{item.label}</div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-[#525B68] font-mono tabular-nums">
                        <span>{formatPaise(item.pricePaise)}</span>
                        <span aria-hidden="true">·</span>
                        <span>ETA {item.eta}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14181F] mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  value={callerName}
                  onChange={(e) => setCallerName(e.target.value)}
                  className="w-full rounded-sm border border-[#C9C4B8] px-3 py-2 text-sm text-[#14181F] focus:border-[#0F3D5E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14181F] mb-1.5">
                  Mobile Number (+91 E.164)
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-[#787F8A]" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-sm border border-[#C9C4B8] pl-9 pr-3 py-2 text-sm font-mono tabular-nums text-[#14181F] focus:border-[#0F3D5E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#14181F] mb-1.5">
                  Surat Landmark / Street
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-[#787F8A]" />
                  <input
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    className="w-full rounded-sm border border-[#C9C4B8] pl-9 pr-3 py-2 text-sm text-[#14181F] focus:border-[#0F3D5E] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14181F] mb-1.5">Pincode</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full rounded-sm border border-[#C9C4B8] px-3 py-2 text-sm font-mono tabular-nums text-[#14181F] focus:border-[#0F3D5E] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DCD8CF] pt-4">
              <div className="flex items-center gap-2 text-xs text-[#525B68]">
                <ShieldCheck className="h-4 w-4 text-[#15803D] shrink-0" />
                <span>Police-verified nearest vendor · Fixed visit fee {formatPaise(preset.pricePaise)}</span>
              </div>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-sm bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#991B1B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wrench className="h-4 w-4" />
                Dispatch Now
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
