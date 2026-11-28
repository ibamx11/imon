// Prayer time calculation on the client (standard astronomical formulas).
// All results are returned as absolute Date objects (UTC instants), so they can be
// formatted in any time zone.

const DEG = Math.PI / 180;
const sin = (d) => Math.sin(d * DEG);
const cos = (d) => Math.cos(d * DEG);
const tan = (d) => Math.tan(d * DEG);
const asin = (x) => Math.asin(x) / DEG;
const acos = (x) => Math.acos(x) / DEG;
const atan2 = (y, x) => Math.atan2(y, x) / DEG;
const acot = (x) => Math.atan(1 / x) / DEG;
const fix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
const fixAngle = (a) => fix(a, 360);
const fixHour = (a) => fix(a, 24);
const diff = (a, b) => fixHour(b - a);

// fajr / isha: sun angle below horizon (degrees) or "N min" after maghrib.
export const METHODS = {
  // Calibrated against the official Tashkent calendar (namozvaqti.uz, 3 months): max error ≤2–3 min.
  uzbekistan: { fajr: 15.5, isha: 15, asr: "hanafi", dhuhrMin: 5 },
  mwl: { fajr: 18, isha: 17, asr: "standard" },
  isna: { fajr: 15, isha: 15, asr: "standard" },
  egypt: { fajr: 19.5, isha: 17.5, asr: "standard" },
  makkah: { fajr: 18.5, isha: "90 min", asr: "standard" },
  karachi: { fajr: 18, isha: 18, asr: "hanafi" },
  russia: { fajr: 16, isha: 15, asr: "hanafi" },
  turkey: { fajr: 18, isha: 17, asr: "standard" },
  tehran: { fajr: 17.7, isha: 14, maghrib: 4.5, asr: "standard" },
};

export const PRAYERS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];

function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sin(g) + 0.02 * sin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = atan2(cos(e) * sin(L), cos(L)) / 15;
  return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - fixHour(RA) };
}

/**
 * @param {{y:number,m:number,d:number}} date local calendar date at the location
 * @param {number} lat
 * @param {number} lng
 * @param {{method?:string, asr?:"hanafi"|"standard"}} opts
 * @returns {Record<string, Date>}
 */
export function computeTimes(date, lat, lng, opts = {}) {
  const m = METHODS[opts.method] || METHODS.uzbekistan;
  const asrFactor = (opts.asr || m.asr) === "hanafi" ? 2 : 1;
  const jd = julian(date.y, date.m, date.d) - lng / (15 * 24);

  const midDay = (t) => fixHour(12 - sunPosition(jd + t).eqt);
  const angleTime = (angle, t, ccw) => {
    const { decl } = sunPosition(jd + t);
    const v = (-sin(angle) - sin(decl) * sin(lat)) / (cos(decl) * cos(lat));
    const T = acos(v) / 15; // NaN when the sun never reaches this angle
    return midDay(t) + (ccw ? -T : T);
  };
  const asrTime = (factor, t) => {
    const { decl } = sunPosition(jd + t);
    return angleTime(-acot(factor + tan(Math.abs(lat - decl))), t);
  };

  let tm = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, maghrib: 18, isha: 18 };
  for (let i = 0; i < 2; i++) {
    const p = Object.fromEntries(Object.entries(tm).map(([k, v]) => [k, v / 24]));
    tm = {
      fajr: angleTime(m.fajr, p.fajr, true),
      sunrise: angleTime(0.833, p.sunrise, true),
      dhuhr: midDay(p.dhuhr),
      asr: asrTime(asrFactor, p.asr),
      sunset: angleTime(0.833, p.sunset),
      maghrib: typeof m.maghrib === "number" ? angleTime(m.maghrib, p.maghrib) : angleTime(0.833, p.maghrib),
      isha: typeof m.isha === "number" ? angleTime(m.isha, p.isha) : 0,
    };
  }
  // Local solar time -> UTC hours
  for (const k in tm) tm[k] -= lng / 15;
  if (typeof m.isha === "string") tm.isha = tm.maghrib + parseFloat(m.isha) / 60;

  // High latitudes: angle-based fallback when the sun does not go deep enough.
  const night = diff(tm.sunset, tm.sunrise);
  const fajrPortion = (m.fajr / 60) * night;
  if (isNaN(tm.fajr) || diff(tm.fajr, tm.sunrise) > fajrPortion) tm.fajr = tm.sunrise - fajrPortion;
  if (typeof m.isha === "number") {
    const ishaPortion = (m.isha / 60) * night;
    if (isNaN(tm.isha) || diff(tm.sunset, tm.isha) > ishaPortion) tm.isha = tm.sunset + ishaPortion;
  }
  // Common precaution minutes (ehtiyot): dhuhr a little after zenith, maghrib after sunset.
  tm.dhuhr += (m.dhuhrMin ?? 3) / 60;
  if (typeof m.maghrib !== "number") tm.maghrib += 2 / 60;

  const base = Date.UTC(date.y, date.m - 1, date.d);
  const out = {};
  const adj = opts.adj || {};
  for (const k of [...PRAYERS, "sunset"]) out[k] = new Date(base + Math.round(tm[k] * 3600 + (adj[k] || 0) * 60) * 1000);
  return out;
}

