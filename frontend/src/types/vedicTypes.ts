// Types for the FreeAstroAPI-backed endpoints. The Astra API passes these
// responses through as `{ data, cached }`, so field names stay snake_case as
// FreeAstroAPI sends them. Only the fields the UI renders are typed.

export interface Passthrough<T> {
  data: T;
  cached: boolean;
}

export type Polarity = 'supportive' | 'difficult' | 'mixed' | 'neutral' | string;

// ---------- Dasha insights (/api/v1/vedic/dasha/insights) ----------

export interface DashaFactEvidence {
  level?: string;
  level_label?: string;
  lord?: string;
  lord_path?: string[];
  start_date?: string;
  end_date?: string;
  duration_years?: number;
  is_active?: boolean;
  previous_lord?: string | null;
  next_lord?: string | null;
}

export interface DashaFact {
  id: string;
  category: string;
  kind: string;
  priority: number;
  strength: number;
  subjects: string[];
  evidence: DashaFactEvidence;
  flags?: { active?: boolean; transition?: boolean };
  entities?: {
    grahas?: string[];
    houses?: number[];
    signs?: string[];
    nakshatras?: string[];
    yogas?: string[];
    topics?: string[];
    vargas?: string[];
    roles?: string[];
  };
}

export interface DashaInsights {
  summary?: { by_category?: Record<string, number>; by_kind?: Record<string, number> };
  importance?: Array<{ rank: number; title: string; summary: string; kind: string }>;
  facts: DashaFact[];
  meta?: { moon_nakshatra?: string; generated_fact_count?: number };
}

// ---------- Daily personal horoscope ----------

export interface DailyDriver {
  title: string;
  polarity: Polarity;
  transit_planet?: string;
  impact?: number;
}

export interface DailyScore {
  score: number;
  band: string;
  confidence?: number;
  drivers?: DailyDriver[];
}

export interface DailySection {
  key: string;
  title: string;
  score: number;
  band: string;
  summary: string;
  explanation?: string;
  advice?: string;
}

export interface TimingWindow {
  key: string;
  label: string;
  start: string;
  end: string;
  quality?: string;
  duration_minutes?: number;
  tags?: string[];
}

export interface DailyPersonal {
  date?: string;
  theme: {
    headline: string;
    primary_influence?: { title: string; summary: string; polarity: Polarity };
  };
  scores: Record<string, DailyScore>;
  narrative: {
    summary: string;
    opportunity?: string;
    caution?: string;
    best_use?: string;
  };
  sections: DailySection[];
  timing: {
    date?: string;
    timezone?: string;
    sunrise?: string;
    sunset?: string;
    rahu_kalam?: TimingWindow | null;
    yamaganda?: TimingWindow | null;
    gulika?: TimingWindow | null;
    favorable_periods?: TimingWindow[];
    caution_periods?: TimingWindow[];
  };
  remedy?: {
    focus?: string;
    simple_action?: string;
    reflection?: string;
    avoid?: string;
  };
}

// ---------- KP system ----------

export interface KpPoint {
  name?: string;
  house?: number;
  absolute_degree: number;
  sign: string;
  degree_in_sign: number;
  sign_lord: string;
  star_lord: string;
  sub_lord: string;
  sub_sub_lord?: string;
  is_retrograde?: boolean;
  nakshatra?: { name: string; pada: number };
}

export interface KpChart {
  cusps: KpPoint[];
  planets: KpPoint[];
  cuspal_sub_lord_table?: Array<{
    house: number;
    cusp_degree: number;
    sign: string;
    sign_lord: string;
    star_lord: string;
    sub_lord: string;
    sub_sub_lord?: string;
  }>;
  planet_significators?: Array<{ planet: string; significator_houses: number[] }>;
  house_significators?: Array<{ house: number; significators: string[] }>;
  ruling_planets?: {
    moment?: string;
    day_lord?: string;
    components?: Array<{ role: string; planet: string }>;
    ordered_unique?: string[];
  };
}

// ---------- Gochar timeline ----------

export interface GocharWindow {
  kind: string;
  category?: string;
  transit_planet: string;
  reference_point?: string;
  label: string;
  start_date: string;
  end_date: string;
  peak_dates?: string[];
  duration_days?: number;
  pass_type?: string;
  evidence?: { polarity?: Polarity };
}

export interface GocharTimeline {
  windows: GocharWindow[];
  range?: { start_date: string; end_date: string };
}

// ---------- Matching ----------

export interface KootaRow {
  id: string;
  name: string;
  score: number;
  max_score: number;
  status: string;
  evidence?: Array<{ message: string }>;
}

