// Shared state, persistence and small helpers.
import { t, locale, getLang } from "./i18n.js";

const KEY = "imon.v1";
const DEFAULTS = {
  lang: null,
  method: "uzbekistan",
  asr: "hanafi",
  notify: false,
  pre: false,
  sound: true,
  loc: null, // {lat, lng, name, tz, source: "gps"|"city"|"default"}
  radius: 3000,
  adj: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
};
export const DEFAULT_LOC = { lat: 41.2995, lng: 69.2401, name: "Toshkent", tz: "Asia/Tashkent", source: "default" };

function load() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { ...DEFAULTS }; }
}
export const state = load();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }

const subs = {};
export function on(evt, fn) { (subs[evt] ||= []).push(fn); }
export function emit(evt, data) { (subs[evt] || []).forEach((fn) => { try { fn(data); } catch (e) { console.error(e); } }); }
export function set(patch, evt) { Object.assign(state, patch); save(); if (evt) emit(evt); }

export const loc = () => state.loc || DEFAULT_LOC;
export const prayerOpts = () => ({ method: state.method, asr: state.asr, adj: state.adj });

export async function shareText(title, text) {
  try {
    if (navigator.share) { await navigator.share({ title, text }); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); toast(t("copied")); } catch {}
}

// ---- DOM helpers ----
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

let toastTimer;
export function toast(msg, ms = 2600) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), ms);
}

// ---- Formatting ----
const fmtCache = new Map();
function dtf(opts) {
  const k = locale() + JSON.stringify(opts);
  if (!fmtCache.has(k)) {
    try { fmtCache.set(k, new Intl.DateTimeFormat(locale(), opts)); }
    catch { fmtCache.set(k, new Intl.DateTimeFormat("en-GB", opts)); }
  }
  return fmtCache.get(k);
}
export function fmtTime(date, tz = loc().tz) {
  if (!date || isNaN(date)) return "--:--";
  return dtf({ hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }).format(date);
}
// Uzbek (Latin) month/weekday names are missing from some browsers' Intl data, so compose them by hand.
const UZ_M = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const UZ_MS = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"];
const UZ_W = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
let uzIntl = null;
function uzOk() {
  if (uzIntl === null) {
    try { uzIntl = /noyabr/i.test(new Intl.DateTimeFormat("uz-Latn-UZ", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 10, 15)))); } catch { uzIntl = false; }
  }
  return uzIntl;
}
export function fmtDate(date, opts, tz = loc().tz) {
  if (getLang() === "uz" && !uzOk()) {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", weekday: "short" }).formatToParts(date).map((x) => [x.type, x.value]));
    const d = +p.day, m = +p.month - 1, y = p.year;
    const wd = UZ_W[new Date(Date.UTC(+y, m, d)).getUTCDay()];
    const mon = opts.month === "short" ? UZ_MS[m] : UZ_M[m];
    const out = [];
    if (opts.weekday) out.push(wd + ",");
    if (opts.day) out.push(String(d));
    if (opts.month) out.push(mon);
    if (opts.year) out.push(y);
    return out.join(" ");
  }
  return dtf({ ...opts, timeZone: tz }).format(date);
}
export function fmtDist(km) {
  if (km < 1) return `${Math.round(km * 1000 / 10) * 10} ${t("m")}`;
  if (km < 100) return `${km.toFixed(1)} ${t("km")}`;
  return `${Math.round(km).toLocaleString(locale())} ${t("km")}`;
}
export function fmtCountdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

// ---- Leaflet (loaded with `defer`) ----
export function whenLeaflet() {
  return new Promise((res, rej) => {
    if (window.L) return res(window.L);
    let n = 0;
    const iv = setInterval(() => {
      if (window.L) { clearInterval(iv); res(window.L); }
      else if (++n > 100) { clearInterval(iv); rej(new Error("Leaflet failed to load")); }
    }, 100);
  });
}
export function baseLayer(L) {
  // Standard OSM tiles; the dark look comes from a CSS filter on .dark-tiles.
  return L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, className: "dark-tiles",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  });
}
export const MOSQUE_SVG = '<svg viewBox="0 0 24 24"><path d="M2 21h20M4.5 21V9.5M4.5 9.5 4.5 6M19.5 21V9.5M19.5 9.5V6M7.5 21v-6a4.5 4.5 0 0 1 9 0v6M12 10.5V7.5M10.5 21v-2.5a1.5 1.5 0 0 1 3 0V21"/></svg>';
