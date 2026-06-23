# Contributing to ScrollStop

Thanks for helping make ScrollStop better. The most valuable contribution is **a new style** — they're small, self-contained, and they make the tool more useful for everyone.

## Add a new style

Every style lives in [`lib/looks.mjs`](lib/looks.mjs) as one entry. It's just a label, a blurb, and a `build()` function that returns the image-generation prompt.

```js
"my-style": {
  label: "My Style",
  blurb: "One line shown on the homepage card.",
  build(s, { handle, accentWord, accentHex }) {
    return `Create one Instagram carousel slide in MY STYLE. Portrait 4:5...
COLOR RULE: use ${accentWord} (${accentHex}) ONLY as an accent, never a full wash.
SCENE: ${s.scene}
TEXT (exact, legible): eyebrow "${s.eyebrow}", headline "${s.head}", accent "${s.accent}"...
ANTI-GIBBERISH: render each string exactly once: ${enumOf(s, handle)}. No other text anywhere.`;
  },
},
```

**The three rules every style must follow** (they're what make output usable):

1. **Accent, not wash** — the brand color (`accentHex`) is an accent only. Never bathe the whole image in it.
2. **No gibberish text** — enumerate the exact strings with `enumOf(s, handle)` and forbid any other letters/numbers. AI image models invent garbage text otherwise.
3. **Dynamic imagery** — describe a subject captured mid-action with real depth, not a static pose.

### Add a thumbnail + example

Run the generator helper (needs your Gemini key in `.env`) to create the homepage thumbnail and lightbox example:

```bash
node scripts/gen-thumbs.mjs    # add your style's sample slide to the S map first
```

Or drop a `public/templates/<your-style>.jpg` (and optional `public/examples/<your-style>/01.jpg`) manually.

## Ground rules

- **No keys or secrets** in any commit. `.env` is gitignored — keep it that way.
- Keep it **dependency-light and no-build** — vanilla JS on the frontend, minimal deps on the back. That simplicity is a feature.
- Match the existing code style (it's compact on purpose).
- Test locally with `npm start` and generate at least one real slide in your new style before opening the PR. Include a screenshot.

## Other ideas

New platform sizes, accessibility improvements, better re-roll UX, export presets, i18n. Open an issue first for anything large so we can align.
