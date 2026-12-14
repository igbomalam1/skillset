#!/usr/bin/env node
/**
 * Carousel Designer · the pictures.
 *
 *   node art.mjs plan    <folder>              what will be drawn: id, style, prompt (JSON)
 *   node art.mjs draw    <folder> [--only id] [--note "..."]
 *                                              draw with the person's OpenAI account (API key or Codex)
 *   node art.mjs library <folder>              no account: take each picture from the art library
 *   node art.mjs add     <folder> <id> <file>  use any picture for <id> (a Canva image, their own)
 *   node art.mjs process <folder>              clean and colour what's in art/raw
 *
 * carousel.json → "art": { "<id>": { "subject": "a jar of honey with a dipper", "object": "coffee" } }
 *   subject  what to draw (bespoke, with an account)
 *   object   the closest library object (library.mjs list), used without an account
 *   style    clay | cutout | ink (default: the look's own)
 *
 * Every picture ends up in art/<id>.png (for light slides) and art/<id>-light.png
 * (for dark or brand-coloured slides): white clay tinted to the brand, ink
 * re-inked, cut-outs as they are. Raw drawings stay in art/raw.
 */
import fs from "node:fs";
import path from "node:path";
import { flags, readJSON, sharp } from "./lib/util.mjs";
import { load, save, hasMatte, keyBackdrop, cleanMatte } from "./lib/image.mjs";
import { STYLES, LOOK_STYLE } from "./lib/prompts.mjs";
import { palette, unhex, mix } from "./lib/colour.mjs";
import { fetchObject } from "./library.mjs";

const f = flags();
const [cmd, folderArg, ...rest] = f._;
if (!cmd || !folderArg) { console.error("Usage: node art.mjs plan|draw|library|add|process <folder>"); process.exit(2); }
const folder = path.resolve(folderArg);
const c = readJSON(path.join(folder, "carousel.json"));
const art = c.art || {};
const RAW = path.join(folder, "art", "raw");
fs.mkdirSync(RAW, { recursive: true });
const styleOf = (id) => art[id]?.style || LOOK_STYLE[c.look || "bold"] || "clay";
const used = new Set((c.slides || []).flatMap((s) => [s.art, s.bg]).filter(Boolean));
let ids = Object.keys(art).filter((id) => used.has(id) || !(c.slides || []).length);
if (f.only) ids = ids.filter((id) => [].concat(f.only).flatMap((x) => String(x).split(",")).includes(id));

function prompt(id) {
  const a = art[id];
  const st = styleOf(id);
  if (a.scene) return `${a.scene}. Vertical photograph, 4:5, natural light, editorial quality, no text, no letters, no logos, no watermarks. Leave calm, uncluttered space in the top half for a headline.`;
  return STYLES[st](a.subject || a.object) + (f.note ? `\nImportant: ${f.note}` : "");
}

if (cmd === "plan") {
  console.log(JSON.stringify(ids.map((id) => ({ id, style: art[id].scene ? "photo" : styleOf(id), prompt: prompt(id), raw: path.join(RAW, `${id}.png`) })), null, 2));
  process.exit(0);
}

if (cmd === "draw") {
  const { generate, provider } = await import("./gen.mjs");
  const way = provider();
  if (way === "none") { console.error("No OpenAI account on this computer: use `art.mjs library` (or Canva)."); process.exit(3); }
  console.error(`Drawing ${ids.length} picture${ids.length === 1 ? "" : "s"} with ${way === "openai" ? "your OpenAI API key" : "Codex (your ChatGPT account)"}, about 1-2 minutes…`);
  const attempts = path.join(RAW, "attempts");
  let bad = 0;
  await Promise.all(ids.map(async (id) => {
    const out = path.join(RAW, `${id}.png`);
    if (fs.existsSync(out)) { fs.mkdirSync(attempts, { recursive: true }); fs.renameSync(out, path.join(attempts, `${id}-${Date.now()}.png`)); }
    const r = await generate({ prompt: prompt(id), out }, way);
    console.error(`  ${r.ok ? "ok" : "!!"} ${id}${r.ok ? "" : " " + r.error}`);
    if (!r.ok) bad++;
  }));
  // Anything that couldn't be drawn (the account is busy or out of credit) comes from the library instead.
  const missing = ids.filter((id) => !fs.existsSync(path.join(RAW, `${id}.png`)) && art[id].object);
  for (const id of missing) {
    const st = styleOf(id);
    try { fs.copyFileSync(await fetchObject(st, art[id].object), path.join(RAW, `${id}.png`)); console.error(`  ok ${id} ← the built-in art (${art[id].object}), since drawing failed`); bad--; }
    catch (e) { console.error(`  !! ${id}: ${e.message}`); }
  }
  await processAll();
  process.exit(bad > 0 ? 1 : 0);
}

if (cmd === "library") {
  let miss = 0;
  for (const id of ids) {
    const a = art[id];
    if (!a.object) { console.error(`  !! ${id}: no "object" to take from the library (node library.mjs list)`); miss++; continue; }
    const st = styleOf(id) === "photo" ? "clay" : styleOf(id);
    try { fs.copyFileSync(await fetchObject(st, a.object), path.join(RAW, `${id}.png`)); console.error(`  ok ${id} ← ${st}/${a.object}`); }
    catch (e) { console.error(`  !! ${id}: ${e.message}`); miss++; }
  }
  await processAll();
  process.exit(miss ? 1 : 0);
}

