import React, { useState } from 'react';
import { Building2, Download, Plus, Search, ShieldAlert, ShieldCheck, UserCheck } from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { CandidateStage } from '../../types/allfix';
import { downloadCsv } from '../../utils/formatters';

const CANDIDATE_STAGES: CandidateStage[] = [
  'Available',
  'Shortlisted',
  'Interview',
  'Selected',
  'Joined',
  'Retained 30d',
];

export const AdminRecruitmentView: React.FC = () => {
  const { candidates, companies, advanceCandidateStage, addCandidate } = useAllfix();
  const [subTab, setSubTab] = useState<'candidates' | 'companies'>('candidates');
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [eduFilter, setEduFilter] = useState('All');
  const [psaraFilter, setPsaraFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);

  // Add Candidate state (testing DPDP 18+ age check)
  const [candName, setCandName] = useState('');
  const [candPhone, setCandPhone] = useState('');
  const [candRole, setCandRole] = useState('PSARA Security Guard');
  const [candEdu, setCandEdu] = useState('12th Pass');
  const [candSkill, setCandSkill] = useState('Gate Access Control');
  const [candAge, setCandAge] = useState(25);
  const [ageError, setAgeError] = useState<string | null>(null);

  const filteredCandidates = candidates.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q) ||
      c.skills.some((s) => s.toLowerCase().includes(q));
    const matchesCity = cityFilter === 'All' || c.city === cityFilter;
    const matchesEdu = eduFilter === 'All' || c.education === eduFilter;
    const matchesPsara = psaraFilter === 'All' || c.psaraStatus === psaraFilter;
    return matchesSearch && matchesCity && matchesEdu && matchesPsara;
  });

  const handleExportCsv = () => {
    downloadCsv(
      'allfix-candidates-export.csv',
      ['ID', 'Name', 'Phone', 'Role', 'Education', 'City', 'PSARA Status', 'Stage'],
      filteredCandidates.map((c) => [
        c.id,
        c.name,
        c.phoneE164,
        c.role,
        c.education,
        c.city,
        c.psaraStatus,
        c.stage,
      ])
    );
  };

  const handleAddCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addCandidate({
      name: candName.trim(),
      phone: candPhone.trim(),
      role: candRole,
      education: candEdu,
      skills: candSkill.split(',').map((s) => s.trim()).filter(Boolean),
      experienceYrs: 2,
      city: 'Surat',
      availability: 'Immediate',
      kycVerified: true,
      policeVerified: true,
      psaraStatus: candRole.includes('Security') ? 'Valid' : 'Not Applicable',
      psaraExpiry: '2027-06-01',
      age: candAge,
      stage: 'Available',
    });
    if (!res.ok) {
      setAgeError(res.message);
      return;
    }
    setAgeError(null);
    setCandName('');
    setCandPhone('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      {/* Sub-Tabs & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setSubTab('candidates')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              subTab === 'candidates' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            Candidate Repository ({candidates.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('companies')}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
              subTab === 'companies' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            Corporate Directory ({companies.length})
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Register Candidate
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAddCandidate} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="text-sm font-semibold text-slate-900">
            New Candidate Registration (DPDP 18+ Age Verification Enforced)
          </div>
          {ageError && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{ageError}</span>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              type="text"
              required
              placeholder="Full Name"
              value={candName}
              onChange={(e) => setCandName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="tel"
              required
              placeholder="Mobile (10-digit)"
              value={candPhone}
              onChange={(e) => setCandPhone(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
            />
            <input
              type="text"
              placeholder="Role"
              value={candRole}
              onChange={(e) => setCandRole(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Education"
              value={candEdu}
              onChange={(e) => setCandEdu(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-600 shrink-0">Age:</label>
              <input
                type="number"
                value={candAge}
                onChange={(e) => setCandAge(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              placeholder="Skills (comma-separated)"
              value={candSkill}
              onChange={(e) => setCandSkill(e.target.value)}
              className="flex-1 min-w-[220px] rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              Save Candidate
            </button>
          </div>
        </form>
      )}

      {subTab === 'candidates' ? (
        <div className="space-y-4">
          {/* Multi-Parameter Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search skill, role, name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-200 pl-8 pr-3 py-1.5 text-xs focus:border-blue-700 focus:outline-none"
              />
            </div>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
            >
              <option value="All">All Cities</option>
              <option value="Surat">Surat</option>
              <option value="Navsari">Navsari</option>
            </select>
            <select
              value={eduFilter}
              onChange={(e) => setEduFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
            >
              <option value="All">All Education Levels</option>
              <option value="10th Pass">10th Pass</option>
              <option value="12th Pass">12th Pass</option>
              <option value="ITI Electrical">ITI Electrical</option>
              <option value="Graduate (B.Com)">Graduate (B.Com)</option>
            </select>
            <select
              value={psaraFilter}
              onChange={(e) => setPsaraFilter(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
            >
              <option value="All">All PSARA / KYC States</option>
              <option value="Valid">PSARA Valid</option>
              <option value="Unverified">Unverified</option>
              <option value="Not Applicable">Technical / Non-Security</option>
            </select>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-medium">
                  <th className="px-4 py-3">Candidate & Phone</th>
                  <th className="px-4 py-3">Role & Education</th>
                  <th className="px-4 py-3">Skills</th>
                  <th className="px-4 py-3">PSARA / Police KYC</th>
                  <th className="px-4 py-3">Pipeline Stage (Triggers Partner Payout at 30d)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCandidates.map((cand) => (
                  <tr key={cand.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{cand.name}</div>
                      <div className="font-mono tabular-nums text-slate-500 mt-0.5">
                        {cand.phoneE164} · {cand.city}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{cand.role}</div>
                      <div className="text-slate-500 mt-0.5">
                        {cand.education} · {cand.experienceYrs} yrs · {cand.availability}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-[220px]">
                      {cand.skills.join(' · ')}
                    </td>
                    <td className="px-4 py-3">
                      {cand.policeVerified ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {cand.psaraStatus === 'Valid' ? `PSARA Exp ${cand.psaraExpiry}` : 'Police KYC Verified'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-red-700 font-medium">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Police Verification Pending
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={cand.stage}
                        onChange={(e) =>
                          advanceCandidateStage(cand.id, e.target.value as CandidateStage)
                        }
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                      >
                        {CANDIDATE_STAGES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                      {cand.referredByPartnerId && (
                        <div className="mt-1 text-[11px] text-blue-700">
                          Referred by {cand.referredByPartnerId}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {companies.map((comp) => (
            <div key={comp.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs text-slate-500">{comp.industry} · {comp.locality}</div>
                  <h3 className="mt-0.5 text-base font-bold text-slate-900">{comp.name}</h3>
                </div>
                <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                  {comp.openVacancies} Open
                </span>
              </div>
              <div className="border-t border-slate-100 pt-3 text-xs text-slate-600 space-y-1">
                <div>HR Contact: <span className="font-medium text-slate-900">{comp.hrName}</span></div>
                <div className="font-mono tabular-nums">{comp.hrPhoneE164} · {comp.hrEmail}</div>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <div className="text-[11px] font-semibold text-slate-500 mb-1.5">Active Requisitions</div>
                <ul className="space-y-1 text-xs text-slate-700">
                  {comp.activeRequisitions.map((req) => (
                    <li key={req}>· {req}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
