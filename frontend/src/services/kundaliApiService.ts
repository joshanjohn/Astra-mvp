import {
  BirthInputPayload,
  KundaliResponse,
  LocationSuggestion,
  SavedKundaliSummary,
  TimezonePreviewResponse,
  TransitData,
} from '../types/kundaliTypes';
import { visitorHeaders } from './visitor';

// Base URL of the Astra API. Empty means same origin (the Vite dev proxy);
// production builds set VITE_API_BASE_URL to the DigitalOcean API host.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

/** Error from the Astra API; status 503 means the daily calculation limit was reached or the service is busy. */
export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (typeof errBody?.detail === 'string') {
        detail = errBody.detail;
      } else if (Array.isArray(errBody?.detail)) {
        detail = errBody.detail
          .map((e: { loc?: string[]; msg?: string }) =>
            e.loc?.length ? `${e.loc.slice(1).join('.')}: ${e.msg}` : e.msg,
          )
          .join('; ');
      } else if (errBody?.detail) {
        detail = JSON.stringify(errBody.detail);
      }
    } catch {
      // Fallback to HTTP status message
    }
    throw new ApiError(detail, response.status);
  }
  return response.json() as Promise<T>;
}

export async function searchLocationsApi(query: string): Promise<LocationSuggestion[]> {
  const params = new URLSearchParams({ q: query, limit: '8' });
  const res = await fetch(`${API_BASE_URL}/api/locations/search?${params.toString()}`);
  return parseJsonOrThrow<LocationSuggestion[]>(res);
}

export async function previewTimezoneApi(payload: {
  birthDate: string;
  birthTime: string;
  latitude: number;
  longitude: number;
  timezoneOverride?: string;
}): Promise<TimezonePreviewResponse> {
  const res = await fetch(`${API_BASE_URL}/api/timezone/preview`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<TimezonePreviewResponse>(res);
}

export async function generateKundaliApi(payload: BirthInputPayload): Promise<KundaliResponse> {
  const res = await fetch(`${API_BASE_URL}/api/kundali/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...visitorHeaders() },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<KundaliResponse>(res);
}

export async function updateKundaliApi(
  kundaliId: string,
  payload: BirthInputPayload,
): Promise<KundaliResponse> {
  const res = await fetch(`${API_BASE_URL}/api/kundali/${encodeURIComponent(kundaliId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...visitorHeaders() },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<KundaliResponse>(res);
}

export async function listKundalisApi(): Promise<SavedKundaliSummary[]> {
  const res = await fetch(`${API_BASE_URL}/api/kundali`, { headers: visitorHeaders() });
  return parseJsonOrThrow<SavedKundaliSummary[]>(res);
}

export async function getKundaliApi(kundaliId: string): Promise<KundaliResponse> {
  const res = await fetch(`${API_BASE_URL}/api/kundali/${encodeURIComponent(kundaliId)}`, { headers: visitorHeaders() });
  return parseJsonOrThrow<KundaliResponse>(res);
}

export async function deleteKundaliApi(kundaliId: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/kundali/${encodeURIComponent(kundaliId)}`, {
    method: 'DELETE',
    headers: visitorHeaders(),
  });
  await parseJsonOrThrow<{ deleted: boolean }>(res);
}

export async function getTransitsApi(
  kundaliId: string,
  transitDate: string,
): Promise<TransitData> {
  const params = new URLSearchParams({ transitDate });
  const res = await fetch(`${API_BASE_URL}/api/kundali/${encodeURIComponent(kundaliId)}/transits?${params.toString()}`, { headers: visitorHeaders() });
  return parseJsonOrThrow<TransitData>(res);
}

export async function downloadKundaliPdfApi(kundaliId: string, fullName: string): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/kundali/${encodeURIComponent(kundaliId)}/download-pdf`, { headers: visitorHeaders() });
  if (!res.ok) {
    await parseJsonOrThrow<unknown>(res);
  }
  const blob = await res.blob();
  const safeName = fullName.trim().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'Vedic';
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${safeName}_Kundali_Report.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
