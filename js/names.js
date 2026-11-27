// The 99 Names of Allah: searchable grid + detail sheet.
import { getLang } from "./i18n.js";
import { NAMES } from "./data.js";
import { $, esc } from "./store.js";
import { openSheet } from "./sheets.js";

const IDX = { en: 2, ru: 3, uz: 4 };
let query = "";
let rendered = "";

const strip = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ'’ʻʼ\-\s]/g, "");

export function renderNames() {
  const l = getLang();
  const key = l + "|" + query;
  if (key === rendered) return;
  rendered = key;
  const q = strip(query);
  const list = NAMES.map((n, i) => ({ n, i })).filter(({ n }) => !q || [n[1], n[2], n[3], n[4]].some((s) => strip(s).includes(q)) || n[0].includes(query.trim()));
  $("#nGrid").innerHTML = list.map(({ n, i }, k) => `
    <button type="button" class="name-card" data-i="${i}" style="animation-delay:${Math.min(k, 24) * 0.02}s">
      <span class="n-num">${i + 1}</span>
      <div class="n-ar" dir="rtl">${n[0]}</div>
      <div class="n-tr">${esc(n[1])}</div>
      <div class="n-mean">${esc(n[IDX[l]])}</div>
    </button>`).join("");
}

function showName(i) {
  const n = NAMES[i];
  const l = getLang();
  $("#nameDetail").innerHTML = `
    <div class="sheet-grip"></div>
    <span class="nd-num">${i + 1} / 99</span>
    <div class="nd-ar" dir="rtl">${n[0]}</div>
    <div class="nd-tr">${esc(n[1])}</div>
    <div class="nd-mean">${esc(n[IDX[l]])}${l !== "en" ? `<br><small>${esc(n[2])}</small>` : ""}</div>
    <div class="nd-nav">
      <button class="btn ghost" type="button" data-go="${(i + 98) % 99}">‹ ${esc(NAMES[(i + 98) % 99][1])}</button>
      <button class="btn ghost" type="button" data-go="${(i + 1) % 99}">${esc(NAMES[(i + 1) % 99][1])} ›</button>
    </div>`;
}

export function initNames() {
  $("#nSearch").addEventListener("input", (e) => { query = e.target.value; renderNames(); });
  $("#nGrid").addEventListener("click", (e) => {
    const b = e.target.closest(".name-card");
    if (!b) return;
    showName(+b.dataset.i);
    openSheet("#nameSheet");
  });
  $("#nameDetail").addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (b) showName(+b.dataset.go);
  });
}
