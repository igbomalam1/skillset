#!/usr/bin/env node
/**
 * Carousel Designer · render the slides.
 *
 *   node render.mjs <folder> [--format portrait,story] [--pdf] [--quiet]
 *
 * Reads <folder>/carousel.json and art/, writes for each format:
 *   <folder>/<format>/01.png … (exact size, ready to post)
 *   <folder>/overview.png           (every slide on one sheet: read this; qa/overview-<format>.png for each)
 *   <folder>/<Brand> carousel.pdf   (with --pdf, or when "linkedin" is a platform;
 *                                    its last slide takes "linkedin.action" if set)
 * and <folder>/qa/render.json: per slide, does it fit, the smallest type,
 * pictures on words, contrast. Exit 1 when a slide fails.
 */
import fs from "node:fs";
import path from "node:path";
import { flags, readJSON, writeJSON, sharp, fileUrl } from "./lib/util.mjs";
import { compose, FORMATS } from "./lib/compose.mjs";
import { launch } from "./lib/browser.mjs";

const f = flags();
const folder = path.resolve(f._[0] || ".");
const c = readJSON(path.join(folder, "carousel.json"));
const platforms = (c.platforms || ["instagram"]).map((p) => String(p).toLowerCase());
const formats = f.format ? String(f.format).split(",") : c.formats || defaultFormats(platforms);
const wantPdf = f.pdf || platforms.includes("linkedin");

function defaultFormats(ps) {
  const out = new Set();
  if (ps.some((p) => /insta|linkedin|facebook|threads/.test(p)) || !ps.length) out.add("portrait");
  if (ps.some((p) => /tiktok|story|stories|shorts/.test(p))) out.add("story");
  if (ps.some((p) => /^x$|twitter/.test(p))) out.add("square");
  return [...out];
}

