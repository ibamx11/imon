// "More" hub and its sub-pages: duas, monthly timetable, prayer tracker, zakat calculator.
import { t, getLang, locale, PRAYER_AR, HIJRI_MONTHS } from "./i18n.js";
import { computeTimes, localDate } from "./praytimes.js";
import { toHijri, addDays } from "./hijri.js";
import { DUAS } from "./duas.js";
import { state, loc, prayerOpts, $, esc, fmtTime, fmtDate, toast, shareText } from "./store.js";
import { FARD, QAZA, isDone, toggle, countDay, streak, qaza, setQaza, qazaTotal } from "./track.js";

const ICON = {
  names: '<path d="M12 2.5l2.4 3.8 4.4-1.1-1.1 4.4 3.8 2.4-3.8 2.4 1.1 4.4-4.4-1.1L12 21.5l-2.4-3.8-4.4 1.1 1.1-4.4L2.5 12l3.8-2.4-1.1-4.4 4.4 1.1z"/>',
  duas: '<path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12M7 11l-1-1.2a1.6 1.6 0 0 0-2.5 2l3 4.6A6 6 0 0 0 11.5 19H13a5 5 0 0 0 5-5v-4.5a1.5 1.5 0 0 0-2-1.4"/>',
  month: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>',
  tracker: '<path d="M9 11.5l2.2 2.2L16 9"/><rect x="3.5" y="3.5" width="17" height="17" rx="4"/>',
  zakat: '<circle cx="9" cy="9" r="5.5"/><path d="M14.6 9.6A5.5 5.5 0 1 1 9.6 14.6M9 6.5v5M7 8h3a1 1 0 0 1 0 2H8a1 1 0 0 0 0 2h3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
};
const ic = (k) => `<svg viewBox="0 0 24 24">${ICON[k]}</svg>`;

// ---------------- Hub ----------------
export function renderMore() {
  const today = localDate(loc().tz);
  const tiles = [
    ["#tracker", "tracker", "trackerTitle", t("todayDone", { n: countDay(today) }) + (streak(today) ? ` · 🔥 ${streak(today)} ${t("streak")}` : "")],
    ["#month", "month", "monthTitle", "monthSub"],
    ["#duas", "duas", "duasTitle", "duasSub"],
    ["#names", "names", "namesTitle", "namesSub"],
    ["#zakat", "zakat", "zakatTitle", "zakatSub"],
    ["settings", "settings", "settings", "settingsSub"],
    ["share", "share", "shareApp", "shareAppSub"],
  ];
  $("#moreGrid").innerHTML = tiles.map(([href, icon, title, sub], i) => {
    const subText = t(sub) === sub ? sub : t(sub);
    const inner = `<span class="tile-ico">${ic(icon)}</span><span class="tile-body"><b>${esc(t(title))}</b><small>${esc(subText)}</small></span><svg class="tile-arrow" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>`;
    return href.startsWith("#")
      ? `<a class="tile" href="${href}" style="animation-delay:${i * 0.04}s">${inner}</a>`
      : `<button type="button" class="tile" data-act="${href}" style="animation-delay:${i * 0.04}s">${inner}</button>`;
  }).join("");
}

// ---------------- Tracker ----------------
export function renderTracker() {
  const today = localDate(loc().tz);
  const s = streak(today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const total = days.reduce((a, d) => a + countDay(d), 0);
  $("#trkStreak").textContent = s;
  $("#trkWeek").textContent = `${Math.round((total / 35) * 100)}%`;
  $("#trkToday").textContent = `${countDay(today)}/5`;
  $("#trkGrid").innerHTML =
    `<div></div>${FARD.map((p) => `<div class="th">${esc(t(p))}</div>`).join("")}` +
    days.map((d) => {
      const date = new Date(Date.UTC(d.y, d.m - 1, d.d, 12));
      const isToday = d.d === today.d && d.m === today.m;
      return `<div class="td-day${isToday ? " today" : ""}"><b>${d.d}</b><small>${esc(fmtDate(date, { weekday: "short" }, "UTC").replace(",", ""))}</small></div>` +
        FARD.map((p) => `<button type="button" class="dot${isDone(d, p) ? " on" : ""}" data-day="${d.y}-${d.m}-${d.d}" data-p="${p}" aria-label="${esc(t(p))} ${d.d}" aria-pressed="${isDone(d, p)}"></button>`).join("");
    }).join("");
  $("#qazaList").innerHTML = QAZA.map((p) => `
    <div class="qz-row"><span class="qz-name"><b>${esc(p === "witr" ? t("witr") : t(p))}</b>${p !== "witr" ? `<small dir="rtl">${PRAYER_AR[p]}</small>` : ""}</span>
      <div class="stepper"><button type="button" data-q="${p}" data-d="-1" aria-label="−1">−</button><input type="number" inputmode="numeric" min="0" value="${qaza(p)}" data-qi="${p}" aria-label="${esc(t(p))}"><button type="button" data-q="${p}" data-d="1" aria-label="+1">+</button></div>
    </div>`).join("");
  $("#qazaTotal").textContent = qazaTotal();
}
function initTracker() {
  $("#trkGrid").addEventListener("click", (e) => {
    const b = e.target.closest(".dot");
    if (!b) return;
    const [y, m, d] = b.dataset.day.split("-").map(Number);
    toggle({ y, m, d }, b.dataset.p);
    if (navigator.vibrate) navigator.vibrate(10);
    renderTracker();
  });
  $("#qazaList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]");
    if (!b) return;
    setQaza(b.dataset.q, qaza(b.dataset.q) + +b.dataset.d);
    renderTracker();
  });
  $("#qazaList").addEventListener("change", (e) => {
    const i = e.target.closest("[data-qi]");
    if (i) { setQaza(i.dataset.qi, +i.value); renderTracker(); }
  });
}

