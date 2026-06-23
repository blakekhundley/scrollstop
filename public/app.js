const $ = (id) => document.getElementById(id);
const esc = (t) => (t || "").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const api = async (url, body, isForm) => {
  const opt = isForm ? { method: "POST", body } : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) };
  const r = await fetch(url, opt); const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`); return j;
};
const state = { cfg: null, look: "cinematic", deck: null, job: null };

// ---------- init ----------
(async () => {
  const cfg = await fetch("/api/config").then((r) => r.json()); state.cfg = cfg;
  $("maxBulk").textContent = cfg.maxBulk;
  $("gallery").innerHTML = cfg.looks.map((l) => `
    <div class="tpl reveal" data-look="${l.key}">
      <img src="/templates/${l.key}.jpg" alt="${l.label}" onerror="this.style.opacity=.15">
      <div class="glint"></div>
      <button class="use">Use this style →</button>
      <div class="ov"><h3>${l.label}</h3><p>${l.blurb}</p></div>
    </div>`).join("");
  state.looksByKey = Object.fromEntries(cfg.looks.map((l) => [l.key, l]));
  document.querySelectorAll(".tpl").forEach((t) => {
    t.onclick = () => openLightbox(t.dataset.look);
    t.querySelector(".use").onclick = (e) => { e.stopPropagation(); openStudio(t.dataset.look); };
    tiltCard(t);
  });
  if ($("lookCount")) $("lookCount").textContent = `${cfg.looks.length} premium looks · click any to preview`;
  buildWall(cfg.looks); buildTicker(cfg.looks.length);
  initLenis(); initReveals(); initMagnetic();
  const opts = cfg.platforms.map((p) => `<option value="${p.key}">${p.label}</option>`).join("");
  $("platform").innerHTML = opts; $("platformB").innerHTML = opts;
  $("lookB").innerHTML = `<option value="varied">Varied (mix all looks)</option>` + cfg.looks.map((l) => `<option value="${l.key}">${l.label}</option>`).join("");
  $("keyState").textContent = cfg.hasKey ? "✓ key saved" : "no key yet";
  loadProfile();
  if (!cfg.hasKey) openOvl("keyOvl");
})();

// ---------- overlays ----------
const openOvl = (id) => $(id).classList.add("open");
const closeOvl = (id) => $(id).classList.remove("open");
document.querySelectorAll("[data-close]").forEach((b) => b.onclick = () => closeOvl(b.dataset.close));
document.querySelectorAll(".ovl").forEach((o) => o.onclick = (e) => { if (e.target === o) o.classList.remove("open"); });
$("startBtn").onclick = () => scrollToEl(document.querySelector(".gal"));
$("keyOpen").onclick = () => openOvl("keyOvl");
$("bulkOpen").onclick = $("bulkOpen2").onclick = $("bandBulk").onclick = () => openOvl("bulk");

// ---------- key ----------
$("saveKey").onclick = async () => { try { await api("/api/key", { key: $("apiKey").value }); $("keyState").textContent = "✓ key saved"; state.cfg.hasKey = true; closeOvl("keyOvl"); } catch (e) { alert(e.message); } };

// ---------- brand profile (localStorage, mirrored across studio + bulk) ----------
const PFIELDS = [["bizName", "biz"], ["handle", "handle"], ["industry", "industry"], ["voice", "voice"], ["accent", "accent"]];
function saveProfile() {
  const p = {}; PFIELDS.forEach(([id, k]) => { if ($(id)) p[k] = $(id).value; }); localStorage.setItem("ss_profile", JSON.stringify(p));
  // mirror to bulk fields
  if ($("bizNameB")) { $("bizNameB").value = p.biz || ""; $("handleB").value = p.handle || ""; $("industryB").value = p.industry || ""; $("voiceB").value = p.voice || "bold"; $("accentB").value = p.accent || "#e01a22"; }
}
function loadProfile() {
  const p = JSON.parse(localStorage.getItem("ss_profile") || "{}");
  if ($("bizName")) { $("bizName").value = p.biz || ""; $("handle").value = p.handle || ""; $("industry").value = p.industry || ""; if (p.voice) $("voice").value = p.voice; $("accent").value = p.accent || "#e01a22"; }
  if ($("bizNameB")) { $("bizNameB").value = p.biz || ""; $("handleB").value = p.handle || ""; $("industryB").value = p.industry || ""; if (p.voice) $("voiceB").value = p.voice; $("accentB").value = p.accent || "#e01a22"; }
}
["bizName", "handle", "industry", "voice", "accent"].forEach((id) => { const el = $(id); if (el) el.addEventListener("change", saveProfile); });
["bizNameB", "handleB", "industryB", "voiceB", "accentB"].forEach((id) => { const el = $(id); if (el) el.addEventListener("change", () => { ["bizName","handle","industry","voice","accent"].forEach((s,i)=>{ if($(s)) $(s).value = $([ "bizNameB","handleB","industryB","voiceB","accentB"][i]).value; }); saveProfile(); }); });

const studioProfile = () => ({ businessName: $("bizName").value.trim() || "Your Business", handle: $("handle").value.trim() || "@yourbrand", industry: $("industry").value.trim() || "small business", voice: $("voice").value, accentHex: $("accent").value });

// "Made with ScrollStop" credit toggle (default on, remembered across both surfaces)
const creditOn = (id) => $(id) ? $(id).checked : true;
(function initCredit() {
  const on = localStorage.getItem("ss_credit") !== "0";
  ["creditS", "creditB"].forEach((id) => { if ($(id)) {
    $(id).checked = on;
    $(id).addEventListener("change", () => { const v = $(id).checked;
      localStorage.setItem("ss_credit", v ? "1" : "0");
      ["creditS", "creditB"].forEach((o) => { if ($(o)) $(o).checked = v; }); });
  }});
})();

// ---------- logo -> colors ----------
$("logo").onchange = async () => {
  const f = $("logo").files[0]; if (!f) return; const fd = new FormData(); fd.append("logo", f);
  try { const { palette } = await api("/api/extract-colors", fd, true);
    $("swatches").innerHTML = palette.map((h) => `<div class="sw" style="background:${h}" data-h="${h}"></div>`).join("");
    document.querySelectorAll(".sw").forEach((sw) => sw.onclick = () => { document.querySelectorAll(".sw").forEach((x) => x.classList.remove("sel")); sw.classList.add("sel"); $("accent").value = sw.dataset.h; saveProfile(); });
    if (palette[0]) { $("accent").value = palette[0]; document.querySelector(".sw")?.classList.add("sel"); saveProfile(); }
  } catch (e) { alert(e.message); }
};

// ---------- studio ----------
function openStudio(look) {
  state.look = look; const L = state.cfg.looks.find((x) => x.key === look);
  $("stTitle").textContent = `Create a ${L.label} carousel`; $("stLook").textContent = L.blurb;
  $("draftStep").classList.add("hidden"); $("progStep").classList.add("hidden"); $("ideaList").classList.add("hidden"); $("stErr").textContent = "";
  openOvl("studio");
}
// ---------- lightbox: view a full example deck ----------
function openLightbox(look) {
  const L = state.looksByKey[look]; if (!L) return openStudio(look);
  const ex = L.examples || [];
  $("lbTitle").textContent = `${L.label} — example`;
  $("lbBlurb").textContent = L.blurb;
  $("lbSlides").innerHTML = ex.length
    ? ex.map((u) => `<img src="${u}" style="height:62vh;border-radius:12px;scroll-snap-align:center;flex:0 0 auto" loading="lazy">`).join("")
    : `<img src="/templates/${look}.jpg" style="height:62vh;border-radius:12px">`;
  $("lbHint").style.display = ex.length > 1 ? "" : "none";
  $("lbUse").dataset.look = look;
  openOvl("lightbox");
}
$("lbUse").onclick = () => { const look = $("lbUse").dataset.look; closeOvl("lightbox"); openStudio(look); };

$("ideaBtn").onclick = async () => {
  const b = $("ideaBtn"); b.disabled = true; b.textContent = "…";
  try { const p = studioProfile(); const { ideas } = await api("/api/ideas", { businessName: p.businessName, industry: p.industry });
    $("ideaList").classList.remove("hidden"); $("ideaList").innerHTML = ideas.map((t) => `<button class="idea">${esc(t)}</button>`).join("");
    document.querySelectorAll(".idea").forEach((x) => x.onclick = () => { $("topic").value = x.textContent; $("ideaList").classList.add("hidden"); });
  } catch (e) { alert(e.message); } finally { b.disabled = false; b.textContent = "💡 Ideas"; }
};
$("postType").onchange = () => { $("countWrap").style.display = $("postType").value === "single" ? "none" : ""; };
$("draftBtn").onclick = async () => {
  $("stErr").textContent = ""; if (!$("topic").value.trim()) { $("stErr").textContent = "Enter a topic (or tap Ideas)."; return; }
  const b = $("draftBtn"); b.disabled = true; b.textContent = "Drafting…";
  try { const p = studioProfile();
    state.deck = await api("/api/draft", { ...p, topic: $("topic").value.trim(), look: state.look, postType: $("postType").value, slideCount: parseInt($("count").value, 10) || 6 });
    renderEditors(); $("draftStep").classList.remove("hidden"); $("draftStep").scrollIntoView({ behavior: "smooth" });
  } catch (e) { $("stErr").textContent = e.message; } finally { b.disabled = false; b.textContent = "Draft copy →"; }
};
function renderEditors() {
  $("slideEditors").innerHTML = state.deck.slides.map((s, i) => `
    <div class="slidecard" data-i="${i}"><div class="tag">Slide ${i + 1}${i === 0 ? " · cover" : (s.last ? " · CTA" : "")}</div>
    <div class="row"><div><label>Eyebrow</label><input data-f="eyebrow" value="${esc(s.eyebrow)}"></div><div><label>Accent</label><input data-f="accent" value="${esc(s.accent)}"></div></div>
    <label>Headline</label><input data-f="head" value="${esc(s.head)}">
    ${s.list ? `<label>List (one per line)</label><textarea data-f="list" rows="3">${esc(s.list.join("\n"))}</textarea>` : `<label>Supporting line</label><input data-f="sub" value="${esc(s.sub || "")}">`}
    <label>Image scene</label><textarea data-f="scene" rows="2">${esc(s.scene)}</textarea></div>`).join("");
  $("caption").value = state.deck.caption || "";
}
function collectSlides() {
  return [...document.querySelectorAll("#slideEditors .slidecard")].map((card, i, arr) => {
    const g = (f) => card.querySelector(`[data-f="${f}"]`);
    const o = { eyebrow: g("eyebrow").value, head: g("head").value, accent: g("accent").value, scene: g("scene").value, last: i === arr.length - 1 };
    if (g("list")) o.list = g("list").value.split("\n").map((x) => x.trim()).filter(Boolean); else o.sub = g("sub").value;
    return o;
  });
}
$("genBtn").onclick = async () => {
  state.deck.slides = collectSlides(); state.deck.caption = $("caption").value;
  const p = studioProfile();
  $("progStep").classList.remove("hidden"); $("dlBtn").disabled = true; $("tiles").innerHTML = "";
  $("progStep").scrollIntoView({ behavior: "smooth" });
  try {
    const { jobId } = await api("/api/generate", { ...p, look: state.look, platform: $("platform").value, slides: state.deck.slides, caption: state.deck.caption, credit: creditOn("creditS") });
    pollJob(jobId, ($("bar")), $("progTxt"), () => renderTilesSingle(jobId));
  } catch (e) { $("progTxt").textContent = e.message; }
};
function renderTilesSingle(jobId) {
  const c = state.job.carousels[0]; state.job.jobId = jobId;
  $("tiles").innerHTML = c.slides.map((s) => s.url
    ? `<div class="tile" data-i="${s.index}"><img src="${s.url}"><div class="bar"><span>Slide ${s.index}</span><button class="ghost sm reroll" data-i="${s.index}">↻</button></div></div>`
    : `<div class="tile"><div class="ph">${s.status === "error" ? "⚠ failed" : '<span class="spin"></span>'}</div><div class="bar"><span>Slide ${s.index}</span></div></div>`).join("");
  document.querySelectorAll("#tiles .reroll").forEach((b) => b.onclick = () => rerollSingle(jobId, parseInt(b.dataset.i, 10)));
}
async function rerollSingle(jobId, index) {
  const tile = document.querySelector(`#tiles .tile[data-i="${index}"]`); const img = tile.querySelector("img"); const old = img.src; img.style.opacity = .3;
  try { const r = await api("/api/reroll", { jobId, carousel: "c1", index, slide: state.deck.slides[index - 1] }); img.src = r.url; } catch (e) { img.src = old; alert(e.message); } finally { img.style.opacity = 1; }
}
$("dlBtn").onclick = () => downloadZip(state.job.jobId, "dlBtn");

