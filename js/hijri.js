// Hijri (Umm al-Qura) dates via Intl, plus upcoming Islamic events.
let fmt;
try {
  fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
  if (!/\d/.test(fmt.format(new Date()))) throw 0;
} catch {
  fmt = new Intl.DateTimeFormat("en-u-ca-islamic", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
}

const cache = new Map();
/** Hijri date for a Gregorian calendar day {y,m,d}. */
export function toHijri({ y, m, d }) {
  const key = `${y}-${m}-${d}`;
  if (cache.has(key)) return cache.get(key);
  const parts = fmt.formatToParts(new Date(Date.UTC(y, m - 1, d, 12)));
  const get = (type) => parseInt(parts.find((p) => p.type === type)?.value, 10);
  const h = { y: get("year") || parseInt(parts.find((p) => p.type === "relatedYear")?.value, 10), m: get("month"), d: get("day") };
  cache.set(key, h);
  return h;
}

export const EVENTS = [
  { key: "ev_newyear", m: 1, d: 1 },
  { key: "ev_ashura", m: 1, d: 10 },
  { key: "ev_mawlid", m: 3, d: 12 },
  { key: "ev_miraj", m: 7, d: 27 },
  { key: "ev_barat", m: 8, d: 15 },
  { key: "ev_ramadan", m: 9, d: 1, big: true },
  { key: "ev_qadr", m: 9, d: 27 },
  { key: "ev_fitr", m: 10, d: 1, big: true },
  { key: "ev_arafah", m: 12, d: 9 },
  { key: "ev_adha", m: 12, d: 10, big: true },
];

export function eventFor(h) { return EVENTS.find((e) => e.m === h.m && e.d === h.d); }

const addDays = ({ y, m, d }, n) => {
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
};

/** Upcoming events within ~13 months, starting from `today` ({y,m,d}). */
export function upcomingEvents(today, limit = 6) {
  const out = [];
  for (let i = 0; i < 400 && out.length < limit; i++) {
    const g = addDays(today, i);
    const ev = eventFor(toHijri(g));
    if (ev) out.push({ ...ev, date: g, inDays: i });
  }
  return out;
}

export { addDays };
