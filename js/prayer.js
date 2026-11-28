// Prayer page: countdown ring, sun path, times list, Ramadan card, events, Hijri calendar.
import { t, getLang, PRAYER_AR, HIJRI_MONTHS, HIJRI_MONTHS_AR } from "./i18n.js";
import { prayerState, localDate } from "./praytimes.js";
import { toHijri, upcomingEvents, eventFor, addDays } from "./hijri.js";
import { state, loc, prayerOpts, $, esc, fmtTime, fmtDate, fmtCountdown, toast } from "./store.js";
import { isDone, toggle, countDay, streak } from "./track.js";

const ICONS = {
  fajr: '<path d="M3 18h18M6.5 14.5a5.5 5.5 0 0 1 11 0M12 4.5v3M5.3 8.3l1.6 1.6M18.7 8.3l-1.6 1.6M7 21.5h10"/>',
  sunrise: '<path d="M3 19h18M7 15a5 5 0 0 1 10 0M12 3.5v5M9.5 6 12 3.5 14.5 6"/>',
  dhuhr: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  asr: '<circle cx="9" cy="9" r="3.5"/><path d="M9 2.5V4M2.5 9H4M4.4 4.4l1 1M13.6 4.4l-1 1M3 20.5h18M11 20.5l7-7"/>',
  maghrib: '<path d="M3 19h18M7 15a5 5 0 0 1 10 0M12 3.5v5M9.5 6 12 8.5 14.5 6"/>',
  isha: '<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.3 6.3 0 0 0 10 10z"/><path d="M17 4.5l.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.2.7.2-1.4-1-1 1.4-.2z"/>',
};
const LANTERN = `<svg class="rm-lantern" viewBox="0 0 46 58" aria-hidden="true"><path d="M23 0v6" stroke="#e8c675" stroke-width="2"/><path d="M16 6h14l3 6H13z" fill="#c8953a"/><path d="M13 12h20l4 22-4 14H13L9 34z" fill="rgba(246,217,139,.16)" stroke="#e8c675" stroke-width="2"/><path d="M23 12v36M13 34h24" stroke="rgba(232,198,117,.35)"/><ellipse cx="23" cy="31" rx="5" ry="8" fill="#ffd36b"><animate attributeName="opacity" values=".95;.45;.95" dur="2.2s" repeatCount="indefinite"/></ellipse><path d="M13 48h20l-3 6H16z" fill="#c8953a"/></svg>`;

const ORDER = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
let cal = null; // {y, m}
let lastDayKey = "";
let ps = null;

const isFriday = (d) => new Date(Date.UTC(d.y, d.m - 1, d.d)).getUTCDay() === 5;
const pname = (key, day) => (key === "dhuhr" && day && isFriday(day) ? t("jumua") : t(key));
const hijriStr = (h, l = getLang()) => `${h.d} ${HIJRI_MONTHS[l][h.m - 1]} ${h.y}`;

export function current() { return ps; }

export function renderPrayer(force = false) {
  const L = loc();
  const now = new Date();
  ps = prayerState(L, prayerOpts(), now);
  const today = localDate(L.tz, 0, now);
  const dayKey = `${today.y}-${today.m}-${today.d}|${state.method}|${state.asr}|${JSON.stringify(state.adj)}|${getLang()}|${L.lat},${L.lng}`;
  if (force || dayKey !== lastDayKey) {
    lastDayKey = dayKey;
    renderStatic(today);
  }
  tick(now);
}

