/**
 * Where the nine grahas are right now, in the sidereal zodiac (Lahiri).
 *
 * Low-precision orbital elements (Paul Schlyter's published method, with the
 * main Moon, Jupiter and Saturn terms). Good to a fraction of a degree, which
 * is plenty to draw the sky. It is for the home page picture only: charts,
 * Panchang and reports always come from the API.
 */

export type GrahaKey = 'sun' | 'moon' | 'mars' | 'mercury' | 'jupiter' | 'venus' | 'saturn' | 'rahu' | 'ketu';

export interface GrahaPosition {
  key: GrahaKey;
  /** Sidereal ecliptic longitude, 0–360 from the start of Mesha (Aries). */
  longitude: number;
}

export interface Sky {
  grahas: GrahaPosition[];
  /** Moon minus Sun, 0–360: 0 is new moon, 180 is full moon. */
  elongation: number;
}

const RAD = Math.PI / 180;
const norm = (d: number) => ((d % 360) + 360) % 360;
const sin = (d: number) => Math.sin(d * RAD);
const cos = (d: number) => Math.cos(d * RAD);
const atan2 = (y: number, x: number) => Math.atan2(y, x) / RAD;

/** Eccentric anomaly in degrees. */
function eccentric(M: number, e: number) {
  let E = M + (e / RAD) * sin(M) * (1 + e * cos(M));
  for (let i = 0; i < 6; i++) E -= (E - (e / RAD) * sin(E) - M) / (1 - e * cos(E));
  return E;
}

/** [N, i, w, a, e, M] at the epoch and their change per day. */
type Elements = [number, number][];
const ORBITS: Record<'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn', Elements> = {
  mercury: [[48.3313, 3.24587e-5], [7.0047, 5e-8], [29.1241, 1.01444e-5], [0.387098, 0], [0.205635, 5.59e-10], [168.6562, 4.0923344368]],
  venus: [[76.6799, 2.4659e-5], [3.3946, 2.75e-8], [54.891, 1.38374e-5], [0.72333, 0], [0.006773, -1.302e-9], [48.0052, 1.6021302244]],
  mars: [[49.5574, 2.11081e-5], [1.8497, -1.78e-8], [286.5016, 2.92961e-5], [1.523688, 0], [0.093405, 2.516e-9], [18.6021, 0.5240207766]],
  jupiter: [[100.4542, 2.76854e-5], [1.303, -1.557e-7], [273.8777, 1.64505e-5], [5.20256, 0], [0.048498, 4.469e-9], [19.895, 0.0830853001]],
  saturn: [[113.6634, 2.3898e-5], [2.4886, -1.081e-7], [339.3939, 2.97661e-5], [9.55475, 0], [0.055546, -9.499e-9], [316.967, 0.0334442282]],
};

/** Position in the orbit's plane turned into ecliptic x, y, z. */
function toEcliptic(N: number, i: number, w: number, a: number, e: number, M: number) {
  const E = eccentric(norm(M), e);
  const xv = a * (cos(E) - e);
  const yv = a * Math.sqrt(1 - e * e) * sin(E);
  const r = Math.hypot(xv, yv);
  const l = atan2(yv, xv) + w;
  return {
    x: r * (cos(N) * cos(l) - sin(N) * sin(l) * cos(i)),
    y: r * (sin(N) * cos(l) + cos(N) * sin(l) * cos(i)),
  };
}

export function skyAt(date: Date): Sky {
  // Days since 1999-12-31 00:00 UT.
  const d = date.getTime() / 86_400_000 - 10_956;

  const ws = 282.9404 + 4.70935e-5 * d;
  const Ms = norm(356.047 + 0.9856002585 * d);
  const sunXY = toEcliptic(0, 0, ws, 1, 0.016709 - 1.151e-9 * d, Ms);
  const sun = norm(atan2(sunXY.y, sunXY.x));

  const node = norm(125.1228 - 0.0529538083 * d);
  const wm = 318.0634 + 0.1643573223 * d;
  const Mm = norm(115.3654 + 13.0649929509 * d);
  const moonXY = toEcliptic(node, 5.1454, wm, 60.2666, 0.0549, Mm);
  const Lm = node + wm + Mm;
  const D = Lm - (ws + Ms);
  const F = Lm - node;
  const moon = norm(
    atan2(moonXY.y, moonXY.x) -
      1.274 * sin(Mm - 2 * D) +
      0.658 * sin(2 * D) -
      0.186 * sin(Ms) -
      0.059 * sin(2 * Mm - 2 * D) -
      0.057 * sin(Mm - 2 * D + Ms) +
      0.053 * sin(Mm + 2 * D) +
      0.046 * sin(2 * D - Ms) +
      0.041 * sin(Mm - Ms) -
      0.035 * sin(D) -
      0.031 * sin(Mm + Ms) -
      0.015 * sin(2 * F - 2 * D) +
      0.011 * sin(Mm - 4 * D),
  );

  const planet = (key: keyof typeof ORBITS) => {
    const [N, i, w, a, e, M] = ORBITS[key].map(([at, perDay]) => at + perDay * d);
    const p = toEcliptic(N, i, w, a, e, M);
    let lon = atan2(p.y + sunXY.y, p.x + sunXY.x);
    const Mj = 19.895 + 0.0830853001 * d;
    const Mt = 316.967 + 0.0334442282 * d;
    if (key === 'jupiter') lon += -0.332 * sin(2 * Mj - 5 * Mt - 67.6) - 0.056 * sin(2 * Mj - 2 * Mt + 21);
    if (key === 'saturn') lon += 0.812 * sin(2 * Mj - 5 * Mt - 67.6) - 0.229 * cos(2 * Mj - 4 * Mt - 2);
    return norm(lon);
  };

  const ayanamsa = 23.853 + (50.29 / 3600 / 365.25) * d;
  const at = (key: GrahaKey, tropical: number): GrahaPosition => ({ key, longitude: norm(tropical - ayanamsa) });

  return {
    grahas: [
      at('sun', sun),
      at('moon', moon),
      at('mars', planet('mars')),
      at('mercury', planet('mercury')),
      at('jupiter', planet('jupiter')),
      at('venus', planet('venus')),
      at('saturn', planet('saturn')),
      at('rahu', node),
      at('ketu', node + 180),
    ],
    elongation: norm(moon - sun),
  };
}

/** The lit part of the Moon. `elongation` is Moon minus Sun in degrees. */
export function moonPath(elongation: number, r: number) {
  const waxing = elongation < 180;
  const e = waxing ? elongation : 360 - elongation;
  const rx = Math.abs(Math.cos((e * Math.PI) / 180)) * r;
  const d = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${e < 90 ? 0 : 1} 0 ${-r}Z`;
  return { d, flip: !waxing };
}
