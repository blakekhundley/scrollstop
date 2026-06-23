// ScrollStop — the 8 LOOKS, prompt-only (no bundled reference images) and brand-accent parameterized.
// Every look is defined entirely by its prompt and adapts to the user's brand: the ACCENT color
// (accentWord + accentHex) swaps in across the look, while composition, type, mood, and the hard rules stay.
// Hard rules baked into every prompt: enumerated text (anti-gibberish), dynamic imagery (people captured
// mid-action with depth), and the accent is an ACCENT only — never a full color wash.
//
// ctx = { handle, accentWord, accentHex }  (defaults: "@yourbrand", "red", "#E01A22")

const enumOf = (s, handle) => ['"' + s.eyebrow + '"', '"' + s.head + '"', '"' + s.accent + '"',
  ...(s.list ? s.list.map((x, i) => `"${i + 1}. ${x}"`) : (s.sub ? ['"' + s.sub + '"'] : [])), '"' + handle + '"'].join(", ");

const listOrSub = (s, color) => s.list
  ? `- A clean vertical NUMBERED LIST of exactly ${s.list.length} short ${color} items, each on its own line: ${s.list.map((x, i) => `"${i + 1}. ${x}"`).join(", ")}.`
  : `- One smaller ${color} supporting line, sentence case: "${s.sub}".`;

const arrow = (s, color) => s.last ? "NO arrow" : `a small ${color} right-pointing arrow`;

