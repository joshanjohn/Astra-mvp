import {
  CompatibilityResult,
  DailyPersonal,
  DashaInsights,
  GocharTimeline,
  KpChart,
  MatchPerson,
  MatchResult,
  MuhuratPurpose,
  MuhuratResult,
  PanchangResult,
  Passthrough,
  QaQuestion,
  QaResult,
  HoroscopePeriod,
  HoroscopeReading,
} from '../types/vedicTypes';
import { API_BASE_URL, parseJsonOrThrow } from './kundaliApiService';
import { visitorHeaders } from './visitor';

// Calls to the FreeAstroAPI-backed features of the Astra API. The FreeAstroAPI
// key stays on the server; the browser only ever talks to the Astra API.

async function getJson<T>(path: string, params?: Record<string, string | undefined>): Promise<T> {
  const query = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v) query.set(k, v);
  });
  const qs = query.toString();
  const res = await fetch(`${API_BASE_URL}${path}${qs ? `?${qs}` : ''}`, {
    headers: path.startsWith('/api/kundali/') ? visitorHeaders() : undefined,
  });
  return parseJsonOrThrow<T>(res);
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return parseJsonOrThrow<T>(res);
}

const kundaliPath = (id: string, sub: string) => `/api/kundali/${encodeURIComponent(id)}/${sub}`;

// ---------- Tied to a saved Kundali ----------

export const getDashaInsightsApi = (id: string) =>
  getJson<Passthrough<DashaInsights>>(kundaliPath(id, 'dasha-insights'));

export const getDailyPersonalApi = (id: string, date?: string) =>
  getJson<Passthrough<DailyPersonal>>(kundaliPath(id, 'daily'), { date });

export const getKpChartApi = (id: string) => getJson<Passthrough<KpChart>>(kundaliPath(id, 'kp'));

export const getGocharTimelineApi = (id: string, start: string, end: string) =>
  getJson<Passthrough<GocharTimeline>>(kundaliPath(id, 'gochar'), { start, end });

export function visualChartUrl(id: string, division: string, style: string): string {
  const params = new URLSearchParams({ division, style });
  return `${API_BASE_URL}${kundaliPath(id, 'visual-chart')}?${params.toString()}`;
}

/** Fetches the chart SVG and saves it as a file. */
export async function downloadVisualChartApi(
  id: string,
  division: string,
  style: string,
  fullName: string,
): Promise<void> {
  const res = await fetch(visualChartUrl(id, division, style), { headers: visitorHeaders() });
  if (!res.ok) {
    await parseJsonOrThrow<unknown>(res);
  }
  const blob = await res.blob();
  const safeName = fullName.trim().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'Vedic';
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeName}_${division}_${style}.svg`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

// ---------- Standalone tools ----------

export const matchKundliApi = (person1: MatchPerson, person2: MatchPerson, language: 'en' | 'hi') =>
  postJson<Passthrough<MatchResult>>('/api/vedic/match', { person1, person2, language });

export interface NakshatraPerson {
  name: string;
  nakshatra: number;
  pada: number;
}

export const quickCompatibilityApi = (
  person1: NakshatraPerson,
  person2: NakshatraPerson,
  language: 'en' | 'hi',
) => postJson<Passthrough<CompatibilityResult>>('/api/vedic/compatibility', { person1, person2, language });

export interface PlaceAndDate {
  date: string;
  time?: string;
  latitude: number;
  longitude: number;
  timezoneOverride?: string;
}

export const getPanchangApi = (place: PlaceAndDate, language: 'en' | 'hi') =>
  postJson<Passthrough<PanchangResult>>('/api/vedic/panchang', { ...place, language });

export const askMuhuratQuestionApi = (question: QaQuestion, place: PlaceAndDate, language: 'en' | 'hi') =>
  postJson<Passthrough<QaResult>>('/api/vedic/qa', { question, ...place, language });

export interface MuhuratSearch {
  purpose: MuhuratPurpose;
  startDate: string;
  endDate: string;
  latitude: number;
  longitude: number;
  timezoneOverride?: string;
  limit?: number;
  subject?: MatchPerson;
}

export const searchMuhuratApi = (search: MuhuratSearch) =>
  postJson<Passthrough<MuhuratResult>>('/api/vedic/muhurat', search);


export const getHoroscopeApi = (sign: string, period: HoroscopePeriod, lang: 'en' | 'hi') =>
  getJson<HoroscopeReading>('/api/vedic/horoscope', { sign, period, lang });
