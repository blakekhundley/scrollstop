// Record a real UI demo of the live ScrollStop site -> frames -> (ffmpeg) demo.gif
// Drives the system Chrome via puppeteer-core. Server must be running on :4505.
import puppeteer from "puppeteer-core";
import { mkdirSync, rmSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const FRAMES = "/tmp/ssframes";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
rmSync(FRAMES, { recursive: true, force: true }); mkdirSync(FRAMES, { recursive: true });

const W = 1280, H = 800;
const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new",
  args: [`--window-size=${W},${H}`, "--hide-scrollbars", "--disable-gpu", "--force-color-profile=srgb"] });
const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await page.goto("http://localhost:4505/", { waitUntil: "networkidle0" });
await page.waitForSelector(".tpl");

let n = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async () => { await page.screenshot({ path: join(FRAMES, `f${String(n++).padStart(4, "0")}.png`) }); };
const hold = async (count, gap = 70) => { for (let i = 0; i < count; i++) { await shot(); await sleep(gap); } };

// Phase A — hero (aurora + living wall animating)
await sleep(700);
await hold(16, 80);

// Phase B — smooth pan down to the gallery (reveals fire as cards enter view)
const galTop = await page.evaluate(() => document.querySelector(".gal").getBoundingClientRect().top + window.scrollY - 90);
const steps = 26;
for (let i = 1; i <= steps; i++) {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round((galTop * i) / steps));
  await shot(); await sleep(45);
}
await hold(6, 80);

// Phase C — hover a card (tilt + glint + zoom), then click to open the lightbox
const card = (await page.$$(".tpl"))[3]; // duotone-poster region — bold
const box = await card.boundingBox();
await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.4, { steps: 12 });
await hold(7, 80);
await card.click();
await sleep(500);
await hold(10, 90);

// pan the lightbox carousel strip sideways to reveal more slides
await page.evaluate(() => { const s = document.getElementById("lbSlides"); if (s) s.scrollTo({ left: 520, behavior: "smooth" }); });
await sleep(700); await hold(8, 90);
await page.evaluate(() => { const s = document.getElementById("lbSlides"); if (s) s.scrollTo({ left: 1100, behavior: "smooth" }); });
await sleep(700); await hold(8, 90);

await browser.close();
console.log(`captured ${readdirSync(FRAMES).length} frames -> ${FRAMES}`);
