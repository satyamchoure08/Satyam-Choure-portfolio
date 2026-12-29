/* Tiny motion: marks what should move and tells it when it is on screen. All movement itself is in micro.css. */
(() => {
const D = document, R = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
/* iPhones only show a press when something listens for touch. Never do this on Android: it makes slow phones wait before scrolling. */
if (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) D.addEventListener('touchstart', () => {}, { passive: true });

/* numbers become little meters; screen readers still get the plain number */
if (!calm) $$('.fx b:not(.sm),.yr,.sg h3 span,.sr span span,.pc-l li span').forEach(el => { const t = el.textContent; if (!/\d/.test(t)) return; let n = 0;
  el.innerHTML = `<x-s class="vh"></x-s><x-s aria-hidden="true">${t.replace(/[&<>]/g, '').replace(/\d/g, d => `<x-s class="dg" style="--n:${n++}"><x-d data-b="${[5, 4, 3, 2, 1].map(k => (+d + 10 - k) % 10).join('\n')}">${d}</x-d></x-s>`)}</x-s>`;
  el.firstChild.textContent = t; el.classList.add('dgs'); });

/* who moves, and how */
const set = (q, ...c) => $$(q).forEach(e => e.classList.add('an', ...c));
set('main .k,.ft .k', 'an-l');
set('.rv,.lead,.fx div,.sg h3,.em label,.em output,.pn .yr,.pn h3,.pn p,.qs p,.q1 p,.ch p,.ft .n,.ft .cl p,.fm input[type=text],.msg,.mq+section .an');
set('.pc-l li,.nm li,.rf li,.sr,.pn li,details', 'rw');
set('.chip,.seg button,.dot,main .btn:not(.hero .btn),.ft .btn', 'an-p');
set('.gl button', 'ph'); $$('.cd article,.pl').forEach(e => e.classList.add('an', 'ph'));
$$('.pn>div:first-child').forEach(e => e.classList.add('an', 'ph'));
$$('.hw').forEach(w => { const h = w.closest('h2'); if (h) h.classList.add('hl'); });
const big = $('.big'); if (big) big.classList.add('an');
$$('.dot').forEach((d, i) => d.style.setProperty('--k', i));
$$('.hd .br,.hd nav a,.hd .btn').forEach((d, i) => d.style.setProperty('--i', i));

/* things that reach the screen together follow each other; one alone goes at once */
const io = new IntersectionObserver(es => { let i = 0; es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; io.unobserve(t);
  if (!t.matches('.hl,.ql,.big')) t.style.setProperty('--i', Math.min(i++, 9)); t.classList.add('in-v'); if (t._in) t._in(); }); }, { rootMargin: '0px 0px -7%' });
/* only the section you are close to is watched, so scrolling stays cheap */
const close = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; close.unobserve(e.target); if (e.target.matches('.an,.hl,.ql')) io.observe(e.target); $$('.an,.hl,.ql', e.target).forEach(x => io.observe(x)); }), { rootMargin: '70% 0px' });
$$('main>*,.ft').forEach(e => close.observe(e));
/* the last screen: nothing may stay hidden at the very bottom */
const end = $('.ft .n:last-of-type') || $('.ft'); new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); $$('.ft .an').forEach(x => x.classList.add('in-v')); } }), { threshold: .6 }).observe(end);

/* line under the menu word for the part you are in */
const links = $$('.hd nav a').map(a => { let t = $(a.getAttribute('href')); if (t && !t.offsetHeight) t = t.nextElementSibling; return [a, t]; }).filter(x => x[1]);
const nv = new IntersectionObserver(es => es.forEach(e => { const l = links.find(x => x[1] === e.target); l[0].classList.toggle('on', e.isIntersecting); }), { rootMargin: '-45% 0px -54%' });
links.forEach(l => nv.observe(l[1]));
const lv = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting))); $$('.rf').forEach(e => lv.observe(e));

/* colour spreads from where you touched */
$$('.chip,.seg button').forEach(b => b.addEventListener('click', e => { if (!e.clientX) return; const r = b.getBoundingClientRect(); b.style.setProperty('--tx', (e.clientX - r.left) + 'px'); b.style.setProperty('--ty', (e.clientY - r.top) + 'px'); }));

