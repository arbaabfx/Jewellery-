"use strict";
/* ============ CONFIG: edit these four lines ============ */
const CONFIG = {
  CLIENT_WHATSAPP_NUMBER: "919818082060",   // digits only, with country code (demo number)
  PHONE_DISPLAY: "+91 98180 82060",
  BUSINESS_NAME: "Aurelia",
  RATES_ENDPOINT: ""                        // optional https URL returning the same JSON shape as data/rates.json
};
const MAX_ITEMS = 40;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Safe DOM builder: text is always set with textContent, never innerHTML */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false || /^on/i.test(k)) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}
const waUrl = text => "https://wa.me/" + CONFIG.CLIENT_WHATSAPP_NUMBER.replace(/\D/g, "") + "?text=" + encodeURIComponent(String(text).slice(0, 900));
const waLink = (label, text, cls) => h("a", { class: "btn btn-wa " + (cls || ""), href: waUrl(text), target: "_blank", rel: "noopener noreferrer" }, label);
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2400); };

/* ============ static links use the config number ============ */
function wireStaticLinks() {
  $$("[data-wa]").forEach(a => a.href = waUrl(a.dataset.waText || "Hello " + CONFIG.BUSINESS_NAME));
  $$("[data-tel]").forEach(a => { a.href = "tel:+" + CONFIG.CLIENT_WHATSAPP_NUMBER.replace(/\D/g, ""); if (!a.classList.contains("btn")) a.textContent = CONFIG.PHONE_DISPLAY; });
  $("#yr").textContent = new Date().getFullYear();
}

/* ============ rates: endpoint -> data/rates.json -> message ============ */
const Rates = (() => {
  let data = null, unit = 1, live = false;
  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const ok = d => d && d.perGram && ["gold24", "gold22", "gold18", "silver"].every(k => Number.isFinite(+d.perGram[k]) && +d.perGram[k] > 0);
  async function get(url, ms) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try { const r = await fetch(url, { signal: c.signal, cache: "no-store" }); if (!r.ok) throw new Error(r.status); const j = await r.json(); if (!ok(j)) throw new Error("bad shape"); return j; }
    finally { clearTimeout(t); }
  }
  async function load() {
    if (CONFIG.RATES_ENDPOINT && /^https:\/\//.test(CONFIG.RATES_ENDPOINT)) {
      try { data = await get(CONFIG.RATES_ENDPOINT, 4000); live = true; } catch (e) { console.warn("Live rates failed, using fallback", e); }
    }
    if (!data) { try { data = await get("data/rates.json", 5000); } catch (e) { console.warn(e); } }
    render();
  }
  function render() {
    const box = $("#rate-cards"), meta = $("#rate-meta");
    box.replaceChildren();
    if (!data) { box.append(h("p", { class: "muted" }, "Rates are not available right now. Please ask on WhatsApp.")); meta.textContent = ""; return; }
    const p = data.perGram, f = unit;
    [["24K gold", p.gold24, "99.9% pure"], ["22K gold", p.gold22, "91.6% (916)"], ["18K gold", p.gold18, "75% (750)"], ["Silver", p.silver, "per fine silver"]]
      .forEach(([n, v, sub]) => box.append(h("div", { class: "rate" }, h("span", { class: "rate-n" }, n), h("strong", { class: "rate-v" }, inr(v * f)), h("span", { class: "rate-s" }, sub + " · per " + f + " g"))));
    const d = new Date(data.lastUpdated);
    const when = isNaN(d) ? "unknown" : d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) + " IST";
    meta.textContent = "Last updated: " + when + " · " + (live ? "Live feed" : "Fallback rates (sample, not live)");
  }
  function init() {
    $$(".seg-btn").forEach(b => b.addEventListener("click", () => { unit = +b.dataset.unit; $$(".seg-btn").forEach(x => x.setAttribute("aria-pressed", String(x === b))); render(); }));
    load();
  }
  return { init };
})();

