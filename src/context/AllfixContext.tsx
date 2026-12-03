import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ASSET_DEEP_CLEAN_AFTER,
  ASSET_SOLAR_AFTER,
  ASSET_SOLAR_BEFORE,
  SEED_AUDIT_LOGS,
  SEED_CANDIDATES,
  SEED_CLIENTS,
  SEED_COMPANIES,
  SEED_CONSENTS,
  SEED_CONTRACTS,
  SEED_INVOICES,
  SEED_JOBS,
  SEED_LEADS,
  SEED_LEDGER,
  SEED_NOTICES,
  SEED_PARTNERS,
  SEED_PATROL_LOGS,
  SEED_PAYOUT_BATCHES,
  SEED_REFERRALS,
  SEED_SITES,
  SEED_SOCIETIES,
  SEED_SOCIETY_UNITS,
  SEED_STAFF,
  SEED_TICKETS,
  SEED_VENDOR_OFFERS,
  SEED_VENDORS,
  SEED_VISITORS,
  SEED_VISITS,
} from '../data/seedData';
import { DEMO_ACCOUNTS } from '../data/authAccounts';
import {
  AuditLog,
  Candidate,
  CandidateStage,
  Client,
  ClientSite,
  Company,
  ConsentRecord,
  Contract,
  DemoAccount,
  GateVisitor,
  Invoice,
  Job,
  LanguageCode,
  Lead,
  LeadSource,
  LeadStage,
  LedgerEntry,
  PatrolLog,
  PayoutBatch,
  PortalId,
  QuoteLineItem,
  Referral,
  ReferralPartner,
  ServiceLine,
  SlaTicket,
  Society,
  SocietyNotice,
  SocietyUnit,
  StaffProfile,
  Vendor,
  VendorJobOffer,
  Visit,
} from '../types/allfix';
import { calculateStatutoryTdsPaise, normalizeIndianPhone } from '../utils/formatters';

interface AllfixContextValue {
  currentPath: string;
  navigate: (path: string) => void;
  currentUser: DemoAccount | null;
  login: (identifier: string, passcode: string) => { ok: boolean; message: string };
  loginAsAccount: (accountId: string) => void;
  logout: () => void;
  activeSection: string;
  setActiveSection: (section: string) => void;
  activePortal: PortalId;
  setActivePortal: (portal: PortalId) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  toastMessage: string | null;
  notify: (msg: string) => void;

  // Core Entities
  leads: Lead[];
  companies: Company[];
  candidates: Candidate[];
  clients: Client[];
  sites: ClientSite[];
  contracts: Contract[];
  staff: StaffProfile[];
  jobs: Job[];
  visits: Visit[];
  vendors: Vendor[];
  vendorOffers: VendorJobOffer[];
  partners: ReferralPartner[];
  referrals: Referral[];
  ledger: LedgerEntry[];
  invoices: Invoice[];
  payoutBatches: PayoutBatch[];
  societies: Society[];
  societyUnits: SocietyUnit[];
  visitors: GateVisitor[];
  notices: SocietyNotice[];
  patrolLogs: PatrolLog[];
  tickets: SlaTicket[];
  consents: ConsentRecord[];
  auditLogs: AuditLog[];

  // Workflows
  submitInquiry: (input: {
    name: string;
    companyName?: string;
    phone: string;
    locality: string;
    serviceLine: ServiceLine;
    source: LeadSource;
    notes: string;
    estimatedValuePaise?: number;
    referredByPartnerId?: string;
  }) => { deduplicated: boolean; lead: Lead };
  updateLeadStage: (leadId: string, stage: LeadStage, lostReason?: string) => void;
  generateAndSendQuote: (leadId: string, items: QuoteLineItem[], rrule?: string, totalVisits?: number) => void;
  approveQuoteAndConvert: (leadId: string, otpInput: string) => { ok: boolean; message: string };

  advanceCandidateStage: (candidateId: string, nextStage: CandidateStage, companyId?: string) => void;
  addCandidate: (c: Omit<Candidate, 'id' | 'phoneE164'> & { phone: string }) => { ok: boolean; message: string };

  assignStaffToVisit: (visitId: string, staffId: string) => { ok: boolean; message: string };
  staffCheckIn: (
    visitId: string,
    method: 'GPS + Selfie' | 'GPS + Site QR' | 'Supervisor Override',
    distanceM: number,
    isOffline: boolean,
    mockLocationDetected: boolean,
    overrideReason?: string
  ) => { ok: boolean; message: string };
  syncOfflineQueue: () => number;
  toggleChecklistItem: (visitId: string, itemId: string) => void;
  completeVisit: (visitId: string, otpInput: string) => { ok: boolean; message: string };
  clientRescheduleVisit: (visitId: string, newDateLabel: string, newWindowStart: string, newWindowEnd: string) => void;

  createCallAndDoDispatch: (input: {
    callerName: string;
    phone: string;
    locality: string;
    pincode: string;
    emergencyType: string;
    pricePaise: number;
  }) => { jobId: string; vendorName: string };

  submitPartnerReferral: (input: {
    partnerId: string;
    targetName: string;
    phone: string;
    type: 'Candidate' | 'Corporate Lead';
    serviceLine: ServiceLine;
  }) => { ok: boolean; message: string };

  toggleVendorAvailability: (vendorId: string) => void;
  respondVendorOffer: (offerId: string, accept: boolean) => void;
  completeVendorJob: (offerId: string, finalBillPaise?: number) => void;

  approveLedgerEntry: (entryId: string) => void;
  executeRazorpayPayoutBatch: (approverNote: string) => PayoutBatch | null;
  markInvoicePaid: (invoiceId: string) => void;

  createHyperlocalBooking: (input: {
    societyId: string;
    unitLabel: string;
    residentName: string;
    category: string;
    pricePaise: number;
    slotLabel: string;
  }) => void;
  logGateVisitor: (input: {
    societyId: string;
    visitorName: string;
    purpose: 'Guest' | 'Delivery' | 'Technician' | 'Cab';
    unitLabel: string;
    preApprove?: boolean;
  }) => GateVisitor;
  updateVisitorStatus: (visitorId: string, status: 'Inside' | 'Exited') => void;
  recordPatrolScan: (societyId: string, guardName: string, checkpoint: string, qrCode: string) => void;
  paySocietyDues: (unitId: string) => void;
  postSocietyNotice: (societyId: string, title: string, body: string) => void;
  raiseTicket: (input: {
    source: 'Client Portal' | 'Society Resident';
    societyId?: string;
    clientId?: string;
    unitOrSite: string;
    subject: string;
    priority: 'Standard' | 'Urgent';
  }) => void;
  updateTicketStatus: (ticketId: string, status: 'Open' | 'Assigned' | 'Resolved') => void;
  withdrawConsent: (consentId: string) => void;
  resetAllData: () => void;
}

const AllfixContext = createContext<AllfixContextValue | undefined>(undefined);

