// Nearby mosques from OpenStreetMap (Overpass API) on a Leaflet map + list with directions.
import { t, getLang } from "./i18n.js";
import { distanceKm } from "./praytimes.js";
import { state, set, loc, $, esc, fmtDist, whenLeaflet, baseLayer, MOSQUE_SVG } from "./store.js";

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];
const CACHE_MS = 24 * 3600 * 1000;
const RADII = [1000, 3000, 5000, 10000, 20000];

let map, meMarker, layer, circle;
let items = [];
let markers = new Map();
let reqId = 0;
let lastKey = "";

async function overpass(lat, lng, radius) {
  const q = `[out:json][timeout:25];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng});out center tags 200;`;
  // Public mirrors differ a lot in speed and availability: ask them in parallel, first good answer wins.
  const ctls = ENDPOINTS.map(() => new AbortController());
  const timer = setTimeout(() => ctls.forEach((c) => c.abort()), 30000);
  try {
    return await Promise.any(ENDPOINTS.map(async (url, i) => {
      const res = await fetch(url, { method: "POST", body: new URLSearchParams({ data: q }), signal: ctls[i].signal });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const j = await res.json();
      if (!Array.isArray(j.elements)) throw new Error("bad response");
      ctls.forEach((c, k) => k !== i && c.abort());
      return j.elements;
    }));
  } finally { clearTimeout(timer); }
}
function cacheGet(key) {
  try { const c = JSON.parse(localStorage.getItem("imon.mosq:" + key)); return c && Date.now() - c.t < CACHE_MS ? c.els : null; } catch { return null; }
}
function cacheSet(key, els) {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith("imon.mosq:")).slice(0, -5).forEach((k) => localStorage.removeItem(k));
    localStorage.setItem("imon.mosq:" + key, JSON.stringify({ t: Date.now(), els }));
  } catch {}
}

function nameOf(tags) {
  const l = getLang();
  return tags[`name:${l}`] || tags.name || tags["name:uz"] || tags["name:ru"] || tags["name:en"] || tags["name:ar"] || t("mosque");
}
function addressOf(tags) {
  const parts = [tags["addr:street"], tags["addr:housenumber"]].filter(Boolean).join(" ");
  return parts || tags["addr:city"] || tags["addr:full"] || "";
}

function routeLinks(m) {
  const L0 = loc();
  const g = `https://www.google.com/maps/dir/?api=1&origin=${L0.lat},${L0.lng}&destination=${m.lat},${m.lng}&travelmode=walking`;
  const y = `https://yandex.ru/maps/?rtext=${L0.lat},${L0.lng}~${m.lat},${m.lng}&rtt=pd`;
  const pin = '<svg viewBox="0 0 24 24"><path d="M3 11l18-8-8 18-2-8z"/></svg>';
  return `<a class="route-btn" href="${g}" target="_blank" rel="noopener">${pin}Google Maps</a><a class="route-btn" href="${y}" target="_blank" rel="noopener">${pin}Yandex Maps</a>`;
}

function renderList() {
  const ul = $("#mList");
  $("#mCount").textContent = items.length ? t("found", { n: items.length }) : "";
  if (!items.length) { ul.innerHTML = `<li class="state" style="display:block;cursor:default">${esc(t("noMosques"))}</li>`; return; }
  ul.innerHTML = items.slice(0, 60).map((m, i) => `
    <li data-id="${m.id}" style="animation-delay:${Math.min(i, 12) * 0.04}s">
      <span class="m-ico">${MOSQUE_SVG}</span>
      <span class="m-body"><b>${esc(m.name)}</b><small>${esc(m.addr || t("walk", { n: Math.max(1, Math.round(m.dist * 1000 / 80)) }))}</small></span>
      <span class="m-dist"><b>${fmtDist(m.dist)}</b><small class="muted">${m.dist < 3 ? esc(t("walk", { n: Math.max(1, Math.round(m.dist * 1000 / 80)) })) : ""}</small></span>
      <span class="m-actions">${routeLinks(m)}</span>
    </li>`).join("");
}

function highlight(id, pan) {
  document.querySelectorAll("#mList li.hl").forEach((li) => li.classList.remove("hl"));
  document.querySelectorAll(".pin-mosque.hl").forEach((p) => p.classList.remove("hl"));
  const li = document.querySelector(`#mList li[data-id="${id}"]`);
  li?.classList.add("hl");
  const mk = markers.get(id);
  if (mk) {
    mk.getElement()?.querySelector(".pin-mosque")?.classList.add("hl");
    if (pan) { map.flyTo(mk.getLatLng(), Math.max(map.getZoom(), 16), { duration: .8 }); mk.openPopup(); }
  }
  return li;
}

