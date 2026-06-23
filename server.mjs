// ScrollStop — local server. Bring-your-own Gemini key. Nothing leaves your machine; .env is gitignored.
// Async job system with live progress; single + bulk (up to 30) carousel generation.
import express from "express";
import multer from "multer";
import archiver from "archiver";
import Vibrant from "node-vibrant";
import { randomUUID } from "node:crypto";
import { readFileSync, existsSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { LOOKS, LOOK_KEYS } from "./lib/looks.mjs";
import { PLATFORMS, draftDeck, generateIdeas, renderSlide, hexToName, buildAlt } from "./lib/deck.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ENV_PATH = join(__dirname, ".env");
const OUT_DIR = join(__dirname, "output");
const EX_DIR = join(__dirname, "public", "examples");
const MAX_BULK = 30;

// example deck slides bundled per look (for the homepage "view full carousel" lightbox)
function exampleSlides(look) {
  const dir = join(EX_DIR, look);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => /\.(jpg|jpeg|png)$/i.test(f)).sort()
    .map((f) => `/examples/${look}/${f}`);
}

if (existsSync(ENV_PATH)) for (const line of readFileSync(ENV_PATH, "utf8").split("\n")) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
function saveKey(key) {
  let lines = existsSync(ENV_PATH) ? readFileSync(ENV_PATH, "utf8").split("\n").filter((l) => !l.startsWith("GEMINI_API_KEY=")) : [];
  lines.push(`GEMINI_API_KEY=${key}`); writeFileSync(ENV_PATH, lines.filter(Boolean).join("\n") + "\n"); process.env.GEMINI_API_KEY = key;
}

const app = express();
app.use(express.json({ limit: "4mb" }));
app.use(express.static(join(__dirname, "public")));
app.use("/output", express.static(OUT_DIR));
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });
const key = () => process.env.GEMINI_API_KEY;
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: e.message }); });

const jobs = new Map();
const publicJob = (j) => ({ id: j.id, status: j.status, error: j.error, doneSlides: j.doneSlides, totalSlides: j.totalSlides,
  carousels: j.carousels.map((c) => ({ topic: c.topic, look: c.look, caption: c.caption, status: c.status,
    slides: c.slides.map((s) => ({ index: s.index, status: s.status, url: s.url, alt: s.alt })) })) });

async function runJob(j, ctxBase) {
  try {
    for (const c of j.carousels) {
      c.status = "running";
      try {
        if (!c.slides.length && c.topic) { // bulk path: draft first
          const deck = await draftDeck({ ...ctxBase.profile, topic: c.topic, look: c.look, slideCount: c.slideCount, postType: c.postType, apiKey: key() });
          c.caption = deck.caption;
          c.slides = deck.slides.map((s, i) => ({ index: i + 1, status: "pending", spec: s }));
          j.totalSlides += c.slides.length - (c.slideCount || 0); // correct the upfront estimate to actual
        }
        const aspectRatio = (PLATFORMS[c.platform] || PLATFORMS["ig-portrait"]).aspectRatio;
        const ctx = { handle: ctxBase.handle, accentWord: hexToName(ctxBase.accentHex), accentHex: ctxBase.accentHex };
        for (const s of c.slides) {
          try {
            await renderSlide({ look: c.look, slide: s.spec, ctx, aspectRatio, apiKey: key(), outPath: join(c.dir, `slide-${s.index}.png`) });
            s.url = `/output/${j.id}/${c.id}/slide-${s.index}.png`; s.alt = buildAlt(s.spec, ctxBase.profile.businessName); s.status = "done";
          } catch (e) { s.status = "error"; s.error = e.message; }
          j.doneSlides++;
        }
        c.status = "done";
      } catch (e) { c.status = "error"; c.error = e.message; }
    }
    j.status = "done";
  } catch (e) { j.status = "error"; j.error = e.message; }
}

function newJob(carousels, ctxBase) {
  const id = randomUUID().slice(0, 8);
  carousels.forEach((c, i) => { c.id = `c${i + 1}`; c.dir = join(OUT_DIR, id, c.id); mkdirSync(c.dir, { recursive: true }); c.status = "pending"; });
  const total = carousels.reduce((n, c) => n + (c.slides.length || c.slideCount || 0), 0);
  const j = { id, status: "running", carousels, totalSlides: total, doneSlides: 0, ctxBase };
  jobs.set(id, j); runJob(j, ctxBase); return j;
}

app.get("/api/config", (req, res) => res.json({
  hasKey: !!key(), maxBulk: MAX_BULK,
  looks: LOOK_KEYS.map((k) => ({ key: k, label: LOOKS[k].label, blurb: LOOKS[k].blurb, examples: exampleSlides(k) })),
  platforms: Object.entries(PLATFORMS).map(([k, v]) => ({ key: k, label: v.label })),
}));
app.post("/api/key", (req, res) => { const k = (req.body.key || "").trim(); if (!k) return res.status(400).json({ error: "empty key" }); saveKey(k); res.json({ ok: true }); });

