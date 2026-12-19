import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { SectionAccent } from '../../../../components/ui/SectionAccent';

const COMPLIANCE_BADGES = [
  { icon: 'security', label: '256-Bit SSL' },
  { icon: 'timer', label: 'T+90m Queue SLA' },
  { icon: 'support_agent', label: 'WhatsApp Support' },
];

export function PrivacyShieldBanner() {
  return (
    <section className="relative overflow-hidden px-gutter-mobile md:px-margin mb-space-lg max-w-[1280px] w-full mx-auto">
      <SectionAccent variant="powder" />

      <div className="relative z-10 bg-surface-container-low/85 rounded-xl p-space-md md:p-space-lg flex flex-col gap-3 shadow-sm border border-border-sand/50">
        <div className="flex items-center gap-2 text-on-surface">
          <MaterialIcon name="lock" className="text-secondary text-[22px]" />
          <h2 className="font-title-md md:font-title-lg text-title-md md:text-title-lg font-semibold">
            100% Confidentiality &amp; DPDP Compliant
          </h2>
        </div>

        <p className="font-body-sm md:font-body-md text-body-sm md:text-body-md text-text-muted">
          Your birth details (time, date, and coordinates) are strictly encrypted under Indian DPDP
          Act standards and never sold or shared. Birth charts are processed exclusively for your
          personal reading.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-1 text-text-muted font-label-sm text-label-sm">
          {COMPLIANCE_BADGES.map((badge) => (
            <span key={badge.label} className="flex items-center gap-1">
              <MaterialIcon name={badge.icon} className="text-[16px] text-status-success" />
              {badge.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
