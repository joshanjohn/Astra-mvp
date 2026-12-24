import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { OrderIntakeData } from '../../../../types/astraTypes';
import { formatLanguageLabel } from '../../../../utils/seoHelper';
import { Reveal } from '../../../../components/motion/Reveal';

interface ConsultationDocketCardProps {
  orderIntake: OrderIntakeData;
}

function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!user || !domain) return email;
  const visible = user.slice(0, Math.min(4, user.length));
  return `${visible}****@${domain}`;
}

function maskPhone(phone: string): string {
  const clean = phone.replace(/\s+/g, '');
  if (clean.length < 5) return `+91 ${clean}`;
  return `+91 ${clean.slice(0, 5)} •••••`;
}

export function ConsultationDocketCard({ orderIntake }: ConsultationDocketCardProps) {
  return (
    <section
      aria-labelledby="docket-heading"
      className="rounded-xl bg-surface-container-lowest p-space-lg shadow-md space-y-space-md border border-border-sand/40"
    >
      <div className="flex items-center justify-between gap-2 pb-space-sm border-b border-surface-container">
        <div className="flex items-center gap-2">
          <MaterialIcon name="person_pin" className="text-primary text-[20px]" />
          <Reveal as="h2" variant="wipe" id="docket-heading" className="font-title-lg text-title-lg text-on-surface font-bold">
            Consultation Docket
          </Reveal>
        </div>
        <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container text-text-muted font-bold uppercase">
          {orderIntake.productTitle}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-space-sm text-left">
        <div className="p-2.5 rounded bg-surface-container-low">
          <span className="font-label-sm text-label-sm uppercase text-text-muted block">
            Subject Name
          </span>
          <span className="font-title-md text-title-md text-on-surface font-semibold">
            {orderIntake.fullName}
          </span>
        </div>

        <div className="p-2.5 rounded bg-surface-container-low">
          <span className="font-label-sm text-label-sm uppercase text-text-muted block">
            Date of Birth
          </span>
          <span className="font-title-md text-title-md text-on-surface font-semibold">
            {orderIntake.dob}
          </span>
        </div>

        <div className="p-2.5 rounded bg-surface-container-low">
          <span className="font-label-sm text-label-sm uppercase text-text-muted block">
            Exact Time of Birth
          </span>
          <span className="font-title-md text-title-md text-on-surface font-semibold">
            {orderIntake.isTimeUnknown ? 'Chandra Lagna (Unknown)' : orderIntake.tob}
          </span>
        </div>

        <div className="p-2.5 rounded bg-surface-container-low">
          <span className="font-label-sm text-label-sm uppercase text-text-muted block">
            Birth Location
          </span>
          <span
            className="font-title-md text-title-md text-on-surface font-semibold truncate block"
            title={orderIntake.birthplace}
          >
            {orderIntake.birthplace}
          </span>
        </div>
      </div>

      <div className="pt-space-xs space-y-space-xs text-left">
        <div className="flex items-center justify-between text-body-sm font-body-sm text-text-muted">
          <span className="flex items-center gap-1.5">
            <MaterialIcon name="translate" className="text-[16px] text-primary" />
            <span>Report Language</span>
          </span>
          <span className="font-semibold text-on-surface">
            {formatLanguageLabel(orderIntake.reportLanguage)}
          </span>
        </div>

        <div className="flex items-center justify-between text-body-sm font-body-sm text-text-muted">
          <span className="flex items-center gap-1.5">
            <MaterialIcon name="mark_email_read" className="text-[16px] text-status-success" />
            <span>Email Recipient</span>
          </span>
          <span className="font-mono text-on-surface font-medium">
            {maskEmail(orderIntake.email)}
          </span>
        </div>

        <div className="flex items-center justify-between text-body-sm font-body-sm text-text-muted">
          <span className="flex items-center gap-1.5">
            <MaterialIcon name="chat" className="text-[16px] text-status-success" />
            <span>WhatsApp Dispatch</span>
          </span>
          <span className="font-mono text-on-surface font-medium">
            {maskPhone(orderIntake.phone)}
          </span>
        </div>
      </div>
    </section>
  );
}
