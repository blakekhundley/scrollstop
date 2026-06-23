// One-off: generate gallery thumbnail + lightbox example for the 15 new looks.
// Brand-red accent on all (cohesive with existing 8); varied universal subjects to show range.
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { LOOKS } from "../lib/looks.mjs";
import { genImage } from "../lib/gemini.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const ENV = join(root, ".env");
for (const line of (await import("node:fs")).readFileSync(ENV, "utf8").split("\n")) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
}
const KEY = process.env.GEMINI_API_KEY;
const ctx = { handle: "@yourbrand", accentWord: "red", accentHex: "#E01A22" };

// per-look sample slide chosen to flatter the look (varied universal businesses)
const S = {
  "neo-brutalist": { eyebrow: "NO FLUFF", head: "STOP BORING YOUR AUDIENCE", accent: "make them stop.", sub: "Bold beats polite every single time.", scene: "a confident creative director mid-stride pointing at a giant wall, energetic" },
  "glass-panel": { eyebrow: "PRODUCT TIPS", head: "SHIP FASTER, STRESS LESS", accent: "build with calm.", sub: "Your workflow should feel effortless.", scene: "a founder at a standing desk gesturing at a floating dashboard, focused" },
  "swiss-modern": { eyebrow: "DESIGN NOTES", head: "LESS, BUT BETTER", accent: "clarity wins.", sub: "Whitespace is a feature, not a gap.", scene: "an architect leaning over a clean drafting table mid-sketch, precise" },
  "risograph": { eyebrow: "STUDIO DROP", head: "MAKE SOMETHING LOUD", accent: "print it.", sub: "Texture is what makes people touch the screen.", scene: "an artist pulling a fresh print off a press, ink on hands, lively" },
  "magazine-cover": { eyebrow: "THE EDIT", head: "OWN THE ROOM", accent: "presence sells.", sub: "Show up like the brand you want to be.", scene: "a stylish entrepreneur striding forward in motion, confident, full length" },
  "dark-luxe": { eyebrow: "PRIVATE CLIENTS", head: "QUIET CONFIDENCE WINS", accent: "the details.", sub: "Luxury is restraint done perfectly.", scene: "a tailor adjusting a jacket lapel in low dramatic light, refined" },
  "memphis-pop": { eyebrow: "FUN STUFF", head: "BORING IS THE ONLY RISK", accent: "play more.", sub: "Joy is the most shareable thing you own.", scene: "a smiling barista tossing a cup playfully, bright and energetic" },
  "paper-collage": { eyebrow: "BEHIND IT", head: "BUILT BY REAL HANDS", accent: "made, not faked.", sub: "Craft shows in every layer.", scene: "a maker assembling a product at a workbench mid-motion, tactile" },
  "duotone-poster": { eyebrow: "TOUR DATES", head: "TURN IT ALL THE WAY UP", accent: "no half effort.", sub: "Energy is the brand people remember.", scene: "a dancer caught mid-leap with motion blur, dramatic and bold" },
  "quiet-serif": { eyebrow: "THE PHILOSOPHY", head: "Slow is smooth, smooth is fast", accent: "intention.", sub: "The best work breathes.", scene: "a ceramicist's hands shaping a bowl on a wheel, soft natural light" },
  "aurora-mesh": { eyebrow: "WHAT'S NEXT", head: "THE FUTURE FEELS LIKE THIS", accent: "step into it.", sub: "Modern brands glow different.", scene: "a tech founder reaching toward a glowing interface, immersive" },
  "retro-70s": { eyebrow: "GROOVY NEWS", head: "GOOD VIBES, GOOD BUSINESS", accent: "keep it warm.", sub: "People buy from brands that feel alive.", scene: "friends laughing on a sunlit road trip mid-moment, warm vintage tone" },
  "blueprint": { eyebrow: "SYSTEM SPEC", head: "ENGINEERED TO CONVERT", accent: "by design.", sub: "Nothing here is an accident.", scene: "an engineer measuring a prototype mid-task, focused and precise" },
  "handwritten": { eyebrow: "REAL TALK", head: "THIS IS THE PART THAT MATTERS", accent: "trust me.", sub: "The human bits are what people remember.", scene: "a coach mid-sentence leaning in to explain something, candid warmth" },
  "statement-quote": { eyebrow: "ON BRANDING", head: "PEOPLE BUY THE STORY FIRST", accent: "then the product.", sub: "Say the thing only you can say.", scene: "a speaker on stage mid-gesture under a spotlight, small in the corner" },
};

const KEYS = Object.keys(S);
let ok = 0, fail = 0;
for (const look of KEYS) {
  const spec = { ...S[look], last: false };
  try {
    const prompt = LOOKS[look].build(spec, ctx);
    const raw = await genImage(prompt, "4:5", KEY);
    const png = await sharp(raw).png().toBuffer();
    // gallery thumbnail
    await sharp(png).resize({ width: 500 }).jpeg({ quality: 82 }).toFile(join(root, "public/templates", `${look}.jpg`));
    // lightbox example
    const exDir = join(root, "public/examples", look); mkdirSync(exDir, { recursive: true });
    await sharp(png).resize({ width: 760 }).jpeg({ quality: 84 }).toFile(join(exDir, "01.jpg"));
    ok++; console.log(`✓ ${look}`);
  } catch (e) { fail++; console.log(`✗ ${look}: ${e.message}`); }
}
console.log(`\nDONE: ${ok} ok, ${fail} failed`);
