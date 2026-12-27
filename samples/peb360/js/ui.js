// Shared helpers. Company details come from the page's own JSON (#site-cfg), written by build.mjs from sites/<slug>/site.mjs.
const cfgEl = document.getElementById("site-cfg");
export const CFG = cfgEl ? JSON.parse(cfgEl.textContent) : {};
export const WA = CFG.wa || "";
export const PHONE = CFG.phone || "";
const KEY = CFG.slug || "site";
export const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

export const nf = (n, d = 0) => (Number.isFinite(n) ? n : 0).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d });

let toastTimer = 0;
export function toast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-on"), 1700);
}

export async function copyText(s) {
  try {
    await navigator.clipboard.writeText(s);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = s;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

export const store = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* storage blocked */ } },
};

export function rfqNumber() {
  let n = store.get(`${KEY}-rfq-no`);
  if (!n) {
    const d = new Date();
    const p = (v) => String(v).padStart(2, "0");
    n = `${CFG.rfqPrefix || "RFQ"}-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`;
    store.set(`${KEY}-rfq-no`, n);
  }
  return n;
}

// Sliding selection pill for segmented controls (.seg)
export function segPill(seg) {
  if (!seg) return;
  let pill = seg.querySelector(".seg__pill");
  if (!pill) {
    pill = document.createElement("span");
    pill.className = "seg__pill";
    pill.setAttribute("aria-hidden", "true");
    seg.prepend(pill);
  }
  const on = seg.querySelector('[aria-pressed="true"]');
  if (!on || !on.offsetWidth) { pill.style.opacity = on ? "1" : "0"; return; }
  pill.style.opacity = "1";
  pill.style.width = `${on.offsetWidth}px`;
  pill.style.transform = `translateX(${on.offsetLeft - 3}px)`;
  pill.style.left = "3px";
}

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const storeKey = (k) => `${KEY}-${k}`;
