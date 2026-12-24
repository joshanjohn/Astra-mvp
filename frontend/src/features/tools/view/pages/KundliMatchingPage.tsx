import React, { useState } from 'react';

import { PageShell } from '../../../../components/layout/PageShell';
import { ApiNotice, CachedBadge } from '../../../../components/vedic/ApiNotice';
import { humanize, toneClasses } from '../../../../components/vedic/format';
import { useApiAction } from '../../../../components/vedic/useApiResource';
import { matchKundliApi, quickCompatibilityApi } from '../../../../services/vedicApiService';
import { ManglikPerson, MatchResult } from '../../../../types/vedicTypes';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { routeMeta } from '../../../../seo/routes';
import {
  BirthPersonFields,
  BirthPersonValue,
  cardClass,
  emptyPerson,
  missingBirthDetails,
  inputClass,
  labelClass,
  LanguageToggle,
  NAKSHATRAS,
  SubmitButton,
  toMatchPerson,
  ToolHeader,
  ToolLanguage,
} from '../components/ToolsShared';
import { Reveal } from '../../../../components/motion/Reveal';

type Mode = 'birth' | 'nakshatra';

interface NakPerson {
  name: string;
  nakshatra: number;
  pada: number;
}

function NakshatraFields({ idPrefix, legend, value, onChange }: { idPrefix: string; legend: string; value: NakPerson; onChange: (v: NakPerson) => void }) {
  return (
    <fieldset className="space-y-3">
      <legend className="font-title-md text-title-md text-on-surface pb-1">{legend}</legend>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-name`} className={labelClass}>Name</label>
        <input id={`${idPrefix}-name`} type="text" value={value.name} maxLength={80}
          onChange={(e) => onChange({ ...value, name: e.target.value })} className={inputClass} />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2 flex flex-col gap-1.5">
          <label htmlFor={`${idPrefix}-nak`} className={labelClass}>Moon nakshatra</label>
          <select id={`${idPrefix}-nak`} value={value.nakshatra} required
            onChange={(e) => onChange({ ...value, nakshatra: Number(e.target.value) })} className={inputClass}>
            <option value={0} disabled>Select nakshatra</option>
            {NAKSHATRAS.map((n, i) => (
              <option key={n} value={i + 1}>{n}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${idPrefix}-pada`} className={labelClass}>Pada</label>
          <select id={`${idPrefix}-pada`} value={value.pada} required
            onChange={(e) => onChange({ ...value, pada: Number(e.target.value) })} className={inputClass}>
            <option value={0} disabled>Select</option>
            {[1, 2, 3, 4].map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>
    </fieldset>
  );
}

function ManglikLine({ who, m }: { who: string; m?: ManglikPerson }) {
  if (!m) return null;
  return (
    <li className="py-2">
      <p className="font-label-lg text-label-lg font-semibold">{who}: {m.available ? (m.active ? m.severity ?? 'Present' : 'Not present') : 'Needs birth details'}</p>
      <p className="font-body-sm text-body-sm text-text-muted">
        {m.message}
        {m.cancellations?.length ? ` Mitigation: ${m.cancellations.map((c) => c.message).join(' ')}` : ''}
      </p>
    </li>
  );
}

