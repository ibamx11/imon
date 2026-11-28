// Imon — app shell: routing, location, settings, notifications, background sky, PWA.
import { t, setLang, getLang, applyI18n, detectLang, LANGS } from "./i18n.js";
import { METHODS } from "./praytimes.js";
import { state, set, on, emit, loc, DEFAULT_LOC, $, $$, esc, toast, fmtTime } from "./store.js";
import { initSheets, openSheet, closeSheet } from "./sheets.js";
import { initPrayer, renderPrayer, tick, current } from "./prayer.js";
import { initQibla, renderQibla, showPage as showQibla } from "./qibla.js";
import { initMosques, renderMosques } from "./mosques.js";
import { initTasbih, renderTasbih } from "./tasbih.js";
import { initNames, renderNames } from "./names.js";
import { initMore, renderMore, renderTracker, renderMonth, renderDuas, renderZakat, shareToday } from "./more.js";

const PAGES = ["prayer", "qibla", "mosques", "tasbih", "more", "names", "tracker", "month", "duas", "zakat"];
const TAB_OF = { names: "more", tracker: "more", month: "more", duas: "more", zakat: "more" };
let page = null;

// ---------------- Routing ----------------
function route() {
  const name = PAGES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "prayer";
  if (name === page) return;
  page = name;
  $$(".page").forEach((p) => { p.hidden = p.dataset.page !== name; });
  const tab = TAB_OF[name] || name;
  $$(".tabbar a").forEach((a, i) => {
    const on = a.dataset.tab === tab;
    a.classList.toggle("active", on);
    if (on) { a.setAttribute("aria-current", "page"); $("#tabIndicator").style.transform = `translateX(${i * 100}%)`; }
    else a.removeAttribute("aria-current");
  });
  renderPage(name);
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}
function renderPage(name) {
  if (name === "prayer") renderPrayer(true);
  if (name === "qibla") { renderQibla(); showQibla(); }
  if (name === "mosques") renderMosques();
  if (name === "tasbih") renderTasbih();
  if (name === "names") renderNames();
  if (name === "more") renderMore();
  if (name === "tracker") renderTracker();
  if (name === "month") renderMonth();
  if (name === "duas") renderDuas();
  if (name === "zakat") renderZakat();
}

// ---------------- Minute adjustments ----------------
const ADJ_KEYS = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
function renderAdj() {
  $("#adjList").innerHTML = ADJ_KEYS.map((k) => `
    <div class="adj-row"><span>${esc(t(k))}</span>
      <div class="stepper"><button type="button" data-adj="${k}" data-d="-1" aria-label="−1">−</button><output>${state.adj[k] > 0 ? "+" : ""}${state.adj[k] || 0}</output><button type="button" data-adj="${k}" data-d="1" aria-label="+1">+</button></div>
    </div>`).join("") + `<button type="button" class="btn ghost sm" id="adjReset">${esc(t("resetAdj"))}</button>`;
}

// ---------------- Language ----------------
function applyLang() {
  applyI18n();
  $("#langBtn").textContent = getLang().toUpperCase();
  $$("#langSeg button").forEach((b) => b.classList.toggle("active", b.dataset.lang === getLang()));
  $("#methodSel").innerHTML = Object.keys(METHODS).map((k) => `<option value="${k}">${esc(t("m_" + k))}</option>`).join("");
  $("#methodSel").value = state.method;
  $("#asrSel").value = state.asr;
  document.title = `Imon — ${t("appTagline")}`;
  updateLocName();
}
function changeLang(l) {
  setLang(l);
  set({ lang: l });
  applyLang();
  page = null;
  route();
}

