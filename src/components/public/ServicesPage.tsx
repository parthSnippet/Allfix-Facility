import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  FileText,
  MapPin,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { CallAndDoModal } from '../CallAndDoModal';
import { Button, PrimaryButton, SecondaryButton } from '../ui/Button';
import { PageLayout } from '../ui/PageLayout';
import { SectionHeading } from '../ui/SectionHeading';
import { ServiceCard } from '../ui/ServiceCard';

type ServiceFilter = 'all' | 'facilities' | 'technical' | 'operations';

interface ServiceDefinition {
  id: string;
  indexLabel: string;
  category: Exclude<ServiceFilter, 'all'>;
  title: string;
  description: string;
  scopeNote: string;
  icon: React.ComponentType<{ className?: string }>;
  featured?: boolean;
  isUrgent?: boolean;
}

const SERVICE_CATALOG: ServiceDefinition[] = [
  {
    id: 'facility-management',
    indexLabel: '01.',
    category: 'facilities',
    title: 'Facility Management',
    description:
      'Daily corporate housekeeping, deep commercial cleaning, rooftop solar panel washing, event support staff, and planned site relocations managed under clear checklists.',
    scopeNote: 'Offices, industrial plants & solar sites',
    icon: ClipboardCheck,
    featured: true,
  },
  {
    id: 'security-operations',
    indexLabel: '02.',
    category: 'facilities',
    title: 'Security Operations',
    description:
      'Trained security guards, gate entry verification, QR patrol checkpoint tracking, and shift coverage overseen by field supervisors across commercial and residential sites.',
    scopeNote: 'Day & night site post coverage',
    icon: ShieldCheck,
  },
  {
    id: 'technical-maintenance',
    indexLabel: '03.',
    category: 'technical',
    title: 'Technical Maintenance',
    description:
      'Skilled technicians for electrical repairs, plumbing work, AC servicing, lift coordination, and routine preventive upkeep tailored to your property schedule.',
    scopeNote: 'Scheduled AMC & on-demand repairs',
    icon: Wrench,
  },
  {
    id: 'society-management',
    indexLabel: '04.',
    category: 'operations',
    title: 'Society Management',
    description:
      'Structured support for housing societies including flat directories, maintenance dues tracking, gatekeeper visitor logs, community notices, and verified resident service requests.',
    scopeNote: 'Residential societies & townships',
    icon: Building2,
    featured: true,
  },
  {
    id: 'client-contract-management',
    indexLabel: '05.',
    category: 'operations',
    title: 'Client & Contract Management',
    description:
      'Clear GST-itemized quotations, recurring service calendars, before-and-after proof galleries, and straightforward invoicing accessible through the client portal.',
    scopeNote: 'Transparent AMC tracking',
    icon: FileText,
  },
  {
    id: 'field-operations',
    indexLabel: '06.',
    category: 'operations',
    title: 'Field Operations',
    description:
      'Coordinated daily visit sheets, site check-in verification, task completion sign-offs, and verified staffing recruitment to keep multi-site teams accountable.',
    scopeNote: 'Site-level workforce execution',
    icon: MapPin,
  },
  {
    id: 'call-dispatch-support',
    indexLabel: '07.',
    category: 'technical',
    title: 'Call & Dispatch Support',
    description:
      'Fast dispatch for urgent roadside vehicle tyre punctures and immediate electrical or plumbing assistance across Surat through nearby verified service partners.',
    scopeNote: 'Immediate local response in Surat',
    icon: Zap,
    isUrgent: true,
  },
];

const FILTER_OPTIONS: { id: ServiceFilter; label: string }[] = [
  { id: 'all', label: 'All Services (7)' },
  { id: 'facilities', label: 'Facilities & Security' },
  { id: 'technical', label: 'Technical & Dispatch' },
  { id: 'operations', label: 'Operations & Societies' },
];

export const ServicesPage: React.FC = () => {
  const { navigate } = useAllfix();
  const [filter, setFilter] = useState<ServiceFilter>('all');
  const [callAndDoOpen, setCallAndDoOpen] = useState(false);

  const visibleServices =
    filter === 'all'
      ? SERVICE_CATALOG
      : SERVICE_CATALOG.filter((item) => item.category === filter);

  return (
    <div className="space-y-12 pb-14">
      <section className="border-b border-[#DCD8CF] bg-[#FAF9F5] af-drafting-grid py-10 sm:py-12">
        <PageLayout>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <SectionHeading
              as="h1"
              kicker="Service Catalog"
              title="Practical services for workplaces, residential communities, and rapid upkeep"
              subtitle="Explore the seven operational areas managed by Allfix Facility across Surat. Every service connects directly to dedicated scheduling, proof-of-work logging, and client support."
            />

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <PrimaryButton onClick={() => navigate('/contact')}>
                Request a Quote
                <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
              <Button variant="danger" onClick={() => setCallAndDoOpen(true)}>
                <Zap className="h-4 w-4" />
                Call & Do SOS
              </Button>
            </div>
          </div>
        </PageLayout>
      </section>

      <PageLayout>
        <div className="space-y-6">
          {/* Segmented Category Filter */}
          <div className="border-b border-[#DCD8CF] pb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 rounded-sm border border-[#DCD8CF] bg-[#EFECE5] p-1">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`rounded-sm px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === opt.id
                      ? 'bg-[#14181F] text-white'
                      : 'text-[#4E5663] hover:text-[#14181F]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono text-[#525B68]">
              Showing {visibleServices.length} of {SERVICE_CATALOG.length} service categories
            </span>
          </div>

          {/* Reusable ServiceCard Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {visibleServices.map((service) => (
              <ServiceCard
                key={service.id}
                featured={filter === 'all' ? service.featured : false}
                indexLabel={service.indexLabel}
                title={service.title}
                description={service.description}
                scopeNote={service.scopeNote}
                icon={service.icon}
                actionLabel={service.isUrgent ? 'Request Instant Dispatch' : 'Inquire Now'}
                onAction={
                  service.isUrgent
                    ? () => setCallAndDoOpen(true)
                    : () => navigate('/contact')
                }
              />
            ))}
          </div>
        </div>
      </PageLayout>

      {/* Portal Access Band */}
      <PageLayout>
        <section className="rounded-sm border border-[#DCD8CF] bg-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-1.5">
            <h2 className="text-xl font-bold text-[#14181F]">
              Already working with Allfix Facility?
            </h2>
            <p className="text-sm text-[#4E5663]">
              Existing clients, society committees, field staff, referral partners, and associate vendors can sign in to view live schedules, visit proofs, and billing records.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <SecondaryButton onClick={() => navigate('/about')}>
              About Our Operations
            </SecondaryButton>
            <PrimaryButton onClick={() => navigate('/login')}>
              Sign In to Portal
              <ArrowRight className="h-4 w-4" />
            </PrimaryButton>
          </div>
        </section>
      </PageLayout>

      <CallAndDoModal open={callAndDoOpen} onClose={() => setCallAndDoOpen(false)} />
    </div>
  );
};