// ---------------- Monthly timetable ----------------
let mon = null;
export function renderMonth() {
  const L = loc();
  const today = localDate(L.tz);
  if (!mon) mon = { y: today.y, m: today.m };
  const { y, m } = mon;
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const first = new Date(Date.UTC(y, m - 1, 1, 12));
  $("#monTitle").textContent = fmtDate(first, { month: "long", year: "numeric" }, "UTC");
  $("#monSub").textContent = `${L.name} · ${t("m_" + state.method).split(" (")[0]}`;
  const K = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  const mn = HIJRI_MONTHS[getLang()];
  let rows = "";
  for (let d = 1; d <= n; d++) {
    const g = { y, m, d };
    const tm = computeTimes(g, L.lat, L.lng, prayerOpts());
    const h = toHijri(g);
    const date = new Date(Date.UTC(y, m - 1, d, 12));
    const fri = date.getUTCDay() === 5;
    const isToday = y === today.y && m === today.m && d === today.d;
    rows += `<tr class="${isToday ? "today" : ""}${fri ? " fri" : ""}${h.m === 9 ? " ram" : ""}">
      <td class="c-day"><b>${d}</b> <small>${esc(fmtDate(date, { weekday: "short" }, "UTC").replace(",", ""))}</small></td>
      <td class="c-h">${h.d}${h.d === 1 ? " " + esc(mn[h.m - 1].slice(0, 3)) + "." : ""}</td>
      ${K.map((k) => `<td class="${k === "sunrise" ? "c-sun" : ""}">${fmtTime(tm[k], L.tz)}</td>`).join("")}
    </tr>`;
  }
  $("#monTable").innerHTML = `<thead><tr><th>${esc(t("colDay"))}</th><th>${esc(t("colHijri"))}</th>${K.map((k) => `<th>${esc(t(k))}</th>`).join("")}</tr></thead><tbody>${rows}</tbody>`;
  setTimeout(() => $("#monTable tr.today")?.scrollIntoView({ block: "center", behavior: "smooth" }), 250);
}
function initMonth() {
  $("#monPrev").onclick = () => { mon.m--; if (mon.m < 1) { mon.m = 12; mon.y--; } renderMonth(); };
  $("#monNext").onclick = () => { mon.m++; if (mon.m > 12) { mon.m = 1; mon.y++; } renderMonth(); };
  $("#monPrint").onclick = () => window.print();
}

// ---------------- Duas ----------------
let duaCat = "all";
export function renderDuas() {
  const l = getLang();
  $("#duaChips").innerHTML = ["all", "daily", "prayer", "quran"].map((c) => `<button type="button" class="chip${c === duaCat ? " active" : ""}" data-c="${c}">${esc(t("cat_" + c))}</button>`).join("");
  $("#duaList").innerHTML = DUAS.filter((d) => duaCat === "all" || d.cat === duaCat).map((d, i) => `
    <article class="card dua" style="animation-delay:${Math.min(i, 8) * 0.04}s">
      <div class="dua-head"><h3>${esc(d.title[l])}</h3><button type="button" class="icon-btn sm" data-copy="${d.id}" title="${esc(t("copy"))}" aria-label="${esc(t("copy"))}"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button></div>
      <p class="dua-ar" dir="rtl" lang="ar">${d.ar}</p>
      <p class="dua-tr">${esc(d.tr)}</p>
      <p class="dua-mean">${esc(d.mean[l])}</p>
      <small class="dua-src">${esc(t("source"))}: ${esc(d.src)}</small>
    </article>`).join("");
}
function initDuas() {
  $("#duaChips").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) { duaCat = b.dataset.c; renderDuas(); } });
  $("#duaList").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-copy]");
    if (!b) return;
    const d = DUAS.find((x) => x.id === b.dataset.copy);
    const l = getLang();
    try { await navigator.clipboard.writeText(`${d.title[l]}\n\n${d.ar}\n\n${d.tr}\n\n${d.mean[l]}\n(${d.src})`); toast(t("copied")); } catch {}
  });
}

