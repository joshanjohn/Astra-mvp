export type AyanamsaChoice = 'lahiri' | 'raman' | 'kp' | 'faganBradley';
export type ChartStyleChoice = 'north' | 'south' | 'east';
export type HouseSystemChoice = 'wholeSign' | 'equal' | 'sripati' | 'placidus';
export type NodeTypeChoice = 'mean' | 'true';

export interface BirthInputPayload {
  userId: string;
  fullName: string;
  gender?: string;
  birthDate: string;
  birthTime: string;
  country: string;
  state: string;
  city: string;
  /** Optional: when left out, the API looks the place up from city/state/country. */
  latitude?: number;
  longitude?: number;
  timezoneOverride?: string;
  ayanamsa: AyanamsaChoice;
  chartStyle: ChartStyleChoice;
  houseSystem: HouseSystemChoice;
  nodeType: NodeTypeChoice;
  language: string;
  transitDate?: string;
}

export interface LocationSuggestion {
  id: string;
  city: string;
  state: string;
  country: string;
  displayName: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface TimezonePreviewResponse {
  timezoneName: string;
  localIso: string;
  utcIso: string;
  utcOffsetLabel: string;
  isDstActive: boolean;
  dstOffsetMinutes: number;
}

export interface NakshatraInfo {
  number: number;
  name: string;
  lord: string;
  deity: string;
  symbol: string;
  gana: string;
  nature: string;
  pada: number;
  startLongitude: number;
  endLongitude: number;
  exactLongitude: number;
  degreeInNakshatra: number;
  rashi: string;
  navamsaRashi: string;
}

export interface PlanetPosition {
  name: string;
  abbr: string;
  isTraditional: boolean;
  siderealLongitude: number;
  tropicalLongitude?: number;
  latitude?: number;
  signNumber: number;
  signName: string;
  sanskritSign: string;
  signAbbr: string;
  signLord: string;
  degreeInSign: number;
  degreeFormatted: string;
  house: number;
  nakshatra: NakshatraInfo;
  speed?: number;
  isRetrograde: boolean;
  motionStatus: string;
  isCombust: boolean;
  sunDistanceDeg: number | null;
  dignity: string;
}

export interface AngleInfo {
  label: string;
  siderealLongitude: number;
  tropicalLongitude?: number;
  signNumber: number;
  signName: string;
  sanskritName: string;
  signAbbr: string;
  signLord: string;
  degreeInSign: number;
  degreeFormatted: string;
  nakshatra: NakshatraInfo;
}

export interface HouseDetail {
  houseNumber: number;
  cuspLongitude: number;
  signNumber: number;
  signName: string;
  sanskritName: string;
  signAbbr: string;
  houseLord: string;
  cuspDegreeFormatted: string;
  planets: string[];
}

export interface VargaChartPlanet {
  name: string;
  abbr: string;
  isRetrograde: boolean;
  degreeFormatted: string;
  dignity: string;
  isVargottama?: boolean;
}

export interface VargaChartHouse {
  houseNumber: number;
  signNumber: number;
  signName: string;
  sanskritName: string;
  signAbbr: string;
  houseLord: string;
  planets: VargaChartPlanet[];
}

export interface VargaPlacement {
  name: string;
  abbr: string;
  signNumber: number;
  signName: string;
  sanskritSign: string;
  signAbbr: string;
  house: number;
  degreeInSign: number;
  degreeFormatted: string;
  dignity: string;
  isRetrograde: boolean;
  isVargottama?: boolean;
  d1SignName?: string;
  d1ToD9Relation?: string;
}

export interface DivisionalChartData {
  code: string;
  name: string;
  sanskrit: string;
  focus: string;
  ascendant: {
    signNumber: number;
    signName: string;
    sanskritName: string;
    signAbbr: string;
    signLord: string;
    degreeInSign: number;
    degreeFormatted: string;
  };
  houses: VargaChartHouse[];
  placements: VargaPlacement[];
}

export interface PratyantardashaPeriod {
  lord: string;
  days: number;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface AntardashaPeriod {
  mahadashaLord: string;
  lord: string;
  years: number;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  pratyantardashas: PratyantardashaPeriod[];
}

export interface MahadashaPeriod {
  lord: string;
  years: number;
  fullYears: number;
  isPartialBirthBalance: boolean;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  antardashas: AntardashaPeriod[];
}

export interface VimshottariDashaData {
  convention: string;
  birthNakshatra: string;
  birthNakshatraPada: number;
  birthMahadashaLord: string;
  birthBalanceYears: number;
  birthBalanceFormatted: string;
  birthBalanceDays: number;
  currentMahadasha: { lord: string; startDate: string; endDate: string };
  currentAntardasha: { lord: string; startDate: string; endDate: string };
  currentPratyantardasha: { lord: string; startDate: string; endDate: string };
  upcomingTransitions: Array<{ period: string; startsOn: string; endsOn: string }>;
  mahadashas: MahadashaPeriod[];
}

export interface YogaResult {
  name: string;
  present: boolean;
  strength: string;
  rule: string;
  supportingPlanets: string[];
  housesInvolved: number[];
  qualifyingConditions: string;
  interpretation: string;
}

export interface DoshaResult {
  name: string;
  status: string;
  rule: string;
  housesInvolved: number[];
  exceptionsFound: string[];
  explanation: string;
}

export interface ShadbalaPlanet {
  planet: string;
  sthanaBala: number;
  digBala: number;
  kalaBala: number;
  cheshtaBala: number;
  naisargikaBala: number;
  drikBala: number;
  totalVirupas: number;
  totalRupas: number;
  requiredRupas: number;
  ratio: number;
  ishtaPhala?: number;
  kashtaPhala?: number;
  meetsThreshold: boolean;
}

export interface ShadbalaData {
  methodology: string;
  planets: ShadbalaPlanet[];
}

export interface AshtakavargaData {
  totalSarvashtakavargaBindus: number;
  bhinnashtakavarga: Record<string, number[]>;
  bhinnTotals: Record<string, number>;
  sarvashtakavargaBySign: number[];
  signSummary: Array<{
    signNumber: number;
    signName: string;
    signAbbr: string;
    houseNumber: number;
    sarvashtakavarga: number;
    strengthLabel: string;
  }>;
  houseOverview: Array<{
    signNumber: number;
    signName: string;
    signAbbr: string;
    houseNumber: number;
    sarvashtakavarga: number;
    strengthLabel: string;
  }>;
}

export interface TransitData {
  transitDate: string;
  transitUtcIso: string;
  ayanamsaDeg: number;
  planets: Array<{
    name: string;
    abbr: string;
    isTraditional: boolean;
    signNumber: number;
    signName: string;
    degreeFormatted: string;
    houseFromLagna: number;
    houseFromMoon: number;
    nakshatraName: string;
    nakshatraPada: number;
    isRetrograde: boolean;
    relationToNatal: string;
  }>;
  sadeSati: {
    active: boolean;
    phase: string;
    description: string;
  };
  keyHighlights: {
    saturn: string;
    jupiter: string;
    rahuKetu: string;
  };
}

export interface InterpretationData {
  disclaimer: string;
  overview: {
    lagna: string;
    moonSign: string;
    sunSign: string;
    birthNakshatra: string;
    currentMahadasha: string;
    currentAntardasha: string;
  };
  lifeAreas: Array<{
    area: string;
    keyFactors: string;
    narrative: string;
  }>;
}

export interface KundaliResponse {
  metadata: {
    id: string;
    userId: string;
    engineVersion: string;
    generatedAt: string;
    generatedDate: string;
    source?: string;
  };
  birthDetails: BirthInputPayload;
  timezoneConversion: TimezonePreviewResponse & { utcOffsetMinutes: number };
  astronomicalContext: {
    julianDayUt?: number;
    julianDayTt?: number;
    ayanamsa: AyanamsaChoice;
    ayanamsaLabel: string;
    ayanamsaDegrees?: number;
    houseSystem: HouseSystemChoice;
    nodeType: NodeTypeChoice;
  };
  angles: {
    localSiderealTimeDeg?: number;
    ascendant: AngleInfo;
    descendant: AngleInfo;
    midheaven?: AngleInfo;
    imumCoeli?: AngleInfo;
  };
  houses: HouseDetail[];
  planets: PlanetPosition[];
  divisionalCharts: Record<string, DivisionalChartData>;
  vimshottariDasha: VimshottariDashaData;
  yogas: YogaResult[];
  doshas: DoshaResult[];
  shadbala: ShadbalaData;
  ashtakavarga: AshtakavargaData;
  transits: TransitData;
  interpretations: InterpretationData;
  birthPanchang?: BirthPanchang;
}

export interface BirthPanchang {
  weekday: string;
  tithi: string;
  paksha: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  lunarMonth: string;
  vikramSamvat: number;
  sunrise: string;
  sunset: string;
  rahuKalam: string;
}

export interface SavedKundaliSummary {
  id: string;
  userId: string;
  fullName: string;
  birthDate: string;
  birthTime: string;
  city: string;
  country: string;
  ayanamsa: string;
  houseSystem: string;
  createdAt: string;
  updatedAt: string;
}