app.post("/api/extract-colors", upload.single("logo"), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "no logo" });
  const palette = await Vibrant.from(req.file.buffer).getPalette();
  res.json({ palette: [...new Set(Object.values(palette).filter(Boolean).map((s) => s.hex))] });
}));
app.post("/api/ideas", wrap(async (req, res) => res.json({ ideas: await generateIdeas({ businessName: req.body.businessName, industry: req.body.industry, count: req.body.count, postType: req.body.postType, apiKey: key() }) })));
app.post("/api/draft", wrap(async (req, res) => res.json(await draftDeck({ ...req.body, apiKey: key() }))));

// single deck (pre-drafted slides) -> job
app.post("/api/generate", wrap(async (req, res) => {
  const { businessName, handle, accentHex = "#E01A22", look, platform, slides } = req.body;
  if (!LOOK_KEYS.includes(look)) return res.status(400).json({ error: "unknown look" });
  const ctxBase = { profile: { businessName: businessName || "Brand" }, handle: handle || "@yourbrand", accentHex };
  const car = [{ topic: req.body.topic || "", look, platform, caption: req.body.caption || "",
    slides: slides.map((s, i) => ({ index: i + 1, status: "pending", spec: s })) }];
  const j = newJob(car, ctxBase); j.credit = req.body.credit !== false;
  res.json({ jobId: j.id });
}));

// bulk: up to 30 topics -> job (drafts each, then generates)
app.post("/api/bulk", wrap(async (req, res) => {
  const { businessName, handle, industry, voice, accentHex = "#E01A22", platform } = req.body;
  const postType = req.body.postType === "single" ? "single" : "carousel";
  const slideCount = postType === "single" ? 1 : (parseInt(req.body.slideCount, 10) || 6);
  let topics = (req.body.topics || []).map((t) => (t || "").trim()).filter(Boolean).slice(0, MAX_BULK);
  if (!topics.length) return res.status(400).json({ error: "add at least one topic" });
  const looks = req.body.look === "varied" ? null : req.body.look;
  if (looks && !LOOK_KEYS.includes(looks)) return res.status(400).json({ error: "unknown look" });
  const ctxBase = { profile: { businessName: businessName || "Brand", handle, industry, voice }, handle: handle || "@yourbrand", accentHex };
  const car = topics.map((topic, i) => ({ topic, look: looks || LOOK_KEYS[i % LOOK_KEYS.length], platform, slideCount, postType, caption: "", slides: [] }));
  const j = newJob(car, ctxBase); j.credit = req.body.credit !== false;
  res.json({ jobId: j.id });
}));

app.get("/api/job/:id", (req, res) => { const j = jobs.get(req.params.id); if (!j) return res.status(404).json({ error: "no job" }); res.json(publicJob(j)); });

app.post("/api/reroll", wrap(async (req, res) => {
  const { jobId, carousel = "c1", index, slide } = req.body;
  const j = jobs.get(jobId); if (!j) return res.status(404).json({ error: "no job" });
  const c = j.carousels.find((x) => x.id === carousel); if (!c) return res.status(404).json({ error: "no carousel" });
  const aspectRatio = (PLATFORMS[c.platform] || PLATFORMS["ig-portrait"]).aspectRatio;
  const ctx = { handle: j.ctxBase.handle, accentWord: hexToName(j.ctxBase.accentHex), accentHex: j.ctxBase.accentHex };
  await renderSlide({ look: c.look, slide, ctx, aspectRatio, apiKey: key(), outPath: join(c.dir, `slide-${index}.png`) });
  res.json({ url: `/output/${jobId}/${carousel}/slide-${index}.png?t=${Date.now()}` });
}));

app.post("/api/download/:id", wrap(async (req, res) => {
  const j = jobs.get(req.params.id); if (!j) return res.status(404).json({ error: "no job" });
  const dir = join(OUT_DIR, j.id);
  const credit = j.credit === false ? "" : "\n\nMade with ScrollStop ✨ (free, open source)";
  for (const c of j.carousels) { // write captions + alt per carousel
    const alts = c.slides.map((s) => `Slide ${s.index}: ${s.alt || ""}`).join("\n");
    writeFileSync(join(c.dir, "caption.txt"), (c.caption || "") + credit + "\n\n--- ALT TEXT ---\n" + alts);
  }
  res.attachment(`scrollstop-${j.id}.zip`);
  const zip = archiver("zip"); zip.pipe(res); zip.directory(dir, false); zip.finalize();
}));

const PORT = process.env.PORT || 4505;
app.listen(PORT, () => console.log(`\n  ScrollStop running →  http://localhost:${PORT}\n`));