function normalizeRoutePath(raw: string): string {
  const clean = raw.split('?')[0].split('#')[0] || '/';
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean;
}

export const AllfixProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizeRoutePath(typeof window !== 'undefined' ? window.location.pathname : '/')
  );
  const [currentUser, setCurrentUser] = useState<DemoAccount | null>(null);
  const [activeSection, setActiveSection] = useState<string>('default');
  const [activePortal, setActivePortal] = useState<PortalId>('admin');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [leads, setLeads] = useState<Lead[]>(SEED_LEADS);
  const [companies] = useState<Company[]>(SEED_COMPANIES);
  const [candidates, setCandidates] = useState<Candidate[]>(SEED_CANDIDATES);
  const [clients, setClients] = useState<Client[]>(SEED_CLIENTS);
  const [sites, setSites] = useState<ClientSite[]>(SEED_SITES);
  const [contracts, setContracts] = useState<Contract[]>(SEED_CONTRACTS);
  const [staff] = useState<StaffProfile[]>(SEED_STAFF);
  const [jobs, setJobs] = useState<Job[]>(SEED_JOBS);
  const [visits, setVisits] = useState<Visit[]>(SEED_VISITS);
  const [vendors, setVendors] = useState<Vendor[]>(SEED_VENDORS);
  const [vendorOffers, setVendorOffers] = useState<VendorJobOffer[]>(SEED_VENDOR_OFFERS);
  const [partners, setPartners] = useState<ReferralPartner[]>(SEED_PARTNERS);
  const [referrals, setReferrals] = useState<Referral[]>(SEED_REFERRALS);
  const [ledger, setLedger] = useState<LedgerEntry[]>(SEED_LEDGER);
  const [invoices, setInvoices] = useState<Invoice[]>(SEED_INVOICES);
  const [payoutBatches, setPayoutBatches] = useState<PayoutBatch[]>(SEED_PAYOUT_BATCHES);
  const [societies] = useState<Society[]>(SEED_SOCIETIES);
  const [societyUnits, setSocietyUnits] = useState<SocietyUnit[]>(SEED_SOCIETY_UNITS);
  const [visitors, setVisitors] = useState<GateVisitor[]>(SEED_VISITORS);
  const [notices, setNotices] = useState<SocietyNotice[]>(SEED_NOTICES);
  const [patrolLogs, setPatrolLogs] = useState<PatrolLog[]>(SEED_PATROL_LOGS);
  const [tickets, setTickets] = useState<SlaTicket[]>(SEED_TICKETS);
  const [consents, setConsents] = useState<ConsentRecord[]>(SEED_CONSENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(SEED_AUDIT_LOGS);

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4200);
  };

  const navigate = (path: string) => {
    const normalized = normalizeRoutePath(path);
    if (typeof window !== 'undefined' && normalizeRoutePath(window.location.pathname) !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizeRoutePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Frontend Role Route Guards
  useEffect(() => {
    if (currentPath.startsWith('/portal')) {
      if (!currentUser) {
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', '/login');
        }
        setCurrentPath('/login');
        return;
      }
      const expectedPath = `/portal/${currentUser.role}`;
      if (currentPath !== expectedPath) {
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', expectedPath);
        }
        setCurrentPath(expectedPath);
      }
    } else if (currentPath === '/login' && currentUser) {
      const expectedPath = `/portal/${currentUser.role}`;
      if (typeof window !== 'undefined') {
        window.history.replaceState({}, '', expectedPath);
      }
      setCurrentPath(expectedPath);
    }
  }, [currentPath, currentUser]);

  const applyDefaultSection = (account: DemoAccount) => {
    setActivePortal(account.role);
    if (account.role === 'admin') setActiveSection('dashboard');
    else if (account.role === 'staff') setActiveSection('shifts');
    else if (account.role === 'client') setActiveSection('overview');
    else if (account.role === 'partner') setActiveSection('home');
    else if (account.role === 'vendor') setActiveSection('offers');
    else if (account.role === 'society') {
      if (account.societySubRole === 'gatekeeper') setActiveSection('gate');
      else if (account.societySubRole === 'society_admin') setActiveSection('directory');
      else setActiveSection('home');
    }
  };

  const login: AllfixContextValue['login'] = (identifier, passcode) => {
    const cleanId = identifier.trim().toLowerCase();
    const digitsOnly = identifier.replace(/\D/g, '').slice(-10);
    const match = DEMO_ACCOUNTS.find((acc) => {
      const accLower = acc.identifier.toLowerCase();
      const accDigits = acc.identifier.replace(/\D/g, '').slice(-10);
      const idMatches = accLower === cleanId || (digitsOnly.length === 10 && accDigits === digitsOnly);
      return idMatches && acc.passcode === passcode.trim();
    });

    if (!match) {
      return { ok: false, message: 'Invalid demo identifier or passcode. Select a role credential from the directory.' };
    }
    setCurrentUser(match);
    applyDefaultSection(match);
    navigate(`/portal/${match.role}`);
    notify(`Signed in as ${match.displayName} (${match.roleLabel}).`);
    return { ok: true, message: 'Signed in.' };
  };

  const loginAsAccount = (accountId: string) => {
    const acc = DEMO_ACCOUNTS.find((a) => a.id === accountId);
    if (!acc) return;
    setCurrentUser(acc);
    applyDefaultSection(acc);
    navigate(`/portal/${acc.role}`);
    notify(`Signed in as ${acc.displayName} (${acc.roleLabel}).`);
  };

  const logout = () => {
    setCurrentUser(null);
    setActiveSection('default');
    navigate('/');
    notify('Signed out and returned to the public website.');
  };

  const addAudit = (actor: string, action: string, target: string, detail: string) => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now().toString().slice(-4)}`,
        actor,
        action,
        target,
        detail,
        timestamp: 'Just now',
      },
      ...prev,
    ]);
  };

  const submitInquiry: AllfixContextValue['submitInquiry'] = (input) => {
    const phoneE164 = normalizeIndianPhone(input.phone);
    const existing = leads.find((l) => l.phoneE164 === phoneE164);

    if (existing) {
      const updatedLead: Lead = {
        ...existing,
        activities: [
          {
            id: `ACT-${Date.now().toString().slice(-4)}`,
            timestamp: 'Just now',
            channel: input.source,
            summary: `[Deduplicated Repeat Inquiry] ${input.serviceLine}: ${input.notes}`,
            actor: input.source,
          },
          ...existing.activities,
        ],
      };
      setLeads((prev) => prev.map((l) => (l.id === existing.id ? updatedLead : l)));
      addAudit('CRM Deduplication', 'Phone E.164 Match', phoneE164, `Appended ${input.source} inquiry to ${existing.id}`);
      notify(`Phone ${phoneE164} matched existing lead ${existing.id} — appended to timeline.`);
      return { deduplicated: true, lead: updatedLead };
    }

    const newLead: Lead = {
      id: `LD-${1045 + leads.length}`,
      tenantId: 'allfix-hq',
      name: input.name,
      companyName: input.companyName,
      phoneE164,
      city: 'Surat',
      locality: input.locality,
      serviceLine: input.serviceLine,
      source: input.source,
      stage: 'New',
      ownerName: 'Gaurang Patel',
      nextFollowUpAt: 'Today, 04:30 PM',
      isOverdue: false,
      estimatedValuePaise: input.estimatedValuePaise ?? 2500000,
      referredByPartnerId: input.referredByPartnerId,
      activities: [
        {
          id: `ACT-${Date.now().toString().slice(-4)}`,
          timestamp: 'Just now',
          channel: input.source,
          summary: input.notes,
          actor: input.source,
        },
      ],
    };

    setLeads((prev) => [newLead, ...prev]);
    setConsents((prev) => [
      {
        id: `CNS-${Date.now().toString().slice(-4)}`,
        personName: input.name,
        phoneE164,
        purpose: `Service Inquiry & WhatsApp Updates (${input.serviceLine})`,
        version: 'v2.4',
        status: 'Granted',
        timestamp: 'Just now',
      },
      ...prev,
    ]);
    notify(`New lead ${newLead.id} captured from ${input.source} (${phoneE164}).`);
    return { deduplicated: false, lead: newLead };
  };

  const updateLeadStage: AllfixContextValue['updateLeadStage'] = (leadId, stage, lostReason) => {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              stage,
              lostReason: stage === 'Lost' ? lostReason || 'Budget mismatch' : l.lostReason,
              isOverdue: stage === 'Done' || stage === 'Lost' || stage === 'Won' ? false : l.isOverdue,
              activities: [
                {
                  id: `ACT-${Date.now().toString().slice(-4)}`,
                  timestamp: 'Just now',
                  channel: 'System',
                  summary: `Stage moved to ${stage}${lostReason ? ` (${lostReason})` : ''}.`,
                  actor: 'Gaurang Patel',
                },
                ...l.activities,
              ],
            }
          : l
      )
    );
    notify(`Lead ${leadId} moved to ${stage}.`);
  };

  const generateAndSendQuote: AllfixContextValue['generateAndSendQuote'] = (
    leadId,
    items,
    rrule = 'FREQ=WEEKLY;COUNT=4',
    totalVisits = 4
  ) => {
    const subtotalPaise = items.reduce((sum, i) => sum + i.qty * i.unitPricePaise, 0);
    const gstPaise = Math.round(
      items.reduce((sum, i) => sum + (i.qty * i.unitPricePaise * i.gstRatePct) / 100, 0)
    );
    const totalPaise = subtotalPaise + gstPaise;
    const quoteNumber = `QT-2026-${Math.floor(100 + Math.random() * 899)}`;
    const otpCode = String(Math.floor(1000 + Math.random() * 8999));

    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              stage: 'Quote Sent',
              estimatedValuePaise: subtotalPaise,
              quotation: {
                id: quoteNumber,
                quoteNumber,
                createdAt: 'Today',
                items,
                subtotalPaise,
                gstPaise,
                totalPaise,
                sentViaWhatsApp: true,
                approvalOtpStatus: 'Pending',
                approvalOtpCode: otpCode,
                rrule,
                totalVisits,
              },
              activities: [
                {
                  id: `ACT-${Date.now().toString().slice(-4)}`,
                  timestamp: 'Just now',
                  channel: 'Quotation',
                  summary: `Generated GST quote ${quoteNumber} (${Math.round(totalPaise / 100)} INR incl. 18% GST). WhatsApp OTP: ${otpCode}`,
                  actor: 'Gaurang Patel',
                },
                ...l.activities,
              ],
            }
          : l
      )
    );
    notify(`Quotation ${quoteNumber} sent via WhatsApp (Client Approval OTP: ${otpCode}).`);
  };

  const approveQuoteAndConvert: AllfixContextValue['approveQuoteAndConvert'] = (leadId, otpInput) => {
    const target = leads.find((l) => l.id === leadId);
    if (!target || !target.quotation) {
      return { ok: false, message: 'No active quotation found on this lead.' };
    }
    if (otpInput.trim() !== target.quotation.approvalOtpCode) {
      return { ok: false, message: `Invalid OTP. Use ${target.quotation.approvalOtpCode} sent to client WhatsApp.` };
    }

    const newClientId = `CL-${303 + clients.length}`;
    const newSiteId = `SITE-${10 + sites.length}`;
    const newContractId = `CNT-${903 + contracts.length}`;
    const newJobId = `JOB-${710 + jobs.length}`;
    const newVisitId = `VST-${810 + visits.length}`;
    const totalVisits = target.quotation.totalVisits ?? 4;

    const newClient: Client = {
      id: newClientId,
      name: target.companyName || target.name,
      gstin: '24AABCA9921L1Z8',
      contactName: target.name,
      phoneE164: target.phoneE164,
      email: `${target.name.toLowerCase().replace(/\s+/g, '.')}@example.in`,
      city: target.city,
    };

    const newSite: ClientSite = {
      id: newSiteId,
      clientId: newClientId,
      name: `${newClient.name} — ${target.locality}`,
      address: `${target.locality}, ${target.city}`,
      locality: target.locality,
      pincode: '394101',
      lat: 21.218,
      lng: 72.861,
      geofenceRadiusM: 150,
      qrCheckpointCode: `AFX-${newSiteId}`,
    };

    const newContract: Contract = {
      id: newContractId,
      clientId: newClientId,
      siteId: newSiteId,
      title: `${target.serviceLine} Contract (${totalVisits} Visits)`,
      serviceLine: target.serviceLine,
      rrule: target.quotation.rrule || 'FREQ=WEEKLY;COUNT=4',
      totalVisits,
      completedVisits: 0,
      billingAmountPaise: target.quotation.subtotalPaise,
      startDate: '02 Dec 2026',
      endDate: '02 Jan 2027',
      status: 'Active',
    };

    const newJob: Job = {
      id: newJobId,
      title: `${newClient.name} · ${target.serviceLine}`,
      serviceLine: target.serviceLine,
      type: 'contract',
      source: 'crm',
      clientId: newClientId,
      siteId: newSiteId,
      amountPaise: target.quotation.subtotalPaise,
      status: 'Open',
      createdAt: 'Just now',
    };

    const newVisit: Visit = {
      id: newVisitId,
      jobId: newJobId,
      contractId: newContractId,
      clientId: newClientId,
      siteId: newSiteId,
      siteName: newSite.name,
      siteAddress: newSite.address,
      serviceLine: target.serviceLine,
      dateLabel: 'Tomorrow · 03 Dec',
      windowStart: '09:30 AM',
      windowEnd: '12:30 PM',
      state: 'Scheduled',
      checklist: [
        { id: 'c1', label: 'Site Safety & Entry Briefing Completed', done: false },
        { id: 'c2', label: `Execute ${target.serviceLine} Standard SOP`, done: false },
        { id: 'c3', label: 'Upload Before/After Proof & Client OTP Sign-off', done: false },
      ],
      clientOtpCode: '4829',
      clientOtpVerified: false,
    };

    const newInvoice: Invoice = {
      id: `INV-2026-${420 + invoices.length}`,
      invoiceNumber: `AFX/26-27/${420 + invoices.length}`,
      clientId: newClientId,
      clientName: newClient.name,
      serviceLine: target.serviceLine,
      subtotalPaise: target.quotation.subtotalPaise,
      gstPaise: target.quotation.gstPaise,
      totalPaise: target.quotation.totalPaise,
      dueDate: '10 Dec 2026',
      status: 'Pending Payment',
      razorpayLink: `https://rzp.io/i/afx-${420 + invoices.length}`,
    };

    setClients((prev) => [newClient, ...prev]);
    setSites((prev) => [newSite, ...prev]);
    setContracts((prev) => [newContract, ...prev]);
    setJobs((prev) => [newJob, ...prev]);
    setVisits((prev) => [newVisit, ...prev]);
    setInvoices((prev) => [newInvoice, ...prev]);

    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              stage: 'Scheduled',
              isOverdue: false,
              convertedClientId: newClientId,
              quotation: l.quotation ? { ...l.quotation, approvalOtpStatus: 'OTP Approved' } : undefined,
              activities: [
                {
                  id: `ACT-${Date.now().toString().slice(-4)}`,
                  timestamp: 'Just now',
                  channel: 'System',
                  summary: `Client OTP approved! Auto-created ${newClientId}, ${newContractId}, ${newVisitId}, and GST Invoice ${newInvoice.invoiceNumber}.`,
                  actor: 'Auto-Conversion Engine',
                },
                ...l.activities,
              ],
            }
          : l
      )
    );

    if (target.referredByPartnerId) {
      const partner = partners.find((p) => p.id === target.referredByPartnerId);
      if (partner) {
        const commPaise = Math.round((target.quotation.subtotalPaise * 500) / 10000); // 5%
        const tds = calculateStatutoryTdsPaise(commPaise, partner.fyCumulativePaidPaise, Boolean(partner.pan));
        setReferrals((prev) =>
          prev.map((r) =>
            r.partnerId === partner.id && r.targetPhoneE164 === target.phoneE164
              ? { ...r, status: 'Commission Approved', commissionPaise: commPaise, clawbackUntil: 'Invoice Generated' }
              : r
          )
        );
        setLedger((prev) => [
          {
            id: `LDG-${9010 + prev.length}`,
            accountType: 'Referral Partner',
            ownerId: partner.id,
            ownerName: partner.name,
            pan: partner.pan,
            upiId: partner.upiId,
            grossAmountPaise: commPaise,
            tdsPaise: tds.tdsPaise,
            netAmountPaise: commPaise - tds.tdsPaise,
            direction: 'credit',
            refType: 'Referral Retention',
            refLabel: `Lead Conversion 5% · ${newClient.name}`,
            state: 'Accrued',
            createdAt: 'Just now',
          },
          ...prev,
        ]);
      }
    }

    addAudit('Lead Conversion Engine', 'Zero-Reentry Contract Creation', newContractId, `Converted ${leadId} -> ${newClientId} + ${newVisitId}`);
    notify(`Converted ${leadId} into Client ${newClient.name}, Contract ${newContractId}, and Visit ${newVisitId}!`);
    return { ok: true, message: `Converted to ${newContractId} & scheduled ${newVisitId}.` };
  };

  const advanceCandidateStage: AllfixContextValue['advanceCandidateStage'] = (candidateId, nextStage, companyId) => {
    const candidate = candidates.find((c) => c.id === candidateId);
    if (!candidate) return;

    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId
          ? { ...c, stage: nextStage, assignedCompanyId: companyId ?? c.assignedCompanyId }
          : c
      )
    );

    if (candidate.referredByPartnerId) {
      const partner = partners.find((p) => p.id === candidate.referredByPartnerId);
      const refStatusMap: Record<CandidateStage, Referral['status']> = {
        Available: 'Submitted',
        Shortlisted: 'Submitted',
        Interview: 'Interviewed',
        Selected: 'Interviewed',
        Joined: 'Joined',
        'Retained 30d': 'Commission Approved',
      };
      setReferrals((prev) =>
        prev.map((r) =>
          r.targetPhoneE164 === candidate.phoneE164
            ? {
                ...r,
                status: refStatusMap[nextStage],
                clawbackUntil: nextStage === 'Retained 30d' ? 'Cleared (30d Retained)' : r.clawbackUntil,
              }
            : r
        )
      );

      if (nextStage === 'Retained 30d' && partner) {
        const feePaise = 350000; // ₹3,500 placement milestone
        const tds = calculateStatutoryTdsPaise(feePaise, partner.fyCumulativePaidPaise, Boolean(partner.pan));
        setLedger((prev) => [
          {
            id: `LDG-${9020 + prev.length}`,
            accountType: 'Referral Partner',
            ownerId: partner.id,
            ownerName: partner.name,
            pan: partner.pan,
            upiId: partner.upiId,
            grossAmountPaise: feePaise,
            tdsPaise: tds.tdsPaise,
            netAmountPaise: feePaise - tds.tdsPaise,
            direction: 'credit',
            refType: 'Referral Retention',
            refLabel: `30-Day Retention Milestone · ${candidate.name}`,
            state: 'Accrued',
            createdAt: 'Just now',
          },
          ...prev,
        ]);
        notify(`30-day retention reached! Credited ₹3,500 commission to ${partner.name} ledger.`);
        return;
      }
    }

    notify(`Candidate ${candidate.name} moved to ${nextStage}.`);
  };

  const addCandidate: AllfixContextValue['addCandidate'] = (c) => {
    if (c.age < 18) {
      addAudit('DPDP Compliance Guard', 'Age < 18 Blocked', c.name, 'Blocked under-18 candidate registration per DPDP child safety rules.');
      return { ok: false, message: 'Compliance Block: Candidates must be 18+ years old (DPDP Act).' };
    }
    const phoneE164 = normalizeIndianPhone(c.phone);
    const newCand: Candidate = {
      id: `CND-${510 + candidates.length}`,
      name: c.name,
      phoneE164,
      role: c.role,
      education: c.education,
      skills: c.skills,
      experienceYrs: c.experienceYrs,
      city: c.city,
      availability: c.availability,
      kycVerified: c.kycVerified,
      policeVerified: c.policeVerified,
      psaraStatus: c.psaraStatus,
      psaraExpiry: c.psaraExpiry,
      age: c.age,
      stage: c.stage,
      assignedCompanyId: c.assignedCompanyId,
      referredByPartnerId: c.referredByPartnerId,
    };
    setCandidates((prev) => [newCand, ...prev]);
    notify(`Added candidate ${newCand.name} (${newCand.id}) to repository.`);
    return { ok: true, message: `Added ${newCand.name}.` };
  };

  const assignStaffToVisit: AllfixContextValue['assignStaffToVisit'] = (visitId, staffId) => {
    const visit = visits.find((v) => v.id === visitId);
    const member = staff.find((s) => s.id === staffId);
    if (!visit || !member) return { ok: false, message: 'Visit or staff member not found.' };

    // PSARA Guardrail
    if (visit.serviceLine === 'Security Guards' && (!member.policeVerified || !member.psaraLicenceNo)) {
      addAudit(
        'Dispatch Rules Engine',
        'PSARA Block Triggered',
        `${visit.id} · ${member.name}`,
        `Blocked unverified guard ${member.name} from Security Post ${visit.siteName}.`
      );
      return {
        ok: false,
        message: `PSARA Compliance Block: ${member.name} lacks Police Verification / active PSARA Licence and cannot be assigned to Security posts.`,
      };
    }

    if (member.onLeave) {
      return { ok: false, message: `${member.name} is currently marked On Leave.` };
    }

    setVisits((prev) =>
      prev.map((v) =>
        v.id === visitId
          ? { ...v, staffId: member.id, staffName: member.name, state: 'Scheduled' }
          : v
      )
    );
    addAudit('Operations Dispatch', 'Smart Assignment', visitId, `Assigned ${member.name} (${member.distanceKm} km away). WhatsApp + Push dispatched.`);
    notify(`Dispatched ${member.name} to ${visit.siteName}. WhatsApp + Push alerts sent.`);
    return { ok: true, message: `Assigned ${member.name}.` };
  };

  const staffCheckIn: AllfixContextValue['staffCheckIn'] = (
    visitId,
    method,
    distanceM,
    isOffline,
    mockLocationDetected,
    overrideReason
  ) => {
    if (mockLocationDetected) {
      addAudit('Field Anti-Spoof', 'Mock Location Blocked', visitId, 'Android mock-location GPS app detected during check-in attempt.');
      return { ok: false, message: 'Security Alert: Mock GPS / Spoofing detected. Disable developer mock location to check in.' };
    }
    if (method !== 'Supervisor Override' && distanceM > 150) {
      return {
        ok: false,
        message: `Outside Site Geofence (${distanceM}m > 150m limit). Move closer to site or request Supervisor Override.`,
      };
    }
    if (method === 'Supervisor Override' && (!overrideReason || overrideReason.trim().length < 5)) {
      return { ok: false, message: 'Mandatory audit reason required for Supervisor Override.' };
    }

    setVisits((prev) =>
      prev.map((v) =>
        v.id === visitId
          ? {
              ...v,
              state: 'Checked In',
              checkinMethod: method,
              checkinLatLng: '21.2408° N, 72.8871° E',
              checkinTime: 'Just now',
              offlinePendingSync: isOffline,
              supervisorOverrideReason: overrideReason,
            }
          : v
      )
    );

    if (method === 'Supervisor Override') {
      addAudit('Supervisor Override', 'Manual Check-In', visitId, `Reason: ${overrideReason}`);
    }

    notify(
      isOffline
        ? `Checked in offline for ${visitId}. Queued locally for auto-sync.`
        : `Checked in at ${visitId} via ${method} (${distanceM}m inside geofence).`
    );
    return { ok: true, message: isOffline ? 'Queued offline.' : 'Checked in.' };
  };

  const syncOfflineQueue = () => {
    const count = visits.filter((v) => v.offlinePendingSync).length;
    setVisits((prev) => prev.map((v) => ({ ...v, offlinePendingSync: false })));
    if (count > 0) {
      addAudit('Offline Sync Engine', 'Synced Queued Field Logs', `${count} visit(s)`, 'Uploaded cached GPS check-ins and compressed proof photos.');
      notify(`Synced ${count} offline visit log(s) to central engine.`);
    }
    return count;
  };

  const toggleChecklistItem = (visitId: string, itemId: string) => {
    setVisits((prev) =>
      prev.map((v) =>
        v.id === visitId
          ? {
              ...v,
              checklist: v.checklist.map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item
              ),
            }
          : v
      )
    );
  };

  const completeVisit: AllfixContextValue['completeVisit'] = (visitId, otpInput) => {
    const visit = visits.find((v) => v.id === visitId);
    if (!visit) return { ok: false, message: 'Visit not found.' };
    const incomplete = visit.checklist.filter((c) => !c.done);
    if (incomplete.length > 0) {
      return { ok: false, message: `Complete all ${incomplete.length} remaining checklist steps before sign-off.` };
    }
    if (otpInput.trim() !== visit.clientOtpCode) {
      return { ok: false, message: `Invalid Client OTP. Ask client for 4-digit code (${visit.clientOtpCode}).` };
    }

    const beforeUrl = visit.beforePhotoUrl || ASSET_SOLAR_BEFORE;
    const afterUrl =
      visit.afterPhotoUrl ||
      (visit.serviceLine === 'Solar Panel Cleaning' ? ASSET_SOLAR_AFTER : ASSET_DEEP_CLEAN_AFTER);

    setVisits((prev) =>
      prev.map((v) =>
        v.id === visitId
          ? {
              ...v,
              state: 'Completed',
              beforePhotoUrl: beforeUrl,
              afterPhotoUrl: afterUrl,
              clientOtpVerified: true,
            }
          : v
      )
    );

    if (visit.contractId) {
      setContracts((prev) =>
        prev.map((c) =>
          c.id === visit.contractId
            ? { ...c, completedVisits: Math.min(c.totalVisits, c.completedVisits + 1) }
            : c
        )
      );
    }

    setJobs((prev) => prev.map((j) => (j.id === visit.jobId ? { ...j, status: 'Completed' } : j)));
    notify(`Visit ${visitId} completed with Client OTP & Proof Photos! Contract progress updated.`);
    return { ok: true, message: 'Visit completed!' };
  };

  const clientRescheduleVisit: AllfixContextValue['clientRescheduleVisit'] = (
    visitId,
    newDateLabel,
    newWindowStart,
    newWindowEnd
  ) => {
    const visit = visits.find((v) => v.id === visitId);
    const removedStaff = visit?.staffName;
    setVisits((prev) =>
      prev.map((v) =>
        v.id === visitId
          ? {
              ...v,
              dateLabel: newDateLabel,
              windowStart: newWindowStart,
              windowEnd: newWindowEnd,
              state: 'Rescheduled',
              staffId: undefined,
              staffName: undefined,
            }
          : v
      )
    );
    addAudit(
      'Client Self-Service',
      '24h Visit Rescheduled',
      visitId,
      `Moved to ${newDateLabel} (${newWindowStart}–${newWindowEnd}). Auto-canceled assignment for ${removedStaff || 'unassigned'} so staff doesn't travel to closed site.`
    );
    notify(`Visit ${visitId} rescheduled to ${newDateLabel}. Assigned staff auto-released.`);
  };

  const createCallAndDoDispatch: AllfixContextValue['createCallAndDoDispatch'] = (input) => {
    const phoneE164 = normalizeIndianPhone(input.phone);
    const matchingVendors = vendors.filter(
      (v) => v.available && (v.pincodes.includes(input.pincode) || v.categories.includes('Call & Do Emergency'))
    );
    const chosenVendor = matchingVendors[0] || vendors[0];
    const newJobId = `JOB-SOS-${720 + jobs.length}`;
    const newVisitId = `VST-SOS-${820 + visits.length}`;
    const newClientId = clients[0].id;
    const newSiteId = sites[0].id;

    const newJob: Job = {
      id: newJobId,
      title: `Call & Do SOS: ${input.emergencyType}`,
      serviceLine: 'Call & Do Emergency',
      type: 'on-demand',
      source: 'call_and_do',
      clientId: newClientId,
      siteId: newSiteId,
      amountPaise: input.pricePaise,
      status: 'Dispatched',
      createdAt: 'Just now',
    };

    const newVisit: Visit = {
      id: newVisitId,
      jobId: newJobId,
      clientId: newClientId,
      siteId: newSiteId,
      siteName: `${input.callerName} · ${input.locality}`,
      siteAddress: `${input.locality}, Surat ${input.pincode}`,
      serviceLine: 'Call & Do Emergency',
      vendorId: chosenVendor.id,
      vendorName: chosenVendor.name,
      dateLabel: 'Immediate Dispatch (ETA 20m)',
      windowStart: 'Now',
      windowEnd: '+45 mins',
      state: 'Scheduled',
      checklist: [
        { id: 'c1', label: 'Arrive at Emergency Location & Safety Cones', done: false },
        { id: 'c2', label: `Resolve ${input.emergencyType}`, done: false },
        { id: 'c3', label: 'Collect OTP Sign-Off', done: false },
      ],
      clientOtpCode: '5518',
      clientOtpVerified: false,
      isEmergencyCallAndDo: true,
    };

    const newOffer: VendorJobOffer = {
      id: `OFR-${410 + vendorOffers.length}`,
      jobId: newJobId,
      visitId: newVisitId,
      vendorId: chosenVendor.id,
      title: `SOS: ${input.emergencyType} — ${input.callerName}`,
      locality: `${input.locality}, Surat`,
      pincode: input.pincode,
      serviceLine: 'Call & Do Emergency',
      customerBillPaise: input.pricePaise,
      vendorSharePaise: Math.round((input.pricePaise * chosenVendor.revShareBps) / 10000),
      distanceKm: 1.2,
      status: 'Offered',
      createdAt: 'Just now',
      isEmergency: true,
    };

    setJobs((prev) => [newJob, ...prev]);
    setVisits((prev) => [newVisit, ...prev]);
    setVendorOffers((prev) => [newOffer, ...prev]);
    submitInquiry({
      name: input.callerName,
      phone: phoneE164,
      locality: input.locality,
      serviceLine: 'Call & Do Emergency',
      source: 'Call & Do',
      notes: `Immediate SOS request: ${input.emergencyType} at ${input.locality} (${input.pincode})`,
      estimatedValuePaise: input.pricePaise,
    });

    addAudit('Call & Do Instant Dispatch', 'SOS Broadcast', newJobId, `Dispatched ${input.emergencyType} to ${chosenVendor.name} (${input.locality})`);
    notify(`Call & Do SOS dispatched! ${chosenVendor.name} notified for ${input.locality}.`);
    return { jobId: newJobId, vendorName: chosenVendor.name };
  };

  const submitPartnerReferral: AllfixContextValue['submitPartnerReferral'] = (input) => {
    const phoneE164 = normalizeIndianPhone(input.phone);
    const dupRef = referrals.find((r) => r.targetPhoneE164 === phoneE164);
    const dupLead = leads.find((l) => l.phoneE164 === phoneE164);

    if (dupRef || dupLead) {
      return {
        ok: false,
        message: `Attribution Locked: ${phoneE164} already exists in Allfix CRM/Referrals. First-submitted phone locks attribution.`,
      };
    }

    const newRef: Referral = {
      id: `REF-${10 + referrals.length}`,
      partnerId: input.partnerId,
      targetName: input.targetName,
      targetPhoneE164: phoneE164,
      type: input.type,
      serviceLine: input.serviceLine,
      status: 'Submitted',
      clawbackUntil: input.type === 'Candidate' ? '30 Days Post-Joining' : 'First Paid Invoice',
      commissionPaise: input.type === 'Candidate' ? 350000 : 250000,
      submittedAt: 'Just now',
    };

    setReferrals((prev) => [newRef, ...prev]);

    if (input.type === 'Corporate Lead') {
      submitInquiry({
        name: input.targetName,
        companyName: input.targetName,
        phone: phoneE164,
        locality: 'Surat',
        serviceLine: input.serviceLine,
        source: 'Referral Partner',
        notes: `Referred by Partner ${input.partnerId}. Attribution locked.`,
        referredByPartnerId: input.partnerId,
      });
    } else {
      addCandidate({
        name: input.targetName,
        phone: phoneE164,
        role: input.serviceLine,
        education: '12th Pass',
        skills: [input.serviceLine],
        experienceYrs: 2,
        city: 'Surat',
        availability: 'Immediate',
        kycVerified: true,
        policeVerified: true,
        psaraStatus: input.serviceLine === 'Security Guards' ? 'Valid' : 'Not Applicable',
        psaraExpiry: '2027-06-30',
        age: 26,
        stage: 'Shortlisted',
        referredByPartnerId: input.partnerId,
      });
    }

    notify(`Referral ${newRef.id} locked to your partner code (${phoneE164}).`);
    return { ok: true, message: `Referral submitted & phone attribution locked.` };
  };

  const toggleVendorAvailability = (vendorId: string) => {
    setVendors((prev) => prev.map((v) => (v.id === vendorId ? { ...v, available: !v.available } : v)));
  };

  const respondVendorOffer = (offerId: string, accept: boolean) => {
    const offer = vendorOffers.find((o) => o.id === offerId);
    setVendorOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, status: accept ? 'Accepted' : 'Rejected' } : o))
    );
    if (offer && accept) {
      setJobs((prev) => prev.map((j) => (j.id === offer.jobId ? { ...j, status: 'In Progress' } : j)));
      notify(`Accepted job ${offer.title}. Proceed to site & upload completion bill.`);
    } else {
      notify('Job offer passed — broadcasting to next nearest verified vendor.');
    }
  };

  const completeVendorJob = (offerId: string, finalBillPaise?: number) => {
    const offer = vendorOffers.find((o) => o.id === offerId);
    if (!offer) return;
    const vendor = vendors.find((v) => v.id === offer.vendorId);
    if (!vendor) return;

    const billPaise = finalBillPaise ?? offer.customerBillPaise;
    const grossSharePaise = Math.round((billPaise * vendor.revShareBps) / 10000);
    const fyTotal = ledger
      .filter((l) => l.ownerId === vendor.id && l.state === 'Paid')
      .reduce((s, l) => s + l.grossAmountPaise, 0);
    const tds = calculateStatutoryTdsPaise(grossSharePaise, fyTotal + 2200000, Boolean(vendor.pan));

    setVendorOffers((prev) =>
      prev.map((o) =>
        o.id === offerId
          ? { ...o, status: 'Completed', customerBillPaise: billPaise, vendorSharePaise: grossSharePaise }
          : o
      )
    );
    setJobs((prev) => prev.map((j) => (j.id === offer.jobId ? { ...j, status: 'Completed' } : j)));
    setVisits((prev) => prev.map((v) => (v.id === offer.visitId ? { ...v, state: 'Completed', clientOtpVerified: true } : v)));

    setLedger((prev) => [
      {
        id: `LDG-${9030 + prev.length}`,
        accountType: 'Associate Vendor',
        ownerId: vendor.id,
        ownerName: vendor.name,
        pan: vendor.pan,
        upiId: vendor.upiId,
        grossAmountPaise: grossSharePaise,
        tdsPaise: tds.tdsPaise,
        netAmountPaise: grossSharePaise - tds.tdsPaise,
        direction: 'credit',
        refType: 'Vendor Job Settlement',
        refLabel: `${offer.jobId} · ${offer.title}`,
        state: 'Accrued',
        createdAt: 'Just now',
      },
      ...prev,
    ]);

    notify(`Job completed! Credited vendor share to payable ledger (TDS ${tds.ratePct}% auto-computed).`);
  };

  const approveLedgerEntry = (entryId: string) => {
    setLedger((prev) =>
      prev.map((l) => (l.id === entryId && l.state === 'Accrued' ? { ...l, state: 'Approved' } : l))
    );
    notify(`Ledger entry ${entryId} approved for next RazorpayX payout batch.`);
  };

  const executeRazorpayPayoutBatch: AllfixContextValue['executeRazorpayPayoutBatch'] = (approverNote) => {
    const approvedRows = ledger.filter((l) => l.state === 'Approved');
    if (approvedRows.length === 0) return null;

    const batchId = `BAT-${113 + payoutBatches.length}`;
    const batchCode = `RZP-BATCH-${Date.now().toString().slice(-4)}`;
    const utrBase = `RZP429199${Math.floor(100 + Math.random() * 899)}`;

    const newBatch: PayoutBatch = {
      id: batchId,
      batchCode,
      idempotencyKey: `idem_${Date.now()}`,
      executedAt: 'Just now',
      count: approvedRows.length,
      totalGrossPaise: approvedRows.reduce((s, r) => s + r.grossAmountPaise, 0),
      totalTdsPaise: approvedRows.reduce((s, r) => s + r.tdsPaise, 0),
      totalNetPaise: approvedRows.reduce((s, r) => s + r.netAmountPaise, 0),
      utrPrefix: utrBase,
      approvedBy: `Gaurang Patel (${approverNote})`,
    };

    setLedger((prev) =>
      prev.map((l, idx) =>
        l.state === 'Approved'
          ? { ...l, state: 'Paid', utrNumber: `${utrBase}${idx}` }
          : l
      )
    );

    setPartners((prev) =>
      prev.map((p) => {
        const paidNow = approvedRows
          .filter((r) => r.ownerId === p.id)
          .reduce((s, r) => s + r.grossAmountPaise, 0);
        return paidNow > 0 ? { ...p, fyCumulativePaidPaise: p.fyCumulativePaidPaise + paidNow } : p;
      })
    );

    setPayoutBatches((prev) => [newBatch, ...prev]);
    addAudit('Finance Payout Engine', 'RazorpayX IMPS/UPI Batch', batchCode, `Paid ${approvedRows.length} ledger rows (${approverNote}).`);
    notify(`Executed ${batchCode} via RazorpayX! ${approvedRows.length} payouts settled with UTR.`);
    return newBatch;
  };

  const markInvoicePaid = (invoiceId: string) => {
    setInvoices((prev) => prev.map((i) => (i.id === invoiceId ? { ...i, status: 'Paid' } : i)));
    notify(`Invoice ${invoiceId} marked Paid via Razorpay link.`);
  };

  const createHyperlocalBooking: AllfixContextValue['createHyperlocalBooking'] = (input) => {
    const society = societies.find((s) => s.id === input.societyId) || societies[0];
    const vendor = vendors.find((v) => v.available) || vendors[0];
    const newJobId = `JOB-SOC-${730 + jobs.length}`;
    const newVisitId = `VST-SOC-${830 + visits.length}`;

    const newJob: Job = {
      id: newJobId,
      title: `Society Booking: ${input.category} (${input.unitLabel})`,
      serviceLine: 'Facility Maintenance',
      type: 'on-demand',
      source: 'society',
      societyId: society.id,
      clientId: clients[0].id,
      siteId: sites[2].id,
      amountPaise: input.pricePaise,
      status: 'Dispatched',
      createdAt: 'Just now',
    };

    const newVisit: Visit = {
      id: newVisitId,
      jobId: newJobId,
      clientId: clients[0].id,
      siteId: sites[2].id,
      siteName: `${society.name} · Flat ${input.unitLabel}`,
      siteAddress: `${society.locality}, ${society.city} ${society.pincode}`,
      serviceLine: 'Facility Maintenance',
      vendorId: vendor.id,
      vendorName: vendor.name,
      dateLabel: input.slotLabel,
      windowStart: 'Slot Confirmed',
      windowEnd: '+90 mins',
      state: 'Scheduled',
      checklist: [
        { id: 'c1', label: 'Gatekeeper QR Verified at Society Entry', done: false },
        { id: 'c2', label: `Complete ${input.category} Repair`, done: false },
        { id: 'c3', label: 'Resident OTP Sign-Off', done: false },
      ],
      clientOtpCode: '7741',
      clientOtpVerified: false,
    };

    const newOffer: VendorJobOffer = {
      id: `OFR-${420 + vendorOffers.length}`,
      jobId: newJobId,
      visitId: newVisitId,
      vendorId: vendor.id,
      title: `${input.category} — Flat ${input.unitLabel}, ${society.name}`,
      locality: `${society.locality}, ${society.city}`,
      pincode: society.pincode,
      serviceLine: 'Facility Maintenance',
      customerBillPaise: input.pricePaise,
      vendorSharePaise: Math.round((input.pricePaise * vendor.revShareBps) / 10000),
      distanceKm: 1.5,
      status: 'Offered',
      createdAt: 'Just now',
    };

    setJobs((prev) => [newJob, ...prev]);
    setVisits((prev) => [newVisit, ...prev]);
    setVendorOffers((prev) => [newOffer, ...prev]);
    addAudit('Society Marketplace', 'Unified Job Created', newJobId, `${society.name} ${input.unitLabel} booked ${input.category} -> ${vendor.name}`);
    notify(`Booked ${input.category} for Flat ${input.unitLabel}! Unified job ${newJobId} sent to Operations & Vendor.`);
  };

  const logGateVisitor: AllfixContextValue['logGateVisitor'] = (input) => {
    const code = `AFX-${Math.floor(1000 + Math.random() * 8999)}`;
    const newVis: GateVisitor = {
      id: `VIS-${Date.now().toString().slice(-4)}`,
      societyId: input.societyId,
      visitorName: input.visitorName,
      purpose: input.purpose,
      unitLabel: input.unitLabel,
      qrCode: code,
      status: input.preApprove ? 'Pre-Approved' : 'Inside',
      entryTime: input.preApprove ? 'Pre-Approved Today' : 'Just now',
    };
    setVisitors((prev) => [newVis, ...prev]);
    notify(input.preApprove ? `Visitor QR Pass ${code} generated for ${input.unitLabel}.` : `Logged entry for ${input.visitorName} (${input.unitLabel}).`);
    return newVis;
  };

  const updateVisitorStatus = (visitorId: string, status: 'Inside' | 'Exited') => {
    setVisitors((prev) =>
      prev.map((v) =>
        v.id === visitorId
          ? {
              ...v,
              status,
              entryTime: status === 'Inside' ? 'Verified Just Now' : v.entryTime,
              exitTime: status === 'Exited' ? 'Just now' : v.exitTime,
            }
          : v
      )
    );
    notify(`Gate visitor ${visitorId} marked ${status}.`);
  };

  const recordPatrolScan = (societyId: string, guardName: string, checkpoint: string, qrCode: string) => {
    setPatrolLogs((prev) => [
      {
        id: `PTR-${Date.now().toString().slice(-4)}`,
        societyId,
        guardName,
        checkpoint,
        qrCode,
        scannedAt: 'Just now',
        verified: true,
      },
      ...prev,
    ]);
    notify(`Patrol checkpoint "${checkpoint}" QR verified for ${guardName}.`);
  };

  const paySocietyDues = (unitId: string) => {
    setSocietyUnits((prev) =>
      prev.map((u) => (u.id === unitId ? { ...u, duesPendingPaise: 0, lastPaidDate: 'Today' } : u))
    );
    notify('Society maintenance dues settled via UPI/Razorpay.');
  };

  const postSocietyNotice = (societyId: string, title: string, body: string) => {
    setNotices((prev) => [
      {
        id: `NTC-${Date.now().toString().slice(-4)}`,
        societyId,
        title,
        body,
        postedAt: 'Just now',
        author: 'Society Committee',
      },
      ...prev,
    ]);
    notify('Notice published to all society residents.');
  };

  const raiseTicket: AllfixContextValue['raiseTicket'] = (input) => {
    const newTkt: SlaTicket = {
      id: `TKT-${310 + tickets.length}`,
      source: input.source,
      societyId: input.societyId,
      clientId: input.clientId,
      unitOrSite: input.unitOrSite,
      subject: input.subject,
      priority: input.priority,
      status: 'Open',
      slaDueLabel: input.priority === 'Urgent' ? 'Due in 2h 00m' : 'Due in 6h 00m',
      createdAt: 'Just now',
    };
    setTickets((prev) => [newTkt, ...prev]);
    notify(`Support ticket ${newTkt.id} logged with SLA tracking.`);
  };

  const updateTicketStatus = (ticketId: string, status: 'Open' | 'Assigned' | 'Resolved') => {
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t)));
    notify(`Ticket ${ticketId} marked ${status}.`);
  };

  const withdrawConsent = (consentId: string) => {
    setConsents((prev) => prev.map((c) => (c.id === consentId ? { ...c, status: 'Withdrawn' } : c)));
    addAudit('DPDP Privacy Engine', 'Consent Withdrawn', consentId, 'User exercised right to withdraw processing consent.');
    notify(`DPDP consent ${consentId} marked Withdrawn and logged in audit trail.`);
  };

  const resetAllData = () => {
    setLeads(SEED_LEADS);
    setCandidates(SEED_CANDIDATES);
    setClients(SEED_CLIENTS);
    setSites(SEED_SITES);
    setContracts(SEED_CONTRACTS);
    setJobs(SEED_JOBS);
    setVisits(SEED_VISITS);
    setVendors(SEED_VENDORS);
    setVendorOffers(SEED_VENDOR_OFFERS);
    setPartners(SEED_PARTNERS);
    setReferrals(SEED_REFERRALS);
    setLedger(SEED_LEDGER);
    setInvoices(SEED_INVOICES);
    setPayoutBatches(SEED_PAYOUT_BATCHES);
    setSocietyUnits(SEED_SOCIETY_UNITS);
    setVisitors(SEED_VISITORS);
    setNotices(SEED_NOTICES);
    setPatrolLogs(SEED_PATROL_LOGS);
    setTickets(SEED_TICKETS);
    setConsents(SEED_CONSENTS);
    setAuditLogs(SEED_AUDIT_LOGS);
    notify('Workspace reset to initial Surat operational dataset.');
  };

  return (
    <AllfixContext.Provider
      value={{
        currentPath,
        navigate,
        currentUser,
        login,
        loginAsAccount,
        logout,
        activeSection,
        setActiveSection,
        activePortal,
        setActivePortal,
        language,
        setLanguage,
        toastMessage,
        notify,
        leads,
        companies,
        candidates,
        clients,
        sites,
        contracts,
        staff,
        jobs,
        visits,
        vendors,
        vendorOffers,
        partners,
        referrals,
        ledger,
        invoices,
        payoutBatches,
        societies,
        societyUnits,
        visitors,
        notices,
        patrolLogs,
        tickets,
        consents,
        auditLogs,
        submitInquiry,
        updateLeadStage,
        generateAndSendQuote,
        approveQuoteAndConvert,
        advanceCandidateStage,
        addCandidate,
        assignStaffToVisit,
        staffCheckIn,
        syncOfflineQueue,
        toggleChecklistItem,
        completeVisit,
        clientRescheduleVisit,
        createCallAndDoDispatch,
        submitPartnerReferral,
        toggleVendorAvailability,
        respondVendorOffer,
        completeVendorJob,
        approveLedgerEntry,
        executeRazorpayPayoutBatch,
        markInvoicePaid,
        createHyperlocalBooking,
        logGateVisitor,
        updateVisitorStatus,
        recordPatrolScan,
        paySocietyDues,
        postSocietyNotice,
        raiseTicket,
        updateTicketStatus,
        withdrawConsent,
        resetAllData,
      }}
    >
      {children}
    </AllfixContext.Provider>
  );
};

export function useAllfix(): AllfixContextValue {
  const ctx = useContext(AllfixContext);
  if (!ctx) {
    throw new Error('useAllfix must be used inside AllfixProvider');
  }
  return ctx;
}
