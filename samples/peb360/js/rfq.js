// 4-step RFQ. Sorts each enquiry with a neutral code the buyer can see without offence:
// A = priority (20,000+ sq ft, crane 10 t+, or start within 3 months with land ready), B = standard, C = early stage.
// Thresholds are placeholders until the company sets its own.
import { waLink, nf, store, storeKey, rfqNumber, segPill, esc, CFG } from "./ui.js";
import { TYPES, CRANES, STARTS, LANDS } from "./configurator.js";

export function initRfq() {
  const form = document.getElementById("rfqForm");
  if (!form) return { prefill() {} };
  const steps = [...form.querySelectorAll(".rfqf__step")];
  const nav = form.querySelector(".rfqf__nav");
  const prev = form.querySelector("[data-prev]");
  const next = form.querySelector("[data-next]");
  const done = document.getElementById("rfqDone");
  const label = document.getElementById("rfqStepLabel");
  const prog = document.getElementById("rfqProg");
  const modeSeg = form.querySelector('.seg[data-rfq="mode"]');
  const RFQ = rfqNumber();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const d = { type: null, use: "", mode: "dims", span: "", length: "", eave: "", area: "", crane: null, site: "", land: null, start: null, name: "", company: "", role: null, mobile: "", email: "" };
  try { Object.assign(d, JSON.parse(store.get(storeKey("rfq-data")) || "{}")); } catch { /* ignore */ }
  const save = () => store.set(storeKey("rfq-data"), JSON.stringify(d));
  let cur = 0;

  const num = (v) => { const n = parseFloat(String(v ?? "").replace(/,/g, "")); return Number.isFinite(n) ? n : NaN; };
  const err = (key, msg) => { const el = form.querySelector(`[data-err="${key}"]`); if (el) el.textContent = msg; };

  form.querySelectorAll(".chips[data-rfq]").forEach((grp) => grp.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-value]");
    if (!b) return;
    d[grp.dataset.rfq] = b.dataset.value;
    err(grp.dataset.rfq, "");
    save();
    syncUI();
  }));
  modeSeg.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-value]");
    if (!b) return;
    d.mode = b.dataset.value;
    err("size", "");
    save();
    syncUI();
  });
  form.querySelectorAll("input[name]").forEach((inp) => {
    inp.addEventListener("input", () => { d[inp.name] = inp.value.trim(); inp.classList.remove("is-bad"); save(); });
    inp.addEventListener("blur", () => {
      if (inp.name === "mobile" && inp.value.trim()) checkMobile(true);
    });
  });

  function syncUI() {
    form.querySelectorAll(".chips[data-rfq]").forEach((grp) => grp.querySelectorAll("button[data-value]").forEach((b) => b.setAttribute("aria-pressed", String(d[grp.dataset.rfq] === b.dataset.value))));
    modeSeg.querySelectorAll("button[data-value]").forEach((b) => b.setAttribute("aria-pressed", String(d.mode === b.dataset.value)));
    form.querySelector('[data-mode="dims"]').hidden = d.mode !== "dims";
    form.querySelector('[data-mode="area"]').hidden = d.mode !== "area";
    form.querySelectorAll("input[name]").forEach((inp) => { if (document.activeElement !== inp && inp.value !== (d[inp.name] || "")) inp.value = d[inp.name] || ""; });
    segPill(modeSeg);
  }

  function cleanMobile() {
    return String(d.mobile || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "").replace(/^0(?=\d{10}$)/, "");
  }
  function checkMobile(show) {
    const m = cleanMobile();
    const ok = /^[6-9]\d{9}$/.test(m);
    if (show) {
      err("mobile", ok ? "" : "Enter a 10-digit Indian mobile number.");
      form.querySelector('[name="mobile"]').classList.toggle("is-bad", !ok);
    }
    return ok;
  }

  function validate(i) {
    let ok = true;
    const bad = (key, msg, input) => { ok = false; err(key, msg); if (input) input.classList.add("is-bad"); };
    if (i === 0) { err("type", ""); if (!d.type) bad("type", "Pick the building type."); }
    if (i === 1) {
      err("size", "");
      if (d.mode === "dims") {
        const w = num(d.span), l = num(d.length), h = num(d.eave);
        if (!(w >= 5 && w <= 120) || !(l >= 5 && l <= 600)) bad("size", "Enter the width and length in metres, for example 24 and 75. Or switch to area.", !(w >= 5 && w <= 120) ? form.querySelector('[name="span"]') : form.querySelector('[name="length"]'));
        else if (d.eave && !(h >= 3 && h <= 30)) bad("size", "The eave height looks off. Leave it empty if you are not sure.", form.querySelector('[name="eave"]'));
      } else {
        const a = num(d.area);
        if (!(a >= 500 && a <= 5000000)) bad("size", "Enter the floor area in sq ft, for example 20000.", form.querySelector('[name="area"]'));
      }
    }
    if (i === 2) {
      ["site", "land", "start"].forEach((k) => err(k, ""));
      if (!d.site || d.site.length < 3) bad("site", "Tell us the city or area of the site.", form.querySelector('[name="site"]'));
      if (!d.land) bad("land", "Pick the land status.");
      if (!d.start) bad("start", "Pick when you want to start.");
    }
    if (i === 3) {
      err("name", "");
      if (!d.name || d.name.length < 2) bad("name", "Your name, please.", form.querySelector('[name="name"]'));
      if (!checkMobile(true)) ok = false;
      else d.mobile = cleanMobile();
    }
    return ok;
  }

  function code() {
    const area = d.mode === "area" ? num(d.area) : num(d.span) * num(d.length) * 10.7639;
    const tons = parseInt(d.crane, 10) || 0;
    if (area >= 20000 || tons >= 10 || (d.start === "3" && d.land === "ready")) return "A";
    if (d.start === "explore" || d.land === "finalising") return "C";
    return "B";
  }

  function summary() {
    const fmt = (v) => nf(v, v % 1 ? 1 : 0);
    const rows = [["Building", `${TYPES[d.type] || "Not given"}${d.use ? ` · ${d.use}` : ""}`]];
    if (d.mode === "dims") {
      const w = num(d.span), l = num(d.length), h = num(d.eave);
      rows.push(["Size", `${fmt(w)} m × ${fmt(l)} m${Number.isFinite(h) ? ` × ${fmt(h)} m eave` : ""}`]);
      rows.push(["Area", `${nf(w * l)} m² · ${nf(w * l * 10.7639)} sq ft`]);
    } else {
      rows.push(["Area", `${nf(num(d.area))} sq ft (size to be worked out)`]);
    }
    rows.push(["Crane", d.crane ? (d.crane === "unsure" ? "Not sure yet" : CRANES[d.crane]) : "Not given"]);
    rows.push(["Site", d.site]);
    rows.push(["Land", LANDS[d.land] || "Not given"]);
    rows.push(["Start", STARTS[d.start] || "Not given"]);
    rows.push(["Name", `${d.name}${d.role ? ` (${d.role})` : ""}`]);
    if (d.company) rows.push(["Company", d.company]);
    rows.push(["Mobile", `+91 ${d.mobile}`]);
    if (d.email) rows.push(["Email", d.email]);
    return rows;
  }

  function finish() {
    const rows = summary();
    document.getElementById("rfqSum").innerHTML = rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
    const msg = [`Hello ${CFG.name}, I would like a quotation.`, `*RFQ No. ${RFQ} · Code ${code()}*`, "", ...rows.map(([k, v]) => `${k}: ${v}`), "", `Sent from the ${CFG.short} website.`].join("\n");
    document.getElementById("rfqSend").href = waLink(msg);
    steps.forEach((s) => { s.hidden = true; });
    done.hidden = false;
    nav.hidden = true;
    label.textContent = "Ready to send";
    prog.style.transform = "scaleX(1)";
    keepInView();
  }

  function keepInView() {
    const top = form.getBoundingClientRect().top;
    if (top < 70 || top > innerHeight * 0.6) window.scrollBy({ top: top - 84, behavior: reduced ? "auto" : "smooth" });
  }

  function show(i, scroll = true) {
    cur = i;
    steps.forEach((s, k) => { s.hidden = k !== i; s.classList.toggle("is-in", k === i); });
    done.hidden = true;
    nav.hidden = false;
    label.textContent = `Step ${i + 1} / ${steps.length}`;
    prog.style.transform = `scaleX(${(i + 1) / (steps.length + 1)})`;
    prev.hidden = i === 0;
    next.innerHTML = i === steps.length - 1 ? 'Prepare my brief <svg class="i i--arrow"><use href="#i-arrow"/></svg>' : 'Next <svg class="i i--arrow"><use href="#i-arrow"/></svg>';
    syncUI();
    if (scroll) keepInView();
  }

  next.addEventListener("click", () => {
    if (!validate(cur)) {
      const firstBad = form.querySelector(`.rfqf__step[data-step="${cur + 1}"] .is-bad`);
      if (firstBad) firstBad.focus();
      return;
    }
    save();
    if (cur < steps.length - 1) show(cur + 1);
    else finish();
  });
  prev.addEventListener("click", () => { if (cur > 0) show(cur - 1); });
  document.getElementById("rfqEdit").addEventListener("click", () => show(0));

  function prefill(s) {
    if (!s) return;
    if (s.type) d.type = s.type;
    if (s.span && s.length) { d.mode = "dims"; d.span = String(s.span); d.length = String(s.length); if (s.eave) d.eave = String(s.eave); }
    if (s.crane) d.crane = s.crane;
    if (s.site) d.site = s.site;
    if (s.start) d.start = s.start;
    if (s.land) d.land = s.land;
    save();
    show(0, false);
  }

  show(0, false);
  addEventListener("resize", () => segPill(modeSeg));
  return { prefill };
}