/* ============ catalogue ============ */
const Cat = (() => {
  let DB = { items: [], categories: [], karats: [] };
  const S = { q: "", cat: "", karat: "", coll: "" };
  let lastFocus = null;
  const catLabel = id => (DB.categories.find(c => c.id === id) || { label: id }).label;
  const SIZES = "(max-width:560px) 46vw, (max-width:900px) 31vw, 280px";

  function valid(it) {
    const s = v => typeof v === "string" && v.trim();
    const imgs = it && it.images && Object.values(it.images);
    return it && s(it.sku) && s(it.name) && Array.isArray(it.categories) && s(it.karat) && imgs && imgs.length && imgs.every(i => s(i.src) && /^[\w-]+$/.test(i.src) && i.w > 0 && i.h > 0);
  }
  function picture(im, alt, sizes, opt = {}) {
    return h("picture", null,
      h("source", { type: "image/jpeg", srcset: `img/sm/${im.src}.jpg 480w, img/${im.src}.jpg ${im.w}w`, sizes }),
      h("img", { src: `img/sm/${im.src}.jpg`, width: im.w, height: im.h, alt, loading: opt.eager ? null : "lazy", decoding: "async", fetchpriority: opt.eager ? "high" : null }));
  }
  const views = it => Object.keys(it.images);
  const viewLabel = v => v === "model" ? "On model" : "Studio";
  const msg = it => `Hello ${CONFIG.BUSINESS_NAME}, I would like to enquire about this design.\nDesign: ${it.name}\nSKU: ${it.sku}\nKarat: ${it.karat}\nPlease share availability and today's price.`;

  function filtered() {
    const q = S.q.trim().toLowerCase();
    return DB.items.filter(x => (!S.cat || x.categories.includes(S.cat)) && (!S.karat || x.karat === S.karat) && (!S.coll || x.collection === S.coll) &&
      (!q || [x.name, x.sku, x.includes, x.collection, x.metal, x.karat, ...x.categories.map(catLabel)].join(" ").toLowerCase().includes(q)));
  }

  function card(it) {
    const vs = views(it); let cur = vs[0];
    const media = h("div", { class: "media" });
    const set = v => { cur = v; media.replaceChildren(picture(it.images[v], it.alt + (vs.length > 1 ? ", " + viewLabel(v) + " view" : ""), SIZES)); };
    set(cur);
    const open = h("button", { class: "media-btn", type: "button", "aria-label": "View details for " + it.name }, media);
    open.addEventListener("click", () => openModal(it, open));
    const fig = h("div", { class: "media-wrap" }, open);
    if (vs.length > 1) {
      const t = h("button", { class: "view-toggle", type: "button", "aria-label": "Switch photo view for " + it.name }, viewLabel(vs[1]));
      t.addEventListener("click", () => { const n = vs[(vs.indexOf(cur) + 1) % vs.length]; set(n); t.textContent = viewLabel(vs[(vs.indexOf(n) + 1) % vs.length]); });
      fig.append(t);
    }
    const det = h("button", { class: "btn btn-quiet", type: "button" }, "Details");
    det.addEventListener("click", () => openModal(it, det));
    return h("article", { class: "card" }, fig,
      h("div", { class: "card-body" },
        h("p", { class: "sku" }, it.sku, " · ", h("span", { class: "tag" }, it.karat)),
        h("h3", null, it.name),
        h("p", { class: "muted small" }, it.includes + " · " + it.approxWeight),
        h("div", { class: "card-actions" }, waLink("Buy on WhatsApp", msg(it)), det)));
  }

  const rangeMsg = label => `Hello ${CONFIG.BUSINESS_NAME}, please share more designs in the ${label} range.`;
  function render() {
    const L = filtered(), g = $("#grid"), more = $("#more");
    g.replaceChildren(...L.map(card));
    const label = S.cat ? catLabel(S.cat) : S.karat === "Silver" ? "Silver" : "";
    $("#count").textContent = L.length ? `${L.length} of ${DB.items.length} designs shown` : "No designs match these filters.";
    more.replaceChildren();
    if (!L.length) more.append(h("div", { class: "empty" }, h("p", null, "We may still have what you need. Ask us on WhatsApp and we will send photos."),
      waLink("Ask for designs on WhatsApp", `Hello ${CONFIG.BUSINESS_NAME}, I am looking for: ${[S.q, S.cat && catLabel(S.cat), S.karat, S.coll].filter(Boolean).join(", ") || "more designs"}.`)));
    if (label) more.append(h("div", { class: "range-cta" }, h("p", null, `Only a few ${label.toLowerCase()} pieces are shown here. Many more are in the vault.`), waLink("Ask for More Designs in This Range", rangeMsg(label))));
    else more.append(h("div", { class: "range-cta" }, h("p", null, "Hundreds more pieces are not listed. Pick a range and we will send photos."),
      h("div", { class: "pills" }, DB.categories.map(c => waLink(c.label, rangeMsg(c.label), "pill")))));
    $$("#chips .chip").forEach(c => c.setAttribute("aria-pressed", String(c.dataset.id === S.cat)));
  }

  function fillFilters() {
    const kc = k => DB.items.filter(x => x.karat === k).length;
    const ks = $("#f-karat"); ks.replaceChildren(h("option", { value: "" }, "All"));
    DB.karats.forEach(k => ks.append(h("option", { value: k }, kc(k) ? `${k} (${kc(k)})` : `${k} (ask us)`)));
    const cs = $("#f-coll"); cs.replaceChildren(h("option", { value: "" }, "All"));
    [...new Set(DB.items.map(x => x.collection))].sort().forEach(c => cs.append(h("option", { value: c }, c)));
    const chips = $("#chips"); chips.replaceChildren();
    [{ id: "", label: "All" }, ...DB.categories].forEach(c => {
      const n = c.id ? DB.items.filter(x => x.categories.includes(c.id)).length : DB.items.length;
      const b = h("button", { class: "chip", type: "button", "data-id": c.id, "aria-pressed": String(c.id === S.cat) }, c.label, h("span", { class: "chip-n" }, String(n)));
      b.addEventListener("click", () => { S.cat = c.id; render(); });
      chips.append(b);
    });
  }

  /* modal */
  const NOTES = { "24K": "24K is 99.9% pure gold. Soft, so mostly used for coins and bars.", "22K": "22K is 91.6% gold (hallmark 916), the usual choice for traditional jewellery.", "18K": "18K is 75% gold (hallmark 750), common for diamond and stone-set pieces.", "Silver": "Silver purity (for example 925 or 999) is confirmed on the piece." };
  function openModal(it, trigger) {
    lastFocus = trigger; const dlg = $("#modal"); const vs = views(it); let cur = vs[0], zoom = false;
    const vp = h("div", { class: "viewport", tabindex: "0", "aria-label": "Photo of " + it.name + ". Press the zoom button to enlarge." });
    const drawImg = () => { vp.replaceChildren(picture(it.images[cur], it.alt, "(max-width:760px) 92vw, 480px")); vp.className = "viewport" + (zoom ? " zoom" : ""); const im = $("img", vp); im.addEventListener("click", toggleZoom); };
    const zbtn = h("button", { class: "btn btn-quiet", type: "button", "aria-pressed": "false" }, "Zoom");
    function toggleZoom() { zoom = !zoom; zbtn.setAttribute("aria-pressed", String(zoom)); zbtn.textContent = zoom ? "Zoom out" : "Zoom"; vp.classList.toggle("zoom", zoom); if (zoom) { vp.scrollLeft = (vp.scrollWidth - vp.clientWidth) / 2; vp.scrollTop = (vp.scrollHeight - vp.clientHeight) / 3; } }
    zbtn.addEventListener("click", toggleZoom);
    const tools = h("div", { class: "tools" }, zbtn);
    if (vs.length > 1) vs.forEach(v => { const b = h("button", { class: "btn btn-quiet", type: "button", "aria-pressed": String(v === cur) }, viewLabel(v)); b.addEventListener("click", () => { cur = v; $$(".tools [aria-pressed]", dlg).forEach(x => { if (x !== zbtn) x.setAttribute("aria-pressed", String(x === b)); }); drawImg(); }); tools.append(b); });
    drawImg();
    const close = h("button", { class: "close", type: "button", "aria-label": "Close details" }, "×");
    close.addEventListener("click", () => dlg.close());
    const dl = h("dl", { class: "facts" },
      [["SKU", it.sku], ["Karat", it.karat], ["Metal", it.metal], ["Includes", it.includes], ["Approx. weight", it.approxWeight + " (indicative)"], ["Collection", it.collection], ["Category", it.categories.map(catLabel).join(", ")]]
        .map(([k, v]) => h("div", null, h("dt", null, k), h("dd", null, v))));
    dlg.replaceChildren(close, h("div", { class: "m-grid" }, h("div", null, vp, tools),
      h("div", { class: "m-info" }, h("h2", { id: "m-title" }, it.name), h("p", null, it.description), dl,
        h("p", { class: "note" }, h("b", null, "Purity note. "), NOTES[it.karat] || "Purity is confirmed on the hallmark and tag."),
        h("p", { class: "note" }, "Weight is approximate and the final weight is on the tag. Sample visual, subject to availability. Price depends on the day's rate, making charges and GST."),
        h("div", { class: "actions" }, waLink("Buy on WhatsApp", msg(it)), h("button", { class: "btn btn-quiet", type: "button", id: "m-copy" }, "Copy design code")))));
    $("#m-copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText(it.sku); toast("Copied " + it.sku); } catch (e) { toast("Design code: " + it.sku); } });
    if (!dlg.open) dlg.showModal();
    history.replaceState(null, "", "#" + it.sku);
  }
  function wireModal() {
    const dlg = $("#modal");
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => { history.replaceState(null, "", location.pathname + location.search); if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); });
  }

  async function init() {
    try {
      const r = await fetch("data/products.json"); if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      const items = (Array.isArray(j.items) ? j.items : []).filter(it => { const v = valid(it); if (!v) console.warn("Skipped invalid item", it && it.sku); return v; }).slice(0, MAX_ITEMS);
      DB = { items, categories: (j.categories || []).filter(c => c && c.id && c.label), karats: (j.karats || ["24K", "22K", "18K", "Silver"]) };
    } catch (e) {
      console.warn(e); $("#grid").replaceChildren(h("p", { class: "muted" }, "The catalogue could not be loaded. Please ask us on WhatsApp.")); $("#more").replaceChildren(waLink("Chat on WhatsApp", "Hello " + CONFIG.BUSINESS_NAME + ", please share your designs."));
      return;
    }
    fillFilters(); wireModal();
    let t; $("#f-q").addEventListener("input", e => { clearTimeout(t); t = setTimeout(() => { S.q = e.target.value; render(); }, 150); });
    $("#f-karat").addEventListener("change", e => { S.karat = e.target.value; render(); });
    $("#f-coll").addEventListener("change", e => { S.coll = e.target.value; render(); });
    $("#f-reset").addEventListener("click", () => { Object.assign(S, { q: "", cat: "", karat: "", coll: "" }); $("#f-q").value = ""; $("#f-karat").value = ""; $("#f-coll").value = ""; render(); });
    render();
    const sku = decodeURIComponent(location.hash.slice(1)); const it = DB.items.find(x => x.sku === sku); if (it) openModal(it, $("#catalogue"));
  }
  return { init };
})();

wireStaticLinks();
Rates.init();
Cat.init();
