import React from 'react';
import { ArrowRight, CheckCircle2, MapPin, Phone, Users } from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { ASSET_SOLAR_AFTER, ASSET_TECHNICIAN } from '../../data/seedData';
import { PrimaryButton, SecondaryButton } from '../ui/Button';
import { PageLayout } from '../ui/PageLayout';
import { SectionHeading } from '../ui/SectionHeading';

const OPERATING_PILLARS = [
  {
    title: 'Single Point of Accountability',
    detail:
      'Instead of coordinating separate agencies for security guards, housekeeping, electrical upkeep, and staffing, businesses work with one local operations team.',
  },
  {
    title: 'Verified Field Teams & Partners',
    detail:
      'Guards, technicians, and associate vendors are onboarded with clear documentation, role assignments, and site-level checklists.',
  },
  {
    title: 'Transparent Site & Society Workflows',
    detail:
      'From commercial solar panel cleaning logs to residential society visitor passes and maintenance dues, records stay organized for both managers and residents.',
  },
];

export const AboutPage: React.FC = () => {
  const { navigate } = useAllfix();

  return (
    <div className="space-y-14 pb-14">
      {/* Intro & Architectural Photo Plates */}
      <section className="border-b border-[#DCD8CF] bg-[#FAF9F5] af-drafting-grid py-10 sm:py-14">
        <PageLayout>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <SectionHeading
                as="h1"
                kicker="About Allfix Facility"
                title="Built in Surat to simplify everyday facility and community operations"
                subtitle="Headquartered in Mota Varachha, Surat and led by Gaurang Patel, Allfix Facility brings daily upkeep, security operations, technical maintenance, staffing, and housing society management together under one roof."
              />

              <div className="space-y-3 text-sm text-[#4E5663] leading-relaxed">
                <p>
                  Businesses, industrial units, and residential societies often lose time managing disconnected contractors across cleaning, security, electrical maintenance, and manpower recruitment.
                </p>
                <p>
                  Allfix Facility organizes these essential services into structured workflows—covering everything from scheduled annual maintenance contracts to rapid local repair dispatch.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <PrimaryButton onClick={() => navigate('/services')}>
                  Explore Services
                  <ArrowRight className="h-4 w-4" />
                </PrimaryButton>
                <SecondaryButton onClick={() => navigate('/contact')}>
                  Speak With Our Team
                </SecondaryButton>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-sm border border-[#DCD8CF] bg-white p-2">
                <img
                  src={ASSET_TECHNICIAN}
                  alt="Allfix Facility technician performing site maintenance inspection"
                  referrerPolicy="no-referrer"
                  className="h-64 w-full object-cover"
                />
                <div className="px-3 py-3 text-xs text-[#525B68] border-t border-[#ECE8DF]">
                  <div className="font-semibold text-[#14181F]">Technical & Field Support</div>
                  <div className="mt-0.5">Skilled technicians for routine and urgent site work</div>
                </div>
              </div>

              <div className="rounded-sm border border-[#DCD8CF] bg-white p-2">
                <img
                  src={ASSET_SOLAR_AFTER}
                  alt="Commercial rooftop solar installation maintained by Allfix Facility"
                  referrerPolicy="no-referrer"
                  className="h-64 w-full object-cover"
                />
                <div className="px-3 py-3 text-xs text-[#525B68] border-t border-[#ECE8DF]">
                  <div className="font-semibold text-[#14181F]">Industrial & Solar Upkeep</div>
                  <div className="mt-0.5">Scheduled cleaning with digital completion records</div>
                </div>
              </div>
            </div>
          </div>
        </PageLayout>
      </section>

      {/* Operating Principles */}
      <PageLayout>
        <section className="rounded-sm border border-[#DCD8CF] bg-white p-6 sm:p-10 space-y-8">
          <SectionHeading
            kicker="How We Work"
            title="Operational standards across every site"
            subtitle="Every commercial contract, residential society, and on-demand service call follows straightforward coordination principles."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 border border-[#DCD8CF] divide-y md:divide-y-0 md:divide-x divide-[#DCD8CF]">
            {OPERATING_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="bg-[#FAF9F5]/60 p-6 space-y-2.5"
              >
                <div className="flex items-center gap-2 text-[#0F3D5E]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <h3 className="text-sm font-bold text-[#14181F]">{pillar.title}</h3>
                </div>
                <p className="text-xs sm:text-sm text-[#4E5663] leading-relaxed">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </PageLayout>

      {/* Local Office & Leadership Ruled Specification Table */}
      <PageLayout>
        <section className="grid grid-cols-1 md:grid-cols-3 rounded-sm border border-[#DCD8CF] bg-white divide-y md:divide-y-0 md:divide-x divide-[#DCD8CF]">
          <div className="p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#0F3D5E]">
              <Users className="h-4 w-4" />
              <span>Leadership</span>
            </div>
            <div className="text-base font-bold text-[#14181F]">Gaurang Patel</div>
            <p className="text-xs text-[#4E5663] leading-relaxed">
              Managing Allfix Facility operations, client onboarding, and service quality across Surat.
            </p>
          </div>

          <div className="p-6 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#0F3D5E]">
              <MapPin className="h-4 w-4" />
              <span>Headquarters</span>
            </div>
            <div className="text-base font-bold text-[#14181F]">Mota Varachha, Surat</div>
            <p className="text-xs text-[#4E5663] leading-relaxed">
              Serving commercial parks, textile units, offices, and residential societies across Surat, Gujarat.
            </p>
          </div>

          <div className="p-6 space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#0F3D5E]">
              <Phone className="h-4 w-4" />
              <span>Direct Contact</span>
            </div>
            <div className="text-sm font-mono font-semibold text-[#14181F] tabular-nums">
              +91 90817 67681
            </div>
            <div className="text-xs text-[#4E5663]">hello.allfix@gmail.com</div>
            <SecondaryButton size="sm" onClick={() => navigate('/contact')}>
              Contact Us
            </SecondaryButton>
          </div>
        </section>
      </PageLayout>
    </div>
  );
};
