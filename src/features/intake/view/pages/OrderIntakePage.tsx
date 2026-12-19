import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { PageShell } from '../../../../components/layout/PageShell';
import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { useAstraOrder } from '../../../../context/AstraOrderContext';
import { ALL_REPORTS } from '../../../../data/catalogData';
import { KNOWN_CITIES } from '../../../../data/orderData';
import { OrderIntakeData, SupportedLanguage } from '../../../../types/astraTypes';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { BirthDetailsSection } from '../components/BirthDetailsSection';
import { ContactDeliverySection } from '../components/ContactDeliverySection';
import { LanguageFocusSection } from '../components/LanguageFocusSection';
import { StickyCheckoutBar } from '../components/StickyCheckoutBar';

const FORM_ID = 'astrology-intake-form';

/**
 * Screen 02: Birth Details & Order Intake.
 */
export function OrderIntakePage() {
  usePageMetadata({
    title: 'Birth Detail Entry & Order Intake | Astra Vedic Jyotish',
    description:
      'Provide your exact birth date, time, and birthplace coordinates for a human-reviewed Parashari Vedic horoscope report.',
  });

  const { orderIntake, setActiveLanguage, submitOrderIntake } = useAstraOrder();
  const navigate = useNavigate();

  const [formState, setFormState] = useState<OrderIntakeData>(orderIntake);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFieldChange = (
    field: 'fullName' | 'dob' | 'tob' | 'birthplace',
    value: string,
  ) => {
    setFormState((prev) => {
      if (field === 'birthplace') {
        const matchedCity = KNOWN_CITIES.find(
          (c) => c.name.toLowerCase() === value.trim().toLowerCase(),
        );
        return {
          ...prev,
          birthplace: value,
          coordinatesLabel: matchedCity
            ? matchedCity.coordinates
            : `${value || 'Selected location'} (IST UTC+5:30) • Ephemeris Auto-Calibrated`,
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleProductSwitch = (productId: string) => {
    const found = ALL_REPORTS.find((r) => r.id === productId);
    if (!found) return;
    setFormState((prev) => ({
      ...prev,
      productId: found.id,
      productTitle: found.title,
      productPrice: found.price,
      productBadge: found.shortBadge,
    }));
  };

  const handleLanguageChange = (language: SupportedLanguage) => {
    setActiveLanguage(language);
    setFormState((prev) => ({ ...prev, reportLanguage: language }));
  };

  const handleFieldBlur = (field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim());
    const digitsOnlyPhone = formState.phone.replace(/\D/g, '');
    const isValid =
      formState.fullName.trim().length >= 2 &&
      Boolean(formState.dob) &&
      formState.birthplace.trim().length >= 2 &&
      isEmailValid &&
      digitsOnlyPhone.length >= 10 &&
      formState.termsAccepted;

    if (!isValid) {
      const firstInvalid = event.currentTarget.querySelector<HTMLElement>(
        '[aria-invalid="true"], :invalid',
      );
      firstInvalid?.focus();
      return;
    }

    setIsSubmitting(true);
    submitOrderIntake(formState);
    setTimeout(() => {
      setIsSubmitting(false);
      navigate('/orders/tracking');
    }, 800);
  };

  return (
    <PageShell hideBottomNav hideFooter mobileHeaderTitle="Birth Detail Entry" showBackButton>
      <div className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin py-space-md md:py-space-xl">
        <div className="mb-space-md md:mb-space-lg">
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Birth Details &amp; Order Intake
          </h1>
          <p className="font-body-md text-body-md text-text-muted mt-1">
            Calibrated to Chitrapaksha (Lahiri) Ayanamsha for authentic Jyotish scholar review.
          </p>
        </div>

        {/* Micro Trust Banner & SLA Pill (Mobile & Tablet) */}
        <div className="lg:hidden space-y-2.5 mb-space-md">
          <div className="bg-surface-container-low rounded-xl p-3 shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-primary-fixed flex items-center justify-center shrink-0 text-on-primary-fixed">
                <MaterialIcon name="verified" className="text-[18px]" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                  Product Selected
                </span>
                <span className="font-title-md text-title-md text-on-surface truncate">
                  {formState.productTitle} — ₹{formState.productPrice}
                </span>
              </div>
            </div>
            <span className="shrink-0 font-label-sm text-label-sm bg-surface-container-highest text-primary font-semibold px-2 py-1 rounded-full">
              {formState.productBadge}
            </span>
          </div>

          <div className="bg-primary/10 rounded-lg p-2.5 flex items-center gap-2">
            <MaterialIcon
              name="timer"
              filled
              className="text-primary text-[18px] shrink-0"
            />
            <p className="font-body-sm text-body-sm text-on-surface-variant font-medium">
              <span className="text-primary font-semibold">Guaranteed Turnaround:</span>{' '}
              Human-reviewed Vedic chart report delivered in 2–4 hours
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          {/* Form Column */}
          <form
            id={FORM_ID}
            noValidate
            onSubmit={handleSubmit}
            className="lg:col-span-8 flex flex-col gap-4"
          >
            <BirthDetailsSection
              fullName={formState.fullName}
              dob={formState.dob}
              tob={formState.tob}
              isTimeUnknown={formState.isTimeUnknown}
              birthplace={formState.birthplace}
              coordinatesLabel={formState.coordinatesLabel}
              touchedFields={touchedFields}
              submitted={submitted}
              onFieldChange={handleFieldChange}
              onToggleTimeUnknown={(checked) =>
                setFormState((prev) => ({ ...prev, isTimeUnknown: checked }))
              }
              onFieldBlur={handleFieldBlur}
            />

            <LanguageFocusSection
              reportLanguage={formState.reportLanguage}
              focusQuestion={formState.focusQuestion}
              onLanguageChange={handleLanguageChange}
              onFocusQuestionChange={(value) =>
                setFormState((prev) => ({ ...prev, focusQuestion: value }))
              }
            />

            <ContactDeliverySection
              email={formState.email}
              phone={formState.phone}
              whatsappOptIn={formState.whatsappOptIn}
              termsAccepted={formState.termsAccepted}
              touchedFields={touchedFields}
              submitted={submitted}
              onEmailChange={(value) => setFormState((prev) => ({ ...prev, email: value }))}
              onPhoneChange={(value) => setFormState((prev) => ({ ...prev, phone: value }))}
              onWhatsappToggle={(checked) =>
                setFormState((prev) => ({ ...prev, whatsappOptIn: checked }))
              }
              onTermsToggle={(checked) =>
                setFormState((prev) => ({ ...prev, termsAccepted: checked }))
              }
              onFieldBlur={handleFieldBlur}
            />
          </form>

          {/* Desktop Order Summary Sidebar */}
          <aside className="hidden md:block lg:col-span-4 space-y-space-md lg:sticky lg:top-24">
            <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/40 space-y-space-md">
              <div className="flex items-center justify-between pb-space-sm border-b border-surface-container">
                <h2 className="font-title-lg text-title-lg text-on-surface">Order Summary</h2>
                <span className="font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed px-2.5 py-0.5 rounded-full font-semibold">
                  {formState.productBadge}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="product-selector"
                  className="font-label-sm text-label-sm uppercase text-text-muted"
                >
                  Selected Report Edition
                </label>
                <select
                  id="product-selector"
                  value={formState.productId}
                  onChange={(e) => handleProductSwitch(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg bg-surface-container-low border border-border-sand font-body-sm text-body-sm text-on-surface"
                >
                  {ALL_REPORTS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} (₹{r.price})
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-primary/10 rounded-lg p-3 flex items-start gap-2">
                <MaterialIcon name="timer" filled className="text-primary text-[18px] shrink-0 mt-0.5" />
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  <span className="text-primary font-semibold">Guaranteed Turnaround:</span>{' '}
                  Human-reviewed Vedic chart report delivered in 2–4 hours.
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-surface-container">
                <div>
                  <span className="font-headline-md text-headline-md text-on-surface font-bold">
                    ₹{formState.productPrice}
                  </span>
                  <span className="block font-label-sm text-label-sm text-text-muted">
                    incl. 18% GST • One-time fee
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-status-success font-label-sm text-label-sm">
                  <MaterialIcon name="security" filled className="text-[16px]" />
                  Verified Counsel
                </span>
              </div>

              <button
                type="submit"
                form={FORM_ID}
                disabled={isSubmitting}
                className="w-full h-12 bg-primary hover:bg-primary-container text-on-primary rounded-lg font-label-lg text-label-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-colors disabled:opacity-75"
              >
                {isSubmitting ? (
                  <>
                    <MaterialIcon name="sync" className="animate-spin text-[20px]" />
                    <span>Initiating Secure Gateway...</span>
                  </>
                ) : (
                  <>
                    <span>Proceed to Secure Payment (₹{formState.productPrice})</span>
                    <MaterialIcon name="lock" className="text-[18px]" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-3 text-text-muted font-label-sm text-label-sm">
                <span className="flex items-center gap-1">
                  <MaterialIcon name="lock" className="text-[14px]" />
                  256-bit SSL
                </span>
                <span>•</span>
                <span>UPI &amp; Cards</span>
                <span>•</span>
                <span>No recurring charges</span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <StickyCheckoutBar
        price={formState.productPrice}
        isSubmitting={isSubmitting}
        formId={FORM_ID}
      />
    </PageShell>
  );
}