/* questions: the answer fades in and everything below glides, instead of jumping */
if (!calm && Element.prototype.animate) $$('details').forEach(d => { const p = $('p', d), E = 'cubic-bezier(.16,1,.3,1)'; $('summary', d).addEventListener('click', ev => { ev.preventDefault();
  const sec = d.closest('section'), mv = []; for (let x = d.nextElementSibling; x; x = x.nextElementSibling) mv.push(x); for (let x = sec.nextElementSibling; x; x = x.nextElementSibling) mv.push(x); mv.push($('.ft'));
  const a = mv.map(x => x.getBoundingClientRect().top); d.open = !d.open; const b = mv.map(x => x.getBoundingClientRect().top);
  mv.forEach((x, i) => { const y = a[i] - b[i]; if (y && b[i] < innerHeight + 400) x.animate([{ transform: `translate3d(0,${y}px,0)` }, { transform: 'none' }], { duration: 520, easing: E }); });
  if (d.open) p.animate([{ opacity: 0, transform: 'translate3d(0,-12px,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 70, easing: E, fill: 'backwards' }); }); });

/* with a mouse: buttons lean to the pointer, cards tilt a little */
if (mouse && !calm) {
  const track = (el, move, off) => { let r = null, q = 0, x = 0, y = 0; el.addEventListener('pointerenter', () => r = el.getBoundingClientRect()); el.addEventListener('pointermove', e => { if (!r) return; x = (e.clientX - r.left) / r.width - .5; y = (e.clientY - r.top) / r.height - .5; if (!q) q = requestAnimationFrame(() => { q = 0; if (r) move(x, y); }); }); el.addEventListener('pointerleave', () => { r = null; off(); }); };
  $$('.btn').forEach(b => track(b, (x, y) => b.style.translate = `${(x * 14).toFixed(1)}px ${(y * 10).toFixed(1)}px`, () => b.style.translate = ''));
  $$('.cd article,.pl').forEach(c => track(c, (x, y) => c.style.transform = `perspective(1100px) translate(0,-7px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`, () => c.style.transform = ''));
}
})();
/* One small script. The browser does the scrolling; this only glides a few layers after it.
   Rules: write transform and opacity only, measure only on resize, sleep when nothing moves. */
(() => {
const D = document, R = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = () => innerWidth >= 900;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = v => (v = cl(v), v * v * (3 - 2 * v)), seg = (p, a, b) => cl((p - a) / (b - a));
const out = v => 1 - Math.pow(1 - cl(v), 3);
if (calm) R.classList.add('calm');

/* ---- pictures: fetched and decoded before they reach the screen ---- */
const ims = $$('.im'), save = navigator.connection && navigator.connection.saveData;
const ready = b => { if (b._r) return b._r; const i = $('img', b); i.loading = 'eager';
  return b._r = (i.decode ? i.decode() : Promise.resolve()).catch(() => new Promise(r => { if (i.complete) return r(); i.onload = i.onerror = r; })).then(() => b.classList.add('ok')); };
const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { near.unobserve(e.target); ready(e.target); } }), { rootMargin: '250% 100%' });
const hero = $('.hero .im');
ims.forEach(b => b !== hero && near.observe(b));
const warm = async () => { if (save) return; let n = 0; const job = async () => { while (n < ims.length) await ready(ims[n++]); }; job(); job(); };

/* ---- opening ---- */
let seen = 0; try { seen = sessionStorage.getItem('o'); sessionStorage.setItem('o', 1); } catch (e) {}
const t0 = performance.now();
if (seen || calm || scrollY > 200) { R.classList.add('skip'); ready(hero).then(warm); }
else Promise.race([Promise.all([ready(hero), D.fonts ? D.fonts.ready : 0]), new Promise(r => setTimeout(r, 1700))]).then(() => setTimeout(() => {
  R.classList.add('go'); setTimeout(warm, 1200); }, Math.max(0, 500 - (performance.now() - t0))));

/* ---- scenes ---- */
const S = [];
const scene = (el, tau, build) => { const s = { el, st: $('.st', el), tau, c: -1, l: -1, t: 0, on: false }; s.f = build(s); S.push(s); s.el._s = s; };
let H = 1;
const measure = () => { H = Math.max(1, R.scrollHeight - innerHeight);
  S.forEach(s => s.m && s.m());
  S.forEach(s => { s.top = s.el.getBoundingClientRect().top + scrollY; s.vh = s.st ? s.st.offsetHeight : innerHeight; s.len = Math.max(1, s.el.offsetHeight - s.vh); s.l = -1; });
  H = Math.max(1, R.scrollHeight - innerHeight); kick(); };
let run = 0, last = 0, fc = 0, slow = 0;
const bar = $('.pg'), hd = $('.hd'), dock = $('.dk2'); let hs = null, ds = null;
const aim = (s, y) => cl((y - s.top) / s.len);
const tick = now => { const raw = now - last, dt = Math.min(48, raw), y = scrollY; last = now; let busy = 0;
  /* a phone that keeps missing frames gets the lighter set */
  if (raw > 42 && raw < 400) slow++; if (++fc === 90) { if (slow > 27) R.classList.add('lite'); fc = slow = 0; }
  const past = y > 60; if (past !== hs) hd.classList.toggle('s', hs = past);
  const dk = y > innerHeight * .7 && y < H - 300; if (dk !== ds) dock.classList.toggle('s', ds = dk);
  bar.style.transform = `scaleX(${(y / H).toFixed(4)})`;
  for (const s of S) { if (!s.on) continue; s.t = aim(s, y); s.c += (s.t - s.c) * (1 - Math.exp(-dt / s.tau));
    if (Math.abs(s.t - s.c) < .0003) s.c = s.t; else busy = 1;
    if (s.c !== s.l) { s.l = s.c; s.f(s.c); } }
  if (busy) requestAnimationFrame(tick); else run = 0; };
const kick = () => { if (!run) { run = 1; last = performance.now(); requestAnimationFrame(tick); } };
const see = new IntersectionObserver(es => { es.forEach(e => { const s = e.target._s; s.on = e.isIntersecting; e.target.classList.toggle('live', s.on);
  if (s.on) { s.t = aim(s, scrollY); if (Math.abs(s.t - s.c) > .5 || s.c < 0) s.c = s.t; s.l = -1; } }); kick(); }, { rootMargin: '30% 0px' });

if (!calm) {
  $$('.wd').forEach(el => { const w = $$('span', el); el._n = -1;
    scene(el, 60, s => { s.len = 1; return p => { const n = Math.round(p * w.length); if (n !== el._n) { w.forEach((x, i) => x.classList.toggle('y', i < n)); el._n = n; } }; });
    const s = el._s; s.st = null; s.word = 1; });

  $$('.sp-s').forEach(el => { const t = $$('.t', el), big = t[0], cap = $('.cap', el); let g = [];
    scene(el, 130, s => { s.m = () => { const W = s.st.offsetWidth, V = s.st.offsetHeight, k = big.offsetWidth;
        g = t.map(x => ({ dx: W / 2 - (x.offsetLeft + x.offsetWidth / 2), dy: V / 2 - (x.offsetTop + x.offsetHeight / 2), r: +(x.dataset.r || 0) })); g[0].k = Math.min(1, (wide() ? 330 : 176) / k * (wide() ? W / 1440 : W / 390)); };
      return p => { const a = sm(seg(p, .06, .8));
        big.style.transform = `scale(${(1 + (g[0].k - 1) * a).toFixed(4)})`;
        for (let i = 1; i < t.length; i++) { const e = out(seg(p, .08 + i * .012, .74 + i * .012)), q = g[i];
          t[i].style.transform = `translate3d(${(q.dx * (1 - e)).toFixed(1)}px,${(q.dy * (1 - e)).toFixed(1)}px,0) rotate(${(q.r * e).toFixed(2)}deg) scale(${(.55 + .45 * e).toFixed(3)})`; }
        if (cap) cap.style.opacity = seg(p, .55, .75).toFixed(3); }; }); });

  $$('.fl').forEach(el => { const fr = $$('.fr', el), im = fr.map(f => $('.im', f)), cs = $$('.c', el), b = $('.bar i', el), tg = $$('.tg', el), n = fr.length, fit = fr.map(f => f.classList.contains('fit')), fo = fr.map(f => (f.dataset.f || '.62,.4').split(',').map(Number)); let W = 1, V = 1, iw = [];
    scene(el, 150, s => { s.m = () => { W = s.st.offsetWidth; V = !wide(); iw = im.map(x => x.offsetWidth); }; return p => { const q = cl(p * 1.1 - .04) * (n - 1), i = Math.min(n - 1, Math.floor(q)), u = q - i, a = i < n - 1 ? sm((u - .5) / .42) : 0;
      for (let k = 0; k < n; k++) { const o = k === i ? 1 : k === i + 1 ? a : 0; fr[k].style.opacity = o.toFixed(3);
        if (o) { const z = cl((q - k + .5) / 1.5); im[k].style.transform = fit[k] ? `translate3d(0,${((1 - sm((q - k + .5) / .5)) * 40).toFixed(1)}px,0) scale(${(.94 + .06 * z).toFixed(4)})` : V ? `translate3d(${cl(W / 2 - (fo[k][0] + (fo[k][1] - fo[k][0]) * z) * iw[k], W - iw[k], 0).toFixed(1)}px,0,0)` : `scale(${(.835 + .165 * z).toFixed(4)})`; }
        const d = Math.abs(q - k), v = cl(1.75 - d * 3.6); cs[k].style.opacity = v.toFixed(3); if (v) cs[k].style.transform = `translate3d(0,${((k - q) * 46).toFixed(1)}px,0)`; if (tg[k]) tg[k].style.opacity = v.toFixed(3); }
      b.style.transform = `scaleX(${p.toFixed(4)})`; }; }); });

  $$('.rl').forEach(el => { const tk = $('.tk', el); let d = 0;
    scene(el, 120, s => { s.m = () => { if (!wide()) { el.style.height = ''; tk.style.transform = ''; d = 0; return; } d = Math.max(0, tk.scrollWidth - innerWidth); el.style.height = (s.st.offsetHeight + d) + 'px'; };
      return p => { if (d) tk.style.transform = `translate3d(${(-p * d).toFixed(1)}px,0,0)`; }; }); });

  $$('.pc').forEach(el => { const ly = $$('.ly', el), tx = $$('.tx h2', el), lb = $$('.lb', el);
    scene(el, 150, () => p => { const r = sm(seg(p, 0, .24)), z = sm(seg(p, .27, .47)), t = sm(seg(p, .7, .84));
      const c = .74 + .26 * r + 1.5 * z; ly[0].style.transform = `translate3d(${(23 * z * c).toFixed(2)}%,${(25 * z * c).toFixed(2)}%,0) rotateX(${(54 * (1 - r)).toFixed(2)}deg) rotateZ(${(-24 * (1 - r)).toFixed(2)}deg) scale(${c.toFixed(4)})`; ly[0].style.opacity = (1 - seg(z, .42, .74)).toFixed(3);
      ly[1].style.transform = `scale(${(.82 + .18 * z).toFixed(4)})`; ly[1].style.opacity = (seg(z, .58, .95) * (1 - t)).toFixed(3);
      ly[2].style.transform = `scale(${(.94 + .06 * t).toFixed(4)})`; ly[2].style.opacity = t.toFixed(3);
      lb.forEach((x, i) => { const v = seg(p, .47 + i * .025, .52 + i * .025) * (1 - seg(p, .66, .7)); x.style.opacity = v.toFixed(3); x.style.transform = `translate3d(0,${((1 - v) * 10).toFixed(1)}px,0)`; });
      tx[0].style.opacity = (1 - seg(p, .27, .34)).toFixed(3); tx[1].style.opacity = (seg(p, .4, .48) * (1 - seg(p, .7, .76))).toFixed(3); tx[2].style.opacity = seg(p, .78, .86).toFixed(3); }); });
}
S.forEach(s => see.observe(s.el));
/* words use the place of the text itself, not a pinned stage */
const base = measure; const all = () => { base(); S.forEach(s => { if (s.word) { s.top = s.el.getBoundingClientRect().top + scrollY - innerHeight * .82; s.len = innerHeight * .5; } }); kick(); };
addEventListener('scroll', kick, { passive: true });
let pw = 0, pt; const re = () => { clearTimeout(pt); pt = setTimeout(all, 120); };
addEventListener('resize', () => { if (innerWidth !== pw) { pw = innerWidth; re(); } });
new ResizeObserver(re).observe(D.body); pw = innerWidth; all(); if (D.fonts) D.fonts.ready.then(all);

/* ---- arrive / sleep ---- */
const mv = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting)));
$$('.mq').forEach(e => mv.observe(e));

/* ---- roof map ---- */
$$('.rf').forEach(rf => { const z = $('.z', rf), v = $('.v', rf), li = $$('li button', rf), dots = $$('.dot', rf); let cur = -1, pan = 0;
  const go = i => { cur = i; const W = v.offsetWidth, h = v.offsetHeight, w = z.offsetWidth; const on = i >= 0; rf.classList.toggle('zoom', on);
    [...li].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); dots.forEach((b, k) => b.classList.toggle('a', k === i));
    if (!on) { z.style.transform = `translate3d(${(-(w - W) / 2).toFixed(1)}px,0,0)`; return; }
    const k = 1.9, x = dots[i].dataset.x * w, y = dots[i].dataset.y * h; z.style.transform = `translate3d(${cl(W / 2 - x * k, W - w * k, 0).toFixed(1)}px,${cl(h / 2 - y * k, h - h * k, 0).toFixed(1)}px,0) scale(${k})`; };
  [li, dots].forEach(a => a.forEach((b, i) => b.onclick = () => { go(cur === i ? -1 : i); if (!wide() && a === li) v.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); })); go(-1); addEventListener('resize', () => go(cur)); });

