import { Link } from 'react-router-dom';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';

interface ContactDeliverySectionProps {
  email: string;
  phone: string;
  whatsappOptIn: boolean;
  termsAccepted: boolean;
  touchedFields: Record<string, boolean>;
  submitted: boolean;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onWhatsappToggle: (checked: boolean) => void;
  onTermsToggle: (checked: boolean) => void;
  onFieldBlur: (field: string) => void;
}

export function ContactDeliverySection({
  email,
  phone,
  whatsappOptIn,
  termsAccepted,
  touchedFields,
  submitted,
  onEmailChange,
  onPhoneChange,
  onWhatsappToggle,
  onTermsToggle,
  onFieldBlur,
}: ContactDeliverySectionProps) {
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const showEmailError = (touchedFields.email || submitted) && !isEmailValid;
  const digitsOnlyPhone = phone.replace(/\D/g, '');
  const showPhoneError = (touchedFields.phone || submitted) && digitsOnlyPhone.length < 10;
  const showTermsError = submitted && !termsAccepted;

  return (
    <section
      aria-labelledby="section-contact-delivery"
      className="bg-surface-card rounded-xl p-space-lg shadow-sm flex flex-col gap-4 border border-border-sand/40"
    >
      <div className="flex items-center gap-2 pb-1">
        <span className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center font-label-sm text-label-sm text-secondary font-bold">
          3
        </span>
        <h2 id="section-contact-delivery" className="font-title-lg text-title-lg text-on-surface">
          Contact &amp; Delivery
        </h2>
      </div>

      {/* Email Input */}
      <div className="flex flex-col gap-1.5">
        <label className="font-label-md text-label-md text-secondary" htmlFor="email">
          Delivery Email Address <span aria-hidden="true" className="text-primary">*</span>
        </label>
        <p id="email-hint" className="font-label-sm text-label-sm text-text-muted flex items-center gap-1">
          <MaterialIcon name="lock" className="text-[14px] text-status-success" />
          <span>Encrypted &amp; used solely for private PDF report delivery (e.g. you@example.com)</span>
        </p>
        <div className="relative flex items-center">
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={email}
            aria-invalid={showEmailError}
            aria-describedby={showEmailError ? 'email-hint email-error' : 'email-hint'}
            onChange={(e) => onEmailChange(e.target.value)}
            onBlur={() => onFieldBlur('email')}
            placeholder="aarav@example.com"
            className="input-field w-full h-12 px-3.5 pr-10 bg-surface-container-lowest border border-border-sand rounded-lg font-body-md text-body-md text-on-surface focus:bg-surface-container-low shadow-inner"
          />
          <MaterialIcon
            name="mail"
            className="text-outline text-[20px] absolute right-3 pointer-events-none"
          />
        </div>
        {showEmailError && (
          <p id="email-error" className="flex items-center gap-1 text-error font-label-sm text-label-sm">
            <MaterialIcon name="error" className="text-[15px]" />
            <span>Error: Enter an email address in the format you@example.com.</span>
          </p>
        )}
      </div>

      {/* Mobile Number */}
      <div className="flex flex-col gap-1.5">
        <label className="font-label-md text-label-md text-secondary" htmlFor="phone">
          Mobile Number <span aria-hidden="true" className="text-primary">*</span>
        </label>
        <div className="flex gap-2">
          <div className="h-12 px-3 bg-surface-container-high rounded-lg flex items-center justify-center font-label-md text-label-md text-on-surface shrink-0">
            🇮🇳 +91
          </div>
          <div className="relative flex items-center flex-1">
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              value={phone}
              aria-invalid={showPhoneError}
              aria-describedby={showPhoneError ? 'phone-error' : undefined}
              onChange={(e) => onPhoneChange(e.target.value)}
              onBlur={() => onFieldBlur('phone')}
              placeholder="98765 43210"
              className="input-field w-full h-12 px-3.5 pr-10 bg-surface-container-lowest border border-border-sand rounded-lg font-body-md text-body-md text-on-surface focus:bg-surface-container-low shadow-inner"
            />
            <MaterialIcon
              name="call"
              className="text-outline text-[20px] absolute right-3 pointer-events-none"
            />
          </div>
        </div>
        {showPhoneError && (
          <p id="phone-error" className="flex items-center gap-1 text-error font-label-sm text-label-sm">
            <MaterialIcon name="error" className="text-[15px]" />
            <span>Error: Enter a valid 10-digit mobile number for order updates.</span>
          </p>
        )}
      </div>

      {/* WhatsApp Delivery Toggle */}
      <label
        htmlFor="whatsapp-optin"
        className="flex items-start gap-3 p-3 rounded-lg bg-surface-container-low cursor-pointer select-none"
      >
        <input
          id="whatsapp-optin"
          type="checkbox"
          checked={whatsappOptIn}
          onChange={(e) => onWhatsappToggle(e.target.checked)}
          className="mt-1 w-5 h-5 rounded accent-primary shrink-0"
        />
        <span className="flex flex-col">
          <span className="flex items-center gap-1.5">
            <span className="font-label-md text-label-md text-on-surface font-semibold">
              WhatsApp Delivery Alerts
            </span>
            <span className="font-label-sm text-label-sm bg-status-success/15 text-status-success px-1.5 rounded">
              Instant
            </span>
          </span>
          <span className="font-body-sm text-body-sm text-on-surface-variant">
            Receive delivery notification and private report link on WhatsApp
          </span>
        </span>
      </label>

      {/* Terms & Astrological Disclaimer Consent */}
      <div className="flex flex-col gap-1">
        <label
          htmlFor="terms-consent"
          className="flex items-start gap-3 px-1 pt-1 cursor-pointer select-none"
        >
          <input
            id="terms-consent"
            type="checkbox"
            required
            checked={termsAccepted}
            aria-invalid={showTermsError}
            aria-describedby={showTermsError ? 'terms-error' : undefined}
            onChange={(e) => onTermsToggle(e.target.checked)}
            className="mt-1 w-5 h-5 rounded accent-primary shrink-0"
          />
          <span className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
            I agree to the{' '}
            <Link to="/" className="text-primary underline">
              Terms of Service
            </Link>
            ,{' '}
            <Link to="/" className="text-primary underline">
              Privacy Policy
            </Link>
            , and understand this report is prepared for astrological guidance and personal
            contemplation.
          </span>
        </label>
        {showTermsError && (
          <p id="terms-error" className="flex items-center gap-1 text-error font-label-sm text-label-sm pl-8">
            <MaterialIcon name="error" className="text-[15px]" />
            <span>Error: Please agree to the Terms and Astrological guidance consent before proceeding.</span>
          </p>
        )}
      </div>
    </section>
  );
}
