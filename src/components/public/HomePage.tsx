import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  ClipboardCheck,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { ASSET_DEEP_CLEAN_AFTER, ASSET_SOLAR_AFTER } from '../../data/seedData';
import { CallAndDoModal } from '../CallAndDoModal';
import { Button, PrimaryButton, SecondaryButton } from '../ui/Button';
import { PageLayout } from '../ui/PageLayout';
import { SectionHeading } from '../ui/SectionHeading';
import { ServiceCard } from '../ui/ServiceCard';

export const HomePage: React.FC = () => {
  const { navigate, currentUser } = useAllfix();
  const [callAndDoOpen, setCallAndDoOpen] = useState(false);

  return (
    <div className="space-y-16 pb-14">
      {/* 1. Architectural Hero Band with Drafting Grid & Specification Strip */}
      <section className="border-b border-[#DCD8CF] bg-[#FAF9F5] af-drafting-grid py-10 sm:py-14">
        <PageLayout className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2.5 text-xs font-mono font-semibold text-[#0F3D5E]">
                  <span className="h-px w-5 bg-[#0F3D5E]" aria-hidden="true" />
                  <span>Allfix Facility · Mota Varachha, Surat</span>
                </div>
                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#14181F] leading-[1.08] max-w-xl">
                  Complete Facility Management. One Reliable Partner.
                </h1>
                <p className="text-base text-[#4E5663] leading-relaxed max-w-lg">
                  From facility operations and technical maintenance to security and society management, Allfix Facility helps businesses and communities operate smoothly.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <PrimaryButton onClick={() => navigate('/services')}>
                  Explore Our Services
                  <ArrowRight className="h-4 w-4" />
                </PrimaryButton>
                <SecondaryButton
                  onClick={() => navigate(currentUser ? `/portal/${currentUser.role}` : '/login')}
                >
                  {currentUser ? 'Open My Workspace' : 'Sign In to Portal'}
                </SecondaryButton>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full flex flex-col rounded-sm border border-[#DCD8CF] bg-white p-2">
                <div className="relative h-64 sm:h-72 lg:h-full min-h-[280px] overflow-hidden bg-[#EFECE5]">
                  <img
                    src={ASSET_DEEP_CLEAN_AFTER}
                    alt="Maintained corporate reception lobby managed by Allfix Facility"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="bg-[#14181F] text-white px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-xs sm:text-sm font-semibold">
                      Unified Operations for Commercial Sites & Housing Societies
                    </div>
                    <div className="text-xs text-[#A3AAB5] mt-0.5">
                      Coordinated dispatch, verified field teams, and transparent contract tracking.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width 3-Column Ruled Operational Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#DCD8CF] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#DCD8CF]">
            <div className="p-4 sm:px-6 sm:py-4">
              <div className="text-xs font-semibold text-[#14181F]">Facility & Housekeeping</div>
              <div className="mt-1 text-xs text-[#525B68]">Offices, mills & solar sites</div>
            </div>
            <div className="p-4 sm:px-6 sm:py-4">
              <div className="text-xs font-semibold text-[#14181F]">Security & Gate Ops</div>
              <div className="mt-1 text-xs text-[#525B68]">Trained guards & patrol logs</div>
            </div>
            <div className="p-4 sm:px-6 sm:py-4">
              <div className="text-xs font-semibold text-[#14181F]">Technical & Rapid Care</div>
              <div className="mt-1 text-xs text-[#525B68]">Electrical, plumbing, AC & SOS</div>
            </div>
          </div>
        </PageLayout>
      </section>

      {/* 2. Core Services Snapshot */}
      <PageLayout>
        <section className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCD8CF] pb-5">
            <SectionHeading
              kicker="Core Capabilities"
              title="Integrated services built for daily reliability"
              subtitle="Instead of juggling separate contractors, manage upkeep, security, maintenance, and community operations through one coordinated team."
            />
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F3D5E] hover:text-[#14181F] whitespace-nowrap cursor-pointer"
            >
              View all 7 service lines
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ServiceCard
              featured
              indexLabel="01."
              title="Facility Management & Solar Cleaning"
              description="Scheduled housekeeping, deep commercial cleaning, and rooftop solar panel washing backed by digital checklists and before/after photo documentation."
              scopeNote="Daily & recurring AMC sites"
              icon={ClipboardCheck}
              actionLabel="Explore Services"
              onAction={() => navigate('/services')}
            />
            <ServiceCard
              indexLabel="02."
              title="Security Operations"
              description="Trained site guards, visitor verification, and QR checkpoint patrol rounds for industrial gates, offices, and residential complexes."
              scopeNote="24/7 shift coverage"
              icon={ShieldCheck}
              actionLabel="Learn More"
              onAction={() => navigate('/services')}
            />
            <ServiceCard
              indexLabel="03."
              title="Technical Maintenance"
              description="Skilled technicians for electrical faults, plumbing repairs, AC servicing, lift coordination, and preventive upkeep."
              scopeNote="On-demand & scheduled"
              icon={Wrench}
              actionLabel="Learn More"
              onAction={() => navigate('/services')}
            />
            <ServiceCard
              featured
              indexLabel="04."
              title="Society Management & Resident Support"
              description="Dedicated workflows for housing societies—including flat directories, maintenance dues tracking, gate visitor passes, notices, and verified home service booking."
              scopeNote="Multi-tower residential communities"
              icon={Building2}
              actionLabel="Request Society Demo"
              onAction={() => navigate('/contact')}
            />
          </div>
        </section>
      </PageLayout>

      {/* 3. How Operations Work (Mechanism -> Outcome) */}
      <PageLayout>
        <section className="rounded-sm border border-[#DCD8CF] bg-white p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <SectionHeading
                kicker="How We Operate"
                title="Clear accountability from inquiry to completion"
              />
              <div className="divide-y divide-[#ECE8DF] border-t border-[#ECE8DF]">
                <div className="py-4">
                  <div className="text-sm font-bold text-[#14181F] font-display">01. Inquiry & Site Assessment</div>
                  <p className="mt-1 text-xs sm:text-sm text-[#4E5663]">
                    Share your facility, staffing, or society requirements. We prepare an itemized GST proposal aligned to your visit schedule.
                  </p>
                </div>
                <div className="py-4">
                  <div className="text-sm font-bold text-[#14181F] font-display">02. Verified Workforce Dispatch</div>
                  <p className="mt-1 text-xs sm:text-sm text-[#4E5663]">
                    Field staff and associate vendors are assigned based on skill readiness, site proximity, and verification status.
                  </p>
                </div>
                <div className="pt-4">
                  <div className="text-sm font-bold text-[#14181F] font-display">03. Proof-of-Work & Transparent Billing</div>
                  <p className="mt-1 text-xs sm:text-sm text-[#4E5663]">
                    Clients and society committees can review visit completion logs, photo reports, and GST invoices directly from their portal.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-sm border border-[#DCD8CF] bg-[#FAF9F5] p-2">
                <img
                  src={ASSET_SOLAR_AFTER}
                  alt="Cleaned commercial rooftop solar panels documented after service"
                  referrerPolicy="no-referrer"
                  className="h-64 sm:h-80 w-full object-cover"
                />
                <div className="px-3 py-3 bg-white border-t border-[#DCD8CF] text-xs text-[#525B68] flex items-center justify-between gap-2">
                  <span>Solar & Commercial Site Maintenance</span>
                  <span className="font-mono font-semibold text-[#14181F]">Surat & Gujarat Operations</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </PageLayout>

      {/* 4. Call & Do Urgent Support + Contact CTA */}
      <PageLayout>
        <section className="rounded-sm border border-[#2C3440] bg-[#14181F] text-white p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-red-400">
              <Zap className="h-4 w-4" />
              <span>Call & Do Urgent Dispatch</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Need immediate roadside or electrical assistance in Surat?
            </h2>
            <p className="text-sm text-[#B7BEC9]">
              Request rapid dispatch for bike or car punctures, sudden home power trips, or urgent plumbing leaks—or contact our team for long-term facility contracts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button variant="danger" onClick={() => setCallAndDoOpen(true)}>
              <Zap className="h-4 w-4" />
              Request Call & Do
            </Button>
            <SecondaryButton onClick={() => navigate('/contact')}>
              Contact Our Team
            </SecondaryButton>
          </div>
        </section>
      </PageLayout>

      <CallAndDoModal open={callAndDoOpen} onClose={() => setCallAndDoOpen(false)} />
    </div>
  );
};