function stateHtml(kind) {
  if (kind === "loading") return `<li class="state" style="display:block;cursor:default"><div class="loader"></div>${esc(t("searchingMosques"))}</li>` + '<li class="skeleton"></li>'.repeat(3);
  return `<li class="state" style="display:block;cursor:default">${esc(t("mosqueError"))}<br><button class="btn ghost sm" id="mRetry" type="button">${esc(t("retry"))}</button></li>`;
}

async function search(force = false) {
  const L0 = loc();
  const radius = state.radius;
  const key = `${L0.lat.toFixed(4)},${L0.lng.toFixed(4)},${radius}`;
  if (!force && key === lastKey) return;
  lastKey = key;
  const id = ++reqId;
  $("#mList").innerHTML = stateHtml("loading");
  $("#mCount").textContent = "";
  let els;
  try {
    const cached = cacheGet(key);
    els = cached || await overpass(L0.lat, L0.lng, radius);
    if (!cached) cacheSet(key, els);
  } catch {
    if (id !== reqId) return;
    lastKey = "";
    $("#mList").innerHTML = stateHtml("error");
    $("#mRetry")?.addEventListener("click", () => search(true));
    return;
  }
  if (id !== reqId) return;
  const seen = new Set();
  items = els.map((e) => {
    const lat = e.lat ?? e.center?.lat, lng = e.lon ?? e.center?.lon;
    if (lat == null) return null;
    const tags = e.tags || {};
    return { id: `${e.type}/${e.id}`, lat, lng, name: nameOf(tags), addr: addressOf(tags), dist: distanceKm(L0, { lat, lng }) };
  }).filter((m) => {
    if (!m) return false;
    const k = `${m.lat.toFixed(4)},${m.lng.toFixed(4)}`; // buildings and their nodes often duplicate
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).sort((a, b) => a.dist - b.dist);
  renderList();
  drawMarkers();
}

function drawMarkers() {
  if (!map) return;
  const L = window.L;
  layer.clearLayers();
  markers = new Map();
  const icon = L.divIcon({ className: "", html: `<div class="pin-mosque">${MOSQUE_SVG}</div>`, iconSize: [34, 34], iconAnchor: [17, 34], popupAnchor: [0, -30] });
  items.slice(0, 150).forEach((m) => {
    const mk = L.marker([m.lat, m.lng], { icon }).bindPopup(`<b>${esc(m.name)}</b><br>${esc(m.addr)}${m.addr ? "<br>" : ""}${fmtDist(m.dist)}<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">${routeLinks(m)}</div>`);
    mk.on("click", () => { const li = highlight(m.id, false); li?.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
    mk.addTo(layer);
    markers.set(m.id, mk);
  });
  if (items.length) {
    const b = window.L.latLngBounds(items.slice(0, 8).map((m) => [m.lat, m.lng]));
    b.extend([loc().lat, loc().lng]);
    map.fitBounds(b, { padding: [40, 40], maxZoom: 16 });
  }
}

async function ensureMap() {
  const L0 = loc();
  const L = await whenLeaflet();
  if (!map) {
    map = L.map("mMap", { zoomControl: true }).setView([L0.lat, L0.lng], 14);
    baseLayer(L).addTo(map);
    layer = L.layerGroup().addTo(map);
    meMarker = L.marker([L0.lat, L0.lng], { icon: L.divIcon({ className: "", html: '<div class="pin-me"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }), zIndexOffset: 1000 }).addTo(map);
    circle = L.circle([L0.lat, L0.lng], { radius: state.radius, color: "#e8c675", weight: 1, opacity: .5, fillColor: "#22c9a0", fillOpacity: .05 }).addTo(map);
  } else {
    meMarker.setLatLng([L0.lat, L0.lng]);
    circle.setLatLng([L0.lat, L0.lng]).setRadius(state.radius);
  }
  setTimeout(() => map.invalidateSize(), 60);
}

function renderChips() {
  $("#radiusChips").innerHTML = RADII.map((r) => `<button type="button" class="chip${r === state.radius ? " active" : ""}" data-r="${r}">${r / 1000} ${esc(t("km"))}</button>`).join("");
}

export async function renderMosques() {
  renderChips();
  try { await ensureMap(); } catch {}
  if (items.length && lastKey) { renderList(); drawMarkers(); }
  search();
}

export function initMosques() {
  $("#radiusChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-r]");
    if (!b) return;
    set({ radius: +b.dataset.r });
    renderChips();
    circle?.setRadius(state.radius);
    search();
  });
  $("#mList").addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    const li = e.target.closest("li[data-id]");
    if (li) { highlight(li.dataset.id, true); $("#mMap").scrollIntoView({ behavior: "smooth", block: "center" }); }
  });
}
