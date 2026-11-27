// Qibla: live compass (DeviceOrientation) + bearing/distance + map with the great-circle line.
import { t } from "./i18n.js";
import { qiblaBearing, distanceKm, greatCircle, KAABA } from "./praytimes.js";
import { loc, $, fmtDist, whenLeaflet, baseLayer } from "./store.js";

let bearing = 0;
let heading = null;     // smoothed device heading (deg from north)
let target = null;      // raw heading from the sensor
let listening = false;
let gotEvent = false;
let raf = 0;
let lastBuzz = 0;
let wasAligned = false;
let map, line, meMarker, kaabaMarker;

function buildTicks() {
  const g = $("#dialTicks");
  if (g.childElementCount) return;
  let s = "";
  for (let a = 0; a < 360; a += 5) {
    const major = a % 30 === 0;
    const r1 = 146, r2 = major ? 130 : 138;
    const rad = (a - 90) * Math.PI / 180;
    s += `<line class="tick${major ? " major" : ""}" x1="${150 + r1 * Math.cos(rad)}" y1="${150 + r1 * Math.sin(rad)}" x2="${150 + r2 * Math.cos(rad)}" y2="${150 + r2 * Math.sin(rad)}"/>`;
    if (major && a % 90 !== 0) s += `<text class="deg" x="${150 + 119 * Math.cos(rad)}" y="${153 + 119 * Math.sin(rad)}">${a}</text>`;
  }
  g.innerHTML = s;
}

const norm = (a) => ((a % 360) + 360) % 360;
const delta = (a, b) => ((b - a + 540) % 360) - 180; // signed shortest a -> b

function screenAngle() {
  return (screen.orientation && typeof screen.orientation.angle === "number") ? screen.orientation.angle : (window.orientation || 0);
}

function onOrientation(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === "number" && !isNaN(e.webkitCompassHeading)) {
    h = e.webkitCompassHeading; // iOS: already clockwise from magnetic north
    if (typeof e.webkitCompassAccuracy === "number" && e.webkitCompassAccuracy >= 0) $("#qAcc").textContent = `±${Math.round(e.webkitCompassAccuracy)}°`;
  } else if ((e.absolute || e.type === "deviceorientationabsolute") && typeof e.alpha === "number") {
    h = 360 - e.alpha;
  }
  if (h === null) return;
  gotEvent = true;
  target = norm(h + screenAngle());
  if (heading === null) heading = target;
}

function frame() {
  raf = requestAnimationFrame(frame);
  if (target === null) return;
  heading = norm(heading + delta(heading, target) * 0.18);
  render();
}

function render() {
  const dial = $("#dial");
  const rot = heading === null ? 0 : -heading;
  dial.style.transform = `rotate(${rot}deg)`;
  $("#qNeedle").setAttribute("transform", `rotate(${bearing} 150 150)`);
  const status = $("#qStatus");
  const compass = $("#compass");
  if (heading === null) { compass.classList.remove("aligned"); return; }
  $("#qHeading").textContent = `${Math.round(heading)}°`;
  const d = delta(heading, bearing);
  const aligned = Math.abs(d) <= 4;
  compass.classList.toggle("aligned", aligned);
  status.classList.toggle("ok", aligned);
  status.textContent = aligned ? `✓ ${t("qiblaAligned")}` : d > 0 ? t("turnRight", { n: Math.round(Math.abs(d)) }) : t("turnLeft", { n: Math.round(Math.abs(d)) });
  if (aligned && !wasAligned && navigator.vibrate && Date.now() - lastBuzz > 1500) { navigator.vibrate([40, 60, 40]); lastBuzz = Date.now(); }
  wasAligned = aligned;
}

async function start() {
  const btn = $("#qStart");
  try {
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      const r = await DeviceOrientationEvent.requestPermission(); // iOS 13+
      if (r !== "granted") throw new Error("denied");
    }
  } catch {
    noSensor();
    return;
  }
  if (!listening) {
    listening = true;
    if ("ondeviceorientationabsolute" in window) window.addEventListener("deviceorientationabsolute", onOrientation, true);
    window.addEventListener("deviceorientation", onOrientation, true);
  }
  btn.hidden = true;
  $("#qHint").textContent = `${t("qiblaHint")} ${t("qiblaCalibrate")}`;
  cancelAnimationFrame(raf);
  frame();
  setTimeout(() => { if (!gotEvent) noSensor(); }, 2500);
}

function noSensor() {
  $("#qStart").hidden = true;
  $("#qHint").textContent = t("qiblaNoSensor");
  $("#qStatus").textContent = `${t("bearing")}: ${Math.round(bearing)}°`;
}

async function renderMap() {
  const L0 = loc();
  let L;
  try { L = await whenLeaflet(); } catch { return; }
  const me = [L0.lat, L0.lng];
  const pts = greatCircle(L0, KAABA);
  if (!map) {
    map = L.map("qMap", { zoomControl: true, attributionControl: true, worldCopyJump: true });
    baseLayer(L).addTo(map);
    meMarker = L.marker(me, { icon: L.divIcon({ className: "", html: '<div class="pin-me"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(map);
    kaabaMarker = L.marker([KAABA.lat, KAABA.lng], { icon: L.divIcon({ className: "", html: '<div class="pin-kaaba"><i></i></div>', iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(map).bindPopup("<b>الكعبة المشرفة</b><br>Ka'ba · Makkah");
    line = L.polyline(pts, { color: "#e8c675", weight: 3, opacity: .95, dashArray: "8 4", className: "qibla-line" }).addTo(map);
  } else {
    meMarker.setLatLng(me);
    line.setLatLngs(pts);
  }
  map.fitBounds(line.getBounds(), { padding: [30, 30] });
  setTimeout(() => map.invalidateSize(), 60);
}

export function renderQibla() {
  buildTicks();
  const L0 = loc();
  bearing = qiblaBearing(L0.lat, L0.lng);
  const dist = distanceKm(L0, KAABA);
  $("#qBearing").textContent = `${bearing.toFixed(1)}°`;
  $("#qDist").textContent = fmtDist(dist);
  $("#qFrom").textContent = L0.name || "";
  if (!listening) {
    $("#qHint").textContent = t("qiblaHint");
    $("#qStatus").textContent = "";
  }
  render();
  renderMap();
}

export function initQibla() {
  $("#qStart").addEventListener("click", start);
  // Desktop/no-sensor devices: hide the button and explain right away.
  const touch = matchMedia("(pointer: coarse)").matches;
  if (!touch || typeof DeviceOrientationEvent === "undefined") noSensorLater = true;
}
export let noSensorLater = false;
export function showPage() {
  if (noSensorLater && !listening) noSensor();
  if (map) setTimeout(() => map.invalidateSize(), 60);
}