// Screenshots get the frame that suits their shape: tall = phone, wide = browser.
for (const s of c.slides || []) {
  if (!s.image || s.frame) continue;
  try { const m = await sharp()(path.resolve(folder, s.image)).metadata(); const r = m.height / m.width; s.frameAuto = r > 1.6 ? "phone" : r < 0.85 ? "browser" : "plain"; } catch {}
}
const browser = await launch();
if (f.covers) { await covers(); await browser.close(); process.exit(0); }
const report = { formats: {}, ok: true };
try {
  for (const format of formats) {
    const fmt = FORMATS[format];
    const html = compose(c, { format, folder });
    const build = path.join(folder, "build");
    fs.mkdirSync(build, { recursive: true });
    const htmlFile = path.join(build, `${format}.html`);
    fs.writeFileSync(htmlFile, html);
    const N = c.slides.length;
    const page = await browser.newPage({ viewport: { width: fmt.w * N, height: fmt.h }, deviceScaleFactor: 1 });
    await page.goto(fileUrl(htmlFile), { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))));
    });
    await page.evaluate(() => window.__fit());
    const rep = await page.evaluate(() => window.__report());
    const outDir = path.join(folder, format);
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(outDir, { recursive: true });
    const files = [];
    for (let i = 0; i < N; i++) {
      const file = path.join(outDir, `${String(i + 1).padStart(2, "0")}.png`);
      await page.screenshot({ path: file, clip: { x: i * fmt.w, y: 0, width: fmt.w, height: fmt.h } });
      files.push(file);
    }
    // Problems, in words the agent can act on.
    for (const r of rep) {
      r.problems = [];
      if (r.overflow) r.problems.push(r.overflow === "wide" ? "a word or line runs off the slide: shorten it" : "too much text: it doesn't fit even at the smallest allowed size, cut words");
      if (r.wordTooWide) r.problems.push("a single word is wider than the slide at the smallest size: use a shorter word");
      if (r.lowContrast.length) r.problems.push(`hard to read: ${r.lowContrast.join(", ")}`);
      if (r.artDropped) (r.notes ||= []).push(`the picture didn't fit beside the words, so it's left out here: shorten the words on this slide to bring it back`);
      if (r.artOverlapPx > 400) r.problems.push(`a picture covers words (${r.artOverlapPx} px²): shorten the text, or set "artPos" to "top", "corner" or "none"`);
      if (r.brokenImages.length) r.problems.push(`picture missing: ${r.brokenImages.join(", ")}`);
      if (r.minPx < 32) r.problems.push(`type down to ${r.minPx}px: too small on a phone, cut words`);
      if (r.problems.length) report.ok = false;
    }
    report.formats[format] = rep;
    await page.close();
    // Not in the slides' folder: "select all" there must be exactly the slides.
    fs.mkdirSync(path.join(folder, "qa"), { recursive: true });
    await overview(files, fmt, path.join(folder, "qa", `overview-${format}.png`));
    if (format === formats[0]) fs.copyFileSync(path.join(folder, "qa", `overview-${format}.png`), path.join(folder, "overview.png"));
    console.error(`  ok ${format}: ${N} slides ${fmt.w}×${fmt.h} → ${path.relative(folder, outDir)}/`);
  }

  if (wantPdf) {
    // LinkedIn reads a PDF as a swipeable document post: one page per slide.
    const fmt = formats.includes("portrait") ? "portrait" : formats[0];
    const files = c.slides.map((_, i) => path.join(folder, fmt, `${String(i + 1).padStart(2, "0")}.png`));
    const F = FORMATS[fmt];
    // LinkedIn runs no keyword DMs: its last page carries its own ask.
    if (c.linkedin?.action) {
      const last = c.slides.length - 1;
      const deck = { ...c, slides: c.slides.map((s, i) => (i === last ? { ...s, action: c.linkedin.action, keyword: undefined, icon: "arrow", body: c.linkedin.body ?? (/\bDM\b|direct message|comment/i.test(s.body || "") ? undefined : s.body) } : s)) };
      const htmlFile = path.join(folder, "build", "linkedin.html");
      fs.writeFileSync(htmlFile, compose(deck, { format: fmt, folder }));
      const page = await browser.newPage({ viewport: { width: F.w * deck.slides.length, height: F.h }, deviceScaleFactor: 1 });
      await page.goto(fileUrl(htmlFile), { waitUntil: "load" });
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))); });
      await page.evaluate(() => window.__fit());
      const out = path.join(folder, "build", "linkedin-last.png");
      await page.screenshot({ path: out, clip: { x: last * F.w, y: 0, width: F.w, height: F.h } });
      await page.close();
      files[last] = out;
    }
    const pages = files.map((p) => `<div class="p"><img src="${fileUrl(p)}"></div>`).join("");
    const htmlFile = path.join(folder, "build", "pdf.html");
    fs.writeFileSync(htmlFile, `<!doctype html><title>${(c.linkedin?.title || c.brand?.name || "Carousel").replace(/</g, "")}</title><style>@page{size:${F.w}px ${F.h}px;margin:0}*{margin:0}body{margin:0}.p{width:${F.w}px;height:${F.h}px;page-break-after:always;overflow:hidden}.p:last-child{page-break-after:auto}img{display:block;width:100%;height:100%}</style>${pages}`);
    const page = await browser.newPage();
    await page.goto(fileUrl(htmlFile), { waitUntil: "load" });
    const name = `${(c.brand?.name || "carousel").replace(/[^\w\- ]+/g, "").trim() || "carousel"} carousel.pdf`;
    await page.pdf({ path: path.join(folder, name), width: `${F.w}px`, height: `${F.h}px`, printBackground: true, pageRanges: "" });
    await page.close();
    console.error(`  ok ${name} (LinkedIn document post)`);
  }
} finally {
  await browser.close();
}

