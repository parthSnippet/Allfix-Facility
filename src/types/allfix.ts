export type PortalId = 'admin' | 'staff' | 'client' | 'partner' | 'vendor' | 'society';

export type SocietySubRole = 'resident' | 'gatekeeper' | 'society_admin';

export interface DemoAccount {
  id: string;
  role: PortalId;
  societySubRole?: SocietySubRole;
  roleLabel: string;
  displayName: string;
  organization: string;
  scopeSummary: string;
  identifier: string; // email or 10-digit/E.164 phone for login
  passcode: string;
  entityId: string; // e.g., STF-01, CL-301, PRT-201, VND-101, SOC-01
  unitId?: string;
}

export type LanguageCode = 'en' | 'gu' | 'hi';

export type ServiceLine =
  | 'Security Guards'
  | 'Recruitment'
  | 'Housekeeping'
  | 'Deep Cleaning'
  | 'Solar Panel Cleaning'
  | 'Event Management'
  | 'Packers & Movers'
  | 'Facility Maintenance'
  | 'Call & Do Emergency';

export type LeadStage =
  | 'New'
  | 'Contacted'
  | 'Quote Sent'
  | 'Won'
  | 'Scheduled'
  | 'Done'
  | 'Lost';

export type LeadSource =
  | 'Website Form'
  | 'Meta WhatsApp'
  | 'Missed Call Webhook'
  | 'Staff App Lead'
  | 'Referral Partner'
  | 'Society App'
  | 'Call & Do';

export interface LeadActivity {
  id: string;
  timestamp: string;
  channel: LeadSource | 'System' | 'Sales Call' | 'Quotation';
  summary: string;
  actor: string;
}

export interface QuoteLineItem {
  description: string;
  qty: number;
  unitPricePaise: number;
  gstRatePct: number;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  createdAt: string;
  items: QuoteLineItem[];
  subtotalPaise: number;
  gstPaise: number;
  totalPaise: number;
  sentViaWhatsApp: boolean;
  approvalOtpStatus: 'Pending' | 'OTP Approved';
  approvalOtpCode: string;
  rrule?: string;
  totalVisits?: number;
}

export interface Lead {
  id: string;
  tenantId: string;
  name: string;
  companyName?: string;
  phoneE164: string;
  city: string;
  locality: string;
  serviceLine: ServiceLine;
  source: LeadSource;
  stage: LeadStage;
  ownerName: string;
  nextFollowUpAt: string;
  isOverdue: boolean;
  estimatedValuePaise: number;
  lostReason?: string;
  referredByPartnerId?: string;
  activities: LeadActivity[];
  quotation?: Quotation;
  convertedClientId?: string;
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  city: string;
  locality: string;
  hrName: string;
  hrPhoneE164: string;
  hrEmail: string;
  openVacancies: number;
  activeRequisitions: string[];
}

export type CandidateStage =
  | 'Available'
  | 'Shortlisted'
  | 'Interview'
  | 'Selected'
  | 'Joined'
  | 'Retained 30d';

export interface Candidate {
  id: string;
  name: string;
  phoneE164: string;
  role: string;
  education: string;
  skills: string[];
  experienceYrs: number;
  city: string;
  availability: 'Immediate' | '15 Days' | '30 Days';
  kycVerified: boolean;
  policeVerified: boolean;
  psaraStatus: 'Valid' | 'Expiring Soon' | 'Not Applicable' | 'Unverified';
  psaraExpiry?: string;
  age: number;
  stage: CandidateStage;
  assignedCompanyId?: string;
  referredByPartnerId?: string;
}

export interface ClientSite {
  id: string;
  clientId: string;
  name: string;
  address: string;
  locality: string;
  pincode: string;
  lat: number;
  lng: number;
  geofenceRadiusM: number;
  qrCheckpointCode: string;
}

export interface Client {
  id: string;
  name: string;
  gstin: string;
  contactName: string;
  phoneE164: string;
  email: string;
  city: string;
}

export interface Contract {
  id: string;
  clientId: string;
  siteId: string;
  title: string;
  serviceLine: ServiceLine;
  rrule: string;
  totalVisits: number;
  completedVisits: number;
  billingAmountPaise: number;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Paused' | 'Completed';
}