function MatchResultView({ result, cached }: { result: MatchResult; cached: boolean }) {
  const { summary, ashtakoota, doshas, persons } = result;
  const pct = Math.round((summary.total_score / summary.max_score) * 100);
  return (
    <div className="space-y-space-lg">
      <div className={`${cardClass} flex flex-col md:flex-row md:items-center gap-space-lg`}>
        <svg viewBox="0 0 120 120" className="shrink-0 w-36 h-36" role="img"
          aria-label={`${summary.total_score} of ${summary.max_score} gunas`}>
          <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" className="stroke-surface-container" />
          <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" strokeLinecap="round"
            className={summary.passes_minimum_threshold ? 'stroke-primary' : 'stroke-status-warning'}
            strokeDasharray={`${(pct / 100) * 326.7} 326.7`} transform="rotate(-90 60 60)" />
          <text x="60" y="60" textAnchor="middle" className="fill-on-surface" fontSize="26" fontWeight="700">{summary.total_score}</text>
          <text x="60" y="80" textAnchor="middle" className="fill-text-muted" fontSize="10">of {summary.max_score} gunas</text>
        </svg>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Reveal as="h2" variant="wipe" className="font-headline-md text-title-lg md:text-headline-md text-on-surface">
              {ashtakoota.recommendation ?? (summary.passes_minimum_threshold ? 'Meets the traditional minimum' : 'Below the traditional minimum')}
            </Reveal>
            <CachedBadge cached={cached} />
          </div>
          <p className="font-body-sm text-body-sm text-text-muted">
            {summary.passes_minimum_threshold ? 'Passes' : 'Does not pass'} the traditional threshold of {summary.minimum_traditional_threshold ?? 18} gunas.
          </p>
          <div className="flex flex-wrap gap-2">
            {persons.map((p) => (
              <span key={p.label} className="px-2.5 py-1 rounded-lg bg-surface-container-low font-label-sm text-label-sm">
                {p.label}: Moon in {p.moon_sign.name}, {p.moon_nakshatra.name} pada {p.moon_nakshatra.pada}
              </span>
            ))}
          </div>
          {summary.risk_flags?.length ? (
            <div className="flex flex-wrap gap-2">
              {summary.risk_flags.map((f) => (
                <span key={f} className="px-2 py-0.5 rounded bg-status-warning/15 text-status-warning text-label-sm font-semibold">{humanize(f)}</span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        <div className={`lg:col-span-7 ${cardClass} overflow-x-auto`}>
          <table className="w-full text-left border-collapse">
            <caption className="text-left font-title-lg text-title-lg text-on-surface pb-3">Ashtakoota (8 kootas)</caption>
            <thead>
              <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm text-secondary">
                <th scope="col" className="py-2 px-2.5">Koota</th>
                <th scope="col" className="py-2 px-2.5">Score</th>
                <th scope="col" className="py-2 px-2.5">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
              {ashtakoota.kootas.map((k) => (
                <tr key={k.id}>
                  <th scope="row" className="py-2 px-2.5 font-semibold">{k.name}</th>
                  <td className="py-2 px-2.5 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded font-mono text-label-sm font-semibold ${toneClasses(k.status)}`}>
                      {k.score} / {k.max_score}
                    </span>
                  </td>
                  <td className="py-2 px-2.5 text-text-muted">{k.evidence?.map((e) => e.message).join(' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {doshas && (
          <div className={`lg:col-span-5 ${cardClass} space-y-2`}>
            <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">Doshas</Reveal>
            <ul className="divide-y divide-surface-container">
              <ManglikLine who={persons[0]?.label ?? 'Person 1'} m={doshas.manglik?.person1} />
              <ManglikLine who={persons[1]?.label ?? 'Person 2'} m={doshas.manglik?.person2} />
              {doshas.manglik?.compatibility && (
                <li className="py-2 font-body-sm text-body-sm">{doshas.manglik.compatibility.message}</li>
              )}
              {doshas.nadi && <li className="py-2 font-body-sm text-body-sm"><strong>Nadi:</strong> {doshas.nadi.message}</li>}
              {doshas.bhakoot && <li className="py-2 font-body-sm text-body-sm"><strong>Bhakoot:</strong> {doshas.bhakoot.message}</li>}
            </ul>
          </div>
        )}
      </div>
      <p className="font-label-sm text-label-sm text-text-muted">
        Guna Milan is one traditional input; families usually consider it alongside a full reading of both charts.
      </p>
    </div>
  );
}

export function KundliMatchingPage() {
  usePageMetadata(routeMeta('/matching'));
  const [mode, setMode] = useState<Mode>('birth');
  const [lang, setLang] = useState<ToolLanguage>('en');
  const [p1, setP1] = useState<BirthPersonValue>(emptyPerson());
  const [p2, setP2] = useState<BirthPersonValue>(emptyPerson());
  // 0 = not chosen yet; the selects show a "Select" placeholder.
  const [n1, setN1] = useState<NakPerson>({ name: '', nakshatra: 0, pada: 0 });
  const [n2, setN2] = useState<NakPerson>({ name: '', nakshatra: 0, pada: 0 });
  const [formError, setFormError] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);
  const birth = useApiAction(matchKundliApi);
  const quick = useApiAction(quickCompatibilityApi);
  const active = mode === 'birth' ? birth : quick;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    if (mode === 'birth') {
      const error = missingBirthDetails(p1, 'First person') ?? missingBirthDetails(p2, 'Second person');
      setFormError(error);
      if (error || !p1.place || !p2.place) return;
      birth.run(toMatchPerson({ ...p1, place: p1.place }), toMatchPerson({ ...p2, place: p2.place }), lang);
    } else {
      const incomplete = [n1, n2].some((n) => !n.nakshatra || !n.pada);
      setFormError(incomplete ? 'Choose the Moon nakshatra and pada for both people.' : null);
      if (incomplete) return;
      quick.run(n1, n2, lang);
    }
  };

  return (
    <PageShell mobileHeaderTitle="Kundli Matching">
      <div className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin py-space-md md:py-space-xl space-y-space-lg">
        <ToolHeader scene="matching" title="Kundli Matching" intro="Ashtakoota Guna Milan out of 36, with Manglik, Nadi and Bhakoot checks. Use full birth details, or just the Moon nakshatra when the birth time is unknown." />

        <form onSubmit={submit} className={`${cardClass} space-y-space-lg`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div role="tablist" aria-label="Matching method" className="inline-flex rounded-lg bg-surface-container-low p-0.5">
              {(
                [
                  ['birth', 'Birth details'],
                  ['nakshatra', 'Moon nakshatra only'],
                ] as const
              ).map(([m, label]) => (
                <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
                  className={`px-3 py-1.5 rounded text-label-md font-semibold ${mode === m ? 'bg-secondary text-on-secondary' : 'text-text-muted'}`}>
                  {label}
                </button>
              ))}
            </div>
            <LanguageToggle value={lang} onChange={setLang} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
            {mode === 'birth' ? (
              <>
                <BirthPersonFields idPrefix="p1" legend="First person" value={p1} onChange={setP1} showErrors={attempted} />
                <BirthPersonFields idPrefix="p2" legend="Second person" value={p2} onChange={setP2} showErrors={attempted} />
              </>
            ) : (
              <>
                <NakshatraFields idPrefix="n1" legend="First person" value={n1} onChange={setN1} />
                <NakshatraFields idPrefix="n2" legend="Second person" value={n2} onChange={setN2} />
              </>
            )}
          </div>
          {formError && <p role="alert" className="text-error font-label-md text-label-md">{formError}</p>}
          <SubmitButton busy={active.loading}>Match charts</SubmitButton>
        </form>

        <ApiNotice error={active.error} />
        {active.data && <MatchResultView result={active.data.data} cached={active.data.cached} />}
      </div>
    </PageShell>
  );
}