/* ---- turn a flat ---- */
$$('.tn').forEach(t => { const im = $$('.v .im', t); let f = 0, s = 0; const go = () => { im.forEach((x, i) => x.classList.toggle('a', i === f * 2 + s)); $$('[data-f]', t).forEach(b => b.setAttribute('aria-pressed', +b.dataset.f === f)); $$('[data-s]', t).forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === s)); };
  $$('[data-f]', t).forEach(b => b.onclick = () => { f = +b.dataset.f; go(); }); $$('[data-s]', t).forEach(b => b.onclick = () => { s = +b.dataset.s; go(); }); go(); });

/* ---- loan sum ---- */
$$('.em').forEach(e => { const r = $$('input', e), o = $('output', e), q = $$('b', e); r.forEach(x => { const w = D.createElement('x-r'), i = D.createElement('i'); x.replaceWith(w); w.append(i, x); x._f = i; });
    let sh = ''; const put = t => { const k = t.replace(/\d/g, '0'); if (k !== sh) { sh = k; o.innerHTML = '<span class="vh"></span><span aria-hidden="true">' + t.replace(/\d/g, '<span class="od"><b>0</b><i>0\n1\n2\n3\n4\n5\n6\n7\n8\n9</i></span>') + '</span>'; o.offsetWidth; } o.firstChild.textContent = t; const g = $$('.od>i', o); [...t.replace(/\D/g, '')].forEach((c, n) => g[n].style.transform = `translate(0,${-c * 10}%)`); };
    let val = '', up = calm; o._in = () => { up = true; setTimeout(() => put(val), 250); };
    const go = () => { r.forEach(x => x._f.style.transform = `scaleX(${((x.value - x.min) / (x.max - x.min)).toFixed(4)})`); const P = r[0].value * 1e5 * (1 - r[1].value / 100), n = r[2].value * 12, i = r[3].value / 1200, m = i ? P * i * Math.pow(1 + i, n) / (Math.pow(1 + i, n) - 1) : P / n;
    q[0].textContent = '₹' + r[0].value + ' lakh'; q[1].textContent = r[1].value + '%'; q[2].textContent = r[2].value + ' years'; q[3].textContent = (+r[3].value).toFixed(1) + '%'; val = '₹' + Math.round(m).toLocaleString('en-IN'); put(up ? val : val.replace(/\d/g, '0')); if (!up) o.firstChild.textContent = val; }; r.forEach(x => x.oninput = go); go(); });

