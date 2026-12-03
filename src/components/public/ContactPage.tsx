import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Globe, Mail, MapPin, Phone, Zap } from 'lucide-react';
import { useAllfix } from '../../context/AllfixContext';
import { ServiceLine } from '../../types/allfix';
import { CallAndDoModal } from '../CallAndDoModal';
import { Button, PrimaryButton, SecondaryButton } from '../ui/Button';
import { FormInput, FormSelect, FormTextarea } from '../ui/FormInput';
import { LoadingIndicator } from '../ui/LoadingIndicator';
import { PageLayout } from '../ui/PageLayout';
import { SectionHeading } from '../ui/SectionHeading';

const SERVICE_OPTIONS: { value: ServiceLine; label: string }[] = [
  { value: 'Facility Maintenance', label: 'Facility & Technical Maintenance' },
  { value: 'Security Guards', label: 'Security Operations & Site Guards' },
  { value: 'Housekeeping', label: 'Daily Commercial Housekeeping' },
  { value: 'Deep Cleaning', label: 'Deep Commercial Cleaning' },
  { value: 'Solar Panel Cleaning', label: 'Solar Panel Cleaning' },
  { value: 'Recruitment', label: 'Manpower & Recruitment' },
  { value: 'Event Management', label: 'Event Support Staff' },
  { value: 'Packers & Movers', label: 'Packers & Movers' },
  { value: 'Call & Do Emergency', label: 'Call & Do Urgent Support' },
];

interface FormErrors {
  name?: string;
  phone?: string;
  locality?: string;
  notes?: string;
}

