// ScrollStop — thin Gemini wrappers. Uses the caller's own API key (never stored server-side beyond the
// process env the user provided). Text model drafts copy + ideas; image model renders slides.
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const TEXT_MODEL = "gemini-2.5-flash";
const IMAGE_MODEL = "gemini-3-pro-image";

function keyOrThrow(apiKey) {
  const k = apiKey || process.env.GEMINI_API_KEY;
  if (!k) throw new Error("No Gemini API key. Add it on the setup screen or in .env (GEMINI_API_KEY).");
  return k;
}

export async function genText(prompt, apiKey) {
  const key = keyOrThrow(apiKey);
  const res = await fetch(`${BASE}/${TEXT_MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }] }),
  });
  if (!res.ok) throw new Error(`Gemini text HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const parts = data.candidates?.[0]?.content?.parts || [];
  return parts.map((p) => p.text || "").join("").trim();
}

// Parse a JSON object/array out of a model response that may be fenced or chatty.
export function parseJson(text) {
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  const start = t.search(/[[{]/);
  if (start > 0) t = t.slice(start);
  const lastObj = t.lastIndexOf("}");
  const lastArr = t.lastIndexOf("]");
  const end = Math.max(lastObj, lastArr);
  if (end >= 0) t = t.slice(0, end + 1);
  return JSON.parse(t);
}

export async function genImage(prompt, aspectRatio, apiKey) {
  const key = keyOrThrow(apiKey);
  const res = await fetch(`${BASE}/${IMAGE_MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio, imageSize: "2K" } },
    }),
  });
  if (!res.ok) throw new Error(`Gemini image HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  const img = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!img) throw new Error(`No image returned (finishReason=${data.candidates?.[0]?.finishReason || "?"})`);
  return Buffer.from(img.inlineData.data, "base64");
}
