import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { SectionAccent } from '../../../../components/ui/SectionAccent';

export function PrivacyShieldBanner() {
  return (
    <section className="relative overflow-hidden px-gutter-mobile md:px-margin mb-space-lg max-w-[1280px] w-full mx-auto">
      <SectionAccent variant="powder" />

      <div className="relative z-10 bg-surface-container-low/85 rounded-xl p-space-md md:p-space-lg flex flex-col gap-3 shadow-sm border border-border-sand/50">
        <div className="flex items-center gap-2 text-on-surface">
          <MaterialIcon name="lock" className="text-secondary text-[22px]" />
          <h2 className="font-title-md md:font-title-lg text-title-md md:text-title-lg font-semibold">
            Your birth details stay private
          </h2>
        </div>

        <p className="font-body-sm md:font-body-md text-body-sm md:text-body-md text-text-muted">
          We use your birth date, time and place only to prepare your report. We never sell
          or share them.
        </p>
      </div>
    </section>
  );
}
