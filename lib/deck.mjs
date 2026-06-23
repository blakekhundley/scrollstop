// ScrollStop — deck orchestration: draft copy (text), generate ideas, render slides (image + strip), sizes.
import sharp from "sharp";
import { LOOKS } from "./looks.mjs";
import { genText, genImage, parseJson } from "./gemini.mjs";

export const PLATFORMS = {
  "ig-portrait": { label: "Instagram (portrait 4:5)", aspectRatio: "4:5" },
  "ig-square": { label: "Instagram (square 1:1)", aspectRatio: "1:1" },
  "ig-story": { label: "Instagram Story / Reel (9:16)", aspectRatio: "9:16" },
  "tiktok": { label: "TikTok (9:16)", aspectRatio: "9:16" },
  "linkedin": { label: "LinkedIn (square 1:1)", aspectRatio: "1:1" },
};

const NAMED = [["red","#E01A22"],["crimson","#B11226"],["orange","#E8622C"],["amber","#F1A33C"],["yellow","#F4C430"],
  ["lime","#9ACD32"],["green","#1F9E5A"],["teal","#0FB5BA"],["cyan","#1BA7C4"],["blue","#1E73BE"],["navy","#1A2E5A"],
  ["indigo","#4B3FA7"],["purple","#7A3FA0"],["magenta","#B83280"],["pink","#E84B8A"],["maroon","#7B1E2B"],
  ["brown","#6B4423"],["charcoal","#2B2B2B"],["black","#0A0A0A"],["gray","#8A8A8A"]];
const hx = (h) => { const n = h.replace("#",""); return [parseInt(n.slice(0,2),16),parseInt(n.slice(2,4),16),parseInt(n.slice(4,6),16)]; };
export function hexToName(hex) {
  try { const [r,g,b] = hx(hex); let best="red",bd=1e9;
    for (const [name,h] of NAMED){ const [R,G,B]=hx(h); const d=(r-R)**2+(g-G)**2+(b-B)**2; if(d<bd){bd=d;best=name;} }
    return best; } catch { return "red"; }
}

const RULES = `RULES: no em dashes anywhere. Keep every line short and punchy. The "accent" is the short colored punch phrase. Use a "list" (3-4 short items) on AT MOST one middle slide; all other slides use "sub". Slide 1 is the hook cover. The last slide is a call to action. Every "scene" must describe a DYNAMIC image with a person or subject captured MID-ACTION and real depth (foreground/midground/background), relevant to the slide, with NO readable text or text-bearing props in it.`;

export async function draftDeck({ businessName, handle, industry, topic, look, slideCount = 6, voice = "bold", postType = "carousel", apiKey }) {
  const lk = LOOKS[look];
  const single = postType === "single";
  const count = single ? 1 : slideCount;
  const prompt = single
    ? `You are a senior social-media copywriter for "${businessName}", a ${industry} business (Instagram handle ${handle}). Voice: ${voice}.
Write ONE standalone single-image Instagram post about: "${topic}". Visual style: ${lk.label} (${lk.blurb}).
It must work alone: a strong hook headline, a short colored accent punch phrase, and one tight supporting line. No em dashes. The "scene" is a DYNAMIC image of a subject captured MID-ACTION with real depth and NO readable text in it.
Also write a value-first "caption": core SEO phrase first line, real value, a clear CTA, then the handle "${handle}", then EXACTLY 4 hashtags. No em dashes.
Output STRICT JSON only: {"caption":"...","slides":[{"eyebrow":"SHORT KICKER","head":"SHORT HEADLINE","accent":"punch phrase.","sub":"one short supporting line.","scene":"..."}]}
Exactly 1 slide.`
    : `You are a senior social-media copywriter for "${businessName}", a ${industry} business (Instagram handle ${handle}). Voice: ${voice}.
Write a ${count}-slide Instagram carousel about: "${topic}". Visual style: ${lk.label} (${lk.blurb}).
${RULES}
Also write a value-first Instagram "caption": the core SEO phrase in the FIRST line, real value, end with a clear CTA, then the handle "${handle}", then EXACTLY 4 relevant hashtags. No em dashes.
Output STRICT JSON only, no prose, this exact shape:
{"caption":"...","slides":[{"eyebrow":"SHORT KICKER","head":"SHORT HEADLINE","accent":"punch phrase.","sub":"one short supporting line."}]}
(Use "list":["item","item","item"] instead of "sub" on at most one middle slide.) Make exactly ${count} slides.`;
  const deck = parseJson(await genText(prompt, apiKey));
  deck.slides = (deck.slides || []).slice(0, count).map((s, i, a) => ({ ...s, last: i === a.length - 1 }));
  return noDashes(deck);
}

// Hard brand rule: no em/en dashes anywhere. Deterministic strip in case the model ignores the prompt.
const dash = (v) => typeof v === "string" ? v.replace(/\s*[—–]\s*/g, ", ") : v;
function noDashes(deck) {
  if (deck.caption) deck.caption = dash(deck.caption);
  (deck.slides || []).forEach((s) => { for (const k of ["eyebrow", "head", "accent", "sub", "scene"]) s[k] = dash(s[k]);
    if (Array.isArray(s.list)) s.list = s.list.map(dash); });
  return deck;
}

// AI content plan: propose N topics tailored to the business (user approves/edits before generating).
export async function generateIdeas({ businessName, industry, count = 10, postType = "carousel", apiKey }) {
  const n = Math.max(1, Math.min(30, parseInt(count, 10) || 10));
  const kind = postType === "single" ? "single-image post" : "carousel";
  const prompt = `Give ${n} scroll-stopping Instagram ${kind} topic ideas for "${businessName}", a ${industry} business. Each idea is a punchy hook a person would stop to read, under 12 words, specific to ${industry}, and distinct from the others. No em dashes. Output STRICT JSON: {"ideas":["...","..."]}`;
  const out = parseJson(await genText(prompt, apiKey));
  return (out.ideas || []).slice(0, n);
}

// Render ONE slide: build prompt for the look, generate, strip metadata, save PNG.
export async function renderSlide({ look, slide, ctx, aspectRatio, apiKey, outPath }) {
  const prompt = LOOKS[look].build(slide, ctx);
  const raw = await genImage(prompt, aspectRatio, apiKey);
  const clean = await sharp(raw).png().toBuffer(); // re-encode strips C2PA/EXIF metadata
  const { writeFile } = await import("node:fs/promises");
  await writeFile(outPath, clean);
  return outPath;
}

export const buildAlt = (slide, businessName) =>
  `${businessName} carousel slide: "${slide.head} ${slide.accent}". ${slide.sub || (slide.list ? slide.list.join(", ") : "")}`.trim();
