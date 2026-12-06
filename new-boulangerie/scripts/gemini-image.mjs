// Generate one brand photo with Gemini → brand/photos/<slot>.png
// usage: node scripts/gemini-image.mjs <slot> <aspect e.g. 16:9> "<prompt>" [refImage ...]
// Key: GEMINI_API_KEY in .env.local (never committed). Model: GEMINI_IMAGE_MODEL or gemini-3-pro-image.
import fs from 'node:fs'; import path from 'node:path';

const env = fs.existsSync('.env.local') ? Object.fromEntries(fs.readFileSync('.env.local', 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()])) : {};
const KEY = process.env.GEMINI_API_KEY || env.GEMINI_API_KEY, MODEL = process.env.GEMINI_IMAGE_MODEL || env.GEMINI_IMAGE_MODEL || 'gemini-3-pro-image';
const [slot, aspect, prompt, ...refs] = process.argv.slice(2);
if (!KEY || !slot || !aspect || !prompt) { console.error('usage: node scripts/gemini-image.mjs <slot> <aspect> "<prompt>" [ref...]  (GEMINI_API_KEY in .env.local)'); process.exit(1); }

const mime = (f) => ({ '.png': 'image/png', '.webp': 'image/webp' })[path.extname(f).toLowerCase()] || 'image/jpeg';
const parts = [...refs.map((f) => ({ inlineData: { mimeType: mime(f), data: fs.readFileSync(f).toString('base64') } })), { text: prompt }];
const body = { contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: aspect, imageSize: '2K' } } };

for (let attempt = 1; attempt <= 3; attempt++) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY }, body: JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  const img = json?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (res.ok && img) {
    const out = `brand/photos/${slot}.png`;
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(img.data, 'base64'));
    console.log('ok', out, MODEL);
    process.exit(0);
  }
  console.error(`attempt ${attempt}: HTTP ${res.status}`, JSON.stringify(json?.error ?? json?.candidates?.[0]?.finishReason ?? json).slice(0, 300));
  if (res.status === 400 || res.status === 403) break;
  await new Promise((r) => setTimeout(r, 4000 * attempt));
}
process.exit(1);