// ---------- bulk ----------
const bulkProfile = () => ({ businessName: $("bizNameB").value.trim() || "Your Business", handle: $("handleB").value.trim() || "@yourbrand", industry: $("industryB").value.trim() || "small business", voice: $("voiceB").value, accentHex: $("accentB").value });
$("topics").addEventListener("input", () => { const n = $("topics").value.split("\n").map((t) => t.trim()).filter(Boolean).length; $("bulkCount").textContent = `${n} / ${state.cfg.maxBulk}`; });
$("postTypeB").onchange = () => { $("countWrapB").style.display = $("postTypeB").value === "single" ? "none" : ""; };
$("genTopics").onclick = async () => {
  const b = $("genTopics"); b.disabled = true; b.textContent = "Thinking…"; $("genTopicsState").textContent = "";
  try { const p = bulkProfile();
    const count = Math.max(1, Math.min(state.cfg.maxBulk, parseInt($("ideaCount").value, 10) || 10));
    const { ideas } = await api("/api/ideas", { businessName: p.businessName, industry: p.industry, count, postType: $("postTypeB").value });
    const existing = $("topics").value.trim();
    $("topics").value = (existing ? existing + "\n" : "") + ideas.join("\n");
    $("topics").dispatchEvent(new Event("input"));
    $("genTopicsState").textContent = `✓ added ${ideas.length} — edit any before generating`;
  } catch (e) { $("genTopicsState").textContent = e.message; } finally { b.disabled = false; b.textContent = "✨ Generate topics for me"; }
};
$("bulkGen").onclick = async () => {
  $("bulkErr").textContent = "";
  const topics = $("topics").value.split("\n").map((t) => t.trim()).filter(Boolean);
  if (!topics.length) { $("bulkErr").textContent = "Add at least one topic."; return; }
  const p = bulkProfile();
  $("bulkProg").classList.remove("hidden"); $("dlBtnB").disabled = true; $("bulkResults").innerHTML = "";
  try {
    const { jobId } = await api("/api/bulk", { ...p, topics, look: $("lookB").value, platform: $("platformB").value, postType: $("postTypeB").value, slideCount: parseInt($("countB").value, 10) || 6, credit: creditOn("creditB") });
    pollJob(jobId, $("barB"), $("progTxtB"), () => renderBulk(jobId));
  } catch (e) { $("progTxtB").textContent = e.message; }
};
function renderBulk(jobId) {
  state.job.jobId = jobId;
  $("bulkResults").innerHTML = state.job.carousels.map((c, ci) => `
    <div class="carblock"><h4>${ci + 1}. ${esc(c.topic)} <span class="muted">· ${c.look} · ${c.status}</span></h4>
      <div class="grid">${c.slides.length ? c.slides.map((s) => s.url
        ? `<div class="tile"><img src="${s.url}"><div class="bar"><span>${s.index}</span></div></div>`
        : `<div class="tile"><div class="ph">${s.status === "error" ? "⚠" : '<span class="spin"></span>'}</div></div>`).join("") : '<span class="muted">drafting copy…</span>'}</div>
    </div>`).join("");
}
$("dlBtnB").onclick = () => downloadZip(state.job.jobId, "dlBtnB");