function renderStatic(today) {
  const L = loc();
  const h = toHijri(today);
  $("#gDate").textContent = fmtDate(new Date(), { weekday: "long", day: "numeric", month: "long" });
  $("#hDate").textContent = hijriStr(h);
  $("#hDateAr").textContent = `${h.d} ${HIJRI_MONTHS_AR[h.m - 1]} ${h.y} هـ`;
  $("#methodLine").textContent = `${t("m_" + state.method)} · ${t("asr")}: ${state.asr === "hanafi" ? t("hanafi").split(" (")[0] : t("standard").split(" (")[0]}`;

  // Times list
  const list = $("#timesList");
  list.innerHTML = ORDER.map((k) => `
    <li data-key="${k}" class="${k === "sunrise" ? "sun-row" : ""}" data-now="${esc(t("now"))}">
      <span class="ico"><svg viewBox="0 0 24 24">${ICONS[k]}</svg></span>
      <span class="nm"><b>${esc(pname(k, today))}</b><small dir="rtl">${PRAYER_AR[k]}</small></span>
      <span class="tm">${fmtTime(ps.today[k], L.tz)}</span>
      ${k === "sunrise" ? "<span></span>" : `<button type="button" class="chk${isDone(today, k) ? " on" : ""}" data-chk="${k}" aria-pressed="${isDone(today, k)}" title="${esc(t("markPrayed"))}" aria-label="${esc(t("markPrayed"))}: ${esc(pname(k, today))}"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg></button>`}
    </li>`).join("");
  curToday = today;
  renderProgress();

  renderSunArc();
  renderRamadan(today, h);
  renderEvents(today);
  if (!cal) cal = { y: today.y, m: today.m };
  renderCalendar(today);
}

let curToday = null;
function renderProgress() {
  if (!curToday) return;
  const n = countDay(curToday), s = streak(curToday);
  $("#todayPill").textContent = n === 5 ? `✓ 5/5${s > 1 ? " · 🔥" + s : ""}` : t("todayDone", { n });
  $("#todayPill").classList.toggle("done", n === 5);
}

export function tick(now = new Date()) {
  if (!ps) return;
  if (now >= ps.next.time) return renderPrayer(); // a boundary passed: recompute
  const L = loc();
  const { next, prev } = ps;
  const span = next.time - prev.time;
  const left = next.time - now;
  document.title = `${t(next.key)} −${fmtCountdown(left).replace(/^00:/, "")} · Imon`;
  const prog = Math.min(1, Math.max(0, 1 - left / span));
  const nextDay = localDate(L.tz, next.day);
  $("#nextName").textContent = pname(next.key, nextDay);
  $("#nextAr").textContent = PRAYER_AR[next.key];
  $("#countdown").textContent = fmtCountdown(left);
  $("#nextTime").textContent = `${next.day > 0 ? t("tomorrow") + " · " : ""}${fmtTime(next.time, L.tz)}`;
  $("#ringFg").style.strokeDashoffset = String(1000 - prog * 1000);
  $("#ringDot").style.transform = `rotate(${prog * 360}deg)`;

  // Highlight rows: current = last passed (sunrise counts as "no prayer" window)
  const cur = prev.day === 0 || prev.day === -1 ? prev.key : null;
  document.querySelectorAll("#timesList li").forEach((li) => {
    const k = li.dataset.key;
    const tm = ps.today[k];
    li.classList.toggle("past", tm <= now && !(k === cur && prev.day === 0));
    li.classList.toggle("current", k === cur && cur !== "sunrise" && prev.day === 0);
    li.classList.toggle("next", k === next.key && next.day === 0);
    const chk = li.querySelector(".chk");
    if (chk) chk.disabled = tm > now && !chk.classList.contains("on"); // can't mark a prayer whose time hasn't come
  });
  // Iftar countdown inside Ramadan card
  const ic = $("#iftarCountdown");
  if (ic) {
    const left2 = ps.today.maghrib - now;
    ic.textContent = left2 > 0 ? fmtCountdown(left2) : "✓";
  }
  moveSun(now);
}

