(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const s of i)if(s.type==="childList")for(const d of s.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&n(d)}).observe(document,{childList:!0,subtree:!0});function a(i){const s={};return i.integrity&&(s.integrity=i.integrity),i.referrerPolicy&&(s.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?s.credentials="include":i.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(i){if(i.ep)return;i.ep=!0;const s=a(i);fetch(i.href,s)}})();const w=document.documentElement.dataset,C=w.slug||"aura-furniture",M=`${C}.catalog.v1`,X=w.catalog||`/${C}/catalog.json`,Q=w.fallbackImage||`/${C}/images/gallery/04.jpg`,ee=w.brand||"Aura",j=[{id:"ed",label:"Layout 01 · Collection"},{id:"shop",label:"Layout 02 · New items"},{id:"featured",label:"Layout 02 · Featured rail"}],R=()=>"p"+Math.random().toString(36).slice(2,7)+Date.now().toString(36).slice(-3);let b=[],u=[];function y(e={}){const t=Array.isArray(e.tags)?e.tags.filter(a=>j.some(n=>n.id===a)):["ed","shop"];return{id:e.id||R(),name:String(e.name||"New piece"),line:String(e.line||""),price:Number(e.price)||0,oldPrice:Number(e.oldPrice)||0,badge:e.badge==="sale"||e.badge==="new"?e.badge:"",image:e.image||Q,alt:String(e.alt||e.name||`${ee} furniture`),desc:String(e.desc||""),specs:Array.isArray(e.specs)?e.specs.filter(a=>a&&(a.k||a.v)).map(a=>({k:String(a.k||""),v:String(a.v||"")})):[],tags:t}}function T(){try{const e=localStorage.getItem(M);if(!e)return null;const t=JSON.parse(e);return Array.isArray(t)?t:null}catch{return null}}async function te(){try{const e=await fetch(X,{cache:"no-store"});if(!e.ok)return[];const t=await e.json();return Array.isArray(t.products)?t.products.map(y):[]}catch{return[]}}async function ae(){b=await te();const e=T();return u=e?e.map(y):b.map(y),u}const k=()=>u,P=e=>u.find(t=>t.id===e);function D(e){try{localStorage.setItem(M,JSON.stringify(e))}catch{return!1}return u=e,!0}function ne(e){const a=u.some(n=>n.id===e.id)?u.map(n=>n.id===e.id?e:n):[...u,e];return D(a)}function ie(e){return D(u.filter(t=>t.id!==e))}function se(){if(!b.length)return!1;try{localStorage.removeItem(M)}catch{return!1}return u=b.map(y),!0}const oe=()=>T()!==null;function de(){const e=JSON.stringify({products:u},null,2),t=URL.createObjectURL(new Blob([e],{type:"application/json"})),a=document.createElement("a");a.href=t,a.download="catalog.json",document.body.appendChild(a),a.click(),a.remove(),setTimeout(()=>URL.revokeObjectURL(t),1500)}const g=document.documentElement.dataset,le=g.brand||"Aura",q=g.wa||"919819387120",ce=`https://wa.me/${q}`,re=`tel:+${q}`,ue=g.phone||"098193 87120";document.body.classList.contains("st");const ge=`${g.slug||"aura-furniture"}.catalog.v1`,pe=g.fallbackImage||`/${g.slug||"aura-furniture"}/images/gallery/aura-04.jpg`,p=e=>"₹"+Number(e||0).toLocaleString("en-IN");function me(e){const t=[`Hello ${le}, I'd like to book this piece:`,"",`*${e.name}*`];e.line&&t.push(e.line),e.price&&t.push(`Price: ${p(e.price)}`);const a=(e.specs||[]).filter(n=>n.k||n.v);return a.length&&(t.push("","Details:"),a.forEach(n=>t.push(`• ${n.k}${n.k&&n.v?": ":""}${n.v}`))),t.push("","Please confirm availability, delivery time and payment."),t.join(`
`)}const H=e=>ce+"?text="+encodeURIComponent(me(e)),he='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.6a8.1 8.1 0 0 1-11.9 7.2L4 20.2l1.4-4.5a8.1 8.1 0 1 1 15.1-4.1Z"></path><path d="M8.8 9.4c0 3 2.4 5.4 5.4 5.4"></path></svg>';function W(e,t){return`<a class="g-book g-book--${t}" href="${H(e)}" target="_blank" rel="noopener" data-book="${e.id}" aria-label="Book ${c(e.name)} on WhatsApp">${he}<span>Book on WhatsApp</span></a>`}const c=(e="")=>String(e).replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),x='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 19.5 8.5 8 20H4v-4L15.5 4.5Z"></path><path d="M13.5 6.5 17.5 10.5"></path></svg>',fe='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7"></path></svg>';function U(e){return`<button class="g-editbtn" type="button" data-edit="${e.id}" aria-label="Edit ${c(e.name)}" title="Edit this product">${x}</button>`}function ve(e,t){return`
  <article class="ed-card" data-id="${e.id}">
    <div class="ed-card__media">
      <button class="ed-card__open" type="button" data-open="${e.id}" aria-label="Read details for ${c(e.name)}">
        <img src="${c(e.image)}" alt="${c(e.alt)}" loading="lazy" />
        <span class="ed-card__cue">Details</span>
      </button>
      ${U(e)}
    </div>
    <div class="ed-card__row">
      <h3>${c(e.name)}</h3>
      <span>${String(t+1).padStart(2,"0")}</span>
    </div>
    <p class="ed-card__meta">${c(e.line)}${e.price?` · ${p(e.price)}`:""}</p>
    ${W(e,"ed")}
  </article>`}function be(e){const t=e.badge?`<span class="st-badge${e.badge==="new"?" st-badge--new":""}">${e.badge==="new"?"New":"Sale"}</span>`:"";return`
  <article class="st-card" data-id="${e.id}">
    <div class="st-card__media" data-open="${e.id}">
      ${t}
      <img src="${c(e.image)}" alt="${c(e.alt)}" loading="lazy" />
      <button class="st-card__cta" type="button" data-open="${e.id}">View details</button>
      ${U(e)}
    </div>
    <p class="st-card__cat">${c(e.line)}</p>
    <h3>${c(e.name)}</h3>
    <p class="st-card__price">${e.price?`${e.oldPrice?`<s>${p(e.oldPrice)}</s>`:""}${p(e.price)}`:"Custom quote"}</p>
    ${W(e,"st")}
  </article>`}const ye='<button class="g-add" type="button" data-add><span>+</span> Add a product</button>';function _(){document.querySelectorAll("[data-products]").forEach(e=>{const t=e.dataset.products,n=k().filter(i=>i.tags.includes(t)).map((i,s)=>t==="ed"?ve(i,s):be(i)).join("");e.innerHTML=n+(t==="featured"?"":ye)}),z()}document.body.insertAdjacentHTML("beforeend",`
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
          <a class="g-btn g-btn--ghost" id="g-view-tel" href="${re}">Call ${ue}</a>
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
      ${x}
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
`);const we=document.getElementById("g-view"),E=document.getElementById("g-edit"),l=document.getElementById("g-edit-form"),B=document.getElementById("g-edit-preview"),m=document.getElementById("g-spec-rows"),I=document.getElementById("g-edit-file"),G=document.getElementById("g-delete"),S=document.getElementById("g-toast"),f=document.getElementById("g-fab"),F=document.getElementById("g-owner-bar"),_e=document.getElementById("g-owner-status");let o=null,J=!1,O,v=null;function r(e){S.textContent=e,S.classList.add("is-on"),clearTimeout(O),O=setTimeout(()=>S.classList.remove("is-on"),3600)}function K(e){var t;v=document.activeElement,e.hidden=!1,document.documentElement.classList.add("g-locked"),requestAnimationFrame(()=>e.classList.add("is-on")),(t=e.querySelector("input, button, textarea"))==null||t.focus({preventScroll:!0})}function $(e){e.classList.remove("is-on"),e.hidden=!0,document.documentElement.classList.remove("g-locked"),v&&document.contains(v)&&v.focus({preventScroll:!0}),o=null}function Ee(e){const t=P(e);if(!t)return;const a=document.getElementById("g-view-img");a.src=t.image,a.alt=t.alt||t.name;const n=document.getElementById("g-view-badge");t.badge?(n.textContent=t.badge==="new"?"New":"Sale",n.hidden=!1,n.dataset.kind=t.badge):n.hidden=!0,document.getElementById("g-view-cat").textContent=t.line,document.getElementById("g-view-title").textContent=t.name,document.getElementById("g-view-price").innerHTML=t.price?`${t.oldPrice?`<s>${p(t.oldPrice)}</s>`:""}${p(t.price)}`:"Price on enquiry",document.getElementById("g-view-desc").textContent=t.desc||"Built to order in our Jogeshwari West workshop. Call for the full specification.";const i=document.getElementById("g-view-specs"),s=document.getElementById("g-view-specs-wrap");i.innerHTML=t.specs.filter(d=>d.k||d.v).map(d=>`<div><dt>${c(d.k)}</dt><dd>${c(d.v)}</dd></div>`).join(""),s.hidden=!i.children.length,document.getElementById("g-view-wa").href=H(t),K(we)}function N(e="",t=""){const a=document.createElement("div");return a.className="g-specrow",a.innerHTML=`
    <input type="text" class="g-specrow__k" placeholder="Length" value="${c(e)}" aria-label="Detail name" />
    <input type="text" class="g-specrow__v" placeholder="96 in · 244 cm" value="${c(t)}" aria-label="Detail value" />
    <button type="button" class="g-specrow__x" aria-label="Remove this detail">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>
    </button>`,a.querySelector(".g-specrow__x").addEventListener("click",()=>{m.children.length>1?a.remove():a.querySelectorAll("input").forEach(n=>n.value="")}),a}const $e=["Length","Width","Depth","Height","Seat height","Material","Finish","Lead time"];function Le(e){o=JSON.parse(JSON.stringify(e)),B.src=o.image,B.alt=o.alt||o.name,l.name.value=o.name,l.line.value=o.line,l.price.value=o.price||"",l.oldPrice.value=o.oldPrice||"",l.badge.value=o.badge||"",l.desc.value=o.desc,l.querySelectorAll(".g-show input").forEach(a=>{a.checked=o.tags.includes(a.value)}),m.innerHTML="",(o.specs.length?o.specs:[{k:"Length",v:""},{k:"Width",v:""}]).forEach(a=>m.appendChild(N(a.k,a.v))),document.getElementById("g-chips").innerHTML=$e.map(a=>`<button type="button" class="g-chip" data-chip="${a}">${a}</button>`).join(""),document.getElementById("g-edit-title").textContent=k().some(a=>a.id===o.id)?"Edit product":"New product",G.hidden=!k().some(a=>a.id===o.id),I.value=""}function A(e){const t=e?P(e):null,a={id:R(),name:"",line:"",price:0,oldPrice:0,badge:"",image:pe,alt:"",desc:"",specs:[],tags:["ed","shop"]};Le(t||a),K(E),setTimeout(()=>l.name.focus({preventScroll:!0}),120)}async function Se(e,t=1500,a=.82){const n=URL.createObjectURL(e);try{const i=await new Promise((Y,Z)=>{const h=new Image;h.onload=()=>Y(h),h.onerror=()=>Z(new Error("Could not read that image.")),h.src=n}),s=Math.min(1,t/Math.max(i.naturalWidth,i.naturalHeight)),d=document.createElement("canvas");d.width=Math.round(i.naturalWidth*s),d.height=Math.round(i.naturalHeight*s);const L=d.getContext("2d");return L.fillStyle="#ffffff",L.fillRect(0,0,d.width,d.height),L.drawImage(i,0,0,d.width,d.height),d.toDataURL("image/jpeg",a)}finally{URL.revokeObjectURL(n)}}I.addEventListener("change",async()=>{var t;const e=(t=I.files)==null?void 0:t[0];if(!(!e||!o)){if(!e.type.startsWith("image/")){r("That file is not an image.");return}try{const a=await Se(e);o.image=a,B.src=a,r("Photo ready — press Save changes.")}catch{r("Could not read that image. Try a JPG or PNG.")}}});document.getElementById("g-chips").addEventListener("click",e=>{const t=e.target.closest("[data-chip]");if(!t)return;const a=N(t.dataset.chip,"");m.appendChild(a),a.querySelector(".g-specrow__v").focus()});E.querySelector("[data-addspec]").addEventListener("click",()=>{const e=N("","");m.appendChild(e),e.querySelector(".g-specrow__k").focus()});l.addEventListener("submit",e=>{if(e.preventDefault(),!o)return;const t=l.name.value.trim();if(!t){r("Give the product a name first."),l.name.focus();return}const a=[...l.querySelectorAll(".g-show input:checked")].map(s=>s.value);if(!a.length){r("Choose at least one place to show this product.");return}const n=[...m.querySelectorAll(".g-specrow")].map(s=>({k:s.querySelector(".g-specrow__k").value.trim(),v:s.querySelector(".g-specrow__v").value.trim()})).filter(s=>s.k||s.v),i={id:o.id,name:t,line:l.line.value.trim(),price:Number(l.price.value)||0,oldPrice:Number(l.oldPrice.value)||0,badge:l.badge.value,image:o.image,alt:o.alt||t,desc:l.desc.value.trim(),specs:n,tags:a};if(!ne(i)){r("Could not save — browser storage is full. Try a smaller photo.");return}_(),$(E),r(`${t} saved.`)});G.addEventListener("click",()=>{if(!o)return;const e=P(o.id);e&&confirm(`Delete “${e.name}” from the catalogue?`)&&(ie(e.id),_(),$(E),r(`${e.name} deleted.`))});function z(){_e.textContent=oe()?"Edit mode · saved in this browser":"Edit mode · nothing changed yet"}function V(e){J=e,document.documentElement.classList.toggle("is-editing",e),f.innerHTML=e?fe:x,f.setAttribute("aria-pressed",String(e)),f.setAttribute("aria-label",e?"Finish editing":"Edit products"),F.hidden=!e,e&&z()}f.addEventListener("click",()=>V(!J));F.addEventListener("click",e=>{const t=e.target.closest("[data-act]");if(!t)return;const a=t.dataset.act;if(a==="add"&&A(null),a==="done"&&V(!1),a==="export"&&(de(),r("catalog.json downloaded — replace public/catalog.json to publish.")),a==="reset"){if(!confirm("Discard every change made in this browser and reload the published catalogue?"))return;se()?(_(),r("Back to the published catalogue.")):r("Nothing to reset to.")}});document.addEventListener("click",e=>{if(e.target.closest("[data-book]"))return;const t=e.target.closest("[data-edit]");if(t){e.preventDefault(),A(t.dataset.edit);return}if(e.target.closest("[data-add]")){e.preventDefault(),A(null);return}const n=e.target.closest("[data-open]");if(n&&!e.target.closest("[data-edit]")){e.preventDefault(),Ee(n.dataset.open);return}const i=e.target.closest("[data-close]");if(i){const s=i.closest(".g-modal");s&&$(s)}});document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;const t=[...document.querySelectorAll(".g-modal")].filter(a=>!a.hidden);t.length&&(e.preventDefault(),$(t[t.length-1]))});window.addEventListener("storage",e=>{e.key===ge&&window.location.reload()});ae().then(()=>{_()});