// ---------------- Zakat ----------------
const ZKEY = "imon.zakat";
const ZF = ["cash", "gold", "silver", "goods", "recv", "debts", "goldPrice", "silverPrice"];
let z = (() => { try { return { cur: "UZS", nisab: "silver", ...JSON.parse(localStorage.getItem(ZKEY) || "{}") }; } catch { return { cur: "UZS", nisab: "silver" }; } })();
const num = (v) => { const n = parseFloat(String(v ?? "").replace(/\s/g, "").replace(",", ".")); return isFinite(n) && n > 0 ? n : 0; };
const money = (v) => `${new Intl.NumberFormat(locale(), { maximumFractionDigits: z.cur === "UZS" ? 0 : 2 }).format(v)} ${z.cur}`;

export function renderZakat() {
  const form = $("#zakatForm");
  if (!form.dataset.built) {
    form.dataset.built = "1";
    const field = (k, unit) => `<label class="zf"><span data-i18n="z_${k}">${esc(t("z_" + k))}</span><span class="zin"><input type="text" inputmode="decimal" data-z="${k}" value="${esc(z[k] ?? "")}" placeholder="0"><em>${unit}</em></span></label>`;
    form.innerHTML = `
      <div class="z-row2">
        <label class="zf"><span data-i18n="z_currency">${esc(t("z_currency"))}</span><select data-z="cur">${["UZS", "USD", "RUB", "EUR", "KZT", "TRY"].map((c) => `<option${c === z.cur ? " selected" : ""}>${c}</option>`).join("")}</select></label>
        <label class="zf"><span data-i18n="z_nisab">${esc(t("z_nisab"))}</span><select data-z="nisab"><option value="silver" data-i18n="z_nisabSilver"></option><option value="gold" data-i18n="z_nisabGold"></option></select></label>
      </div>
      <div class="z-row2">${field("goldPrice", "<i class=cur></i>")}${field("silverPrice", "<i class=cur></i>")}</div>
      ${field("cash", "<i class=cur></i>")}
      <div class="z-row2">${field("gold", "g")}${field("silver", "g")}</div>
      ${field("goods", "<i class=cur></i>")}${field("recv", "<i class=cur></i>")}${field("debts", "<i class=cur></i>")}`;
    form.addEventListener("input", (e) => {
      const el = e.target.closest("[data-z]");
      if (!el) return;
      z[el.dataset.z] = el.value;
      try { localStorage.setItem(ZKEY, JSON.stringify(z)); } catch {}
      calcZakat();
    });
  }
  form.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  form.querySelector('[data-z="nisab"]').value = z.nisab;
  calcZakat();
}
function calcZakat() {
  form$(".cur").forEach((el) => { el.textContent = z.cur; });
  const gp = num(z.goldPrice), sp = num(z.silverPrice);
  const wealth = num(z.cash) + num(z.gold) * gp + num(z.silver) * sp + num(z.goods) + num(z.recv) - num(z.debts);
  const nisab = z.nisab === "gold" ? 85 * gp : 595 * sp;
  const out = $("#zakatResult");
  if (!nisab) { out.innerHTML = `<p class="muted">${esc(t("z_" + (z.nisab === "gold" ? "goldPrice" : "silverPrice")))} → ?</p>`; return; }
  const due = wealth >= nisab ? wealth * 0.025 : 0;
  out.innerHTML = `
    <div class="z-line"><span>${esc(t("z_total"))}</span><b>${money(Math.max(0, wealth))}</b></div>
    <div class="z-line"><span>${esc(t("z_nisabVal"))}</span><b>${money(nisab)}</b></div>
    <div class="z-due${due ? "" : " none"}"><span>${esc(t("z_due"))}</span><b>${due ? money(due) : "0"}</b>${due ? "" : `<small>${esc(t("z_below"))}</small>`}</div>`;
}
const form$ = (s) => [...document.querySelectorAll("#zakatForm " + s)];

// ---------------- Share ----------------
export function shareToday() {
  const L = loc();
  const T = computeTimes(localDate(L.tz), L.lat, L.lng, prayerOpts());
  const h = toHijri(localDate(L.tz));
  const lines = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"].map((k) => `${t(k)} — ${fmtTime(T[k], L.tz)}`);
  shareText(t("shareTitle"), `🕌 ${L.name} · ${fmtDate(new Date(), { day: "numeric", month: "long" })} · ${h.d} ${HIJRI_MONTHS[getLang()][h.m - 1]} ${h.y}\n\n${lines.join("\n")}\n\n${location.origin}`);
}

export function initMore(openSettings) {
  initTracker(); initMonth(); initDuas();
  $("#moreGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "settings") openSettings();
    if (b.dataset.act === "share") shareText("Imon", `${t("appTagline")} — ${location.origin}`);
  });
}