// ---- Sun path ----
let arcGeom = null;
function renderSunArc() {
  const T = ps.today;
  const W = 360, X0 = 26, X1 = 334, HZ = 76, H = 56;
  const t0 = T.fajr.getTime(), t1 = T.isha.getTime();
  const sr = T.sunrise.getTime(), ss = T.sunset.getTime();
  const x = (ms) => X0 + ((ms - t0) / (t1 - t0)) * (X1 - X0);
  const y = (ms) => HZ - H * Math.sin(Math.PI * (ms - sr) / (ss - sr));
  arcGeom = { x, y, t0, t1, sr, ss, HZ };
  let d = "";
  for (let i = 0; i <= 80; i++) { const ms = t0 + ((t1 - t0) * i) / 80; d += `${i ? "L" : "M"}${x(ms).toFixed(1)} ${y(ms).toFixed(1)}`; }
  const fillD = (() => { let f = ""; for (let i = 0; i <= 60; i++) { const ms = sr + ((ss - sr) * i) / 60; f += `${i ? "L" : "M"}${x(ms).toFixed(1)} ${y(ms).toFixed(1)}`; } return f + "Z"; })();
  const marks = ORDER.map((k, i) => {
    const ms = T[k].getTime();
    const ly = i % 2 ? 117 : 102; // alternate rows so close labels don't overlap
    return `<circle class="mark" data-k="${k}" cx="${x(ms).toFixed(1)}" cy="${y(ms).toFixed(1)}" r="4.5"/><text class="lbl" x="${x(ms).toFixed(1)}" y="${ly}">${esc(t(k))}</text>`;
  }).join("");
  $("#sunArc").innerHTML = `
    <defs>
      <linearGradient id="arcGrad" x1="0" x2="1"><stop offset="0" stop-color="#4b6cb7"/><stop offset=".25" stop-color="#f6d98b"/><stop offset=".75" stop-color="#f6a35b"/><stop offset="1" stop-color="#5b4bb7"/></linearGradient>
      <linearGradient id="arcFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(246,217,139,.25)"/><stop offset="1" stop-color="rgba(246,217,139,0)"/></linearGradient>
    </defs>
    <path class="arc-fill" d="${fillD}"/>
    <line class="horizon" x1="0" x2="${W}" y1="${HZ}" y2="${HZ}"/>
    <path class="arc" d="${d}"/>
    ${marks}
    <circle id="sunDot" class="sun" r="8" cx="-20" cy="-20"/>`;
}
function moveSun(now) {
  if (!arcGeom) return;
  const { x, y, t0, t1, sr, ss } = arcGeom;
  const ms = Math.min(t1, Math.max(t0, now.getTime()));
  const dot = document.getElementById("sunDot");
  if (!dot) return;
  dot.setAttribute("cx", x(ms).toFixed(1));
  dot.setAttribute("cy", y(ms).toFixed(1));
  dot.setAttribute("class", now.getTime() > sr && now.getTime() < ss ? "sun" : "moon");
  document.querySelectorAll("#sunArc .mark").forEach((m) => m.classList.toggle("done", ps.today[m.dataset.k] <= now));
}

// ---- Ramadan ----
function renderRamadan(today, h) {
  const L = loc();
  const el = $("#ramadanCard");
  const T = ps.today;
  if (h.m === 9) {
    el.innerHTML = `
      <div class="rm-top">${LANTERN}<div><div class="rm-title">${esc(t("ramadan"))} ${h.y}</div><div class="rm-big">${esc(t("ramadanDay", { n: h.d }))}</div><div class="rm-sub">${esc(t("untilIftar"))}: <b id="iftarCountdown"></b></div></div></div>
      <div class="rm-pair"><div><small>${esc(t("suhoor"))}</small><b>${fmtTime(T.fajr, L.tz)}</b></div><div><small>${esc(t("iftar"))}</small><b>${fmtTime(T.maghrib, L.tz)}</b></div></div>`;
    return;
  }
  const ev = upcomingEvents(today, 12).find((e) => e.key === "ev_ramadan");
  const days = ev ? ev.inDays : null;
  const dateStr = ev ? fmtDate(new Date(Date.UTC(ev.date.y, ev.date.m - 1, ev.date.d, 12)), { day: "numeric", month: "long", year: "numeric" }, "UTC") : "";
  el.innerHTML = `
    <div class="rm-top">${LANTERN}<div><div class="rm-title">${esc(t("ramadanIn"))}</div><div class="rm-big">${days ?? "—"} <small style="font-size:.9rem;font-weight:700">${esc(t("daysLeft"))}</small></div><div class="rm-sub">${esc(dateStr)} · 1 ${esc(HIJRI_MONTHS[getLang()][8])} ${ev ? toHijri(ev.date).y : ""}</div></div></div>
    <div class="rm-pair"><div><small>${esc(t("suhoor"))} · ${esc(t("today"))}</small><b>${fmtTime(T.fajr, L.tz)}</b></div><div><small>${esc(t("iftar"))} · ${esc(t("today"))}</small><b>${fmtTime(T.maghrib, L.tz)}</b></div></div>`;
}

