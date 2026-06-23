# Publishing & growth checklist

Internal notes for shipping ScrollStop publicly and giving it the best shot at organic traction.
(Not part of the app — fine to keep in the repo or delete before push.)

## 1. Final pre-push hygiene

```bash
# confirm NO key is committed anywhere (should print nothing)
grep -rn "AIza" --include="*.js" --include="*.mjs" --include="*.html" --include="*.json" . | grep -v node_modules

# confirm .env is ignored (should print: .env)
git check-ignore .env
```

- `.env` ignored ✓, `output/` ignored ✓, `node_modules/` ignored ✓.
- Bump `multer` to 2.x before/after launch (the 1.x advisory is low-risk here since uploads are in-memory, but clean it up).

## 2. Create the repo and push

```bash
git init && git add -A && git commit -m "ScrollStop: open-source carousel generator"
gh repo create scrollstop --public --source=. --remote=origin --push \
  --description "Generate scroll-stopping, on-brand social carousels & single posts in 23 styles. Free, local, bring your own AI key."
```

## 3. Set discovery metadata (this is how people find it)

```bash
# topics = GitHub's discovery surface. Add all of these:
gh repo edit --add-topic ai --add-topic generative-ai --add-topic gemini \
  --add-topic content-creation --add-topic social-media --add-topic instagram \
  --add-topic carousel --add-topic marketing --add-topic marketing-tools \
  --add-topic nodejs --add-topic open-source --add-topic content-marketing
```

**Social preview image** (controls how the repo link unfurls on X/LinkedIn/Slack — big click-through lever):
Settings → General → Social preview → upload **`assets/social-preview.png`** (already 1280×640).
*(gh has no CLI for this yet; it's a quick manual upload.)*

## 4. Launch day distribution (the README converts; you have to seed)

Lead every post with the **demo GIF** — motion is what gets shared.

- **Show HN** — "Show HN: ScrollStop – generate on-brand social carousels locally with your own AI key"
- **Reddit** — r/SideProject, r/SocialMediaMarketing, r/Entrepreneur, r/smallbusiness, r/dentistry-adjacent niches
- **Product Hunt** — schedule a launch; the GIF + gallery are your assets
- **X / LinkedIn** — post the GIF natively (don't just link), 1 line + repo link
- **Indie Hackers** — "I open-sourced my agency's internal carousel tool"
- **Dev.to / Hashnode** — a short "how I built a no-build AI carousel generator" post links back

## 5. Make every output a referral

The "Made with ScrollStop" caption toggle is **on by default** (users can uncheck it). Every shared post that keeps it seeds a new discovery loop.

## 6. After launch

- Pin a "good first issue: add a style" — style PRs are easy wins and bring contributors.
- Add a `CHANGELOG` when you ship new styles; "we added 5 new styles" is a reason to re-share.
- Watch traffic by UTM: in GA4, the `scrollstop` campaign splits into `source=scrollstop` (people using the tool) vs `source=github` (repo browsers).