export const LOOKS = {
  "cinematic": {
    label: "Cinematic",
    blurb: "Moody, film-grain photographic scenes. Natural lighting, accent color as a pop.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a CINEMATIC EDITORIAL style. Portrait 4:5, high resolution. Bold, scroll-stopping, very editorial, deep shadows, shallow depth of field, fine film grain.
COLOR RULE: use ${accentWord} (${accentHex}) ONLY as a small ACCENT (the accent word, the eyebrow, the arrow, at most a subtle ${accentWord} rim-light). Do NOT bathe the scene in ${accentWord} or give it an overall ${accentWord} color cast. Overall lighting is natural and cinematic (warm tungsten, neutral daylight, or dramatic low-key). Off-white (#F4F1EA) text. Strong dark gradient scrims behind text for legibility.
SCENE (fills the frame, photographic, NATURAL lighting with only subtle ${accentWord} accents, heavy grain, strong foreground/midground/background DEPTH, a person or subject captured MID-ACTION with real motion, never a static pose): ${s.scene}
TEXT (exact, crisp, perfectly legible):
- Small ${accentWord} letter-spaced ALL-CAPS monospace eyebrow near the top: "${s.eyebrow}".
- MASSIVE bold condensed ALL-CAPS off-white headline "${s.head}", then on a NEW LINE "${s.accent}" as a large elegant ${accentWord} italic serif (lowercase).
${listOrSub(s, "off-white")}
- FOOTER: bottom-left small off-white monospace "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers anywhere. Any screen/sign is a blank abstract glow with NO text. NO page counter, NO "Swipe".`;
    },
  },

  "bw-collage": {
    label: "B&W Collage",
    blurb: "Cream paper, huge black caps, an accent word, a dramatic B&W cutout person.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a BOLD EDITORIAL COLLAGE style. Portrait 4:5, high resolution. Scroll-stopping, magazine-collage editorial.
LOOK: a warm CREAM / off-white paper background (#F2EEE6) with subtle paper texture and a faint halftone-dot accent in one corner. Typography is HUGE black ultra-heavy condensed grotesque ALL-CAPS, accent word(s) in ${accentWord} (${accentHex}). A dramatic high-contrast BLACK-AND-WHITE cutout photo of a person (soft drop shadow) is the hero. A hand-drawn ${accentWord} brush underline or circle emphasizes one key element.
SUBJECT (B&W cutout person, blank clothing, NO text on them), captured MID-ACTION with energy and a relevant prop, dynamic pose: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small black letter-spaced ALL-CAPS label near the top: "${s.eyebrow}".
- A MASSIVE black ultra-bold condensed ALL-CAPS headline "${s.head}", with "${s.accent}" in ${accentWord} (can be its own line) and a hand-drawn ${accentWord} brush underline beneath it.
${listOrSub(s, "black")}
- FOOTER: bottom-left small black "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark or url. The person and props carry NO text. NO page counter, NO "Swipe".`;
    },
  },

  "highlighter-grid": {
    label: "Highlighter Grid",
    blurb: "Clean white grid paper, black caps, an accent highlighter swipe, B&W cutout.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a BOLD HIGHLIGHTER-GRID editorial style. Portrait 4:5, high resolution. Scroll-stopping, clean and modern.
LOOK: a clean WHITE background with a subtle light-gray GRID-PAPER pattern and a small hand-drawn ${accentWord} cross-hatch scribble in one corner. Typography is HUGE near-black ultra-heavy condensed ALL-CAPS. Behind the key word(s) is a hand-drawn ${accentWord} (${accentHex}) HIGHLIGHTER-MARKER swipe. A high-contrast BLACK-AND-WHITE cutout person (thin ${accentWord} glow, soft drop shadow) is the hero. A hand-drawn dark arrow points to a key element.
SUBJECT (B&W cutout person, blank clothing, NO text on them or their prop), captured MID-ACTION with energy and a relevant prop, dynamic pose: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small black letter-spaced ALL-CAPS label near the top: "${s.eyebrow}".
- A MASSIVE near-black ultra-bold condensed ALL-CAPS headline "${s.head}", with "${s.accent}" sitting on a hand-drawn ${accentWord} highlighter swipe (can be its own line).
${listOrSub(s, "black")}
- FOOTER: bottom-left small black "${handle}"; bottom-right ${s.last ? "NO arrow" : "a small dark right-pointing arrow"}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark or url, no text on the prop or person. NO page counter, NO "Swipe".`;
    },
  },

  "vintage-cutout": {
    label: "Vintage Cutout",
    blurb: "Warm peach paper, brown + accent mixed type, a vintage B&W cutout.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a VINTAGE EDITORIAL CUTOUT style. Portrait 4:5, high resolution. Scroll-stopping, retro-editorial magazine.
LOOK: a warm PEACH / CREAM paper background (#F4E3C4) with aged-paper texture and a faint cracked-ink texture behind the headline. A thin solid ${accentWord} (${accentHex}) vertical stripe runs down the right edge. Typography MIXES weights: a deep-warm-BROWN (#4A2A18) heavy serif/grotesque plus ${accentWord} bold ITALIC accent words at different sizes. A vintage high-contrast BLACK-AND-WHITE cutout person (old-photo grain, soft drop shadow) is the hero. A hand-drawn ${accentWord} arrow points to a key element.
SUBJECT (vintage B&W cutout person, period clothing, NO text on them or their prop), captured MID-ACTION with energy and a relevant prop, dynamic pose: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small deep-brown letter-spaced ALL-CAPS label near the top: "${s.eyebrow}".
- A large editorial headline stacking "${s.head}" in heavy deep-BROWN caps with "${s.accent}" in ${accentWord} bold ITALIC on its own line.
${listOrSub(s, "deep-brown")}
- FOOTER: bottom-left small deep-brown "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark or url, no text on the prop or person. NO page counter, NO "Swipe".`;
    },
  },

  "kraft-editorial": {
    label: "Kraft Editorial",
    blurb: "Calm kraft paper, elegant serif-italic, generous space, a photo inset.",
    build(s, { handle, accentWord, accentHex }) {
      const inset = s.inset ? `\n- ONE small rounded-rectangle photographic INSET thumbnail (thin border, tiny corner dots) joined to the headline by a hand-drawn ${accentWord} arrow, showing (photographic, NO text/numbers/UI on it): ${s.inset}.` : "";
      return `Create one Instagram carousel slide in a CALM KRAFT EDITORIAL style. Portrait 4:5, high resolution. Premium, editorial, scroll-stopping through restraint and beautiful type.
LOOK: a warm light KRAFT / LINEN paper background (#CCC1AD) with a subtle fibrous texture. A large elegant black SERIF ITALIC headline (Playfair Display style) with generous negative space; the accent phrase is in ${accentWord} (${accentHex}) serif italic. Hand-drawn ${accentWord} arrows. Understated, gallery-like.
TEXT (exact, crisp, perfectly legible):
- A small letter-spaced ALL-CAPS label near the top: "${s.eyebrow}".
- A large black SERIF-ITALIC headline "${s.head}", with "${s.accent}" in ${accentWord} serif italic on its own line.
${listOrSub(s, "black serif-italic")}${inset}
- FOOTER: bottom-left small "${handle}"; bottom-right ${s.last ? "NO arrow" : "a small dark right-pointing swipe arrow"}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers. The inset photo and any object/sign in it are blank with NO text. NO page counter, NO "Swipe".`;
    },
  },

  "gradient-silhouette": {
    label: "Gradient Silhouette",
    blurb: "Light-to-charcoal gradient, bold caps, an accent highlight box, a dramatic silhouette.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a MINIMAL GRADIENT SILHOUETTE style. Portrait 4:5, high resolution. Premium, moody, scroll-stopping through bold contrast and restraint.
LOOK: a smooth GRADIENT background from soft light gray (upper-left) to deep charcoal/near-black (lower-right). A single dramatic, fully dark human SILHOUETTE sits on the dark side. Typography is large near-black bold sans ALL-CAPS on the light side; the accent phrase sits inside a solid ${accentWord} (${accentHex}) highlight BOX in off-white (#F4F1EA) text.
SILHOUETTE SUBJECT (a fully dark, faceless silhouette, blank, NO text near them), captured mid-action with energy and depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small gray letter-spaced ALL-CAPS label near the top: "${s.eyebrow}".
- A MASSIVE near-black bold sans ALL-CAPS headline "${s.head}", then "${s.accent}" set inside a solid ${accentWord} rectangular highlight box in off-white text on its own line.
${listOrSub(s, "gray")}
- FOOTER: bottom-left small gray "${handle}"; bottom-right ${s.last ? "NO arrow" : "a small right-pointing arrow"}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no url or fake wordmark. Any glowing stars are simple gold star shapes with NO text. NO page counter, NO "Swipe".`;
    },
  },

  "editorial-accent": {
    label: "Editorial Accent",
    blurb: "Clean light-gray, heavy caps + an accent italic-serif, a dramatic B&W cutout.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram post in a REFINED LIGHT-GRAY EDITORIAL style. Portrait 4:5, high resolution. Scroll-stopping, premium, magazine-editorial.
LOOK: a clean light warm-GRAY background (#ECEAE6) with the faintest grain. Typography is HEAVY near-black condensed ALL-CAPS with the accent word(s) in a ${accentWord} (${accentHex}) bold ITALIC SERIF. A dramatic high-contrast BLACK-AND-WHITE cutout person (soft drop shadow) is the hero. Confident, lots of clean space.
SUBJECT (B&W cutout person, NO text on them or their prop), captured MID-ACTION with energy and a relevant prop, dynamic pose: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small charcoal letter-spaced ALL-CAPS label near the top: "${s.eyebrow}".
- A HEAVY near-black condensed ALL-CAPS headline "${s.head}", with "${s.accent}" in ${accentWord} bold ITALIC SERIF on its own line.
${listOrSub(s, "charcoal")}
- FOOTER: bottom-left small charcoal "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark or url, no text on the prop or person. NO page counter, NO "Swipe".`;
    },
  },

  "focus-highlight": {
    label: "Focus Highlight",
    blurb: "Blurred background, one subject in sharp focus, an accent highlight on key words.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram post in a FOCUS / DEPTH-OF-FIELD style. Portrait 4:5, high resolution. Scroll-stopping, cinematic, bold.
LOOK: a strongly BLURRED bokeh background (a busy out-of-focus scene) with ONE subject in SHARP focus so the eye locks onto them. Typography is bold off-white condensed ALL-CAPS; the key word(s) sit on a ${accentWord} (${accentHex}) highlighter swipe, and the accent phrase is a white ITALIC. Strong dark scrims behind text.
SUBJECT (the one in-focus subject amid the blur, blank clothing, NO text), captured MID-ACTION with energy and depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small off-white letter-spaced ALL-CAPS label near the top: "${s.eyebrow}".
- A bold off-white condensed ALL-CAPS headline "${s.head}", with the key word(s) on a ${accentWord} highlighter swipe and "${s.accent}" in a white ITALIC on its own line.
${listOrSub(s, "off-white")}
- FOOTER: bottom-left small off-white "${handle}"; bottom-right ${s.last ? "NO arrow" : "a small white right-pointing arrow"}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers. The blurred background carries NO readable text or signage. NO page counter, NO "Swipe".`;
    },
  },

  "neo-brutalist": {
    label: "Neo Brutalist",
    blurb: "Stark white, thick black blocks, hard offset shadows, an accent slab. Loud and modern.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a NEO-BRUTALIST style. Portrait 4:5, high resolution. Loud, raw, scroll-stopping through stark contrast and chunky structure.
LOOK: a flat bright OFF-WHITE (#F7F5F0) background. Everything sits in thick-black-outlined rectangular blocks with HARD offset drop shadows (solid black, no blur). Typography is HUGE ultra-heavy grotesque ALL-CAPS in pure black; the accent phrase sits inside a solid ${accentWord} (${accentHex}) slab block with off-white text. A high-contrast cutout photo of a person sits inside its own black-outlined block.
SUBJECT (cutout person in a bordered block, blank clothing, NO text on them), captured MID-ACTION with energy and a relevant prop: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small black ALL-CAPS label in a thin outlined box near the top: "${s.eyebrow}".
- A MASSIVE black ultra-bold ALL-CAPS headline "${s.head}", with "${s.accent}" inside a solid ${accentWord} slab block (off-white text) on its own line.
${listOrSub(s, "black")}
- FOOTER: bottom-left small black "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark, no text on the person or prop. NO page counter, NO "Swipe".`;
    },
  },

  "glass-panel": {
    label: "Glass Panel",
    blurb: "Frosted translucent card over a soft blurred gradient. Clean, modern, premium SaaS.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a GLASSMORPHISM style. Portrait 4:5, high resolution. Modern, premium, soft and dimensional.
LOOK: a soft blurred pastel gradient backdrop (cool neutral tones) with floating out-of-focus orbs. A large FROSTED-GLASS translucent rounded panel (subtle white border, soft inner glow, gentle drop shadow) holds the content. Typography is clean white/near-white medium-weight sans; the accent phrase glows in ${accentWord} (${accentHex}). A small in-focus cutout subject overlaps the glass panel edge for depth.
SUBJECT (cutout person overlapping the glass panel, blank clothing, NO text), captured MID-ACTION with depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small letter-spaced ALL-CAPS white label near the top of the panel: "${s.eyebrow}".
- A large clean white headline "${s.head}", with "${s.accent}" glowing in ${accentWord} on its own line.
${listOrSub(s, "soft white")}
- FOOTER: bottom-left small white "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake UI labels on the panel. Any orbs/shapes are blank with NO text. NO page counter, NO "Swipe".`;
    },
  },

  "swiss-modern": {
    label: "Swiss Modern",
    blurb: "Strict grid, huge Helvetica caps, thin accent rules, generous whitespace.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in an INTERNATIONAL TYPOGRAPHIC (Swiss) style. Portrait 4:5, high resolution. Precise, confident, scroll-stopping through scale and whitespace.
LOOK: a clean WHITE background on a strict invisible grid with generous margins. Typography is HUGE crisp neo-grotesque (Helvetica-like) near-black, tightly set, flush-left. Thin ${accentWord} (${accentHex}) horizontal RULE LINES divide sections; the accent phrase is set in ${accentWord}. One precise photographic image sits cleanly in a grid cell. Minimal, structured, lots of negative space.
SUBJECT (one clean photographic subject in a grid cell, NO text on it), captured MID-ACTION with depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small near-black ALL-CAPS label flush-left near the top above a thin ${accentWord} rule: "${s.eyebrow}".
- A HUGE near-black neo-grotesque headline "${s.head}", with "${s.accent}" in ${accentWord} on its own line.
${listOrSub(s, "near-black")}
- FOOTER: bottom-left small near-black "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark. The image carries NO text. NO page counter, NO "Swipe".`;
    },
  },

  "risograph": {
    label: "Risograph",
    blurb: "Riso-print grain, two-color overprint, halftone dots, indie zine energy.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a RISOGRAPH PRINT style. Portrait 4:5, high resolution. Tactile, indie, scroll-stopping through texture and a punchy two-color look.
LOOK: a warm paper background (#F3EAD8) with visible riso GRAIN and HALFTONE-DOT shading. A two-color overprint feel: ink-navy plus ${accentWord} (${accentHex}) with a slight playful mis-registration offset. Bold chunky type, hand-printed feel. A halftone-treated illustration-like cutout of a person is the hero.
SUBJECT (riso/halftone-treated cutout person, blank clothing, NO text), captured MID-ACTION with energy and a relevant prop: ${s.scene}
TEXT (exact, crisp, perfectly legible despite the texture):
- A small ink ALL-CAPS label near the top: "${s.eyebrow}".
- A bold chunky ink headline "${s.head}", with "${s.accent}" in ${accentWord} overprint on its own line.
${listOrSub(s, "ink-navy")}
- FOOTER: bottom-left small ink "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark, no text on the person or prop. NO page counter, NO "Swipe".`;
    },
  },

  "magazine-cover": {
    label: "Magazine Cover",
    blurb: "Glossy fashion-magazine cover, masthead, cover lines, full-bleed portrait.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide styled as a GLOSSY MAGAZINE COVER. Portrait 4:5, high resolution. Premium, editorial, scroll-stopping like a newsstand cover.
LOOK: a FULL-BLEED high-fashion photographic portrait fills the frame. A bold condensed masthead-style title sits across the top; short "cover line" call-outs sit at the sides. Crisp white type with the accent phrase in ${accentWord} (${accentHex}). Subtle glossy editorial finish. Use the eyebrow as the small kicker over the masthead.
SUBJECT (the full-bleed cover portrait, a person, blank clothing, NO text on them), captured MID-ACTION with confident energy and real depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small white ALL-CAPS kicker at the very top: "${s.eyebrow}".
- A BOLD condensed white masthead headline "${s.head}", with "${s.accent}" in ${accentWord} as a cover line on its own line.
${listOrSub(s, "white")}
- FOOTER: bottom-left small white "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO barcodes, NO price, NO date, NO other letters/words/numbers, no text on the person. NO page counter, NO "Swipe".`;
    },
  },

  "dark-luxe": {
    label: "Dark Luxe",
    blurb: "Matte black, metallic accent foil, elegant serif. Quiet, expensive, premium.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a DARK LUXE style. Portrait 4:5, high resolution. Expensive, restrained, scroll-stopping through contrast and elegance.
LOOK: a deep MATTE BLACK / charcoal background with the faintest soft vignette and a subtle fine texture. An elegant high-contrast serif (Didot-like) in soft off-white; the accent phrase is rendered as polished ${accentWord} (${accentHex}) METALLIC FOIL with a subtle sheen. A single low-key dramatically lit subject emerges from the shadows. Generous space, gallery-like calm.
SUBJECT (one dramatically low-key lit subject emerging from shadow, blank, NO text), captured MID-ACTION with depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small letter-spaced ALL-CAPS off-white label near the top: "${s.eyebrow}".
- A large elegant off-white SERIF headline "${s.head}", with "${s.accent}" in ${accentWord} metallic foil serif on its own line.
${listOrSub(s, "soft off-white")}
- FOOTER: bottom-left small off-white "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark. NO page counter, NO "Swipe".`;
    },
  },

  "memphis-pop": {
    label: "Memphis Pop",
    blurb: "80s Memphis shapes, squiggles, confetti, playful bold type. Fun and bright.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in an 80s MEMPHIS POP style. Portrait 4:5, high resolution. Playful, energetic, scroll-stopping through bold shapes and color.
LOOK: a light background scattered with MEMPHIS design elements: squiggles, confetti dots, zigzags, small geometric shapes and pastel blobs, with ${accentWord} (${accentHex}) as the dominant POP accent among neutrals. Typography is bold rounded playful sans in near-black; the accent phrase is ${accentWord}. A cutout person with a fun dynamic pose is the hero, framed by playful shapes.
SUBJECT (cutout person framed by playful shapes, blank clothing, NO text), captured MID-ACTION with upbeat energy and a relevant prop: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small near-black ALL-CAPS label in a little rounded tag near the top: "${s.eyebrow}".
- A bold rounded near-black headline "${s.head}", with "${s.accent}" in ${accentWord} on its own line.
${listOrSub(s, "near-black")}
- FOOTER: bottom-left small near-black "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark, no text on the shapes or person. NO page counter, NO "Swipe".`;
    },
  },

  "paper-collage": {
    label: "Paper Collage",
    blurb: "Torn layered paper cutouts, tactile handmade depth, an accent paper strip.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a TORN PAPER COLLAGE style. Portrait 4:5, high resolution. Tactile, handmade, scroll-stopping through layered texture and depth.
LOOK: layered TORN and CUT paper pieces with visible rough edges, subtle paper grain, and soft shadows between layers on a warm neutral base. One bold ${accentWord} (${accentHex}) torn-paper strip sits behind a key word. Typography is bold near-black, partly on paper scraps. A high-contrast cutout person sits on a torn-paper layer as the hero.
SUBJECT (cutout person on a torn-paper layer, blank clothing, NO text), captured MID-ACTION with energy and a relevant prop: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small near-black ALL-CAPS label on a little paper scrap near the top: "${s.eyebrow}".
- A bold near-black headline "${s.head}", with "${s.accent}" on a torn ${accentWord} paper strip on its own line.
${listOrSub(s, "near-black")}
- FOOTER: bottom-left small near-black "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark, no text on the person or prop. NO page counter, NO "Swipe".`;
    },
  },

  "duotone-poster": {
    label: "Duotone Poster",
    blurb: "Full duotone color treatment, high-impact poster energy, oversized type.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide as a DUOTONE POSTER. Portrait 4:5, high resolution. High-impact, graphic, scroll-stopping like a concert poster.
LOOK: a full DUOTONE photographic treatment mapping shadows to deep ink and highlights to ${accentWord} (${accentHex}), giving a bold two-tone image. Oversized condensed off-white/cream type sits boldly over the duotone photo with strong contrast. The accent phrase is the brightest ${accentWord}. Gritty, energetic, graphic.
SUBJECT (the duotone-treated photo of a person, blank clothing, NO text), captured MID-ACTION with motion and depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small cream ALL-CAPS label near the top: "${s.eyebrow}".
- A MASSIVE condensed cream ALL-CAPS headline "${s.head}", with "${s.accent}" in bright ${accentWord} on its own line.
${listOrSub(s, "cream")}
- FOOTER: bottom-left small cream "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark, no text on the person. NO page counter, NO "Swipe".`;
    },
  },

  "quiet-serif": {
    label: "Quiet Serif",
    blurb: "Quiet-luxury minimalism, huge negative space, refined serif, one subtle photo.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a QUIET LUXURY minimalist style. Portrait 4:5, high resolution. Calm, refined, scroll-stopping through restraint and beautiful type.
LOOK: a soft warm off-white / bone background with HUGE negative space. A refined high-contrast SERIF (Canela/Tiempos-like) in soft charcoal sits small-to-medium with elegant spacing; the accent phrase is a subtle ${accentWord} (${accentHex}) serif. One small, beautifully composed photographic image sits low or to one side, like a gallery print. Understated and expensive.
SUBJECT (one small refined photographic image, blank, NO text), captured MID-ACTION with gentle depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A tiny letter-spaced ALL-CAPS charcoal label near the top: "${s.eyebrow}".
- A refined charcoal SERIF headline "${s.head}", with "${s.accent}" in a subtle ${accentWord} serif on its own line.
${listOrSub(s, "soft charcoal")}
- FOOTER: bottom-left small charcoal "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark. The image carries NO text. NO page counter, NO "Swipe".`;
    },
  },

  "aurora-mesh": {
    label: "Aurora Mesh",
    blurb: "Glowing mesh-gradient backdrop, modern abstract depth, luminous accent.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide on an AURORA MESH GRADIENT. Portrait 4:5, high resolution. Modern, luminous, scroll-stopping through glow and depth.
LOOK: a smooth flowing MESH GRADIENT backdrop of deep dusk tones with a luminous ${accentWord} (${accentHex}) glow blooming through one area (aurora-like, soft and dimensional). Crisp clean white sans type floats over it; the accent phrase glows brighter ${accentWord}. One sharp cutout subject stands in the glow for depth. Sleek and futuristic.
SUBJECT (one sharp cutout subject lit by the glow, blank clothing, NO text), captured MID-ACTION with depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small white letter-spaced ALL-CAPS label near the top: "${s.eyebrow}".
- A large clean white headline "${s.head}", with "${s.accent}" glowing ${accentWord} on its own line.
${listOrSub(s, "white")}
- FOOTER: bottom-left small white "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark. NO page counter, NO "Swipe".`;
    },
  },

  "retro-70s": {
    label: "Retro 70s",
    blurb: "Warm mustard-rust-cream palette, groovy rounded type, vintage grain.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a 1970s RETRO style. Portrait 4:5, high resolution. Warm, nostalgic, scroll-stopping through groovy type and texture.
LOOK: a warm vintage palette of mustard, rust, and CREAM with subtle film grain and a faint sunburst. Typography is GROOVY rounded retro bold (70s display) in deep rust-brown; the accent phrase is ${accentWord} (${accentHex}). Soft warm-toned photography with a vintage Kodachrome feel. Optional thin concentric retro arcs in a corner.
SUBJECT (warm vintage-toned photo of a person, blank clothing, NO text), captured MID-ACTION with energy and a relevant prop: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small rust-brown ALL-CAPS label near the top: "${s.eyebrow}".
- A groovy rounded rust-brown headline "${s.head}", with "${s.accent}" in ${accentWord} on its own line.
${listOrSub(s, "rust-brown")}
- FOOTER: bottom-left small rust-brown "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark, no text on the person or prop. NO page counter, NO "Swipe".`;
    },
  },

  "blueprint": {
    label: "Blueprint",
    blurb: "Technical schematic grid, monospace, line-art, an engineered data feel.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a TECHNICAL BLUEPRINT style. Portrait 4:5, high resolution. Precise, engineered, scroll-stopping through schematic detail.
LOOK: a deep blueprint-navy background with a fine cyan-white technical GRID, thin measurement ticks, and subtle line-art annotations (callout circles, dotted leader lines). Typography is crisp MONOSPACE / technical sans in off-white; the accent phrase and the key callouts are ${accentWord} (${accentHex}). One subject is rendered as a clean photographic cutout with thin technical annotation lines pointing to it. Engineered, schematic, modern.
SUBJECT (cutout subject with thin technical callout lines, blank, NO text on it), captured MID-ACTION with depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small off-white MONOSPACE ALL-CAPS label near the top: "${s.eyebrow}".
- A bold off-white technical headline "${s.head}", with "${s.accent}" in ${accentWord} on its own line.
${listOrSub(s, "off-white")}
- FOOTER: bottom-left small off-white monospace "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO random numbers, NO fake measurements, NO other letters/words/numbers, no text on the subject. The grid and ticks carry NO readable text. NO page counter, NO "Swipe".`;
    },
  },

  "handwritten": {
    label: "Handwritten Notes",
    blurb: "Marker annotations and handwriting over a real photo. Personal and authentic.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide in a HANDWRITTEN ANNOTATION style. Portrait 4:5, high resolution. Personal, authentic, scroll-stopping like a marked-up photo.
LOOK: a real warm photograph fills most of the frame, overlaid with hand-drawn ${accentWord} (${accentHex}) MARKER annotations: a circle around a key element, an underline, a little arrow, casual handwriting accents. The main headline is clean bold near-black/white sans for legibility, while the accent phrase is in ${accentWord} HANDWRITTEN marker script. Feels candid and human.
SUBJECT (the underlying warm photograph of a person, blank clothing, NO printed text), captured MID-ACTION with energy and a relevant prop: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small ALL-CAPS label near the top (dark or light for contrast): "${s.eyebrow}".
- A bold clean headline "${s.head}", with "${s.accent}" in ${accentWord} handwritten marker script on its own line.
${listOrSub(s, "high-contrast")}
- FOOTER: bottom-left small "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark, no printed text on the photo or props (only the intentional handwritten accents above). NO page counter, NO "Swipe".`;
    },
  },

  "statement-quote": {
    label: "Statement Quote",
    blurb: "Giant typographic quote, oversized quotation marks, minimal and bold.",
    build(s, { handle, accentWord, accentHex }) {
      return `Create one Instagram carousel slide as a BOLD STATEMENT QUOTE. Portrait 4:5, high resolution. Minimal, confident, scroll-stopping through pure typography.
LOOK: a clean near-black or deep-tone background dominated by ONE giant typographic statement. An OVERSIZED ${accentWord} (${accentHex}) quotation mark anchors the corner. The headline is huge off-white type set as the statement; the accent phrase is ${accentWord}. A small, subtle photographic detail or soft portrait sits in a lower corner for warmth without competing. Lots of intentional space.
SUBJECT (one small subtle photographic detail in a corner, blank, NO text), with gentle depth: ${s.scene}
TEXT (exact, crisp, perfectly legible):
- A small off-white letter-spaced ALL-CAPS label near the top: "${s.eyebrow}".
- A HUGE off-white statement headline "${s.head}", with "${s.accent}" in ${accentWord} on its own line, anchored by the oversized ${accentWord} quotation mark.
${listOrSub(s, "off-white")}
- FOOTER: bottom-left small off-white "${handle}"; bottom-right ${arrow(s, accentWord)}.
ANTI-GIBBERISH: render EACH text string EXACTLY ONCE, spelled exactly: ${enumOf(s, handle)}. No duplicates, no echoed headline, NO other letters/words/numbers, no fake wordmark. The one quotation mark is the only punctuation graphic. NO page counter, NO "Swipe".`;
    },
  },
};

export const LOOK_KEYS = Object.keys(LOOKS);