// ---- Events ----
function renderEvents(today) {
  const evs = upcomingEvents(today, 6);
  $("#eventsList").innerHTML = evs.map((e) => {
    const g = new Date(Date.UTC(e.date.y, e.date.m - 1, e.date.d, 12));
    const h = toHijri(e.date);
    return `<li class="${e.big ? "big" : ""}">
      <div class="ev-date"><b>${e.date.d}</b><small>${esc(fmtDate(g, { month: "short" }, "UTC").replace(".", ""))}</small></div>
      <div class="ev-body"><b>${esc(t(e.key))}</b><small>${esc(hijriStr(h))}</small></div>
      <span class="ev-in">${e.inDays === 0 ? esc(t("today")) : esc(t("inDays", { n: e.inDays }))}</span>
    </li>`;
  }).join("");
}

// ---- Calendar ----
function renderCalendar(today) {
  const { y, m } = cal;
  const first = new Date(Date.UTC(y, m - 1, 1, 12));
  const daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  $("#calTitle").textContent = fmtDate(first, { month: "long", year: "numeric" }, "UTC");
  const hFirst = toHijri({ y, m, d: 1 }), hLast = toHijri({ y, m, d: daysIn });
  const mn = HIJRI_MONTHS[getLang()];
  $("#calSub").textContent = hFirst.m === hLast.m ? `${mn[hFirst.m - 1]} ${hFirst.y}` : `${mn[hFirst.m - 1]} – ${mn[hLast.m - 1]} ${hLast.y}`;
  let html = t("weekdays").map((w) => `<div class="wd">${w}</div>`).join("");
  for (let i = 0; i < lead; i++) html += "<div></div>";
  for (let d = 1; d <= daysIn; d++) {
    const g = { y, m, d };
    const h = toHijri(g);
    const ev = eventFor(h);
    const cls = ["day"];
    if (y === today.y && m === today.m && d === today.d) cls.push("today");
    if (isFriday(g)) cls.push("fri");
    if (ev) cls.push("ev", ev.big ? "big" : "");
    if (h.m === 9) cls.push("ramadan");
    if (h.d === 1) cls.push("hm1");
    const hLabel = h.d === 1 ? `1 ${mn[h.m - 1].slice(0, 3)}.` : h.d;
    html += `<button type="button" class="${cls.join(" ")}" data-d="${d}"><b>${d}</b><small>${esc(hLabel)}</small></button>`;
  }
  const grid = $("#calGrid");
  grid.innerHTML = html;
  grid.onclick = (e) => {
    const b = e.target.closest(".day");
    if (!b) return;
    const g = { y, m, d: +b.dataset.d };
    const h = toHijri(g);
    const ev = eventFor(h);
    toast(`${hijriStr(h)}${ev ? " — " + t(ev.key) : ""}`);
  };
}

export function initPrayer(onShare) {
  $("#timesList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-chk]");
    if (!b || !curToday) return;
    const on = toggle(curToday, b.dataset.chk);
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
    if (navigator.vibrate) navigator.vibrate(on ? 15 : 8);
    renderProgress();
    if (on && countDay(curToday) === 5) toast(t("allDone"));
  });
  $("#shareTimes").onclick = onShare;
  $("#calPrev").onclick = () => { cal.m--; if (cal.m < 1) { cal.m = 12; cal.y--; } renderCalendar(localDate(loc().tz)); };
  $("#calNext").onclick = () => { cal.m++; if (cal.m > 12) { cal.m = 1; cal.y++; } renderCalendar(localDate(loc().tz)); };
}

export { addDays };
