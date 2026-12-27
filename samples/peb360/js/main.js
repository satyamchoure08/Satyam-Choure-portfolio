import { initSequence } from "./sequence.js";
import { initConfigurator } from "./configurator.js";
import { initStandard } from "./standard.js";
import { initProjects } from "./projects.js";
import { initRfq } from "./rfq.js";
import { toast, copyText, segPill } from "./ui.js";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Header: hides on scroll down, returns on scroll up
const hdr = $("#hdr");
let lastY = scrollY, ticking = false, menuOpen = false;
addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const y = scrollY;
    if (!menuOpen) {
      if (y > 160 && y > lastY + 6) hdr.classList.add("is-hidden");
      else if (y < lastY - 6 || y < 160) hdr.classList.remove("is-hidden");
    }
    lastY = y;
    ticking = false;
  });
}, { passive: true });

// Section index in the header + active link
const idx = $("#secIndex");
const navLinks = $$(".hdr__nav a");
const secIO = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    idx.textContent = e.target.dataset.sec;
    const id = e.target.id;
    navLinks.forEach((a) => {
      const h = a.getAttribute("href");
      a.classList.toggle("is-active", h === `#${id}` || (id === "rfq" && h === "#contact"));
    });
  }
}, { rootMargin: "-45% 0px -50% 0px" });
$$("[data-sec]").forEach((s) => secIO.observe(s));

// Section title hairlines draw in once
const shIO = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); shIO.unobserve(e.target); }
}, { threshold: 0.6 });
$$(".sheet").forEach((s) => shIO.observe(s));

// Floating mobile menu (never full screen, tap outside to close)
const menu = $("#menu"), shade = $("#menuShade"), menuBtn = $("#menuBtn");
function setMenu(open) {
  menuOpen = open;
  menu.classList.toggle("is-open", open);
  shade.classList.toggle("is-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuBtn.innerHTML = `<svg class="i"><use href="#i-${open ? "close" : "menu"}"/></svg>`;
  if (open) { menu.removeAttribute("inert"); hdr.classList.remove("is-hidden"); }
  else menu.setAttribute("inert", "");
}
menuBtn.addEventListener("click", () => setMenu(!menuOpen));
shade.addEventListener("click", () => setMenu(false));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && menuOpen) { setMenu(false); menuBtn.focus(); } });

// Primary button leans toward the cursor (mouse only, max 4 px)
if (!reduced && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  $$(".magnet").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      el.style.translate = `${(dx * 4).toFixed(1)}px ${(dy * 3).toFixed(1)}px`;
    });
    el.addEventListener("pointerleave", () => { el.style.translate = "0px 0px"; });
  });
}

// Copy buttons
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copy]");
  if (!b) return;
  const ok = await copyText(b.dataset.copy);
  toast(ok ? "Copied" : "Could not copy");
});

// Mobile quick bar steps aside over the RFQ form and the footer
const mbar = $("#mbar");
const over = new Set();
const mIO = new IntersectionObserver((entries) => {
  for (const e of entries) { if (e.isIntersecting) over.add(e.target); else over.delete(e.target); }
  mbar.classList.toggle("is-hidden", over.size > 0);
}, { threshold: 0.02 });
[$("#rfqForm"), $(".ftr")].forEach((el) => el && mIO.observe(el));

// Sections
initSequence({ reduced });
const cfg = initConfigurator({ reduced });
initStandard();
initProjects({ reduced });
const rfq = initRfq();
if (cfg) cfg.onToRfq = (s) => rfq.prefill(s);
$$(".tile__go[data-type]").forEach((b) => b.addEventListener("click", () => {
  cfg?.setType(b.dataset.type);
  $("#configure").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}));

const pills = () => $$(".seg").forEach(segPill);
document.fonts?.ready?.then(pills);
addEventListener("load", pills);
pills();
