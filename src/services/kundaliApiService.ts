import {
  BirthInputPayload,
  KundaliResponse,
  LocationSuggestion,
  SavedKundaliSummary,
  TimezonePreviewResponse,
  TransitData,
} from '../types/kundaliTypes';

async function parseJsonOrThrow<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (errBody?.detail) {
        detail = typeof errBody.detail === 'string' ? errBody.detail : JSON.stringify(errBody.detail);
      }
    } catch {
      // Fallback to HTTP status message
    }
    throw new Error(detail);
  }
  return response.json() as Promise<T>;
}

export async function searchLocationsApi(query: string): Promise<LocationSuggestion[]> {
  const params = new URLSearchParams({ q: query, limit: '8' });
  const res = await fetch(`/api/locations/search?${params.toString()}`);
  return parseJsonOrThrow<LocationSuggestion[]>(res);
}

export async function previewTimezoneApi(payload: {
  birthDate: string;
  birthTime: string;
  latitude: number;
  longitude: number;
  timezoneOverride?: string;
}): Promise<TimezonePreviewResponse> {
  const res = await fetch('/api/timezone/preview', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<TimezonePreviewResponse>(res);
}

export async function generateKundaliApi(payload: BirthInputPayload): Promise<KundaliResponse> {
  const res = await fetch('/api/kundali/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<KundaliResponse>(res);
}

export async function updateKundaliApi(
  kundaliId: string,
  payload: BirthInputPayload,
): Promise<KundaliResponse> {
  const res = await fetch(`/api/kundali/${encodeURIComponent(kundaliId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrThrow<KundaliResponse>(res);
}

export async function listKundalisApi(): Promise<SavedKundaliSummary[]> {
  const res = await fetch('/api/kundali');
  return parseJsonOrThrow<SavedKundaliSummary[]>(res);
}

export async function getKundaliApi(kundaliId: string): Promise<KundaliResponse> {
  const res = await fetch(`/api/kundali/${encodeURIComponent(kundaliId)}`);
  return parseJsonOrThrow<KundaliResponse>(res);
}

export async function deleteKundaliApi(kundaliId: string): Promise<void> {
  const res = await fetch(`/api/kundali/${encodeURIComponent(kundaliId)}`, {
    method: 'DELETE',
  });
  await parseJsonOrThrow<{ deleted: boolean }>(res);
}

export async function getTransitsApi(
  kundaliId: string,
  transitDate: string,
): Promise<TransitData> {
  const params = new URLSearchParams({ transitDate });
  const res = await fetch(`/api/kundali/${encodeURIComponent(kundaliId)}/transits?${params.toString()}`);
  return parseJsonOrThrow<TransitData>(res);
}

export async function downloadKundaliPdfApi(kundaliId: string, fullName: string): Promise<void> {
  const res = await fetch(`/api/kundali/${encodeURIComponent(kundaliId)}/download-pdf`);
  if (!res.ok) {
    throw new Error(`Unable to generate PDF (${res.status}).`);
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
