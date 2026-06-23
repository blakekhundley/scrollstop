<div align="center">

# ScrollStop

### Generate scroll-stopping, on-brand social carousels & single posts in **23 premium styles** — free, local, bring your own AI key.

[![License: MIT](https://img.shields.io/badge/License-MIT-e01a22.svg)](LICENSE)
![Made with vanilla JS](https://img.shields.io/badge/stack-Node%20%2B%20vanilla%20JS-1e73be)
![No build step](https://img.shields.io/badge/build-none%20·%20clone%20%26%20run-1f9e5a)
![Your AI key](https://img.shields.io/badge/AI-bring%20your%20own%20Gemini%20key-7a3fa0)

<img src="assets/demo.gif" alt="ScrollStop demo — pick a style, preview the full carousel, generate on-brand" width="820">

*Pick a style → drop in a topic → generate a full carousel (or single post) in your brand colors, sized for every platform.*
*Runs entirely on your machine. Nothing leaves it. Built by [Closing More Cases](https://closingmorecases.com/?utm_source=github&utm_medium=readme&utm_campaign=scrollstop&utm_content=readme-credit).*

</div>

---

## ⚡ Quick start

```bash
git clone https://github.com/<your-username>/scrollstop.git
cd scrollstop
npm install
npm start          # opens http://localhost:4505
```

Then paste your **free** Google Gemini API key on the setup screen (or into `.env`). Get one in 30 seconds at **[aistudio.google.com/apikey](https://aistudio.google.com/apikey)**.

That's it. No accounts, no build step, no servers, no per-post fees — your key, your machine.

---

## ✨ What it does

- **23 premium styles** — from cinematic to brutalist to glossy magazine. Each adapts to *your* brand color while holding its aesthetic.
- **Carousels *and* single posts** — full multi-slide decks or one-shot statement posts.
- **On-brand, automatically** — type your name + handle, or upload a logo to pull your palette.
- **AI content plan** — don't have topics? It proposes a batch, you approve/edit, it builds them all.
- **Bulk mode** — generate up to **30 carousels** in one run, each platform-sized.
- **Live progress + re-roll** — watch each slide render; re-roll any you don't love.
- **Every platform** — Instagram (4:5, 1:1, 9:16), TikTok (9:16), LinkedIn (1:1).
- **Download everything** — a zip of images + caption + alt text per post.

## 🎨 The 23 styles

<div align="center">
<img src="assets/gallery.png" alt="A sample of ScrollStop's styles" width="760">
</div>

Cinematic · B&W Collage · Highlighter Grid · Vintage Cutout · Kraft Editorial · Gradient Silhouette ·
Editorial Accent · Focus Highlight · Neo Brutalist · Glass Panel · Swiss Modern · Risograph · Magazine Cover ·
Dark Luxe · Memphis Pop · Paper Collage · Duotone Poster · Quiet Serif · Aurora Mesh · Retro 70s · Blueprint ·
Handwritten Notes · Statement Quote.

## 🛠 How it works

1. **Pick a style** — the homepage shows all 23 with live examples; click any to preview the full carousel.
2. **Add your brand** — name, handle, accent color, or upload a logo to pull your palette. Saved on your device.
3. **Topic** — type one, hit **💡 Ideas** for tailored hooks, or let the AI plan a whole batch.
4. **Draft & edit** — copy and caption are drafted for you; tweak before spending a single generation.
5. **Generate** — watch it render live in your look, your accent color, at the right size.
6. **Re-roll & download** — re-roll any slide, then download a zip of images + caption + alt text.

## 🔒 Privacy & keys

- **Bring your own key.** Image + copy generation use *your* Google Gemini key. The project ships **no keys**.
- **Nothing is committed.** `.env` is gitignored; only `.env.example` ships. Generated images stay in `output/` (also gitignored).
- **100% local.** No analytics, no telemetry, no backend you don't control.

## 💡 Why it's free

ScrollStop is built and open-sourced by **[Closing More Cases](https://closingmorecases.com/?utm_source=github&utm_medium=readme&utm_campaign=scrollstop&utm_content=why-free)** — a marketing agency. If you'd rather have the whole thing done for you (content, ads, SEO, and a site that books more customers), that's what we do. If you'd rather DIY, this tool is genuinely yours to keep.

## 🧰 Stack

Node + Express, vanilla JS frontend, [sharp](https://sharp.pixelplumbing.com/) for image processing, [Lenis](https://github.com/darkroomengineering/lenis) for smooth scroll. Google Gemini for copy + images. No framework, no build step.

## 🤝 Contributing

Issues and PRs welcome — new styles especially. A style is just one entry in [`lib/looks.mjs`](lib/looks.mjs): a label, a blurb, and a `build()` function that returns the image prompt. See [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License

MIT — see [LICENSE](LICENSE). Use it, fork it, ship it.