// ---------------- Location ----------------
function updateLocName() {
  const L = loc();
  $("#locName").textContent = L.source === "default" ? (getLang() === "ru" ? "Ташкент" : getLang() === "en" ? "Tashkent" : "Toshkent") : L.name;
}
function setLocation(L) {
  set({ loc: L });
  updateLocName();
  emit("loc");
}
async function reverseName(lat, lng) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&lat=${lat.toFixed(4)}&lon=${lng.toFixed(4)}&accept-language=${getLang()}`);
    const j = await r.json();
    const a = j.address || {};
    return a.city || a.town || a.village || a.county || a.state || j.name || "";
  } catch { return ""; }
}
function locate(silent = false) {
  if (!navigator.geolocation) { if (!silent) toast(t("locDenied")); return; }
  if (!silent) toast(t("locating"));
  navigator.geolocation.getCurrentPosition(async (p) => {
    const { latitude: lat, longitude: lng } = p.coords;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    setLocation({ lat, lng, tz, name: `${lat.toFixed(3)}, ${lng.toFixed(3)}`, source: "gps" });
    closeSheet("#locSheet");
    const name = await reverseName(lat, lng);
    if (name && state.loc?.lat === lat) { state.loc.name = name; set({ loc: state.loc }); updateLocName(); emit("locname"); }
  }, () => {
    if (!state.loc) setLocation({ ...DEFAULT_LOC });
    toast(t("locDenied"), 4200);
  }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 5 * 60 * 1000 });
}
let searchTimer, searchId = 0;
function citySearch(q) {
  clearTimeout(searchTimer);
  const ul = $("#cityList");
  if (q.trim().length < 2) { ul.innerHTML = ""; return; }
  searchTimer = setTimeout(async () => {
    const id = ++searchId;
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=8&language=${getLang()}&format=json`);
      const j = await r.json();
      if (id !== searchId) return;
      const res = j.results || [];
      ul.innerHTML = res.length ? res.map((c, i) => `<li data-i="${i}"><b>${esc(c.name)}</b><small>${esc([c.admin1, c.country].filter(Boolean).join(", "))}</small></li>`).join("") : `<li><small>—</small></li>`;
      ul.onclick = (e) => {
        const li = e.target.closest("li[data-i]");
        if (!li) return;
        const c = res[+li.dataset.i];
        setLocation({ lat: c.latitude, lng: c.longitude, tz: c.timezone || "UTC", name: c.name, source: "city" });
        closeSheet("#locSheet");
        $("#citySearch").value = ""; ul.innerHTML = "";
      };
    } catch { ul.innerHTML = `<li><small>${esc(t("mosqueError"))}</small></li>`; }
  }, 350);
}

// ---------------- Notifications ----------------
let audioCtx = null;
function unlockAudio() {
  try { audioCtx ||= new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === "suspended") audioCtx.resume(); } catch {}
}
function chime() {
  if (!state.sound) return;
  unlockAudio();
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = "sine"; o.frequency.value = f;
    const t0 = now + i * 0.32;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.4);
    o.connect(g).connect(audioCtx.destination);
    o.start(t0); o.stop(t0 + 2.5);
  });
}
async function notify(title, body, tag) {
  chime();
  toast(`${title} — ${body}`, 6000);
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const opts = { body, tag, icon: "/icons/icon-192.png", badge: "/icons/icon-192.png", vibrate: [200, 100, 200], renotify: true };
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) return reg.showNotification(title, opts);
  } catch {}
  try { new Notification(title, opts); } catch {}
}
const fired = new Set();
function checkNotify(now) {
  if (!state.notify) return;
  const ps = current();
  if (!ps) return;
  for (const k of ["fajr", "dhuhr", "asr", "maghrib", "isha"]) {
    const tm = ps.today[k];
    const key = `${k}@${tm.getTime()}`;
    const d = now - tm;
    if (d >= 0 && d < 60000 && !fired.has(key)) {
      fired.add(key);
      notify(`${t(k)} · ${fmtTime(tm)}`, `${t("now")}: ${t(k)} — ${loc().name}`, key);
    }
    const preKey = "pre:" + key;
    const before = tm - now;
    if (state.pre && before > 0 && before <= 600000 && before > 540000 && !fired.has(preKey)) {
      fired.add(preKey);
      notify(`${t(k)} · ${fmtTime(tm)}`, `${t("nextPrayer")}: 10 min`, preKey);
    }
  }
}
async function toggleNotify(on) {
  unlockAudio();
  if (on && "Notification" in window && Notification.permission !== "granted") {
    const p = await Notification.requestPermission();
    if (p !== "granted") { toast(t("notifyDenied")); }
  }
  set({ notify: on });
  if (on) toast(t("notifyOn"));
}

