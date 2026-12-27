(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))n(o);new MutationObserver(o=>{for(const s of o)if(s.type==="childList")for(const d of s.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&n(d)}).observe(document,{childList:!0,subtree:!0});function a(o){const s={};return o.integrity&&(s.integrity=o.integrity),o.referrerPolicy&&(s.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?s.credentials="include":o.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(o){if(o.ep)return;o.ep=!0;const s=a(o);fetch(o.href,s)}})();const te=window.matchMedia("(prefers-reduced-motion: reduce)").matches,ae=document.documentElement,f=document.body.classList.contains("ed");document.querySelectorAll("[data-reveal]").forEach(e=>e.removeAttribute("data-reveal"));const oe=f?[[".ed-head","mo mo--down"],[".ed-hero__copy > :not(.ed-hero__meta)","mo"],[".ed-hero__title, .ed-h2, .ed-close__title","mo-title"],[".ed-hero__fig, .ed-atelier__figs figure, .ed-close__fig","mo-img"],[".ed-sec-head","mo"],[".ed-atelier__text > :not(.ed-h2)","mo"],[".ed-steps > li","mo"],[".ed-reviews__head > :not(.ed-h2)","mo"],[".ed-review","mo"],[".ed-close__copy > :not(.ed-close__title)","mo"],[".ed-close__facts > div","mo"],[".ed-foot__top > *","mo"],[".ed-foot__mark","mo mo--fade"],[".ed-grid > :not(.g-add)","mo"]]:[[".st-cats__top > *, .st-sec-head, .st-reviews__head > *","mo"],[".st-cat, .st-split__item","mo-img"],[".st-grid > :not(.g-add), .st-rail","mo"],[".st-info__item","mo"],[".st-review","mo"],[".st-cta > div > *","mo"],[".st-form","mo"],[".st-foot > *","mo"]],ne=.09;let y=null;function R(e){for(const[t,a]of oe){const n=[...e.querySelectorAll(t)].filter(s=>!s.dataset.mo),o=new Map;for(const s of n){const d=o.get(s.parentElement)||0;o.set(s.parentElement,d+1),s.dataset.mo="1",s.classList.add(...a.split(" ")),s.style.setProperty("--mo-d",`${Math.min(d,5)*ne}s`),y&&y.observe(s)}}}function se(e){const t=parseFloat(e.style.getPropertyValue("--mo-d"))||0;setTimeout(()=>{e.classList.remove("mo","mo--down","mo--fade","mo-img","mo-title","mo-in"),e.style.removeProperty("--mo-d")},(t+1.9)*1e3)}if(!te&&"IntersectionObserver"in window){y=new IntersectionObserver(n=>{for(const o of n)o.isIntersecting&&(o.target.classList.add("mo-in"),y.unobserve(o.target),se(o.target))},{rootMargin:"0px 0px -10% 0px",threshold:.12}),ae.classList.add("mo-ready"),R(document),document.querySelectorAll("[data-products]").forEach(n=>new MutationObserver(()=>R(n.parentElement||n)).observe(n,{childList:!0}));const e=f?document.querySelector(".ed-close__fig img"):document.querySelector(".st-cta");let t=!1;const a=()=>{t=!1;const n=document.querySelector(f?".ed-head":".st-head");if(n&&n.classList.toggle("is-scrolled",window.scrollY>24),!e)return;const o=e.getBoundingClientRect();if(o.bottom<0||o.top>window.innerHeight)return;const s=(o.top+o.height/2-window.innerHeight/2)/window.innerHeight;f?e.style.transform=`translate3d(0, ${(s*-24).toFixed(1)}px, 0) scale(1.06)`:e.style.setProperty("--py",`${(s*-40).toFixed(1)}px`)};window.addEventListener("scroll",()=>{t||(t=!0,requestAnimationFrame(a))},{passive:!0}),a()}const E=document.documentElement.dataset,P=E.slug||"aura-furniture",C=`${P}.catalog.v1`,ie=E.catalog||`/${P}/catalog.json`,de=E.fallbackImage||`/${P}/images/gallery/04.jpg`,le=E.brand||"Aura",j=[{id:"ed",label:"Layout 01 · Collection"},{id:"shop",label:"Layout 02 · New items"},{id:"featured",label:"Layout 02 · Featured rail"}],D=()=>"p"+Math.random().toString(36).slice(2,7)+Date.now().toString(36).slice(-3);let w=[],u=[];function _(e={}){const t=Array.isArray(e.tags)?e.tags.filter(a=>j.some(n=>n.id===a)):["ed","shop"];return{id:e.id||D(),name:String(e.name||"New piece"),line:String(e.line||""),price:Number(e.price)||0,oldPrice:Number(e.oldPrice)||0,badge:e.badge==="sale"||e.badge==="new"?e.badge:"",image:e.image||de,alt:String(e.alt||e.name||`${le} furniture`),desc:String(e.desc||""),specs:Array.isArray(e.specs)?e.specs.filter(a=>a&&(a.k||a.v)).map(a=>({k:String(a.k||""),v:String(a.v||"")})):[],tags:t}}function H(){try{const e=localStorage.getItem(C);if(!e)return null;const t=JSON.parse(e);return Array.isArray(t)?t:null}catch{return null}}async function re(){try{const e=await fetch(ie,{cache:"no-store"});if(!e.ok)return[];const t=await e.json();return Array.isArray(t.products)?t.products.map(_):[]}catch{return[]}}async function ce(){w=await re();const e=H();return u=e?e.map(_):w.map(_),u}const A=()=>u,N=e=>u.find(t=>t.id===e);function U(e){try{localStorage.setItem(C,JSON.stringify(e))}catch{return!1}return u=e,!0}function ue(e){const a=u.some(n=>n.id===e.id)?u.map(n=>n.id===e.id?e:n):[...u,e];return U(a)}function ge(e){return U(u.filter(t=>t.id!==e))}function me(){if(!w.length)return!1;try{localStorage.removeItem(C)}catch{return!1}return u=w.map(_),!0}const pe=()=>H()!==null;function he(){const e=JSON.stringify({products:u},null,2),t=URL.createObjectURL(new Blob([e],{type:"application/json"})),a=document.createElement("a");a.href=t,a.download="catalog.json",document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(t),1500)}const g=document.documentElement.dataset,fe=g.brand||"Aura",W=g.wa||"919819387120",ve=`https://wa.me/${W}`,be=`tel:+${W}`,ye=g.phone||"098193 87120";document.body.classList.contains("st");const we=`${g.slug||"aura-furniture"}.catalog.v1`,_e=g.fallbackImage||`/${g.slug||"aura-furniture"}/images/gallery/aura-04.jpg`,m=e=>"₹"+Number(e||0).toLocaleString("en-IN");function Ee(e){const t=[`Hello ${fe}, I'd like to book this piece:`,"",`*${e.name}*`];e.line&&t.push(e.line),e.price&&t.push(`Price: ${m(e.price)}`);const a=(e.specs||[]).filter(n=>n.k||n.v);return a.length&&(t.push("","Details:"),a.forEach(n=>t.push(`• ${n.k}${n.k&&n.v?": ":""}${n.v}`))),t.push("","Please confirm availability, delivery time and payment."),t.join(`
`)}const F=e=>ve+"?text="+encodeURIComponent(Ee(e)),$e='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.6a8.1 8.1 0 0 1-11.9 7.2L4 20.2l1.4-4.5a8.1 8.1 0 1 1 15.1-4.1Z"></path><path d="M8.8 9.4c0 3 2.4 5.4 5.4 5.4"></path></svg>';function G(e,t){return`<a class="g-book g-book--${t}" href="${F(e)}" target="_blank" rel="noopener" data-book="${e.id}" aria-label="Book ${r(e.name)} on WhatsApp">${$e}<span>Book on WhatsApp</span></a>`}const r=(e="")=>String(e).replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),O='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 19.5 8.5 8 20H4v-4L15.5 4.5Z"></path><path d="M13.5 6.5 17.5 10.5"></path></svg>',Le='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"></path></svg>';function J(e){return`<button class="g-editbtn" type="button" data-edit="${e.id}" aria-label="Edit ${r(e.name)}" title="Edit this product">${O}</button>`}function Se(e,t){return`
  <article class="ed-card" data-id="${e.id}">
    <div class="ed-card__media">
      <button class="ed-card__open" type="button" data-open="${e.id}" aria-label="Read details for ${r(e.name)}">
        <img src="${r(e.image)}" alt="${r(e.alt)}" loading="lazy" />
        <span class="ed-card__cue">Details</span>
      </button>
      ${J(e)}
    </div>
    <div class="ed-card__row">
      <h3>${r(e.name)}</h3>
      <span>${String(t+1).padStart(2,"0")}</span>
    </div>
    <p class="ed-card__meta">${r(e.line)}${e.price?` · ${m(e.price)}`:""}</p>
    ${G(e,"ed")}
  </article>`}function ke(e){const t=e.badge?`<span class="st-badge${e.badge==="new"?" st-badge--new":""}">${e.badge==="new"?"New":"Sale"}</span>`:"";return`
  <article class="st-card" data-id="${e.id}">
    <div class="st-card__media" data-open="${e.id}">
      ${t}
      <img src="${r(e.image)}" alt="${r(e.alt)}" loading="lazy" />
      <button class="st-card__cta" type="button" data-open="${e.id}">View details</button>
      ${J(e)}
    </div>
    <p class="st-card__cat">${r(e.line)}</p>
    <h3>${r(e.name)}</h3>
    <p class="st-card__price">${e.price?`${e.oldPrice?`<s>${m(e.oldPrice)}</s>`:""}${m(e.price)}`:"Custom quote"}</p>
    ${G(e,"st")}
  </article>`}const Be='<button class="g-add" type="button" data-add><span>+</span> Add a product</button>';function $(){document.querySelectorAll("[data-products]").forEach(e=>{const t=e.dataset.products,n=A().filter(o=>o.tags.includes(t)).map((o,s)=>t==="ed"?Se(o,s):ke(o)).join("");e.innerHTML=n+(t==="featured"?"":Be)}),Z()}document.body.insertAdjacentHTML("beforeend",`
  <div class="g-modal" id="g-view" hidden>
    <div class="g-modal__scrim" data-close></div>
    <div class="g-modal__panel" role="dialog" aria-modal="true" aria-labelledby="g-view-title">
      <button class="g-modal__x" type="button" data-close aria-label="Close details">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>
      </button>
      <div class="g-modal__media">
        <img id="g-view-img" alt="" />
        <span class="g-modal__tag" id="g-view-badge" hidden></span>
      </div>
      <div class="g-modal__body">
        <p class="g-eyebrow" id="g-view-cat"></p>
        <h2 class="g-title" id="g-view-title"></h2>
        <p class="g-price" id="g-view-price"></p>
        <p class="g-desc" id="g-view-desc"></p>
        <div class="g-spec-block" id="g-view-specs-wrap">
          <h3 class="g-sub">Measurements &amp; details</h3>
          <dl class="g-specs" id="g-view-specs"></dl>
        </div>
        <div class="g-actions">
          <a class="g-btn" id="g-view-wa" target="_blank" rel="noopener">Book on WhatsApp</a>
          <a class="g-btn g-btn--ghost" id="g-view-tel" href="${be}">Call ${ye}</a>
        </div>
        <p class="g-note">Made to order — any size can be adjusted for your room.</p>
      </div>
    </div>
  </div>

  <div class="g-modal g-modal--form" id="g-edit" hidden>
    <div class="g-modal__scrim" data-close></div>
    <div class="g-modal__panel g-panel--form" role="dialog" aria-modal="true" aria-labelledby="g-edit-title">
      <button class="g-modal__x" type="button" data-close aria-label="Close editor">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>
      </button>
      <form class="g-editor" id="g-edit-form" novalidate>
        <header class="g-editor__head">
          <p class="g-eyebrow">Owner edit mode</p>
          <h2 class="g-title" id="g-edit-title">Edit product</h2>
          <p class="g-editor__sub">Saved on this device as you go. Download the catalogue when you are ready to publish.</p>
        </header>

        <div class="g-editor__grid">
          <div class="g-editor__media">
            <img class="g-editor__preview" id="g-edit-preview" alt="" />
            <label class="g-upload">
              <span>Replace photo</span>
              <input type="file" id="g-edit-file" accept="image/jpeg,image/png,image/webp" />
            </label>
            <p class="g-hint">JPG, PNG or WebP. Resized automatically to keep the site fast.</p>
          </div>

          <div class="g-editor__fields">
            <label class="g-field">
              <span>Product name</span>
              <input type="text" name="name" required placeholder="Seat Oshiwara" />
            </label>
            <label class="g-field">
              <span>Category line</span>
              <input type="text" name="line" placeholder="Corner sofa · 6 seats" />
            </label>
            <div class="g-row3">
              <label class="g-field">
                <span>Price (₹)</span>
                <input type="number" name="price" min="0" step="100" placeholder="49500" />
              </label>
              <label class="g-field">
                <span>Was price (₹)</span>
                <input type="number" name="oldPrice" min="0" step="100" placeholder="optional" />
              </label>
              <label class="g-field">
                <span>Badge</span>
                <select name="badge">
                  <option value="">None</option>
                  <option value="sale">Sale</option>
                  <option value="new">New</option>
                </select>
              </label>
            </div>
            <label class="g-field">
              <span>Description</span>
              <textarea name="desc" rows="4" placeholder="What the piece is, how it is built, what can be changed."></textarea>
            </label>
            <fieldset class="g-field g-show">
              <legend>Show on</legend>
              ${j.map(e=>`<label><input type="checkbox" value="${e.id}" /> <span>${e.label}</span></label>`).join("")}
            </fieldset>
          </div>
        </div>

        <section class="g-editor__specs">
          <h3 class="g-sub">Measurements customers ask about</h3>
          <p class="g-hint">Length, width, seat height, material, lead time — the things people want before they visit.</p>
          <div class="g-specs-edit" id="g-spec-rows"></div>
          <div class="g-chips" id="g-chips"></div>
          <button class="g-mini" type="button" data-addspec>+ Add a detail</button>
        </section>

        <div class="g-editor__actions">
          <button class="g-btn" type="submit">Save changes</button>
          <button class="g-btn g-btn--ghost" type="button" data-close>Cancel</button>
          <button class="g-btn g-btn--danger" type="button" id="g-delete">Delete</button>
        </div>
      </form>
    </div>
  </div>

  <div class="g-owner" id="g-owner">
    <button class="g-owner__fab" type="button" id="g-fab" aria-pressed="false" aria-label="Edit products" title="Edit products">
      ${O}
    </button>
    <div class="g-owner__bar" id="g-owner-bar" hidden>
      <span class="g-owner__status" id="g-owner-status">Edit mode</span>
      <button type="button" data-act="add">+ New product</button>
      <button type="button" data-act="export">Download catalogue</button>
      <button type="button" data-act="reset">Reset</button>
      <button type="button" data-act="done">Done</button>
    </div>
  </div>

  <div class="g-toast" id="g-toast" role="status" aria-live="polite"></div>
`);const Ae=document.getElementById("g-view"),L=document.getElementById("g-edit"),l=document.getElementById("g-edit-form"),I=document.getElementById("g-edit-preview"),p=document.getElementById("g-spec-rows"),x=document.getElementById("g-edit-file"),K=document.getElementById("g-delete"),B=document.getElementById("g-toast"),v=document.getElementById("g-fab"),z=document.getElementById("g-owner-bar"),Ie=document.getElementById("g-owner-status");let i=null,V=!1,T,b=null;function c(e){B.textContent=e,B.classList.add("is-on"),clearTimeout(T),T=setTimeout(()=>B.classList.remove("is-on"),3600)}function Y(e){var t;b=document.activeElement,e.hidden=!1,document.documentElement.classList.add("g-locked"),requestAnimationFrame(()=>e.classList.add("is-on")),(t=e.querySelector("input, button, textarea"))==null||t.focus({preventScroll:!0})}function S(e){e.classList.remove("is-on"),e.hidden=!0,document.documentElement.classList.remove("g-locked"),b&&document.contains(b)&&b.focus({preventScroll:!0}),i=null}function xe(e){const t=N(e);if(!t)return;const a=document.getElementById("g-view-img");a.src=t.image,a.alt=t.alt||t.name;const n=document.getElementById("g-view-badge");t.badge?(n.textContent=t.badge==="new"?"New":"Sale",n.hidden=!1,n.dataset.kind=t.badge):n.hidden=!0,document.getElementById("g-view-cat").textContent=t.line,document.getElementById("g-view-title").textContent=t.name,document.getElementById("g-view-price").innerHTML=t.price?`${t.oldPrice?`<s>${m(t.oldPrice)}</s>`:""}${m(t.price)}`:"Price on enquiry",document.getElementById("g-view-desc").textContent=t.desc||"Built to order in our Jogeshwari West workshop. Call for the full specification.";const o=document.getElementById("g-view-specs"),s=document.getElementById("g-view-specs-wrap");o.innerHTML=t.specs.filter(d=>d.k||d.v).map(d=>`<div><dt>${r(d.k)}</dt><dd>${r(d.v)}</dd></div>`).join(""),s.hidden=!o.children.length,document.getElementById("g-view-wa").href=F(t),Y(Ae)}function q(e="",t=""){const a=document.createElement("div");return a.className="g-specrow",a.innerHTML=`
    <input type="text" class="g-specrow__k" placeholder="Length" value="${r(e)}" aria-label="Detail name" />
    <input type="text" class="g-specrow__v" placeholder="96 in · 244 cm" value="${r(t)}" aria-label="Detail value" />
    <button type="button" class="g-specrow__x" aria-label="Remove this detail">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>
    </button>`,a.querySelector(".g-specrow__x").addEventListener("click",()=>{p.children.length>1?a.remove():a.querySelectorAll("input").forEach(n=>n.value="")}),a}const Me=["Length","Width","Depth","Height","Seat height","Material","Finish","Lead time"];function Pe(e){i=JSON.parse(JSON.stringify(e)),I.src=i.image,I.alt=i.alt||i.name,l.name.value=i.name,l.line.value=i.line,l.price.value=i.price||"",l.oldPrice.value=i.oldPrice||"",l.badge.value=i.badge||"",l.desc.value=i.desc,l.querySelectorAll(".g-show input").forEach(a=>{a.checked=i.tags.includes(a.value)}),p.innerHTML="",(i.specs.length?i.specs:[{k:"Length",v:""},{k:"Width",v:""}]).forEach(a=>p.appendChild(q(a.k,a.v))),document.getElementById("g-chips").innerHTML=Me.map(a=>`<button type="button" class="g-chip" data-chip="${a}">${a}</button>`).join(""),document.getElementById("g-edit-title").textContent=A().some(a=>a.id===i.id)?"Edit product":"New product",K.hidden=!A().some(a=>a.id===i.id),x.value=""}function M(e){const t=e?N(e):null,a={id:D(),name:"",line:"",price:0,oldPrice:0,badge:"",image:_e,alt:"",desc:"",specs:[],tags:["ed","shop"]};Pe(t||a),Y(L),setTimeout(()=>l.name.focus({preventScroll:!0}),120)}async function Ce(e,t=1500,a=.82){const n=URL.createObjectURL(e);try{const o=await new Promise((Q,ee)=>{const h=new Image;h.onload=()=>Q(h),h.onerror=()=>ee(new Error("Could not read that image.")),h.src=n}),s=Math.min(1,t/Math.max(o.naturalWidth,o.naturalHeight)),d=document.createElement("canvas");d.width=Math.round(o.naturalWidth*s),d.height=Math.round(o.naturalHeight*s);const k=d.getContext("2d");return k.fillStyle="#ffffff",k.fillRect(0,0,d.width,d.height),k.drawImage(o,0,0,d.width,d.height),d.toDataURL("image/jpeg",a)}finally{URL.revokeObjectURL(n)}}x.addEventListener("change",async()=>{var t;const e=(t=x.files)==null?void 0:t[0];if(!(!e||!i)){if(!e.type.startsWith("image/")){c("That file is not an image.");return}try{const a=await Ce(e);i.image=a,I.src=a,c("Photo ready — press Save changes.")}catch{c("Could not read that image. Try a JPG or PNG.")}}});document.getElementById("g-chips").addEventListener("click",e=>{const t=e.target.closest("[data-chip]");if(!t)return;const a=q(t.dataset.chip,"");p.appendChild(a),a.querySelector(".g-specrow__v").focus()});L.querySelector("[data-addspec]").addEventListener("click",()=>{const e=q("","");p.appendChild(e),e.querySelector(".g-specrow__k").focus()});l.addEventListener("submit",e=>{if(e.preventDefault(),!i)return;const t=l.name.value.trim();if(!t){c("Give the product a name first."),l.name.focus();return}const a=[...l.querySelectorAll(".g-show input:checked")].map(s=>s.value);if(!a.length){c("Choose at least one place to show this product.");return}const n=[...p.querySelectorAll(".g-specrow")].map(s=>({k:s.querySelector(".g-specrow__k").value.trim(),v:s.querySelector(".g-specrow__v").value.trim()})).filter(s=>s.k||s.v),o={id:i.id,name:t,line:l.line.value.trim(),price:Number(l.price.value)||0,oldPrice:Number(l.oldPrice.value)||0,badge:l.badge.value,image:i.image,alt:i.alt||t,desc:l.desc.value.trim(),specs:n,tags:a};if(!ue(o)){c("Could not save — browser storage is full. Try a smaller photo.");return}$(),S(L),c(`${t} saved.`)});K.addEventListener("click",()=>{if(!i)return;const e=N(i.id);e&&confirm(`Delete “${e.name}” from the catalogue?`)&&(ge(e.id),$(),S(L),c(`${e.name} deleted.`))});function Z(){Ie.textContent=pe()?"Edit mode · saved in this browser":"Edit mode · nothing changed yet"}function X(e){V=e,document.documentElement.classList.toggle("is-editing",e),v.innerHTML=e?Le:O,v.setAttribute("aria-pressed",String(e)),v.setAttribute("aria-label",e?"Finish editing":"Edit products"),z.hidden=!e,e&&Z()}v.addEventListener("click",()=>X(!V));z.addEventListener("click",e=>{const t=e.target.closest("[data-act]");if(!t)return;const a=t.dataset.act;if(a==="add"&&M(null),a==="done"&&X(!1),a==="export"&&(he(),c("catalog.json downloaded — replace public/catalog.json to publish.")),a==="reset"){if(!confirm("Discard every change made in this browser and reload the published catalogue?"))return;me()?($(),c("Back to the published catalogue.")):c("Nothing to reset to.")}});document.addEventListener("click",e=>{if(e.target.closest("[data-book]"))return;const t=e.target.closest("[data-edit]");if(t){e.preventDefault(),M(t.dataset.edit);return}if(e.target.closest("[data-add]")){e.preventDefault(),M(null);return}const n=e.target.closest("[data-open]");if(n&&!e.target.closest("[data-edit]")){e.preventDefault(),xe(n.dataset.open);return}const o=e.target.closest("[data-close]");if(o){const s=o.closest(".g-modal");s&&S(s)}});document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const t=[...document.querySelectorAll(".g-modal")].filter(a=>!a.hidden);t.length&&(e.preventDefault(),S(t[t.length-1]))});window.addEventListener("storage",e=>{e.key===we&&window.location.reload()});ce().then(()=>{$()});