if (cmd === "add") {
  const [id, file] = rest;
  if (!id || !file || !fs.existsSync(file)) { console.error("Usage: node art.mjs add <folder> <id> <image file>"); process.exit(2); }
  await sharp()(path.resolve(file)).png().toFile(path.join(RAW, `${id}.png`));
  ids = [id];
  await processAll();
  process.exit(0);
}

if (cmd === "process") { await processAll(); process.exit(0); }
console.error(`Unknown command ${cmd}`); process.exit(2);

// ------------------------------------------------------------ processing
async function processAll() {
  const pal = palette(c.brand?.colour || "#FF5A1F");
  for (const id of ids) {
    const raw = path.join(RAW, `${id}.png`);
    if (!fs.existsSync(raw)) continue;
    const outDark = path.join(folder, "art", `${id}.png`), outLight = path.join(folder, "art", `${id}-light.png`);
    if (art[id].scene) { // a photo stays a photo
      await sharp()(raw).resize(1080, 1350, { fit: "cover" }).jpeg({ quality: 90 }).toFile(outDark.replace(/\.png$/, ".jpg"));
      fs.copyFileSync(outDark.replace(/\.png$/, ".jpg"), outDark);
      continue;
    }
    let img = await load(raw);
    if (!hasMatte(img)) keyBackdrop(img);
    cleanMatte(img);
    img = await square(img);
    const st = styleOf(id);
    if (st === "clay") {
      await save(tintClay(img, pal), outDark);
      await save(tintClay(img, pal, true), outLight);
    } else if (st === "ink") {
      // ink in the brand's own deep colour (readable on paper), cream on dark slides
      await save(reInk(img, pal.muddy ? "#1B1A17" : pal.deep), outDark);
      await save(reInk(img, "#F2EDE4"), outLight);
    } else {
      await save(img, outDark);
      fs.copyFileSync(outDark, outLight);
    }
    console.error(`  ok art/${id}.png`);
  }
}

/** Trim to the object, then centre it on a square with an even margin. */
async function square(img) {
  const { w, h, data } = img;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) return img;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, side = Math.round(Math.max(bw, bh) / 0.84);
  const buf = Buffer.from(data.buffer, data.byteOffset, data.length);
  // sharp runs extend after resize inside one pipeline: so two pipelines.
  const crop = await sharp()(buf, { raw: { width: w, height: h, channels: 4 } }).extract({ left: x0, top: y0, width: bw, height: bh })
    .extend({ top: Math.floor((side - bh) / 2), bottom: Math.ceil((side - bh) / 2), left: Math.floor((side - bw) / 2), right: Math.ceil((side - bw) / 2), background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png().toBuffer();
  const cut = await sharp()(crop).resize(1024, 1024).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { w: 1024, h: 1024, data: new Uint8ClampedArray(cut.data.buffer, cut.data.byteOffset, cut.data.length) };
}

/**
 * White clay → brand clay: a gradient map on the light, so the shading stays.
 * light=true keeps it nearly white (for brand-coloured or dark slides), with a
 * whisper of the brand in the shadows.
 */
function tintClay(img, pal, light = false) {
  const out = { w: img.w, h: img.h, data: new Uint8ClampedArray(img.data) };
  const d = out.data;
  // the object's own light range, so the darkest crease and the brightest highlight span the map
  const Ls = [];
  for (let i = 0; i < d.length; i += 4 * 7) if (d[i + 3] > 200) Ls.push(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]);
  Ls.sort((a, b) => a - b);
  const lo = Ls[Math.floor(Ls.length * 0.02)] ?? 0, hi = Ls[Math.floor(Ls.length * 0.995)] ?? 255;
  const stops = light
    ? [[0, unhex(mix(pal.brand, "#2A2A33", 0.55))], [0.5, unhex(mix(pal.brand, "#FFFFFF", 0.72))], [1, [255, 255, 255]]]
    : [[0, unhex(mix(pal.brand, "#000000", 0.62))], [0.55, unhex(pal.brand)], [1, unhex(mix(pal.brand, "#FFFFFF", 0.62))]];
  const at = (t) => {
    for (let k = 1; k < stops.length; k++) if (t <= stops[k][0]) {
      const [t0, c0] = stops[k - 1], [t1, c1] = stops[k], u = (t - t0) / (t1 - t0);
      return [0, 1, 2].map((j) => c0[j] + (c1[j] - c0[j]) * u);
    }
    return stops[stops.length - 1][1];
  };
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const L = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    const t = Math.max(0, Math.min(1, (L - lo) / Math.max(1, hi - lo)));
    const [r, g, b] = at(Math.pow(t, 1.15));
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  return out;
}

/** Ink: dark lines become the ink colour, paper becomes see-through. */
function reInk(img, inkHex) {
  const [R, G, B] = unhex(inkHex);
  const out = { w: img.w, h: img.h, data: new Uint8ClampedArray(img.data) };
  const d = out.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const L = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
    const ink = Math.max(0, Math.min(1, (0.92 - L) / 0.8));
    d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = Math.round(d[i + 3] * ink);
  }
  return out;
}