/* ---- pictures, full screen ---- */
const dg = $('dialog'); if (dg) { const im = $('img', dg), tx = $('p', dg); let L = [], n = 0; const E = 'cubic-bezier(.16,1,.3,1)';
  const show = (i, dir = 0, box = null) => { n = (i + L.length) % L.length; const k = n; im.style.opacity = 0; im.src = L[n].f; im.alt = tx.textContent = L[n].t;
    (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { if (k !== n) return; im.style.opacity = ''; if (calm || !im.animate) return; let from = `translate3d(${dir * 70}px,0,0)`;
      if (box) { const r = im.getBoundingClientRect(), a = im.naturalWidth / im.naturalHeight || 1, w = Math.min(r.width, r.height * a), s = Math.max(.12, box.width / w); from = `translate3d(${(box.left + box.width / 2 - r.left - r.width / 2).toFixed(1)}px,${(box.top + box.height / 2 - r.top - r.height / 2).toFixed(1)}px,0) scale(${s.toFixed(3)})`; }
      im.animate([{ transform: from, opacity: box ? .6 : 0 }, { transform: 'none', opacity: 1 }], { duration: box ? 620 : 480, easing: E }); if (tx.animate) tx.animate([{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: E }); }); };
  const from = $$('[data-full]'); from.forEach(b => b.onclick = () => { const g = b.dataset.g || 'g'; L = from.filter(x => (x.dataset.g || 'g') === g).map(x => ({ f: x.dataset.full, t: x.dataset.t })); const box = b.getBoundingClientRect(); dg.showModal(); show(from.filter(x => (x.dataset.g || 'g') === g).indexOf(b), 0, box); });
  $$('[data-go]', dg).forEach(b => b.onclick = () => show(n + +b.dataset.go, +b.dataset.go)); const bye = () => { if (calm || !dg.animate) return dg.close(); dg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }).onfinish = () => dg.close(); }; $('[data-x]', dg).onclick = bye; dg.onclick = e => { if (e.target === dg) bye(); };
  dg.onkeydown = e => { if (e.key === 'ArrowRight') show(n + 1, 1); if (e.key === 'ArrowLeft') show(n - 1, -1); }; let x0 = 0; im.ontouchstart = e => x0 = e.touches[0].clientX; im.ontouchend = e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(n + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); }; }