/** Calendar date (y, m, d) of `now` in time zone `tz` (shifted by `addDays`). */
export function localDate(tz, addDays = 0, now = new Date()) {
  const t = new Date(now.getTime() + addDays * 86400000);
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(t);
  const get = (type) => +parts.find((p) => p.type === type).value;
  return { y: get("year"), m: get("month"), d: get("day") };
}

/** Prayer times for yesterday, today and tomorrow plus the current/next prayer. */
export function prayerState(loc, opts, now = new Date()) {
  const days = [-1, 0, 1].map((o) => computeTimes(localDate(loc.tz, o, now), loc.lat, loc.lng, opts));
  const seq = [];
  days.forEach((t, i) => ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"].forEach((k) => seq.push({ key: k, time: t[k], day: i - 1 })));
  let nextIdx = seq.findIndex((s) => s.time > now);
  // Sunrise ends fajr; it is shown but counted as a boundary, not a prayer to "wait" for.
  const next = seq[nextIdx];
  const prev = seq[nextIdx - 1];
  return { today: days[1], tomorrow: days[2], next, prev };
}

// ---- Qibla geometry ----
export const KAABA = { lat: 21.4225, lng: 39.8262 };

export function qiblaBearing(lat, lng) {
  const dL = (KAABA.lng - lng) * DEG;
  const p1 = lat * DEG, p2 = KAABA.lat * DEG;
  const y = Math.sin(dL);
  const x = Math.cos(p1) * Math.tan(p2) - Math.sin(p1) * Math.cos(dL);
  return fixAngle(Math.atan2(y, x) / DEG);
}

export function distanceKm(a, b) {
  const R = 6371.0088;
  const dLat = (b.lat - a.lat) * DEG, dLng = (b.lng - a.lng) * DEG;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * DEG) * Math.cos(b.lat * DEG) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Points along the great circle from a to b (for drawing the qibla line on a map). */
export function greatCircle(a, b, n = 96) {
  const toV = (p) => [Math.cos(p.lat * DEG) * Math.cos(p.lng * DEG), Math.cos(p.lat * DEG) * Math.sin(p.lng * DEG), Math.sin(p.lat * DEG)];
  const A = toV(a), B = toV(b);
  const dot = Math.min(1, Math.max(-1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
  const w = Math.acos(dot);
  if (w < 1e-9) return [[a.lat, a.lng], [b.lat, b.lng]];
  const pts = [];
  let prevLng = null;
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const s1 = Math.sin((1 - f) * w) / Math.sin(w), s2 = Math.sin(f * w) / Math.sin(w);
    const v = [s1 * A[0] + s2 * B[0], s1 * A[1] + s2 * B[1], s1 * A[2] + s2 * B[2]];
    const lat = Math.atan2(v[2], Math.hypot(v[0], v[1])) / DEG;
    let lng = Math.atan2(v[1], v[0]) / DEG;
    if (prevLng !== null) { while (lng - prevLng > 180) lng -= 360; while (lng - prevLng < -180) lng += 360; }
    prevLng = lng;
    pts.push([lat, lng]);
  }
  return pts;
}