export interface StaffProfile {
  id: string;
  name: string;
  phoneE164: string;
  role: string;
  skills: ServiceLine[];
  city: string;
  locality: string;
  kycVerified: boolean;
  policeVerified: boolean;
  psaraLicenceNo?: string;
  psaraExpiry?: string;
  onLeave: boolean;
  distanceKm: number;
  shiftsThisWeek: number;
  uan: string;
  esic: string;
  dailyWagePaise: number;
  avatarUrl?: string;
  isSupervisor?: boolean;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export type VisitState = 'Scheduled' | 'Checked In' | 'Completed' | 'Rescheduled' | 'Cancelled';

export interface Visit {
  id: string;
  jobId: string;
  contractId?: string;
  clientId: string;
  siteId: string;
  siteName: string;
  siteAddress: string;
  serviceLine: ServiceLine;
  staffId?: string;
  staffName?: string;
  vendorId?: string;
  vendorName?: string;
  dateLabel: string;
  windowStart: string;
  windowEnd: string;
  state: VisitState;
  checkinLatLng?: string;
  checkinMethod?: 'GPS + Selfie' | 'GPS + Site QR' | 'Supervisor Override';
  checkinTime?: string;
  offlinePendingSync?: boolean;
  checklist: ChecklistItem[];
  beforePhotoUrl?: string;
  afterPhotoUrl?: string;
  clientOtpCode: string;
  clientOtpVerified: boolean;
  supervisorOverrideReason?: string;
  isEmergencyCallAndDo?: boolean;
}

export interface Job {
  id: string;
  title: string;
  serviceLine: ServiceLine;
  type: 'on-demand' | 'contract';
  source: 'crm' | 'society' | 'call_and_do';
  societyId?: string;
  clientId: string;
  siteId: string;
  amountPaise: number;
  status: 'Open' | 'Dispatched' | 'In Progress' | 'Completed';
  createdAt: string;
}

export interface VendorRateCard {
  service: string;
  pricePaise: number;
}

export interface Vendor {
  id: string;
  name: string;
  phoneE164: string;
  categories: ServiceLine[];
  pincodes: string[];
  locality: string;
  revShareBps: number; // e.g., 7500 = 75% to vendor, 25% Allfix platform margin
  pan: string;
  upiId: string;
  kycVerified: boolean;
  policeVerified: boolean;
  rating: number;
  available: boolean;
  rateCards: VendorRateCard[];
}

export interface VendorJobOffer {
  id: string;
  jobId: string;
  visitId: string;
  vendorId: string;
  title: string;
  locality: string;
  pincode: string;
  serviceLine: ServiceLine;
  customerBillPaise: number;
  vendorSharePaise: number;
  distanceKm: number;
  status: 'Offered' | 'Accepted' | 'Rejected' | 'Completed';
  createdAt: string;
  isEmergency?: boolean;
}

export interface ReferralPartner {
  id: string;
  name: string;
  phoneE164: string;
  code: string;
  pan: string;
  upiId: string;
  city: string;
  kycVerified: boolean;
  dpdpConsentVersion: string;
  fyCumulativePaidPaise: number;
}

export interface Referral {
  id: string;
  partnerId: string;
  targetName: string;
  targetPhoneE164: string;
  type: 'Candidate' | 'Corporate Lead';
  serviceLine: ServiceLine;
  status: 'Submitted' | 'Interviewed' | 'Joined' | 'Commission Approved' | 'Paid';
  clawbackUntil: string;
  commissionPaise: number;
  submittedAt: string;
}

export interface LedgerEntry {
  id: string;
  accountType: 'Referral Partner' | 'Associate Vendor' | 'Client Receipt';
  ownerId: string;
  ownerName: string;
  pan?: string;
  upiId?: string;
  grossAmountPaise: number;
  tdsPaise: number;
  netAmountPaise: number;
  direction: 'credit' | 'debit';
  refType: 'Referral Retention' | 'Vendor Job Settlement' | 'Client Invoice';
  refLabel: string;
  state: 'Accrued' | 'Approved' | 'Paid';
  utrNumber?: string;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  serviceLine: ServiceLine;
  subtotalPaise: number;
  gstPaise: number;
  totalPaise: number;
  dueDate: string;
  status: 'Paid' | 'Pending Payment';
  razorpayLink: string;
}

export interface PayoutBatch {
  id: string;
  batchCode: string;
  idempotencyKey: string;
  executedAt: string;
  count: number;
  totalGrossPaise: number;
  totalTdsPaise: number;
  totalNetPaise: number;
  utrPrefix: string;
  approvedBy: string;
}

export interface Society {
  id: string;
  tenantId: string;
  name: string;
  locality: string;
  city: string;
  pincode: string;
  towers: string[];
  totalFlats: number;
  monthlyDuePerFlatPaise: number;
}

export interface SocietyUnit {
  id: string;
  societyId: string;
  tower: string;
  flatNo: string;
  residentName: string;
  phoneE164: string;
  duesPendingPaise: number;
  lastPaidDate: string;
}

export interface GateVisitor {
  id: string;
  societyId: string;
  visitorName: string;
  purpose: 'Guest' | 'Delivery' | 'Technician' | 'Cab';
  unitLabel: string;
  qrCode: string;
  status: 'Pre-Approved' | 'Inside' | 'Exited';
  entryTime: string;
  exitTime?: string;
}

export interface SocietyNotice {
  id: string;
  societyId: string;
  title: string;
  body: string;
  postedAt: string;
  author: string;
}

export interface SlaTicket {
  id: string;
  source: 'Client Portal' | 'Society Resident';
  societyId?: string;
  clientId?: string;
  unitOrSite: string;
  subject: string;
  priority: 'Standard' | 'Urgent';
  status: 'Open' | 'Assigned' | 'Resolved';
  slaDueLabel: string;
  createdAt: string;
}

export interface PatrolLog {
  id: string;
  societyId: string;
  guardName: string;
  checkpoint: string;
  qrCode: string;
  scannedAt: string;
  verified: boolean;
}

export interface ConsentRecord {
  id: string;
  personName: string;
  phoneE164: string;
  purpose: string;
  version: string;
  status: 'Granted' | 'Withdrawn';
  timestamp: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
  timestamp: string;
}
