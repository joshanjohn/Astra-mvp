import { ApiNotice, CachedBadge, LoadingBlock } from '../../../../../components/vedic/ApiNotice';
import { humanize, isoDate, titleCase } from '../../../../../components/vedic/format';
import { useApiResource } from '../../../../../components/vedic/useApiResource';
import { getDashaInsightsApi } from '../../../../../services/vedicApiService';
import { DashaFact } from '../../../../../types/vedicTypes';
import { Reveal } from '../../../../../components/motion/Reveal';

const KIND_LABELS: Record<string, string> = {
  active_dasha_period: 'Running period',
  dasha_stack: 'Active dasha stack',
  dasha_window: 'Current window',
  dasha_functional_role: 'Functional role of the lord',
  dasha_lord_in_house: 'Lord placed in house',
  dasha_lord_relationship: 'Relationship between lords',
  dasha_yoga_activation: 'Yoga activated',
  dasha_balance: 'Dasha balance at birth',
  dasha_lord_condition: "Lord's condition",
  dasha_lord_house_ownership: 'Houses ruled by the lord',
  dasha_special_activation: 'Special activation',
  dasha_lord_placement: "Lord's placement",
  dasha_transition: 'Upcoming transition',
  dasha_varga_support: 'Divisional chart support',
  dasha_topic_activation: 'Life areas activated',
  dasha_period: 'Period',
};

function periodLine(f: DashaFact): string {
  const e = f.evidence;
  const path = (e.lord_path ?? (e.lord ? [e.lord] : [])).map(titleCase).join(' › ');
  const level = e.level_label ?? titleCase(e.level);
  const dates = e.start_date && e.end_date && e.start_date !== e.end_date ? ` (${e.start_date} → ${e.end_date})` : '';
  return [level, path].filter(Boolean).join(' · ') + dates;
}

function Chips({ fact }: { fact: DashaFact }) {
  const en = fact.entities ?? {};
  const chips: string[] = [
    ...(en.houses ?? []).map((h) => `House ${h}`),
    ...(en.signs ?? []).map(titleCase),
    ...(en.nakshatras ?? []).map(titleCase),
    ...(en.yogas ?? []).map(titleCase),
    ...(en.roles ?? []).map(humanize),
    ...(en.topics ?? []).map(humanize),
    ...(en.vargas ?? []).map((v) => v.toUpperCase()),
  ];
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5 mt-1.5">
      {chips.map((c, i) => (
        <span key={`${c}-${i}`} className="px-2 py-0.5 rounded bg-surface-container text-label-sm text-on-surface">
          {c}
        </span>
      ))}
    </div>
  );
}

export function DashaInsightsPanel({ kundaliId }: { kundaliId: string }) {
  const { data, error, loading } = useApiResource(`dasha-${kundaliId}`, () => getDashaInsightsApi(kundaliId));

  if (loading && !data) return <LoadingBlock label="Reading your dasha periods…" />;
  if (error) return <ApiNotice error={error} />;
  if (!data) return null;

  const facts = data.data.facts ?? [];
  const today = isoDate();
  const structural = new Set(['active_dasha_period', 'dasha_stack', 'dasha_window', 'dasha_period', 'dasha_transition', 'dasha_balance']);
  const themes = facts
    .filter((f) => f.flags?.active && !structural.has(f.kind))
    .sort((a, b) => b.priority - a.priority);
  const running = facts
    .filter((f) => f.kind === 'active_dasha_period')
    .sort((a, b) => (a.evidence.lord_path?.length ?? 0) - (b.evidence.lord_path?.length ?? 0));
  const upcoming = facts
    .filter((f) => f.kind === 'dasha_period' && (f.evidence.start_date ?? '') > today)
    .sort((a, b) => (a.evidence.start_date ?? '').localeCompare(b.evidence.start_date ?? ''))
    .slice(0, 6);
  const balance = facts.find((f) => f.kind === 'dasha_balance');

  return (
    <div className="space-y-space-lg">
      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">Running Vimshottari periods</Reveal>
          <CachedBadge cached={data.cached} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {running.map((f) => (
            <div key={f.id} className="p-4 rounded-lg bg-surface-container-low">
              <p className="font-label-sm text-label-sm uppercase text-text-muted">{f.evidence.level_label}</p>
              <p className="font-title-md text-title-md text-on-surface font-bold">{titleCase(f.evidence.lord)}</p>
              <p className="font-label-sm text-label-sm text-primary">
                {f.evidence.start_date} → {f.evidence.end_date}
              </p>
            </div>
          ))}
        </div>
        {balance && (
          <p className="font-body-sm text-body-sm text-text-muted">
            Born in the {titleCase(balance.evidence.lord)} Mahadasha, with {balance.evidence.duration_years} years
            remaining at birth{data.data.meta?.moon_nakshatra ? ` (Moon in ${data.data.meta.moon_nakshatra})` : ''}.
          </p>
        )}
      </div>

      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-3">
        <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">What the current periods activate</Reveal>
        <ul className="divide-y divide-surface-container">
          {themes.map((f) => (
            <li key={f.id} className="py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-label-lg text-label-lg text-on-surface font-semibold">
                  {KIND_LABELS[f.kind] ?? humanize(f.kind)}
                </p>
                <span className="font-label-sm text-label-sm text-text-muted">
                  Strength {Math.round(f.strength * 100)}%
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-text-muted">{periodLine(f)}</p>
              <Chips fact={f} />
            </li>
          ))}
        </ul>
      </div>

      {upcoming.length > 0 && (
        <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-3">
          <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">Coming up</Reveal>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {upcoming.map((f) => (
              <li key={f.id} className="p-3 rounded-lg bg-surface-container-low font-body-sm text-body-sm">
                {periodLine(f)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
