// Prayer tracker storage: which prayers were done each day + qada (missed) counters.
import { addDays } from "./hijri.js";

const KEY = "imon.track";
export const FARD = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
export const QAZA = [...FARD, "witr"];

let d = load();
function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "{}"); return { days: v.days || {}, qaza: v.qaza || {} }; }
  catch { return { days: {}, qaza: {} }; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {} }

export const keyOf = ({ y, m, d: dd }) => `${y}-${String(m).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
export const isDone = (day, p) => !!d.days[keyOf(day)]?.[p];
export const countDay = (day) => FARD.filter((p) => isDone(day, p)).length;

export function toggle(day, p) {
  const k = keyOf(day);
  const rec = (d.days[k] ||= {});
  if (rec[p]) delete rec[p]; else rec[p] = Date.now();
  if (!Object.keys(rec).length) delete d.days[k];
  save();
  return !!rec[p];
}

/** Consecutive fully-completed days ending today (or yesterday if today is not complete yet). */
export function streak(today) {
  let n = 0;
  let cur = countDay(today) === 5 ? today : addDays(today, -1);
  while (countDay(cur) === 5 && n < 3650) { n++; cur = addDays(cur, -1); }
  return n;
}

export const qaza = (p) => d.qaza[p] || 0;
export function setQaza(p, v) { d.qaza[p] = Math.max(0, Math.min(99999, Math.round(v) || 0)); save(); }
export const qazaTotal = () => QAZA.reduce((s, p) => s + qaza(p), 0);