export interface MatchPersonSummary {
  label: string;
  input_mode?: string;
  moon_sign: { id: number; name: string; degree?: number };
  moon_nakshatra: { id: number; name: string; pada: number; lord?: string };
}

export interface ManglikPerson {
  available: boolean;
  active: boolean | null;
  severity: string | null;
  cancellations?: Array<{ kind: string; message: string }>;
  message: string;
}

export interface MatchResult {
  persons: MatchPersonSummary[];
  ashtakoota: {
    score?: number;
    max_score?: number;
    percentage?: number;
    recommendation?: string;
    kootas: KootaRow[];
  };
  doshas?: {
    manglik?: {
      person1?: ManglikPerson;
      person2?: ManglikPerson;
      compatibility?: { available: boolean; status?: string; message: string };
    };
    nadi?: { active: boolean; score?: number; max_score?: number; message: string };
    bhakoot?: { active: boolean; score?: number; max_score?: number; message: string };
  };
  summary: {
    total_score: number;
    max_score: number;
    minimum_traditional_threshold?: number;
    passes_minimum_threshold?: boolean;
    risk_flags?: string[];
  };
}

export type CompatibilityResult = MatchResult;

export interface MatchPerson {
  name: string;
  birthDate: string;
  birthTime: string;
  latitude: number;
  longitude: number;
  timezoneOverride?: string;
}

// ---------- Panchang & Q&A ----------

export interface PanchangElement {
  number: number;
  name: string;
  ends_at?: string;
  paksha?: string;
  pada?: number;
  lord?: string;
}

export interface PanchangResult {
  date: string;
  sunrise: string;
  sunset: string;
  weekday: { number: number; name: string };
  lunar_month?: { name: string; vikram_samvat?: number; amanta?: boolean };
  tithi: PanchangElement;
  nakshatra: PanchangElement;
  yoga: PanchangElement;
  karanas?: PanchangElement[];
  rahu_kalam?: { start: string; end: string };
  request_time_panchang?: {
    tithi?: PanchangElement;
    nakshatra?: PanchangElement;
    yoga?: PanchangElement;
    karana?: PanchangElement;
  };
}

export interface QaPeriod {
  id?: string;
  name: string;
  section?: string;
  start_time: string;
  end_time: string;
  quality?: string;
  duration_minutes?: number;
}

export interface QaResult {
  question: string;
  answer: string;
  date?: string;
  current_period?: QaPeriod | null;
  periods?: QaPeriod[];
  warnings?: string[];
}

export type QaQuestion =
  | 'abhijit_muhurat_today'
  | 'rahu_kaal_today'
  | 'brahma_muhurat'
  | 'do_ghati_muhurat'
  | 'hora'
  | 'chaughadia'
  | 'gowri_panchangam'
  | 'panchak_today'
  | 'bhadra_today';

// ---------- Muhurat ----------

export type MuhuratPurpose =
  | 'general_work'
  | 'vehicle_purchase'
  | 'property_purchase'
  | 'griha_pravesh'
  | 'namkaran'
  | 'mundan';

export interface MuhuratWindow {
  date: string;
  start: string;
  end: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  score: number;
  personal_score?: number | null;
  quality: string;
  reasons?: string[];
  warnings?: string[];
}

export interface MuhuratResult {
  best_windows?: MuhuratWindow[];
  windows?: MuhuratWindow[];
  best_moment?: { datetime: string; time: string; score: number; quality: string } | null;
  range?: { start_date: string; end_date: string; day_count: number };
  [key: string]: unknown;
}

// ---------- Horoscope (our own shape, camelCase) ----------

export type HoroscopePeriod = 'yesterday' | 'today' | 'tomorrow' | 'week' | 'month' | 'year';
export type HoroscopeTone = 'supportive' | 'mixed' | 'cautious';
export type HoroscopeAreaKey = 'health' | 'finance' | 'love' | 'career';

export interface HoroscopeArea {
  key: HoroscopeAreaKey;
  tone: HoroscopeTone;
  /** 0–100: half the section's tone, half the share of supportive influences. */
  score: number;
  goodFor?: string;
  watchFor?: string;
  tip?: string;
  bestDate?: string;
  toughDate?: string;
}

export interface HoroscopePoint {
  date: string;
  overall: number;
  scores: Partial<Record<HoroscopeAreaKey, number>>;
}

export interface HoroscopeReading {
  sign: string;
  signLabel: string;
  period: HoroscopePeriod;
  start: string;
  end: string;
  lang: 'en' | 'hi';
  headline: string;
  tone: HoroscopeTone;
  score: number;
  bestDate?: string;
  areas: HoroscopeArea[];
  timeline: HoroscopePoint[];
  influences: { text: string; tone: HoroscopeTone }[];
  cached: boolean;
}