export const ContactPage: React.FC = () => {
  const { submitInquiry, navigate } = useAllfix();
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState('Mota Varachha');
  const [serviceLine, setServiceLine] = useState<ServiceLine>('Facility Maintenance');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<{
    leadId: string;
    deduplicated: boolean;
  } | null>(null);
  const [callAndDoOpen, setCallAndDoOpen] = useState(false);

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Please enter your full name.';
    }
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (digits.length !== 10) {
      next.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (locality.trim().length < 2) {
      next.locality = 'Enter your Surat area or site locality.';
    }
    if (notes.trim().length < 8) {
      next.notes = 'Briefly describe your facility or service requirement (min 8 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setTimeout(() => {
      const result = submitInquiry({
        name: name.trim(),
        companyName: companyName.trim() || undefined,
        phone: phone.trim(),
        locality: locality.trim(),
        serviceLine,
        source: 'Website Form',
        notes: notes.trim(),
      });
      setSubmitting(false);
      setSubmittedRef({
        leadId: result.lead.id,
        deduplicated: result.deduplicated,
      });
    }, 280);
  };

  const resetForm = () => {
    setSubmittedRef(null);
    setName('');
    setCompanyName('');
    setPhone('');
    setLocality('Mota Varachha');
    setNotes('');
    setErrors({});
  };

  return (
    <div className="space-y-12 pb-14">
      <section className="border-b border-[#DCD8CF] bg-[#FAF9F5] af-drafting-grid py-10 sm:py-12">
        <PageLayout>
          <SectionHeading
            as="h1"
            kicker="Contact Allfix Facility"
            title="Request a service quote or site consultation"
            subtitle="Reach our Mota Varachha office for commercial facility contracts, security staffing, solar cleaning, or residential society onboarding."
          />
        </PageLayout>
      </section>

      <PageLayout>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Office & Dispatch Info */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-sm border border-[#DCD8CF] bg-white divide-y divide-[#ECE8DF]">
              <div className="p-5 flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#0F3D5E] shrink-0 mt-1" />
                <div>
                  <div className="text-xs font-mono font-semibold text-[#525B68]">Phone</div>
                  <div className="mt-0.5 text-sm font-mono font-semibold text-[#14181F] tabular-nums">
                    +91 90817 67681
                  </div>
                </div>
              </div>

              <div className="p-5 flex items-start gap-3">
                <Mail className="h-4 w-4 text-[#0F3D5E] shrink-0 mt-1" />
                <div>
                  <div className="text-xs font-mono font-semibold text-[#525B68]">Email</div>
                  <div className="mt-0.5 text-sm font-medium text-[#14181F]">
                    hello.allfix@gmail.com
                  </div>
                </div>
              </div>

              <div className="p-5 flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#0F3D5E] shrink-0 mt-1" />
                <div>
                  <div className="text-xs font-mono font-semibold text-[#525B68]">Office Location</div>
                  <div className="mt-0.5 text-sm font-medium text-[#14181F]">
                    Mota Varachha, Surat, Gujarat
                  </div>
                  <div className="text-xs text-[#525B68] mt-0.5">Primary Contact: Gaurang Patel</div>
                </div>
              </div>

              <div className="p-5 flex items-start gap-3">
                <Globe className="h-4 w-4 text-[#0F3D5E] shrink-0 mt-1" />
                <div>
                  <div className="text-xs font-mono font-semibold text-[#525B68]">Website</div>
                  <div className="mt-0.5 text-sm font-medium text-[#14181F]">allfixfacility.com</div>
                </div>
              </div>
            </div>

            <div className="rounded-sm border border-[#E5BABA] bg-[#FFF5F5] p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#991B1B]">
                <Zap className="h-4 w-4" />
                <span>Need Urgent Roadside or Electrical Help?</span>
              </div>
              <p className="text-xs text-[#7F1D1D] leading-relaxed">
                For immediate tyre puncture repairs, home electrical faults, or urgent plumbing issues in Surat, request instant dispatch directly.
              </p>
              <Button variant="danger" size="sm" onClick={() => setCallAndDoOpen(true)}>
                <Zap className="h-3.5 w-3.5" />
                Open Call & Do SOS
              </Button>
            </div>
          </div>

          {/* Right Column: Validated Inquiry Form */}
          <div className="lg:col-span-7 rounded-sm border border-[#DCD8CF] bg-white p-6 sm:p-8">
            {submittedRef ? (
              <div className="space-y-5 py-4">
                <div className="flex items-center gap-2.5 text-[#15803D]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <h2 className="text-xl font-bold text-[#14181F]">Inquiry Logged Successfully</h2>
                </div>
                <p className="text-sm text-[#4E5663] leading-relaxed">
                  {submittedRef.deduplicated
                    ? `Your mobile number matched an existing record (${submittedRef.leadId}). Your new inquiry details have been appended to that request timeline.`
                    : `Your inquiry (${submittedRef.leadId}) has been registered with the Allfix Facility team in Surat.`}
                </p>
                <div className="rounded-sm border border-[#DCD8CF] bg-[#FAF9F5] px-4 py-3 text-xs text-[#525B68]">
                  Reference ID:{' '}
                  <span className="font-mono font-semibold text-[#14181F]">
                    {submittedRef.leadId}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <PrimaryButton onClick={resetForm}>Submit Another Inquiry</PrimaryButton>
                  <SecondaryButton onClick={() => navigate('/login')}>
                    Sign In to Portal
                    <ArrowRight className="h-4 w-4" />
                  </SecondaryButton>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="border-b border-[#ECE8DF] pb-4">
                  <h2 className="text-lg font-bold text-[#14181F]">Send a Service Inquiry</h2>
                  <p className="mt-1 text-xs text-[#525B68]">
                    Share your contact details and site requirement. Our Surat operations desk will review and follow up.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Full Name *"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="e.g., Kiranbhai Savani"
                    error={errors.name}
                  />

                  <FormInput
                    label="Company or Housing Society (Optional)"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g., Green Valley Residency"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormInput
                    label="Mobile Number (+91) *"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="e.g., 9825012345"
                    className="font-mono tabular-nums"
                    error={errors.phone}
                  />

                  <FormInput
                    label="Area / Locality in Surat *"
                    value={locality}
                    onChange={(e) => {
                      setLocality(e.target.value);
                      if (errors.locality) setErrors((prev) => ({ ...prev, locality: undefined }));
                    }}
                    placeholder="e.g., Mota Varachha, Vesu, Adajan"
                    error={errors.locality}
                  />
                </div>

                <FormSelect
                  label="Service Category"
                  value={serviceLine}
                  onChange={(e) => setServiceLine(e.target.value as ServiceLine)}
                  options={SERVICE_OPTIONS}
                />

                <FormTextarea
                  label="Requirement Details *"
                  rows={4}
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    if (errors.notes) setErrors((prev) => ({ ...prev, notes: undefined }));
                  }}
                  placeholder="Describe your site size, shift requirements, guard count, or maintenance work needed..."
                  error={errors.notes}
                />

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  {submitting ? (
                    <LoadingIndicator compact label="Submitting inquiry..." />
                  ) : (
                    <span className="text-xs text-[#525B68]">
                      Phone numbers are formatted to +91 for unified tracking.
                    </span>
                  )}

                  <PrimaryButton type="submit" disabled={submitting}>
                    Submit Inquiry
                    <ArrowRight className="h-4 w-4" />
                  </PrimaryButton>
                </div>
              </form>
            )}
          </div>
        </div>
      </PageLayout>

      <CallAndDoModal open={callAndDoOpen} onClose={() => setCallAndDoOpen(false)} />
    </div>
  );
};