writeJSON(path.join(folder, "qa", "render.json"), report);
let bad = 0;
for (const [fm, rep] of Object.entries(report.formats)) for (const r of rep) if (r.problems.length) { bad++; console.log(`  !! ${fm} slide ${r.slide} (${r.type}): ${r.problems.join("; ")}`); }
for (const [fm, rep] of Object.entries(report.formats)) for (const r of rep) if (r.notes?.length) console.log(`  ·  ${fm} slide ${r.slide} (${r.type}): ${r.notes.join("; ")}`);
if (!bad && !f.quiet) console.log("  Every slide fits, reads and holds together.");
process.exit(bad ? 1 : 0);

async function overview(files, fmt, out) {
  const S = sharp();
  const tw = 360, th = Math.round((tw * fmt.h) / fmt.w), gap = 16, cols = Math.min(files.length, 5);
  const rows = Math.ceil(files.length / cols);
  const comp = [];
  for (let i = 0; i < files.length; i++) comp.push({ input: await S(files[i]).resize(tw, th).png().toBuffer(), left: gap + (i % cols) * (tw + gap), top: gap + Math.floor(i / cols) * (th + gap) });
  await S({ create: { width: gap + cols * (tw + gap), height: gap + rows * (th + gap), channels: 3, background: "#E9E9EC" } }).composite(comp).png().toFile(out);
}

/** The cover choice: each hook in "covers" drawn as slide 1, side by side, numbered. */
async function covers() {
  const list = c.covers || [];
  if (!list.length) { console.error('No "covers" in carousel.json: add 3 hooks as [{ "kicker", "title" }]'); process.exit(2); }
  const fmt = FORMATS[formats[0] || "portrait"];
  const dir = path.join(folder, "covers");
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const files = [];
  for (let k = 0; k < list.length; k++) {
    const deck = { ...c, slides: [{ ...c.slides[0], ...list[k], type: "hook" }, ...c.slides.slice(1)] };
    const htmlFile = path.join(folder, "build", `cover-${k + 1}.html`);
    fs.mkdirSync(path.dirname(htmlFile), { recursive: true });
    fs.writeFileSync(htmlFile, compose(deck, { format: formats[0] || "portrait", folder }));
    const page = await browser.newPage({ viewport: { width: fmt.w * 2, height: fmt.h }, deviceScaleFactor: 1 });
    await page.goto(fileUrl(htmlFile), { waitUntil: "load" });
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))); });
    await page.evaluate(() => window.__fit());
    const rep = (await page.evaluate(() => window.__report()))[0];
    const file = path.join(dir, `${k + 1}.png`);
    await page.screenshot({ path: file, clip: { x: 0, y: 0, width: fmt.w, height: fmt.h } });
    files.push(file);
    await page.close();
    const bad = [rep.overflow && "too long", rep.artOverlapPx > 1500 && "picture on the words"].filter(Boolean);
    console.error(`  ${bad.length ? "!!" : "ok"} cover ${k + 1}: ${(list[k].title || "").replace(/\*/g, "")}${bad.length ? " (" + bad.join(", ") + ")" : ""}`);
  }
  // the sheet, numbered, as the person will choose from it
  const S = sharp();
  const tw = 540, th = Math.round((tw * fmt.h) / fmt.w), gap = 36, top = 90;
  const comp = [];
  for (let i = 0; i < files.length; i++) {
    const x = gap + i * (tw + gap);
    comp.push({ input: await S(files[i]).resize(tw, th).png().toBuffer(), left: x, top });
    comp.push({ input: Buffer.from(`<svg width="${tw}" height="70"><circle cx="35" cy="35" r="30" fill="#111"/><text x="35" y="47" font-family="Helvetica" font-weight="700" font-size="34" text-anchor="middle" fill="#fff">${i + 1}</text></svg>`), left: x, top: 12 });
  }
  const out = path.join(dir, "sheet.png");
  await S({ create: { width: gap + files.length * (tw + gap), height: top + th + gap, channels: 3, background: "#ECEAE5" } }).composite(comp).png().toFile(out);
  console.log(out);
}
