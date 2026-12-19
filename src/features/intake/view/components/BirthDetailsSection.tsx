import { useId } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { KNOWN_CITIES } from '../../../../data/orderData';

interface BirthDetailsSectionProps {
  fullName: string;
  dob: string;
  tob: string;
  isTimeUnknown: boolean;
  birthplace: string;
  coordinatesLabel: string;
  touchedFields: Record<string, boolean>;
  submitted: boolean;
  onFieldChange: (field: 'fullName' | 'dob' | 'tob' | 'birthplace', value: string) => void;
  onToggleTimeUnknown: (checked: boolean) => void;
  onFieldBlur: (field: string) => void;
}

export function BirthDetailsSection({
  fullName,
  dob,
  tob,
  isTimeUnknown,
  birthplace,
  coordinatesLabel,
  touchedFields,
  submitted,
  onFieldChange,
  onToggleTimeUnknown,
  onFieldBlur,
}: BirthDetailsSectionProps) {
  const cityListId = useId();

  const showNameError = (touchedFields.fullName || submitted) && fullName.trim().length < 2;
  const showDobError = (touchedFields.dob || submitted) && !dob;
  const showPlaceError = (touchedFields.birthplace || submitted) && birthplace.trim().length < 2;

  return (
    <section
      aria-labelledby="section-birth-details"
      className="bg-surface-card rounded-xl p-space-lg shadow-sm flex flex-col gap-4 border border-border-sand/40"
    >
      <div className="flex items-center gap-2 pb-1">
        <span className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center font-label-sm text-label-sm text-secondary font-bold">
          1
        </span>
        <h2 id="section-birth-details" className="font-title-lg text-title-lg text-on-surface">
          Birth Details
        </h2>
      </div>

      {/* Full Name */}
      <div className="flex flex-col gap-1.5">
        <label className="font-label-md text-label-md text-secondary" htmlFor="full-name">
          Full Name (as per official records) <span aria-hidden="true" className="text-primary">*</span>
        </label>
        <div className="relative flex items-center">
          <input
            id="full-name"
            name="fullName"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            enterKeyHint="next"
            value={fullName}
            aria-invalid={showNameError}
            aria-describedby={showNameError ? 'full-name-error' : undefined}
            onChange={(e) => onFieldChange('fullName', e.target.value)}
            onBlur={() => onFieldBlur('fullName')}
            placeholder="e.g. Aarav Sharma"
            className="input-field w-full h-12 px-3.5 pr-10 bg-surface-container-lowest border border-border-sand rounded-lg font-body-md text-body-md text-on-surface focus:bg-surface-container-low transition-colors shadow-inner"
          />
          <MaterialIcon
            name="badge"
            className="text-outline text-[20px] absolute right-3 pointer-events-none"
          />
        </div>
        {showNameError && (
          <p id="full-name-error" className="flex items-center gap-1 text-error font-label-sm text-label-sm">
            <MaterialIcon name="error" className="text-[15px]" />
            <span>Error: Please enter at least 2 characters for the subject&apos;s full name.</span>
          </p>
        )}
      </div>

      {/* Date and Time Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="font-label-md text-label-md text-secondary" htmlFor="dob">
            Date of Birth <span aria-hidden="true" className="text-primary">*</span>
          </label>
          <div className="relative flex items-center">
            <input
              id="dob"
              name="dob"
              type="date"
              required
              autoComplete="bday"
              value={dob}
              aria-invalid={showDobError}
              aria-describedby={showDobError ? 'dob-error' : undefined}
              onChange={(e) => onFieldChange('dob', e.target.value)}
              onBlur={() => onFieldBlur('dob')}
              className="input-field w-full h-12 px-3 bg-surface-container-lowest border border-border-sand rounded-lg font-body-sm text-body-sm text-on-surface focus:bg-surface-container-low shadow-inner"
            />
          </div>
          {showDobError && (
            <p id="dob-error" className="flex items-center gap-1 text-error font-label-sm text-label-sm">
              <MaterialIcon name="error" className="text-[15px]" />
              <span>Error: Please select a valid date of birth.</span>
            </p>
          )}
        </div>

        <div
          className={`flex flex-col gap-1.5 transition-opacity ${
            isTimeUnknown ? 'opacity-45' : ''
          }`}
        >
          <label className="font-label-md text-label-md text-secondary" htmlFor="tob">
            Time of Birth
          </label>
          <div className="relative flex items-center">
            <input
              id="tob"
              name="tob"
              type="time"
              disabled={isTimeUnknown}
              value={tob}
              onChange={(e) => onFieldChange('tob', e.target.value)}
              className="w-full h-12 px-3 bg-surface-container-lowest border border-border-sand rounded-lg font-body-sm text-body-sm text-on-surface focus:bg-surface-container-low shadow-inner disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      {/* Exact Birth Time Unknown Toggle */}
      <div className="bg-surface-container-low p-3 rounded-lg flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="time-unknown"
            className="font-label-md text-label-md text-on-surface cursor-pointer select-none"
          >
            Exact birth time unknown
          </label>
          <input
            id="time-unknown"
            type="checkbox"
            checked={isTimeUnknown}
            onChange={(e) => onToggleTimeUnknown(e.target.checked)}
            className="w-5 h-5 accent-primary rounded cursor-pointer"
          />
        </div>

        {isTimeUnknown && (
          <div className="pt-1 flex items-start gap-2 text-on-surface-variant font-body-sm text-body-sm">
            <MaterialIcon
              name="info"
              className="text-status-warning text-[18px] shrink-0 mt-0.5"
            />
            <p className="leading-snug">
              If time is unknown, our astrologers compute{' '}
              <span className="font-semibold text-on-surface">Chandra/Surya Lagna</span> chart with
              focused planetary transits.
            </p>
          </div>
        )}
      </div>

      {/* Birthplace Autocomplete */}
      <div className="flex flex-col gap-1.5">
        <label className="font-label-md text-label-md text-secondary" htmlFor="birthplace">
          Birth City / Location <span aria-hidden="true" className="text-primary">*</span>
        </label>
        <div className="relative flex items-center">
          <MaterialIcon
            name="location_on"
            className="text-primary text-[20px] absolute left-3 pointer-events-none"
          />
          <input
            id="birthplace"
            name="birthplace"
            type="text"
            required
            list={cityListId}
            enterKeyHint="next"
            value={birthplace}
            aria-invalid={showPlaceError}
            aria-describedby={showPlaceError ? 'birthplace-error' : 'birthplace-coords'}
            onChange={(e) => onFieldChange('birthplace', e.target.value)}
            onBlur={() => onFieldBlur('birthplace')}
            placeholder="Enter city, town, or village"
            className="input-field w-full h-12 pl-10 pr-3.5 bg-surface-container-lowest border border-border-sand rounded-lg font-body-md text-body-md text-on-surface focus:bg-surface-container-low shadow-inner"
          />
          <datalist id={cityListId}>
            {KNOWN_CITIES.map((city) => (
              <option key={city.name} value={city.name} />
            ))}
          </datalist>
        </div>

        <div id="birthplace-coords" className="flex items-center gap-1.5 px-1 pt-0.5">
          <span className="w-2 h-2 rounded-full bg-status-success shrink-0" />
          <span className="font-label-sm text-label-sm text-text-muted truncate">
            {coordinatesLabel}
          </span>
        </div>

        {showPlaceError && (
          <p id="birthplace-error" className="flex items-center gap-1 text-error font-label-sm text-label-sm">
            <MaterialIcon name="error" className="text-[15px]" />
            <span>Error: Please enter a birth city or location for coordinate calibration.</span>
          </p>
        )}
      </div>
    </section>
  );
}
