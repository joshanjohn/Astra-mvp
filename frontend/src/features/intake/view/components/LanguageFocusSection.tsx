import { SupportedLanguage } from '../../../../types/astraTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface LanguageFocusSectionProps {
  reportLanguage: SupportedLanguage;
  focusQuestion: string;
  onLanguageChange: (language: SupportedLanguage) => void;
  onFocusQuestionChange: (value: string) => void;
}

const REPORT_LANGUAGE_OPTIONS: Array<{
  code: SupportedLanguage;
  label: string;
  subCode: string;
}> = [
  { code: 'en-IN', label: 'English', subCode: 'en-IN' },
  { code: 'te-IN', label: 'తెలుగు', subCode: 'te-IN' },
  { code: 'hi-IN', label: 'हिन्दी', subCode: 'hi-IN' },
];

export function LanguageFocusSection({
  reportLanguage,
  focusQuestion,
  onLanguageChange,
  onFocusQuestionChange,
}: LanguageFocusSectionProps) {
  return (
    <section
      aria-labelledby="section-language-focus"
      className="bg-surface-card rounded-xl p-space-lg shadow-sm flex flex-col gap-4 border border-border-sand/40"
    >
      <div className="flex items-center gap-2 pb-1">
        <span className="w-6 h-6 rounded-full bg-surface-container flex items-center justify-center font-label-sm text-label-sm text-secondary font-bold">
          2
        </span>
        <Reveal as="h2" variant="wipe" id="section-language-focus" className="font-title-lg text-title-lg text-on-surface">
          Language &amp; Focus Question
        </Reveal>
      </div>

      {/* Preferred Report Language */}
      <fieldset className="flex flex-col gap-2">
        <legend className="font-label-md text-label-md text-secondary mb-1">
          Preferred Report Language
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {REPORT_LANGUAGE_OPTIONS.map((option) => {
            const isSelected = reportLanguage === option.code;
            return (
              <button
                key={option.code}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onLanguageChange(option.code)}
                className={`h-12 px-2 rounded-lg font-label-md text-label-md flex flex-col items-center justify-center shadow-sm transition-all ${
                  isSelected
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-surface-container text-text-muted hover:text-on-surface'
                }`}
              >
                <span>{option.label}</span>
                <span className="text-[10px] opacity-80 leading-none">{option.subCode}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Optional Focused Question */}
      <div className="flex flex-col gap-1.5 pt-1">
        <div className="flex items-center justify-between">
          <label className="font-label-md text-label-md text-secondary" htmlFor="focus-question">
            Career / Life Focus Question
          </label>
          <span className="font-label-sm text-label-sm text-text-muted">Optional</span>
        </div>
        <textarea
          id="focus-question"
          name="focusQuestion"
          maxLength={250}
          rows={3}
          value={focusQuestion}
          onChange={(e) => onFocusQuestionChange(e.target.value)}
          placeholder="e.g. Planning a job switch or tech venture in Q3. Is Jupiter-Saturn favorable?"
          className="w-full p-3 bg-surface-container-lowest border border-border-sand rounded-lg font-body-md text-body-md text-on-surface focus:bg-surface-container-low shadow-inner"
        />
        <div className="flex justify-end">
          <span className="font-label-sm text-label-sm text-text-muted">
            {focusQuestion.length}/250 chars
          </span>
        </div>
      </div>
    </section>
  );
}
