// Bottom sheets (settings, location, name detail).
export function openSheet(sel) {
  const el = document.querySelector(sel);
  el.hidden = false;
  el.classList.remove("closing");
  document.body.style.overflow = "hidden";
  setTimeout(() => el.querySelector("input, select, button:not([data-close])")?.focus({ preventScroll: true }), 300);
}
export function closeSheet(el) {
  if (typeof el === "string") el = document.querySelector(el);
  if (!el || el.hidden) return;
  el.classList.add("closing");
  setTimeout(() => { el.hidden = true; el.classList.remove("closing"); if (!document.querySelector(".sheet:not([hidden])")) document.body.style.overflow = ""; }, 280);
}
export function initSheets() {
  document.querySelectorAll(".sheet").forEach((sh) => {
    sh.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeSheet(sh); });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") document.querySelectorAll(".sheet:not([hidden])").forEach(closeSheet);
  });
}
