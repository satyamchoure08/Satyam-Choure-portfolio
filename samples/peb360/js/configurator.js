// Building configurator + Black & White scope sheet. Every choice turns a grey item black.
// Option lists, names and guidance come from the site data (CFG). Guidance rules are shown only when the company
// itself publishes them (CFG.guide); otherwise only neutral checks. No prices, no steel weights.
import { drawShed } from "./shed.js";
import { waLink, nf, toast, copyText, rfqNumber, segPill, CFG } from "./ui.js";

const C = CFG.cfg || {};
export const TYPES = C.types || {};
export const CRANES = C.cranes || {};
export const ROOFS = C.roofs || {};
export const WALLS = C.walls || {};
export const EXTRAS = C.extras || {};
export const STARTS = { 3: "Within 3 months", 6: "In 3 to 6 months", 12: "In 6 to 12 months", explore: "Just exploring" };
export const LANDS = { ready: "Land ready", civil: "Civil work pending", finalising: "Still finalising land" };
const BAY = C.bay || 7.5;
const G = CFG.guide || null;
const REQUIRED = ["type", "span", "length", "eave", "crane", "roof", "walls", "site", "start", "land"];
const ROWS = [["type", "Type"], ["span", "Clear span"], ["length", "Length"], ["eave", "Eave height"], ["crane", "Crane"], ["roof", "Roof"], ["walls", "Walls"], ["extras", "Extras"], ["site", "Site"], ["start", "Start"], ["land", "Land"]];
const M2FT = 3.28084;
const SQM2SQFT = 10.7639;

