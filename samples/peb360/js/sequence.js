// Build sequence: a shed drawing that turns from grey to black, step by step, as you scroll.
// Each step names the drawing stage it shows (data-stage, 1–7); sites may have fewer steps than stages.
import { drawShed } from "./shed.js";

export function initSequence({ reduced }) {
  const sec = document.getElementById("sequence");
  if (!sec) return;
  const svg = document.getElementById("seqSvg");
  const steps = [...sec.querySelectorAll(".step")];
  const ticks = [...sec.querySelectorAll(".seq__ticks i")];
  const num = document.getElementById("seqNum");
  const name = document.getElementById("seqName");
  const stamp = document.getElementById("seqStamp");
  const params = { W: 24, L: 60, H: 6, bays: 8, spans: 1, type: "industrial", walls: "brick", roof: "sky", extras: new Set(["vent"]), mode: "seq" };
  const stageOf = (i) => Number(steps[i]?.dataset.stage) || i + 1;
  let cur = reduced ? steps.length - 1 : 0;
  let stage = stageOf(cur);
  let lastW = 0, lastH = 0;

  function apply() {
    const tog = (sel, on) => svg.querySelectorAll(sel).forEach((el) => el.classList.toggle("on", on));
    tog(".g-ground,.g-dims,.g-person", stage >= 1);
    tog(".g-outline", stage >= 1 && stage <= 2);
    tog(".g-found", stage >= 2);
    tog(".g-primary", stage >= 3);
    svg.querySelectorAll(".g-primary").forEach((el) => el.classList.toggle("painted", stage >= 4));
    tog(".g-secondary", stage >= 5);
    tog(".g-sheet", stage >= 6);
    tog(".g-acc", stage >= 7);
    ticks.forEach((t, i) => t.classList.toggle("is-on", i <= cur));
    num.textContent = String(cur + 1).padStart(2, "0");
    name.textContent = steps[cur]?.querySelector("h3")?.textContent || "";
    stamp.classList.toggle("is-on", cur === steps.length - 1);
    steps.forEach((s, i) => s.classList.toggle("is-active", reduced || i === cur));
  }

  function render() {
    const r = svg.getBoundingClientRect();
    if (svg.childElementCount && Math.abs(r.width - lastW) < 2 && Math.abs(r.height - lastH) < 2) return;
    lastW = r.width; lastH = r.height;
    const { vb, svg: inner } = drawShed({ ...params, pxW: r.width || 700, pxH: r.height || 520 });
    svg.classList.add("no-anim");
    svg.setAttribute("viewBox", vb);
    svg.innerHTML = inner;
    apply();
    svg.getBoundingClientRect();
    requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove("no-anim")));
  }

  if (!reduced) {
    const mobile = matchMedia("(max-width: 900px)").matches;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const i = steps.indexOf(e.target);
        if (i !== cur) { cur = i; stage = stageOf(i); apply(); }
      }
    }, { rootMargin: mobile ? "-62% 0px -30% 0px" : "-45% 0px -50% 0px" });
    steps.forEach((s) => io.observe(s));
  }

  render();
  let raf = 0;
  new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); }).observe(svg);
}