/* ---- message builder: nothing is stored or sent from here, WhatsApp opens with the text ready ---- */
$$('.fm').forEach(f => { const m = $('.msg', f), a = $('.btn', f), nm = $('input', f), sets = $$('fieldset[data-l]', f); let up = 0; const go = () => { let t = f.dataset.hi; if (nm.value.trim()) t += `\nMy name is ${nm.value.trim()}.`;
    sets.forEach(s => { const c = $('[aria-pressed=true]', s); if (c) t += `\n${s.dataset.l}: ${c.textContent}`; }); sets.forEach(s => s.classList.toggle('ok', !!$('[aria-pressed=true]', s))); const full = sets.every(s => s.classList.contains('ok')); if (full !== a.classList.contains('rdy')) a.classList.toggle('rdy', full);
    const T = t.split('\n'), h = m.offsetHeight; T.forEach((l, i) => { let x = m.children[i]; if (x && x.textContent === l) return; const fresh = !x; if (!x) { x = D.createElement('span'); m.append(x); } x.textContent = l; if (up && !calm && x.animate) x.animate([{ opacity: fresh ? 0 : .3, transform: `translate3d(${fresh ? 0 : 8}px,${fresh ? 10 : 0}px,0)` }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' }); }); while (m.children.length > T.length) m.lastChild.remove();
    const dh = m.offsetHeight - h; if (up && dh && !calm && a.animate) a.animate([{ transform: `translate3d(0,${-dh}px,0)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' });
    a.href = `https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(t)}`; };
  sets.forEach(s => $$('.chip', s).forEach(c => c.onclick = () => { const on = c.getAttribute('aria-pressed') === 'true'; $$('.chip', s).forEach(x => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', !on); go(); })); nm.oninput = go; go(); up = 1; });
})();
