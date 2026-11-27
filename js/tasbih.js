// Tasbih counter with presets, targets, after-prayer 33·33·34 sequence, vibration and daily total.
import { t, getLang } from "./i18n.js";
import { DHIKR } from "./data.js";
import { $, esc } from "./store.js";

const KEY = "imon.tasbih";
const SEQ = [["subhan", 33], ["hamd", 33], ["akbar", 34]];
const today = () => new Date().toISOString().slice(0, 10);
let s = load();

function load() {
  const d = { dhikr: "seq", target: 33, count: 0, round: 0, seqStep: 0, total: 0, day: today(), vibe: true };
  try { return { ...d, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return d; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }

const curDhikr = () => DHIKR.find((x) => x.id === (s.dhikr === "seq" ? SEQ[s.seqStep][0] : s.dhikr)) || DHIKR[0];
const curTarget = () => (s.dhikr === "seq" ? SEQ[s.seqStep][1] : s.target);

function buildBeads() {
  const g = $("#tBeads");
  if (g.childElementCount) return;
  let h = "";
  for (let i = 0; i < 33; i++) {
    const a = (i / 33) * Math.PI * 2;
    h += `<circle cx="${130 + 100 * Math.cos(a)}" cy="${130 + 100 * Math.sin(a)}" r="3.2"/>`;
  }
  g.innerHTML = h;
}

function renderText(animate) {
  const d = curDhikr();
  const l = getLang();
  ["dAr", "dTr", "dMean"].forEach((id) => { const el = $("#" + id); if (animate) { el.classList.remove("dhikr-swap"); void el.offsetWidth; el.classList.add("dhikr-swap"); } });
  $("#dAr").textContent = d.ar;
  $("#dTr").textContent = d.tr;
  $("#dMean").textContent = d[l];
}

function renderCount() {
  const target = curTarget();
  $("#tCount").textContent = s.count;
  $("#tTarget").textContent = target ? `/ ${target}` : "∞";
  const prog = target ? Math.min(1, s.count / target) : (s.count % 33) / 33;
  $("#tRing").style.strokeDashoffset = String(1000 - prog * 1000);
  const lit = target ? Math.round(prog * 33) : s.count % 33;
  document.querySelectorAll("#tBeads circle").forEach((c, i) => c.classList.toggle("on", i < lit));
  $("#tRound").textContent = s.round;
  $("#tTotal").textContent = s.total;
  $("#tVibe").setAttribute("aria-pressed", String(s.vibe));
}

function renderChips() {
  const l = getLang();
  $("#dhikrChips").innerHTML =
    `<button type="button" class="chip${s.dhikr === "seq" ? " active" : ""}" data-d="seq">${esc(t("afterPrayer"))}</button>` +
    DHIKR.map((d) => `<button type="button" class="chip${s.dhikr === d.id ? " active" : ""}" data-d="${d.id}" title="${esc(d[l])}">${esc(d.tr)}</button>`).join("");
  $("#targetChips").innerHTML = [33, 99, 100, 0].map((n) => `<button type="button" class="chip${s.dhikr !== "seq" && s.target === n ? " active" : ""}" data-t="${n}" ${s.dhikr === "seq" ? "disabled" : ""}>${n || "∞"}</button>`).join("");
}

function tap(ev) {
  if (s.day !== today()) { s.day = today(); s.total = 0; }
  s.count++;
  s.total++;
  const btn = $("#tBtn");
  // ripple at tap point
  const r = document.createElement("span");
  r.className = "ripple";
  const rect = btn.getBoundingClientRect();
  if (ev && ev.clientX) { r.style.left = `${ev.clientX - rect.left}px`; r.style.top = `${ev.clientY - rect.top}px`; }
  btn.appendChild(r);
  setTimeout(() => r.remove(), 700);
  const c = $("#tCount");
  c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");

  const target = curTarget();
  let done = false;
  if (target && s.count >= target) {
    done = true;
    s.count = 0;
    if (s.dhikr === "seq") {
      s.seqStep = (s.seqStep + 1) % SEQ.length;
      if (s.seqStep === 0) s.round++;
      renderText(true);
    } else s.round++;
    btn.classList.remove("done"); void btn.offsetWidth; btn.classList.add("done");
  }
  if (s.vibe && navigator.vibrate) navigator.vibrate(done ? [60, 80, 60] : 12);
  save();
  renderCount();
}

export function renderTasbih() {
  buildBeads();
  if (s.day !== today()) { s.day = today(); s.total = 0; save(); }
  renderChips();
  renderText(false);
  renderCount();
}

export function initTasbih() {
  $("#tBtn").addEventListener("click", tap);
  document.addEventListener("keydown", (e) => {
    if (location.hash !== "#tasbih" || e.repeat) return;
    if (e.code === "Space" || e.code === "Enter") { if (document.activeElement?.id !== "tBtn") { e.preventDefault(); tap(); } }
  });
  $("#dhikrChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]");
    if (!b) return;
    s.dhikr = b.dataset.d; s.count = 0; s.seqStep = 0;
    save(); renderChips(); renderText(true); renderCount();
  });
  $("#targetChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-t]");
    if (!b || b.disabled) return;
    s.target = +b.dataset.t; s.count = 0;
    save(); renderChips(); renderCount();
  });
  $("#tReset").addEventListener("click", () => {
    if (!confirm(t("resetConfirm"))) return;
    s.count = 0; s.round = 0; s.seqStep = 0;
    save(); renderText(true); renderCount();
  });
  $("#tVibe").addEventListener("click", () => { s.vibe = !s.vibe; save(); renderCount(); });
}
