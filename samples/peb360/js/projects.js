// Case-study filter (View Transitions where supported) and a photo dialog.
import { CFG } from "./ui.js";
const SECTORS = CFG.sectors || {};

export function initProjects({ reduced }) {
  const grid = document.getElementById("projGrid");
  if (!grid) return;
  const cards = [...grid.querySelectorAll(".pcard")];
  const btns = [...document.querySelectorAll("#projFilters [data-filter]")];
  btns.forEach((b) => {
    const f = b.dataset.filter;
    const n = f === "all" ? cards.length : cards.filter((c) => c.dataset.sector === f).length;
    b.querySelector(".n").textContent = String(n);
  });
  cards.forEach((c, i) => { c.style.viewTransitionName = `pcard-${i}`; });
  const apply = (f) => cards.forEach((c) => { c.hidden = !(f === "all" || c.dataset.sector === f); });
  btns.forEach((b) => b.addEventListener("click", () => {
    if (b.getAttribute("aria-pressed") === "true") return;
    btns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const f = b.dataset.filter;
    if (!reduced && typeof document.startViewTransition === "function") document.startViewTransition(() => apply(f));
    else apply(f);
  }));

  const dlg = document.getElementById("projDialog");
  if (!dlg || typeof dlg.showModal !== "function") return;
  const img = document.getElementById("pdlgImg");
  const link = document.getElementById("pdlgLink");
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".pcard__btn");
    if (!btn) return;
    const c = btn.closest(".pcard");
    const base = c.dataset.img;
    dlg.classList.toggle("is-text", !base);
    if (base) {
      img.src = `img/${base}-1600.webp`;
      img.alt = c.querySelector("img")?.alt || c.dataset.title;
    } else {
      img.removeAttribute("src");
      img.alt = "";
    }
    document.getElementById("pdlgTitle").textContent = c.dataset.title;
    document.getElementById("pdlgPlace").textContent = c.dataset.place;
    document.getElementById("pdlgSector").textContent = SECTORS[c.dataset.sector] || "Case study";
    if (c.dataset.url) { link.href = c.dataset.url; link.hidden = false; }
    else link.hidden = true;
    dlg.showModal();
  });
  dlg.querySelector(".pdlg__close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
}
