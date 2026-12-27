// Cost-of-delay meter. Defaults are the example on peb360.com/grey-areas-in-peb:
// ₹25 lakh saved on a 100 t building, ₹15 lakh/month godown rent, 2 months late.
import { nf } from "./ui.js";

export function initStandard() {
  const $ = (id) => document.getElementById(id);
  const saved = $("dmSaved"), rent = $("dmRent"), months = $("dmMonths");
  if (!saved || !rent || !months) return;
  const lakh = (v) => `₹${nf(v, v % 1 ? 1 : 0)} lakh`;
  const update = () => {
    const sv = Number(saved.value), rt = Number(rent.value), mo = Number(months.value);
    const cost = rt * mo;
    $("dmSavedV").textContent = lakh(sv);
    $("dmRentV").textContent = `${lakh(rt)} / month`;
    $("dmMonthsV").textContent = `${nf(mo, mo % 1 ? 1 : 0)} month${mo === 1 ? "" : "s"}`;
    const max = Math.max(sv, cost, 1);
    $("dmBarSaved").style.setProperty("--w", (sv / max).toFixed(4));
    $("dmBarCost").style.setProperty("--w", (cost / max).toFixed(4));
    $("dmSavedOut").textContent = lakh(sv);
    $("dmCostOut").textContent = lakh(cost);
    const diff = cost - sv;
    const v = $("dmVerdict");
    if (mo === 0) v.innerHTML = "On time, the saving stays a saving.";
    else if (diff > 0) v.innerHTML = `The cheaper quote ends up costing <b>${lakh(diff)} more</b>.`;
    else if (diff < 0) v.innerHTML = `The saving survives by <b>${lakh(-diff)}</b>, only if the date holds.`;
    else v.innerHTML = "The delay wipes out the whole saving.";
  };
  [saved, rent, months].forEach((i) => i.addEventListener("input", update));
  update();
}
