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
