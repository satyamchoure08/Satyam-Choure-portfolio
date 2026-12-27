// Isometric line drawing of a portal-frame PEB shed, built from the chosen sizes.
// Pure geometry (frames, bays, purlins, sheeting). No prices, no steel weights.
const C = Math.cos(Math.PI / 6);
const S = 0.5;
const P = (x, y, z) => [(x - y) * C, (x + y) * S - z];
const n2 = (v) => Math.round(v * 100) / 100;
const q = (p) => { const [a, b] = P(p[0], p[1], p[2]); return `${n2(a)} ${n2(b)}`; };
const seg = (a, b) => `M${q(a)}L${q(b)}`;
const POLY = (pts) => `M${pts.map(q).join("L")}Z`;
const LINE = (pts) => `M${pts.map(q).join("L")}`;

export function drawShed(o) {
  const W = o.W, Ln = o.L, H = o.H;
  const bays = Math.max(1, o.bays | 0);
  const spans = o.spans || 1;
  const seq = o.mode === "seq";
  const g = o.grey || {};
  const fl = o.flash || new Set();
  const ex = o.extras || new Set();
  const fmt = o.fmt || ((m) => `${m.toFixed(1)} M`);
  const rise = (W / 2) * 0.1;
  const RZ = H + rise;
  const zr = (y) => H + rise * (1 - Math.abs(y - W / 2) / (W / 2));
  const bay = Ln / bays;
  const xs = Array.from({ length: bays + 1 }, (_, i) => i * bay);
  const bh = o.walls === "brick" ? Math.max(0, Math.min(3, H - 1.5)) : 0;

  // View box from the key points (building + dimension lines + roof accessories)
  const key = [[-0.8, -0.8, 0], [Ln + 4.8, -0.8, 0], [-0.8, W + 4.8, 0], [Ln + 4.8, W + 4.8, 0], [0, W / 2, RZ + 1.7], [Ln, W / 2, RZ + 1.7], [Ln + 3.8, W, H + 0.6], [0, 0, H + 0.6]];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const k of key) {
    const [a, b] = P(k[0], k[1], k[2]);
    x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b);
  }
  const padX = (x1 - x0) * 0.035, padY = (y1 - y0) * 0.05;
  x0 -= padX; x1 += padX; y0 -= padY; y1 += padY;
  const vw = x1 - x0, vh = y1 - y0;
  const u = Math.max(vw / (o.pxW || 800), vh / (o.pxH || 600));
  const sw = (k) => +(k * u).toFixed(4);
  const dash = `${sw(5)} ${sw(4)}`;

  const out = [];
  const grp = (name, inner, extra = "") => { if (inner) out.push(`<g class="g ${name}${extra ? ` ${extra}` : ""}">${inner}</g>`); };
  const path = (d, cls, w, more = "") => (d ? `<path d="${d}"${cls ? ` class="${cls}"` : ""} stroke-width="${sw(w)}"${more}/>` : "");

  const gable0 = [[0, 0, 0], [0, W, 0], [0, W, H], [0, W / 2, RZ], [0, 0, H]];
  const side0 = [[0, 0, 0], [Ln, 0, 0], [Ln, 0, H], [0, 0, H]];
  const sideW = [[0, W, 0], [Ln, W, 0], [Ln, W, H], [0, W, H]];
  const gableL = [[Ln, 0, 0], [Ln, W, 0], [Ln, W, H], [Ln, W / 2, RZ], [Ln, 0, H]];
  const roofA = [[0, W / 2, RZ], [Ln, W / 2, RZ], [Ln, W, H], [0, W, H]];
  const roofB = [[0, 0, H], [Ln, 0, H], [Ln, W / 2, RZ], [0, W / 2, RZ]];

  const wallsKnown = !!o.walls && !g.walls;
  const roofKnown = !!o.roof && !g.roof;
  const wallCls = o.walls === "puf" ? "fp" : "fw";

  // Ground
  grp("g-ground", `<path class="ground" d="${POLY([[0, 0, 0], [Ln, 0, 0], [Ln, W, 0], [0, W, 0]])}"/>`);

  // Back walls
  if (wallsKnown) {
    let s = path(POLY(side0), wallCls, 0.9) + path(POLY(gable0), wallCls, 0.9);
    if (bh > 0) s += path(POLY([[0, 0, 0], [Ln, 0, 0], [Ln, 0, bh], [0, 0, bh]]), "fb", 0.9) + path(POLY([[0, 0, 0], [0, W, 0], [0, W, bh], [0, 0, bh]]), "fb", 0.9);
    grp("g-back g-sheet", s, fl.has("walls") ? "flash" : "");
  }

  // Foundation: pedestals + anchor bolts
  const colYs = [0, W];
  for (let k = 1; k < spans; k++) colYs.push((W * k) / spans);
  let ped = "", bolts = "";
  for (const x of xs) for (const y of colYs) {
    const h = 0.45;
    ped += POLY([[x - h, y - h, 0], [x + h, y - h, 0], [x + h, y + h, 0], [x - h, y + h, 0]]);
    for (const [dx, dy] of [[-0.2, -0.2], [0.2, 0.2]]) bolts += `M${q([x + dx, y + dy, 0])}l0 0`;
  }
  const fCls = !seq && g.frame ? "gy" : "";
  grp("g-found", path(ped, `ped ${fCls}`.trim(), 0.9) + path(bolts, fCls, 2.6), !seq && fl.has("frame") ? "flash" : "");

  // Primary frames (portal frames + interior columns + eave struts + ridge)
  const step = Math.min(60, 760 / (bays + 1));
  let prim = "";
  const lng = seg([0, 0, H], [Ln, 0, H]) + seg([0, W, H], [Ln, W, H]) + seg([0, W / 2, RZ], [Ln, W / 2, RZ]);
  if (seq) {
    xs.forEach((x, i) => {
      prim += `<path d="${LINE([[x, 0, 0], [x, 0, H], [x, W / 2, RZ], [x, W, H], [x, W, 0]])}" pathLength="1" stroke-width="${sw(1.7)}" style="transition-delay:${Math.round(i * step)}ms"/>`;
    });
    [seg([0, 0, H], [Ln, 0, H]), seg([0, W, H], [Ln, W, H]), seg([0, W / 2, RZ], [Ln, W / 2, RZ])].forEach((d) => {
      prim += `<path d="${d}" pathLength="1" stroke-width="${sw(1.2)}" style="transition-delay:${Math.round(bays * step + 120)}ms"/>`;
    });
    grp("g-primary", prim);
  } else {
    let d = "";
    for (const x of xs) {
      d += LINE([[x, 0, 0], [x, 0, H], [x, W / 2, RZ], [x, W, H], [x, W, 0]]);
      for (let k = 1; k < spans; k++) { const y = (W * k) / spans; d += seg([x, y, 0], [x, y, zr(y)]); }
    }
    grp("g-primary", path(d + lng, g.frame ? "gy" : "", 1.5), fl.has("frame") ? "flash" : "");
  }

  // Secondary: purlins, girts, bracing
  let sec = "";
  const np = Math.max(2, Math.min(8, Math.round(W / 2 / 2.2)));
  for (let k = 1; k <= np; k++) {
    const t = k / (np + 1);
    const ya = W / 2 + t * (W / 2), yb = W / 2 - t * (W / 2);
    sec += seg([0, ya, zr(ya)], [Ln, ya, zr(ya)]) + seg([0, yb, zr(yb)], [Ln, yb, zr(yb)]);
  }
  for (let z = bh ? bh + 0.4 : 1.6; z < H - 0.5; z += 1.7) {
    sec += seg([0, 0, z], [Ln, 0, z]) + seg([0, W, z], [Ln, W, z]) + seg([0, 0, z], [0, W, z]) + seg([Ln, 0, z], [Ln, W, z]);
  }
  const braced = new Set([0, bays - 1]);
  if (bays >= 8) braced.add(Math.floor(bays / 2));
  for (const i of braced) {
    if (i < 0 || i >= bays) continue;
    const xa = xs[i], xb = xs[i + 1];
    sec += seg([xa, W / 2, RZ], [xb, W, H]) + seg([xa, W, H], [xb, W / 2, RZ]) + seg([xa, W / 2, RZ], [xb, 0, H]) + seg([xa, 0, H], [xb, W / 2, RZ]);
    sec += seg([xa, 0, 0], [xb, 0, H]) + seg([xa, 0, H], [xb, 0, 0]) + seg([xa, W, 0], [xb, W, H]) + seg([xa, W, H], [xb, W, 0]);
  }
  grp("g-secondary", path(sec, !seq && g.frame ? "gy" : "", 0.75), !seq && fl.has("frame") ? "flash" : "");

  // EOT crane (configurator only)
  if (!seq && H >= 5) {
    const zc = H - 1.6;
    if (g.crane) {
      grp("g-crane", path(seg([0, 0.6, zc], [Ln, 0.6, zc]) + seg([0, W - 0.6, zc], [Ln, W - 0.6, zc]), "gy", 1.1, ` stroke-dasharray="${dash}"`));
    } else if (o.crane && o.crane !== "none") {
      let run = seg([0, 0.6, zc], [Ln, 0.6, zc]) + seg([0, W - 0.6, zc], [Ln, W - 0.6, zc]);
      for (const x of xs) run += seg([x, 0, zc], [x, 0.6, zc]) + seg([x, W, zc], [x, W - 0.6, zc]);
      const xb = Math.max(bay * 0.5, Ln * 0.42), zb = zc + 0.35, yt = W * 0.55;
      const bridge = seg([xb, 0.6, zb], [xb, W - 0.6, zb]) + seg([xb + 1.1, 0.6, zb], [xb + 1.1, W - 0.6, zb]) + seg([xb - 0.4, 0.6, zb], [xb + 1.5, 0.6, zb]) + seg([xb - 0.4, W - 0.6, zb], [xb + 1.5, W - 0.6, zb]);
      const trolley = POLY([[xb - 0.1, yt, zb + 0.5], [xb + 1.2, yt, zb + 0.5], [xb + 1.2, yt + 1.3, zb + 0.5], [xb - 0.1, yt + 1.3, zb + 0.5]]);
      const hx = xb + 0.55, hy = yt + 0.65, hz = Math.max(1.4, zc - 2.6);
      const [hcx, hcy] = P(hx, hy, hz);
      const [tx, ty] = P(xb + 0.5, W - 0.6, zb + 1.5);
      const tons = parseInt(o.crane, 10);
      const label = tons > 0 ? `EOT ${tons} T` : "EOT CRANE";
      grp("g-crane",
        path(run, "", 1.5) + path(bridge, "", 1.9) + path(trolley, "solid", 0.8) + path(seg([hx, hy, zb + 0.45], [hx, hy, hz + 0.3]), "", 0.9) +
        `<circle cx="${n2(hcx)}" cy="${n2(hcy)}" r="${sw(4.4)}" class="hook" stroke="#0B0B0C" stroke-width="${sw(1.2)}"/>` +
        `<text x="${n2(tx)}" y="${n2(ty)}" font-size="${sw(10)}" stroke-width="${sw(3)}" text-anchor="middle">${label}</text>`,
        fl.has("crane") ? "flash" : "");
    }
  }

  // Mezzanine (configurator only)
  if (!seq && ex.has("mezz")) {
    const zm = Math.min(4, Math.max(2.8, H * 0.5));
    const xm = Math.min(Ln, Math.max(bay * 2, Math.min(3, bays) * bay));
    let posts = "";
    for (const x of xs) if (x > 0 && x <= xm + 0.01) posts += seg([x, W / 2, 0], [x, W / 2, zm]);
    const rail = seg([xm, 0, zm + 1], [xm, W, zm + 1]) + seg([xm, 0, zm], [xm, 0, zm + 1]) + seg([xm, W, zm], [xm, W, zm + 1]);
    grp("g-mezz", path(POLY([[0, 0, zm], [xm, 0, zm], [xm, W, zm], [0, W, zm]]), "fw", 1.1, ' style="fill-opacity:.75"') + path(posts + rail, "", 1));
  }

  // Front walls: side wall + gable, ribs, brick band, doors
  if (wallsKnown) {
    let s = path(POLY(sideW), wallCls, 0.9) + path(POLY(gableL), wallCls, 0.9);
    let ribs = "";
    if (o.walls === "puf") {
      for (let z = bh + 1; z < H - 0.05; z += 1) ribs += seg([0, W, z], [Ln, W, z]) + seg([Ln, 0, z], [Ln, W, z]);
    } else {
      const st = Math.max(0.9, Ln / 64);
      for (let x = st; x < Ln - 0.01; x += st) ribs += seg([x, W, bh], [x, W, H]);
      const sg = Math.max(0.9, W / 26);
      for (let y = sg; y < W - 0.01; y += sg) ribs += seg([Ln, y, bh], [Ln, y, zr(y)]);
    }
    s += path(ribs, "rib", 0.7);
    if (bh > 0) {
      s += path(POLY([[0, W, 0], [Ln, W, 0], [Ln, W, bh], [0, W, bh]]), "fb", 0.9) + path(POLY([[Ln, 0, 0], [Ln, W, 0], [Ln, W, bh], [Ln, 0, bh]]), "fb", 0.9);
      let courses = "";
      for (let z = 0.6; z < bh - 0.05; z += 0.6) courses += seg([0, W, z], [Ln, W, z]) + seg([Ln, 0, z], [Ln, W, z]);
      s += path(courses, "rib", 0.6);
    }
    // Rolling shutters
    const dh = Math.min(4.5, H - 1.2), dw = Math.min(4, bay * 0.6);
    if (dh >= 2) {
      let centers;
      if (o.type === "warehouse" || o.type === "logistics") { centers = []; for (let i = 0; i < bays; i += 2) centers.push(xs[i] + bay / 2); }
      else if (bays >= 4) centers = [xs[1] + bay / 2, xs[bays - 2] + bay / 2];
      else centers = [Ln / 2];
      let d = "", slats = "";
      for (const c of centers) {
        d += POLY([[c - dw / 2, W, 0], [c + dw / 2, W, 0], [c + dw / 2, W, dh], [c - dw / 2, W, dh]]);
        for (let z = 0.5; z < dh; z += 0.5) slats += seg([c - dw / 2, W, z], [c + dw / 2, W, z]);
      }
      if (!["warehouse", "logistics", "cold"].includes(o.type)) {
        const gw = Math.min(5, W * 0.28), gh = Math.min(5, H - 1);
        d += POLY([[Ln, W / 2 - gw / 2, 0], [Ln, W / 2 + gw / 2, 0], [Ln, W / 2 + gw / 2, gh], [Ln, W / 2 - gw / 2, gh]]);
        for (let z = 0.5; z < gh; z += 0.5) slats += seg([Ln, W / 2 - gw / 2, z], [Ln, W / 2 + gw / 2, z]);
      }
      s += path(d, "door", 0.9) + path(slats, "rib", 0.6);
    }
    grp("g-front g-sheet", s, fl.has("walls") ? "flash" : "");
  }

  // Roof sheeting
  if (roofKnown) {
    const rc = o.roof === "puf" ? "fp" : "fr";
    let s = path(POLY(roofB), rc, 0.9) + path(POLY(roofA), rc, 0.9);
    const base = Math.max(0.9, Ln / 70);
    const st = o.roof === "seam" ? base * 1.8 : o.roof === "puf" ? base * 2.6 : base;
    let ribs = "";
    for (let x = st; x < Ln - 0.01; x += st) ribs += seg([x, W / 2, RZ], [x, W, H]) + seg([x, W / 2, RZ], [x, 0, H]);
    s += path(ribs, "rib", o.roof === "seam" ? 1 : 0.7);
    if (o.roof === "sky") {
      let sk = "";
      for (let i = 1; i < bays; i += 3) {
        const xa = xs[i] + bay * 0.35, xb = xa + Math.min(1.4, bay * 0.3);
        for (const side of [1, -1]) {
          const ya = W / 2 + side * 0.14 * (W / 2), yb = W / 2 + side * 0.86 * (W / 2);
          sk += POLY([[xa, ya, zr(ya)], [xb, ya, zr(ya)], [xb, yb, zr(yb)], [xa, yb, zr(yb)]]);
        }
      }
      s += path(sk, "sky", 0.9);
    }
    s += path(seg([0, W / 2, RZ], [Ln, W / 2, RZ]), "", 1.2);
    grp("g-roof g-sheet", s, fl.has("roof") ? "flash" : "");
  }

  // Accessories: turbo ventilators, louvers, canopy
  let acc = "";
  if (seq || ex.has("vent")) {
    let stems = "", domes = "";
    for (let i = 0; i < bays; i += 2) {
      const xm = xs[i] + bay / 2;
      stems += seg([xm, W / 2, RZ], [xm, W / 2, RZ + 0.45]);
      const [cx, cy] = P(xm, W / 2, RZ + 0.8);
      domes += `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${n2(Math.max(0.42, 3.2 * u))}" class="fw" stroke="#0B0B0C" stroke-width="${sw(1)}"/>`;
    }
    acc += path(stems, "", 1) + domes;
  }
  if (!seq && ex.has("louver")) {
    const lw = Math.min(3, W * 0.2), za = Math.max(1, H - 1.5), zb = H - 0.4;
    let sl = "";
    for (let z = za + 0.25; z < zb; z += 0.25) sl += seg([Ln, W / 2 - lw / 2, z], [Ln, W / 2 + lw / 2, z]);
    acc += path(POLY([[Ln, W / 2 - lw / 2, za], [Ln, W / 2 + lw / 2, za], [Ln, W / 2 + lw / 2, zb], [Ln, W / 2 - lw / 2, zb]]), "door", 0.9) + path(sl, "", 0.6);
  }
  if (!seq && ex.has("canopy")) {
    const mid = Math.max(0, Math.floor(bays / 2) - 1);
    const xa = xs[mid], xb = xs[Math.min(bays, mid + 2)];
    const zc = Math.min(H - 0.8, 5);
    acc += path(POLY([[xa, W, zc], [xb, W, zc], [xb, W + 3, zc - 0.3], [xa, W + 3, zc - 0.3]]), "fr", 1) + path(seg([xa, W + 3, zc - 0.3], [xa, W, zc + 1.3]) + seg([xb, W + 3, zc - 0.3], [xb, W, zc + 1.3]), "", 0.8);
  }
  grp("g-acc", acc);

  // Dashed grey envelope: what is still to decide
  if (seq || g.frame || !roofKnown || !wallsKnown) {
    const e = LINE([[0, 0, 0], [Ln, 0, 0], [Ln, W, 0], [0, W, 0], [0, 0, 0]]) + seg([0, 0, 0], [0, 0, H]) + seg([Ln, 0, 0], [Ln, 0, H]) + seg([Ln, W, 0], [Ln, W, H]) + seg([0, W, 0], [0, W, H]) +
      LINE([[0, 0, H], [0, W / 2, RZ], [0, W, H]]) + LINE([[Ln, 0, H], [Ln, W / 2, RZ], [Ln, W, H]]) + seg([0, 0, H], [Ln, 0, H]) + seg([0, W, H], [Ln, W, H]) + seg([0, W / 2, RZ], [Ln, W / 2, RZ]);
    grp("g-outline", path(e, "gy", 1.1, ` stroke-dasharray="${dash}"`));
  }

  // Dimension lines
  const fs = sw(10.5);
  const text = (p, rot, str, cls) => {
    const [a, b] = P(p[0], p[1], p[2]);
    return `<text x="${n2(a)}" y="${n2(b)}" font-size="${fs}" stroke-width="${sw(3.2)}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rot} ${n2(a)} ${n2(b)})"${cls ? ` class="${cls}"` : ""}>${str}</text>`;
  };
  const dimGrp = (cls, flashKey, lines, ends, label) => `<g class="${cls}${!seq && fl.has(flashKey) ? " flash" : ""}">${path(lines, cls, 0.9)}${path(ends, cls, 4.4)}${label}</g>`;
  const lc = !seq && g.length ? "gy" : "", sc = !seq && g.span ? "gy" : "", ec = !seq && g.eave ? "gy" : "";
  const dl = [0, W + 2.6, 0], dr = [Ln, W + 2.6, 0];
  let dims = dimGrp(lc, "length", seg([0, W + 0.5, 0], [0, W + 3.1, 0]) + seg([Ln, W + 0.5, 0], [Ln, W + 3.1, 0]) + seg(dl, dr), `M${q(dl)}l0 0M${q(dr)}l0 0`, text([Ln / 2, W + 4.1, 0], 30, `LENGTH ${fmt(Ln)} · ${bays} × ${fmt(bay)}`, lc));
  const sa = [Ln + 2.6, 0, 0], sb = [Ln + 2.6, W, 0];
  dims += dimGrp(sc, "span", seg([Ln + 0.5, 0, 0], [Ln + 3.1, 0, 0]) + seg([Ln + 0.5, W, 0], [Ln + 3.1, W, 0]) + seg(sa, sb), `M${q(sa)}l0 0M${q(sb)}l0 0`, text([Ln + 4.1, W / 2, 0], -30, `SPAN ${fmt(W)}`, sc));
  const ea = [Ln + 2.2, W, 0], eb = [Ln + 2.2, W, H];
  dims += dimGrp(ec, "eave", seg([Ln + 0.5, W, H], [Ln + 2.7, W, H]) + seg(ea, eb), `M${q(ea)}l0 0M${q(eb)}l0 0`, text([Ln + 3.3, W, H / 2], -90, `EAVE ${fmt(H)}`, ec));
  grp("g-dims", dims);

  // 1.75 m person for scale
  const px = Ln * 0.86, py = W + 1.5;
  const body = seg([px - 0.12, py, 0], [px, py, 0.85]) + seg([px + 0.12, py, 0], [px, py, 0.85]) + seg([px, py, 0.85], [px, py, 1.45]) + seg([px, py - 0.25, 1.2], [px, py + 0.25, 1.2]);
  const [hx, hy] = P(px, py, 1.62);
  grp("g-person", path(body, "", 1.3) + `<circle cx="${n2(hx)}" cy="${n2(hy)}" r="${n2(Math.max(0.16, 1.9 * u))}" class="solid"/>`);

  return { vb: `${n2(x0)} ${n2(y0)} ${n2(vw)} ${n2(vh)}`, svg: out.join("") };
}