// ---------------- Sky ----------------
function sky() {
  const c = $("#sky"), ctx = c.getContext("2d");
  let stars = [], w, h, dpr, shoot = null, last = 0;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
    const n = Math.round((innerWidth * innerHeight) / 9000);
    stars = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h * 0.85, r: (Math.random() * 1.2 + 0.25) * dpr, p: Math.random() * Math.PI * 2, s: 0.4 + Math.random() * 1.4, g: Math.random() < 0.12 }));
  }
  function draw(ts) {
    requestAnimationFrame(draw);
    if (document.hidden || ts - last < 33) return;
    last = ts;
    ctx.clearRect(0, 0, w, h);
    const tt = ts / 1000;
    for (const s of stars) {
      const a = reduce ? 0.6 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tt * s.s + s.p));
      ctx.globalAlpha = a;
      ctx.fillStyle = s.g ? "#f6d98b" : "#ffffff";
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    if (!reduce) {
      if (!shoot && Math.random() < 0.004) shoot = { x: Math.random() * w * 0.7 + w * 0.2, y: Math.random() * h * 0.3, life: 0 };
      if (shoot) {
        shoot.life += 0.025;
        const len = 120 * dpr, x = shoot.x - shoot.life * 380 * dpr, y = shoot.y + shoot.life * 180 * dpr;
        const gr = ctx.createLinearGradient(x, y, x + len, y - len * 0.47);
        gr.addColorStop(0, "rgba(255,240,200,.9)"); gr.addColorStop(1, "rgba(255,240,200,0)");
        ctx.globalAlpha = Math.max(0, 1 - shoot.life);
        ctx.strokeStyle = gr; ctx.lineWidth = 1.6 * dpr;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y - len * 0.47); ctx.stroke();
        if (shoot.life >= 1) shoot = null;
      }
    }
    ctx.globalAlpha = 1;
  }
  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);
}

// ---------------- Init ----------------
function init() {
  setLang(state.lang || detectLang());
  const openSettings = () => {
    $("#notifyChk").checked = state.notify; $("#preChk").checked = state.pre; $("#soundChk").checked = state.sound;
    renderAdj();
    openSheet("#settingsSheet");
  };
  initSheets(); initPrayer(shareToday); initQibla(); initMosques(); initTasbih(); initNames(); initMore(openSettings);
  applyLang();
  $("#adjList").addEventListener("click", (e) => {
    if (e.target.closest("#adjReset")) { set({ adj: Object.fromEntries(ADJ_KEYS.map((k) => [k, 0])) }); }
    else {
      const b = e.target.closest("[data-adj]");
      if (!b) return;
      const v = Math.max(-30, Math.min(30, (state.adj[b.dataset.adj] || 0) + +b.dataset.d));
      set({ adj: { ...state.adj, [b.dataset.adj]: v } });
    }
    renderAdj();
    emit("settings");
  });

  $("#langBtn").onclick = () => changeLang(LANGS[(LANGS.indexOf(getLang()) + 1) % LANGS.length]);
  $("#langSeg").onclick = (e) => { const b = e.target.closest("[data-lang]"); if (b) changeLang(b.dataset.lang); };
  $("#settingsBtn").onclick = openSettings;
  $("#locBtn").onclick = () => openSheet("#locSheet");
  $("#methodLine").onclick = () => $("#settingsBtn").click();
  $("#methodSel").onchange = (e) => { set({ method: e.target.value, asr: METHODS[e.target.value].asr }); $("#asrSel").value = state.asr; emit("settings"); };
  $("#asrSel").onchange = (e) => { set({ asr: e.target.value }); emit("settings"); };
  $("#notifyChk").onchange = (e) => toggleNotify(e.target.checked);
  $("#preChk").onchange = (e) => set({ pre: e.target.checked });
  $("#soundChk").onchange = (e) => { set({ sound: e.target.checked }); unlockAudio(); };
  $("#testNotify").onclick = () => { unlockAudio(); const ps = current(); notify(`${t(ps.next.key)} · ${fmtTime(ps.next.time)}`, `${t("nextPrayer")} — ${loc().name}`, "test"); };
  $("#gpsBtn").onclick = () => locate(false);
  $("#citySearch").oninput = (e) => citySearch(e.target.value);

  on("loc", () => { renderPrayer(true); renderPage(page); });
  on("locname", () => { renderPrayer(true); if (page === "qibla") renderQibla(); if (page === "month") renderMonth(); });
  on("settings", () => { renderPrayer(true); if (page === "month") renderMonth(); });

  addEventListener("hashchange", route);
  // Prayer state drives the countdown, tab title and reminders on every page, so compute it up front.
  renderPrayer(true);
  route();

  if (!state.loc) { set({ loc: { ...DEFAULT_LOC } }); locate(true); }
  else if (state.loc.source === "gps") {
    // Refresh the position quietly if the user moved.
    navigator.permissions?.query({ name: "geolocation" }).then((p) => { if (p.state === "granted") locate(true); }).catch(() => {});
  }

  setInterval(() => { const now = new Date(); tick(now); checkNotify(now); }, 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) renderPrayer(); });
  sky();

  // PWA install
  let deferred;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; $("#installBtn").hidden = false; });
  $("#installBtn").onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $("#installBtn").hidden = true; };
  addEventListener("appinstalled", () => toast(t("installed")));
  if ("serviceWorker" in navigator && location.protocol === "https:" || location.hostname === "localhost") {
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }
}

init();
