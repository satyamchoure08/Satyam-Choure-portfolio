/* Patra Real Estate: behaviour. Content is in data.js. */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KIND = { rent: "To rent", sale: "For sale", commercial: "Shop & office" };
  const ORDER = { rent: 0, sale: 1, commercial: 2 };
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const narrow = window.matchMedia("(max-width:1040px)");

  /* ---------- formatting ---------- */
  const trim = n => String(Math.round(n * 100) / 100);
  function money(n) {
    if (n >= 10000000) return "₹" + trim(n / 10000000) + " Cr";
    if (n >= 100000) return "₹" + trim(n / 100000) + " L";
    return "₹" + n.toLocaleString("en-IN");
  }
  const monthly = l => l.kind !== "sale";
  const priceHTML = l => money(l.price) + (monthly(l) ? "<small>a month</small>" : "");
  const priceText = l => money(l.price) + (monthly(l) ? " a month" : "");
  function day(iso) { const [y, m, d] = iso.split("-").map(Number); return d + " " + MONTHS[m - 1] + " " + y; }
  const where = l => l.areas.length ? l.areas.join(", ") : "Nagpur, call for the locality";
  const waLink = msg => "https://wa.me/" + CONFIG.wa + "?text=" + encodeURIComponent(msg);

  /* ---------- state ---------- */
  const st = { kind: "", area: "", sort: "", id: null, photo: 0 };
  const byId = id => LISTINGS.find(l => l.id === id);

  function visible() {
    let out = LISTINGS.filter(l => (!st.kind || l.kind === st.kind) && (!st.area || l.areas.includes(st.area)));
    const sorts = {
      "": (a, b) => ORDER[a.kind] - ORDER[b.kind] || b.price - a.price,
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      new: (a, b) => b.posted.localeCompare(a.posted) || b.price - a.price,
    };
    return out.sort(sorts[st.sort]);
  }

  /* ---------- static text from CONFIG ---------- */
  function fillConfig() {
    $$("[data-phone]").forEach(el => { el.textContent = CONFIG.phone; });
    $$("[data-tel]").forEach(a => { a.href = "tel:" + CONFIG.tel; });
    $$("[data-count]").forEach(el => { el.textContent = LISTINGS.length; });
    $$("[data-address]").forEach(el => { el.innerHTML = CONFIG.address.map(esc).join("<br>"); });
    $$("[data-address-inline]").forEach(el => { el.textContent = CONFIG.address.join(", "); });
    $$("[data-maps]").forEach(a => { a.href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(CONFIG.maps); });
    $$("[data-checked]").forEach(el => { el.textContent = day(CONFIG.checked); });
    $("[data-since]").textContent = CONFIG.since;
    $("[data-listed]").textContent = CONFIG.listed.toLocaleString("en-IN");
    $("[data-followers]").textContent = CONFIG.followers.toLocaleString("en-IN");
  }

  /* ---------- hero photos + tally ---------- */
  function hero() {
    const picks = [["1576979844", "a"], ["1556332909", "b"]];
    $("#heroPhotos").innerHTML = picks.map(([id, mod]) => {
      const l = byId(id); if (!l || !l.photos.length) return "";
      const p = l.photos[0];
      return `<button class="shot shot--${mod}" type="button" data-open="${l.id}" aria-label="Open ${esc(l.title)}, ${esc(priceText(l))}">
        <img src="img/${p[0]}.webp" width="${p[1]}" height="${p[2]}" alt="${esc(l.title)}" ${mod === "a" ? 'fetchpriority="high"' : 'loading="lazy"'}>
        <span class="cap"><b>${money(l.price)}${monthly(l) ? " a month" : ""}</b>${esc(l.title)}</span></button>`;
    }).join("");

    const of = k => LISTINGS.filter(l => l.kind === k);
    const min = k => Math.min(...of(k).map(l => l.price)), max = k => Math.max(...of(k).map(l => l.price));
    const cells = [
      ["rent", `${of("rent").length} homes to rent`, `from ${money(min("rent"))} a month`],
      ["sale", `${of("sale").length} homes for sale`, `${money(min("sale"))} to ${money(max("sale"))}`],
      ["commercial", `${of("commercial").length} shops and offices`, `from ${money(min("commercial"))} a month`],
    ];
    $("#tally").innerHTML = cells.map(c => `<a href="#list" data-kind="${c[0]}"><b>${c[1]}</b><span>${c[2]}</span></a>`).join("");
  }

  /* ---------- filters ---------- */
  function filters() {
    const n = k => LISTINGS.filter(l => !k || l.kind === k).length;
    $("#seg").innerHTML = [["", "All"], ["rent", "To rent"], ["sale", "For sale"], ["commercial", "Shop & office"]]
      .map(([k, t]) => `<button type="button" data-kind="${k}" aria-pressed="${st.kind === k}">${t}<span>${n(k)}</span></button>`).join("");
    const counts = {};
    LISTINGS.forEach(l => l.areas.forEach(a => { counts[a] = (counts[a] || 0) + 1; }));
    const names = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));
    $("#areaSel").innerHTML = '<option value="">All areas</option>' + names.map(a => `<option value="${esc(a)}">${esc(a)} (${counts[a]})</option>`).join("");
    $("#askArea").innerHTML = "<option>Any area</option>" + names.map(a => `<option>${esc(a)}</option>`).join("");
    return counts;
  }

  /* ---------- rows ---------- */
  function rows() {
    const list = visible();
    $("#empty").hidden = list.length > 0;
    $("#rows").innerHTML = list.map(l => `
      <li class="row" data-id="${l.id}">
        <button class="row__btn" type="button" aria-expanded="false" aria-controls="viewer">
          <span class="row__kind row__kind--${l.kind}">${KIND[l.kind]}</span>
          <span class="row__title">${esc(l.title)}</span>
          <span class="row__price">${priceHTML(l)}</span>
          <span class="row__where">${esc(where(l))}</span>
        </button>
        <div class="row__slot"></div>
      </li>`).join("");
    if (!list.some(l => l.id === st.id)) st.id = narrow.matches ? null : (list[0] ? list[0].id : null);
    paint();
  }

  /* ---------- viewer ---------- */
  function viewerHTML(l) {
    const ph = l.photos, p = ph[st.photo] || ph[0];
    const stage = p
      ? `<img class="v__blur" src="img/t/${p[0]}.webp" alt="" aria-hidden="true">
         <img src="img/${p[0]}.webp" width="${p[1]}" height="${p[2]}" alt="${esc(l.title)}, photo ${st.photo + 1} of ${ph.length}">
         ${ph.length > 1 ? `<button class="v__nav v__nav--p" type="button" data-step="-1" aria-label="Previous photo">&#8249;</button>
         <button class="v__nav v__nav--n" type="button" data-step="1" aria-label="Next photo">&#8250;</button>
         <span class="v__count">${st.photo + 1} / ${ph.length}</span>` : ""}`
      : `<div class="v__none"><b>Photos on request</b><span>Call and Manoj will send them to you.</span></div>`;
    const thumbs = ph.length > 1 ? `<div class="v__thumbs">${ph.map((x, i) =>
      `<button type="button" data-photo="${i}" aria-label="Photo ${i + 1}" aria-current="${i === st.photo}"><img src="img/t/${x[0]}.webp" alt="" loading="lazy"></button>`).join("")}</div>` : "";
    const facts = l.facts.map(([k, v]) => `<div${v.length > 22 ? ' class="wide"' : ""}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
    const msg = `Hello, I am asking about the ${l.title} (${priceText(l)}) on your website. Ref ${l.id}.`;
    return `
      <div class="v__stage">${stage}</div>${thumbs}
      <div class="v__body">
        <p class="v__price">${priceHTML(l)}</p>
        <h3 class="v__title">${esc(l.title)}</h3>
        <p class="v__note">${esc(l.note)}</p>
        ${l.areas.length ? `<ul class="v__areas" aria-label="Available in">${l.areas.map(a => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}
        <dl class="v__facts">${facts}</dl>
        <div class="v__cta">
          <a class="btn btn--solid" href="tel:${CONFIG.tel}">Call about this</a>
          <a class="btn btn--line" href="${waLink(msg)}" target="_blank" rel="noopener">Ask on WhatsApp</a>
        </div>
        <p class="v__meta">Listed ${day(l.posted)}. Ref ${l.id}.</p>
      </div>`;
  }

  function paint() {
    const v = $("#viewer"), l = st.id && byId(st.id);
    $$(".row").forEach(r => {
      const on = r.dataset.id === st.id;
      r.classList.toggle("is-on", on);
      $(".row__btn", r).setAttribute("aria-expanded", on);
    });
    if (!l) { v.innerHTML = ""; $(".board").appendChild(v); return; }
    v.innerHTML = viewerHTML(l);
    const row = $(`.row[data-id="${l.id}"]`);
    if (narrow.matches && row) $(".row__slot", row).appendChild(v);
    else $(".board").appendChild(v);
  }

  function open(id, scroll) {
    const l = byId(id); if (!l) return;
    if (st.kind && l.kind !== st.kind) st.kind = "";
    if (st.area && !l.areas.includes(st.area)) { st.area = ""; $("#areaSel").value = ""; }
    st.id = id; st.photo = 0;
    filters(); syncMap(); rows();
    if (scroll) {
      const row = $(`.row[data-id="${id}"]`);
      (narrow.matches && row ? row : $("#list")).scrollIntoView({ block: "start" });
    }
  }

  /* ---------- map ---------- */
  let areaCounts = {};
  function map() {
    const pts = Object.keys(MAP).filter(a => areaCounts[a]);
    const max = Math.max(...pts.map(a => areaCounts[a]));
    const xy = a => MAP[a];
    const line = names => names.filter(n => MAP[n]).map((n, i) => (i ? "L" : "M") + xy(n)[0] + " " + xy(n)[1]).join(" ");
    const roads = [["Civil Lines", "Sadar", "Mankapur", "Koradi Road"], ["Sadar", "Indora", "Kamptee Road"], ["Mankapur", "Zingabai Takli", "Godhani Road"], ["Sadar", "Friends Colony", "Gorewada"], ["Mankapur", "Jaripatka", "Indora"]];
    const left = new Set(["Kamptee Road", "Indora", "Jaripatka"]);
    $("#map").innerHTML = `
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${roads.map(r => `<path d="${line(r)}" fill="none" stroke="rgba(238,241,231,.22)" stroke-width=".35" vector-effect="non-scaling-stroke" style="stroke-width:1.5px"/>`).join("")}
      </svg>
      <span class="map__n">North &uarr;</span>
      ${pts.map(a => {
        const c = areaCounts[a], size = 1.5 + 1.5 * (c / max);
        return `<button class="map__dot${left.has(a) ? " map__dot--l" : ""}" type="button" data-area="${esc(a)}" aria-pressed="false" style="left:${xy(a)[0]}%;top:${xy(a)[1]}%;--r:${size / 2 + .2}rem" aria-label="${esc(a)}, ${c} properties">
          <i style="width:${size}rem;height:${size}rem">${c}</i><span>${esc(a)}${a === "Mankapur" ? " (office)" : ""}</span></button>`;
      }).join("")}
      
      <span class="map__note">Schematic, not to scale.</span>`;
    const rest = Object.keys(areaCounts).filter(a => !MAP[a]).sort();
    $("#also").textContent = rest.length ? "Also on the list: " + rest.join(", ") + "." : "";
  }
  function syncMap() { $$(".map__dot").forEach(b => b.setAttribute("aria-pressed", b.dataset.area === st.area)); }

  /* ---------- events ---------- */
  function setKind(k) { st.kind = k; st.id = null; filters(); $("#areaSel").value = st.area; rows(); }
  function setArea(a) { st.area = a; st.id = null; $("#areaSel").value = a; syncMap(); rows(); }

  document.addEventListener("click", e => {
    const t = e.target.closest("button, a"); if (!t) return;
    if (t.matches(".row__btn")) {
      const id = t.closest(".row").dataset.id;
      if (narrow.matches && st.id === id) { st.id = null; paint(); return; }
      st.id = id; st.photo = 0; paint();
      if (narrow.matches) t.closest(".row").scrollIntoView({ block: "start" });
    } else if (t.dataset.step) {
      const n = byId(st.id).photos.length; st.photo = (st.photo + Number(t.dataset.step) + n) % n; paint();
    } else if (t.dataset.photo) { st.photo = Number(t.dataset.photo); paint(); }
    else if (t.closest("#seg")) setKind(t.dataset.kind);
    else if (t.closest("#tally")) setKind(t.dataset.kind);
    else if (t.dataset.area !== undefined && t.closest("#map")) { setArea(st.area === t.dataset.area ? "" : t.dataset.area); $("#list").scrollIntoView(); }
    else if (t.dataset.open) open(t.dataset.open, true);
    else if (t.id === "clear") { st.kind = ""; st.area = ""; $("#areaSel").value = ""; filters(); syncMap(); rows(); }
  });
  $("#areaSel").addEventListener("change", e => setArea(e.target.value));
  $("#sortSel").addEventListener("change", e => { st.sort = e.target.value; rows(); });
  document.addEventListener("keydown", e => {
    if (!st.id || !e.target.closest(".viewer, .row")) return;
    const n = byId(st.id).photos.length; if (n < 2) return;
    if (e.key === "ArrowRight") { st.photo = (st.photo + 1) % n; paint(); }
    if (e.key === "ArrowLeft") { st.photo = (st.photo - 1 + n) % n; paint(); }
  });
  narrow.addEventListener("change", () => { if (!narrow.matches && !st.id) { const l = visible()[0]; st.id = l ? l.id : null; } paint(); });

  $("#ask").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target), name = String(f.get("name") || "").trim();
    $("#askErr").hidden = !!name;
    if (!name) { e.target.elements.name.focus(); return; }
    const parts = [`Hello, this is ${name}.`, `I want to: ${f.get("want")}.`, `Size: ${f.get("size")}.`, `Area: ${f.get("area")}.`];
    if (String(f.get("budget") || "").trim()) parts.push(`Budget: ${String(f.get("budget")).trim()}.`);
    window.open(waLink(parts.join(" ")), "_blank", "noopener");
  });

  /* ---------- start ---------- */
  fillConfig(); hero(); areaCounts = filters(); map(); rows();
})();