export function initConfigurator({ reduced }) {
  const root = document.getElementById("configure");
  if (!root) return null;
  const $ = (id) => document.getElementById(id);
  const form = $("cfgForm");
  const svg = $("cfgSvg");
  const st = { type: null, span: 24, length: 75, eave: 6, spans: 1, crane: null, roof: null, walls: null, extras: new Set(), site: "", start: null, land: null, unit: "m" };
  const dec = new Set();
  const flash = new Set();
  const RFQ = rfqNumber();
  document.querySelectorAll(".rfq-no").forEach((el) => { el.textContent = RFQ; });
  const api = { setType, snapshot, onToRfq: null };

  const bays = () => Math.round(st.length / BAY);
  const fmtLen = (m) => (st.unit === "ft" ? `${nf(m * M2FT, 0)} ft` : `${nf(m, 1)} m`);
  const fmtDraw = (m) => (st.unit === "ft" ? `${nf(m * M2FT, 0)} FT` : `${nf(m, 1)} M`);

  function decide(k) {
    if (dec.has(k)) return;
    dec.add(k);
    flash.add(k);
    if (["span", "length", "eave"].includes(k) && ["span", "length", "eave"].every((x) => dec.has(x))) flash.add("frame");
  }

  // ---- Chips (single and multi choice)
  form.querySelectorAll(".chips[data-field]").forEach((grp) => {
    const field = grp.dataset.field;
    const multi = grp.hasAttribute("data-multi");
    grp.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-value]");
      if (!b) return;
      const v = b.dataset.value;
      if (multi) { if (st.extras.has(v)) st.extras.delete(v); else st.extras.add(v); }
      else { st[field] = v; decide(field); }
      syncChips();
      update();
    });
  });
  function syncChips() {
    form.querySelectorAll(".chips[data-field]").forEach((grp) => {
      const field = grp.dataset.field;
      const multi = grp.hasAttribute("data-multi");
      grp.querySelectorAll("button[data-value]").forEach((b) => {
        const on = multi ? st.extras.has(b.dataset.value) : dec.has(field) && String(st[field]) === b.dataset.value;
        b.setAttribute("aria-pressed", String(on));
      });
    });
  }

  // ---- Segmented controls: units, spans
  form.querySelectorAll(".seg[data-field]").forEach((seg) => {
    seg.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-value]");
      if (!b) return;
      if (seg.dataset.field === "unit") st.unit = b.dataset.value;
      if (seg.dataset.field === "spans") st.spans = Number(b.dataset.value);
      syncSegs();
      refreshBubbles();
      update();
    });
  });
  function syncSegs() {
    form.querySelectorAll(".seg[data-field]").forEach((seg) => {
      const cur = seg.dataset.field === "unit" ? st.unit : String(st.spans);
      seg.querySelectorAll("button[data-value]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.value === cur)));
      segPill(seg);
    });
  }

  // ---- Sliders
  const ranges = { span: $("cfgSpan"), length: $("cfgLength"), eave: $("cfgEave") };
  st.span = Number(ranges.span.value); st.length = Number(ranges.length.value); st.eave = Number(ranges.eave.value);
  const setP = (input) => {
    const wrap = input.closest(".range");
    const p = (Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min));
    wrap.style.setProperty("--p", p.toFixed(4));
    wrap.querySelector(".range__bubble").textContent = fmtLen(Number(input.value));
  };
  const refreshBubbles = () => Object.values(ranges).forEach(setP);
  for (const [k, input] of Object.entries(ranges)) {
    const wrap = input.closest(".range");
    let hideT = 0;
    const show = () => { clearTimeout(hideT); wrap.classList.add("is-drag"); };
    const hide = () => { clearTimeout(hideT); hideT = setTimeout(() => wrap.classList.remove("is-drag"), 700); };
    input.addEventListener("input", () => {
      const before = bays();
      st[k] = Number(input.value);
      decide(k);
      setP(input);
      show(); hide();
      update();
      if (k === "length" && bays() !== before) pulse("oFrames");
    });
    input.addEventListener("pointerdown", show);
    input.addEventListener("pointerup", hide);
    input.addEventListener("pointercancel", hide);
    input.addEventListener("blur", () => wrap.classList.remove("is-drag"));
    input.addEventListener("keydown", (e) => {
      if (!e.shiftKey) return;
      const dir = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      const v = Math.min(Number(input.max), Math.max(Number(input.min), Number(input.value) + dir * 5 * Number(input.step)));
      input.value = String(v);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    setP(input);
  }
  form.querySelectorAll("[data-keep]").forEach((b) => b.addEventListener("click", () => { decide(b.dataset.keep); update(); }));

  // ---- Site
  const site = $("cfgSite");
  site.addEventListener("input", () => {
    st.site = site.value.trim();
    if (st.site.length >= 2) decide("site");
    else dec.delete("site");
    update();
  });

  // ---- Check items can switch to 2 spans
  [$("cfgChecks"), $("cfgChecks2")].forEach((list) => list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-spans]");
    if (!b) return;
    st.spans = Number(b.dataset.spans);
    syncSegs();
    update();
  }));

  // ---- Sheet rows
  const rowsEl = $("sheetRows");
  rowsEl.innerHTML = ROWS.map(([k, l]) => `<div class="row is-grey" data-row="${k}"><dt>${l}</dt><dd>To decide</dd></div>`).join("");
  function value(k) {
    switch (k) {
      case "type": return TYPES[st.type];
      case "span": return `${fmtLen(st.span)} · ${st.spans > 1 ? `${st.spans} spans` : "single span"}`;
      case "length": return `${fmtLen(st.length)} · ${bays()} bays of ${fmtLen(BAY)}`;
      case "eave": return fmtLen(st.eave);
      case "crane": return CRANES[st.crane];
      case "roof": return ROOFS[st.roof];
      case "walls": return WALLS[st.walls];
      case "extras": return st.extras.size ? [...st.extras].map((e) => EXTRAS[e]).join(", ") : "None";
      case "site": return st.site;
      case "start": return STARTS[st.start];
      case "land": return LANDS[st.land];
      default: return "";
    }
  }
  const known = (k) => (k === "extras" ? true : dec.has(k));

  function message() {
    const area = st.span * st.length;
    const lines = [`Hello ${CFG.name}, here is my building brief.`, `*${C.sheetTitle || "Scope sheet"} · RFQ No. ${RFQ}*`, ""];
    for (const [k, l] of ROWS) lines.push(`${l}: ${known(k) ? value(k) : "to decide"}`);
    lines.push(`Floor area: ${nf(area)} m² (${nf(area * SQM2SQFT)} sq ft) · ${bays() + 1} frames`);
    const left = REQUIRED.filter((k) => !dec.has(k)).map((k) => ROWS.find((r) => r[0] === k)[1]);
    if (left.length) lines.push("", `Still to decide: ${left.join(", ")}`);
    lines.push("", `Sent from the ${CFG.short} building configurator.`);
    return lines.join("\n");
  }

  // ---- Render
  function syncFields() {
    form.querySelectorAll(".fld[data-key]").forEach((f) => {
      const k = f.dataset.key;
      if (k === "extras") return;
      const set = dec.has(k);
      f.classList.toggle("is-set", set);
      const s = f.querySelector(".fld__state");
      if (s) s.textContent = set ? "Decided" : "To decide";
    });
    $("vSpan").textContent = fmtLen(st.span);
    $("vLength").textContent = `${fmtLen(st.length)} · ${bays()} bays`;
    $("vEave").textContent = fmtLen(st.eave);
  }

  function syncOut() {
    const area = st.span * st.length;
    $("oArea").textContent = st.unit === "ft" ? `${nf(area * SQM2SQFT)} sq ft` : `${nf(area)} m²`;
    $("oAreaFt").textContent = st.unit === "ft" ? `${nf(area)} m²` : `${nf(area * SQM2SQFT)} sq ft`;
    $("oFrames").textContent = String(bays() + 1);
    $("oBays").textContent = `${bays()} bays × ${fmtLen(BAY)}`;
    $("oSpanType").textContent = st.spans === 1 ? "Single span" : `${st.spans} spans`;
    $("oEave").textContent = `Eave ${fmtLen(st.eave)}`;
    const ic = (n) => `<svg class="i"><use href="#i-${n}"/></svg>`;
    const items = [];
    if (G) {
      if (st.span >= G.spanLo && st.span <= G.spanHi) items.push(["ok", `${ic("check")}<span>Width is in the ${G.spanLo}–${G.spanHi} m band ${G.who} calls optimised.</span>`]);
      else if (st.span > G.multiAbove && st.spans === 1) items.push(["flag", `${ic("flag")}<span>Above ${G.multiAbove} m, ${G.who} suggests multi-span. <button type="button" data-spans="2">Try 2 spans</button></span>`]);
      else items.push(["neutral", `${ic("dot")}<span>${G.who}'s optimised clear span is ${G.spanLo}–${G.spanHi} m.</span>`]);
      items.push(["ok", `${ic("check")}<span>Length runs in ${nf(BAY, 1)} m bays: ${bays()} × ${nf(BAY, 1)} m.</span>`]);
      if (st.eave === G.eave) items.push(["ok", `${ic("check")}<span>${G.eave} m eave: ${G.who}'s normal height, with a 3 m brick wall.</span>`]);
      else items.push(["neutral", `${ic("dot")}<span>${G.who}'s normal height is ${G.eave} m with a 3 m brick wall.</span>`]);
    } else {
      items.push(["neutral", `${ic("dot")}<span>Drawn in ${nf(BAY, 1)} m bays: ${bays()} bays. The final bay spacing is fixed at design.</span>`]);
      if (st.spans > 1) items.push(["neutral", `${ic("dot")}<span>${st.spans} spans means ${st.spans - 1} row${st.spans > 2 ? "s" : ""} of inner columns. Tell us if your layout needs a clear floor.</span>`]);
    }
    if (dec.has("crane") && st.crane !== "none") items.push(["ok", `${ic("check")}<span>Crane loads go into the design from day one, never added later.</span>`]);
    const html = items.map(([c, h]) => `<li class="${c}">${h}</li>`).join("");
    $("cfgChecks").innerHTML = html;
    $("cfgChecks2").innerHTML = html;
  }

  function syncSheet() {
    for (const [k] of ROWS) {
      const row = rowsEl.querySelector(`[data-row="${k}"]`);
      const isKnown = known(k);
      row.classList.toggle("is-grey", !isKnown);
      row.classList.toggle("is-opt", k === "extras" && !st.extras.size);
      const v = isKnown ? value(k) : "To decide";
      const dd = row.querySelector("dd");
      if (dd.textContent !== v) dd.textContent = v;
    }
    const left = REQUIRED.filter((k) => !dec.has(k)).length;
    $("greyLeft").textContent = String(left);
    $("greyLeftMini").textContent = String(left);
    $("sheet").classList.toggle("is-done", left === 0);
    $("stamp").classList.toggle("is-on", left === 0);
    $("sendWa").href = waLink(message());
  }

  function draw() {
    const r = svg.getBoundingClientRect();
    const fl = new Set(flash);
    flash.clear();
    const { vb, svg: inner } = drawShed({
      W: st.span, L: st.length, H: st.eave, bays: bays(), spans: st.spans, type: st.type, crane: st.crane, roof: st.roof, walls: st.walls, extras: st.extras,
      mode: "cfg", pxW: r.width || 640, pxH: r.height || 480, fmt: fmtDraw, flash: reduced ? new Set() : fl,
      grey: { frame: !(dec.has("span") && dec.has("length") && dec.has("eave")), roof: !dec.has("roof"), walls: !dec.has("walls"), crane: !dec.has("crane"), span: !dec.has("span"), length: !dec.has("length"), eave: !dec.has("eave") },
    });
    svg.setAttribute("viewBox", vb);
    svg.innerHTML = inner;
  }

  let raf = 0;
  function update() {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; syncFields(); syncOut(); syncSheet(); draw(); });
  }
  function pulse(id) {
    const el = $(id);
    el.classList.remove("pulse");
    void el.offsetWidth;
    el.classList.add("pulse");
  }

  // ---- Actions
  $("printSheet").addEventListener("click", () => {
    document.body.classList.add("print-sheet");
    const done = () => { document.body.classList.remove("print-sheet"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    draw();
    window.print();
  });

  $("shareLink").addEventListener("click", async () => {
    const c = {};
    if (dec.has("type")) c.t = st.type;
    if (dec.has("span")) c.w = st.span;
    if (dec.has("length")) c.l = st.length;
    if (dec.has("eave")) c.h = st.eave;
    if (st.spans > 1) c.s = st.spans;
    if (dec.has("crane")) c.c = st.crane;
    if (dec.has("roof")) c.r = st.roof;
    if (dec.has("walls")) c.wl = st.walls;
    if (st.extras.size) c.x = [...st.extras];
    if (dec.has("site")) c.si = st.site;
    if (dec.has("start")) c.st = st.start;
    if (dec.has("land")) c.ld = st.land;
    const hash = `#cfg=${encodeURIComponent(JSON.stringify(c))}`;
    const ok = await copyText(`${location.origin}${location.pathname}${hash}`);
    try { history.replaceState(null, "", hash); } catch { /* ignore */ }
    toast(ok ? "Link copied. Send it to your engineer." : "Could not copy. Copy the address bar instead.");
  });

  $("toRfq").addEventListener("click", () => { if (typeof api.onToRfq === "function") api.onToRfq(snapshot()); });

  function setType(t) {
    if (!TYPES[t]) return;
    st.type = t;
    decide("type");
    syncChips();
    update();
  }
  function snapshot() {
    return {
      type: dec.has("type") ? st.type : null,
      span: dec.has("span") ? st.span : null,
      length: dec.has("length") ? st.length : null,
      eave: dec.has("eave") ? st.eave : null,
      crane: dec.has("crane") ? st.crane : null,
      site: dec.has("site") ? st.site : "",
      start: dec.has("start") ? st.start : null,
      land: dec.has("land") ? st.land : null,
    };
  }

  // ---- Shared link: #cfg={...}
  function fromHash() {
    const m = location.hash.match(/^#cfg=(.+)$/);
    if (!m) return false;
    let c;
    try { c = JSON.parse(decodeURIComponent(m[1])); } catch { return false; }
    if (!c || typeof c !== "object") return false;
    const inRange = (v, lo, hi) => typeof v === "number" && v >= lo && v <= hi;
    if (TYPES[c.t]) { st.type = c.t; dec.add("type"); }
    if (inRange(c.w, +ranges.span.min, +ranges.span.max)) { st.span = Math.round(c.w); dec.add("span"); }
    if (inRange(c.l, +ranges.length.min, +ranges.length.max)) { st.length = Math.round(c.l / BAY) * BAY; dec.add("length"); }
    if (inRange(c.h, +ranges.eave.min, +ranges.eave.max)) { st.eave = Math.round(c.h * 2) / 2; dec.add("eave"); }
    if ([1, 2, 3].includes(c.s)) st.spans = c.s;
    if (Object.prototype.hasOwnProperty.call(CRANES, c.c)) { st.crane = String(c.c); dec.add("crane"); }
    if (ROOFS[c.r]) { st.roof = c.r; dec.add("roof"); }
    if (WALLS[c.wl]) { st.walls = c.wl; dec.add("walls"); }
    if (Array.isArray(c.x)) c.x.filter((e) => EXTRAS[e]).forEach((e) => st.extras.add(e));
    if (typeof c.si === "string" && c.si.trim()) { st.site = c.si.trim().slice(0, 80); dec.add("site"); }
    if (Object.prototype.hasOwnProperty.call(STARTS, c.st)) { st.start = String(c.st); dec.add("start"); }
    if (LANDS[c.ld]) { st.land = c.ld; dec.add("land"); }
    ranges.span.value = String(st.span);
    ranges.length.value = String(st.length);
    ranges.eave.value = String(st.eave);
    site.value = st.site;
    return true;
  }

  const shared = fromHash();
  syncChips();
  syncSegs();
  refreshBubbles();
  syncFields(); syncOut(); syncSheet(); draw();
  if (shared) setTimeout(() => root.scrollIntoView({ behavior: "auto", block: "start" }), 60);

  let rz = 0;
  new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(draw); }).observe(svg);
  addEventListener("resize", () => form.querySelectorAll(".seg[data-field]").forEach(segPill));
  document.fonts?.ready?.then(() => form.querySelectorAll(".seg[data-field]").forEach(segPill));

  return api;
}