// ---------- shared: poll + download ----------
function pollJob(jobId, barEl, txtEl, render) {
  const tick = async () => {
    const j = await fetch(`/api/job/${jobId}`).then((r) => r.json()); state.job = j;
    const pct = j.totalSlides ? Math.round((j.doneSlides / j.totalSlides) * 100) : 0;
    barEl.style.width = pct + "%";
    txtEl.innerHTML = j.status === "done" ? `✓ Done — ${j.doneSlides} slides` : `<span class="spin"></span> ${j.doneSlides}/${j.totalSlides || "?"} slides${j.totalSlides ? ` (${pct}%)` : " — drafting…"}`;
    render();
    if (j.status === "running") setTimeout(tick, 1500);
    else { const dl = barEl.id === "barB" ? "dlBtnB" : "dlBtn"; $(dl).disabled = false; if (j.status === "error") txtEl.textContent = "Error: " + (j.error || "failed"); }
  };
  tick();
}
async function downloadZip(jobId, btnId) {
  const b = $(btnId); b.disabled = true; b.textContent = "Zipping…";
  try { const r = await fetch(`/api/download/${jobId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    const blob = await r.blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `scrollstop-${jobId}.zip`; a.click();
  } catch (e) { alert(e.message); } finally { b.disabled = false; b.textContent = "⬇ Download zip"; }
}

// ====================== cinematic motion layer ======================
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let lenis = null;

// smooth momentum scroll (vendored Lenis); fall back to native
function initLenis() {
  if (reduced || typeof Lenis === "undefined") return;
  lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
}
function scrollToEl(el) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -80, duration: 1.2 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
}

// reveal-on-scroll (staggered within a parent row)
function initReveals() {
  const els = [...document.querySelectorAll(".reveal")];
  if (reduced) { els.forEach((e) => e.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) {
      const sibs = [...en.target.parentElement.children].filter((c) => c.classList.contains("reveal"));
      en.target.style.transitionDelay = Math.min(sibs.indexOf(en.target), 8) * 60 + "ms";
      en.target.classList.add("in"); io.unobserve(en.target);
    }});
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
  els.forEach((e) => io.observe(e));
}

// magnetic buttons (lean toward cursor)
function initMagnetic() {
  if (reduced) return;
  document.querySelectorAll(".mag").forEach((b) => {
    b.addEventListener("mousemove", (e) => { const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.3, y = (e.clientY - r.top - r.height / 2) * 0.4;
      b.style.transform = `translate(${x}px,${y}px)`; });
    b.addEventListener("mouseleave", () => { b.style.transform = ""; });
  });
}

// 3D tilt for a gallery card
function tiltCard(t) {
  if (reduced) return;
  t.addEventListener("mousemove", (e) => { const r = t.getBoundingClientRect();
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 9, rx = (0.5 - (e.clientY - r.top) / r.height) * 9;
    t.style.setProperty("--rx", rx.toFixed(2) + "deg"); t.style.setProperty("--ry", ry.toFixed(2) + "deg"); });
  t.addEventListener("mouseleave", () => { t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); });
}

// living hero wall: two marquee rows of style thumbnails (duplicated for a seamless loop)
function buildWall(looks) {
  const imgs = looks.map((l) => `/templates/${l.key}.jpg`);
  const half = Math.ceil(imgs.length / 2);
  const rowHtml = (arr) => [...arr, ...arr].map((u) => `<img src="${u}" alt="" loading="lazy" onerror="this.remove()">`).join("");
  if ($("wallA")) $("wallA").innerHTML = rowHtml(imgs.slice(0, half));
  if ($("wallB")) $("wallB").innerHTML = rowHtml(imgs.slice(half).concat(imgs.slice(0, 2)));
}

function buildTicker(n) {
  if (!$("ticker")) return;
  $("ticker").innerHTML = [`<i>${n}</i> premium styles`, `single <i>+</i> carousels`, `<i>5</i> platform sizes`, `bulk up to <i>30</i>`, `<i>your</i> AI key`]
    .map((t) => `<b>${t}</b>`).join("");
}
