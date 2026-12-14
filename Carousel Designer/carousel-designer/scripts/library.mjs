#!/usr/bin/env node
/**
 * Carousel Designer · the art library: 48 objects drawn three ways (white clay,
 * paper cut-out, ink engraving), downloaded when first used and kept in
 * ~/.carousel-designer/library.
 *
 *   node library.mjs list                     every object id and what it suits
 *   node library.mjs match "what it's about"  the best objects for a topic
 *   node library.mjs sheet [--style clay]     a contact sheet to look at (png path)
 */
import fs from "node:fs";
import path from "node:path";
import { HOME, flags } from "./lib/util.mjs";
import { OBJECTS } from "./lib/prompts.mjs";

const BASE = process.env.CAROUSEL_LIBRARY_URL || "https://www.tobiadonadon.com/carousel-library";
const LOCAL = process.env.CAROUSEL_LIBRARY; // a folder with <style>/<id>.webp (development)
const CACHE = path.join(HOME, "library");
export const IDS = OBJECTS.map((o) => o[0]);

export async function fetchObject(style, id) {
  if (!IDS.includes(id)) throw new Error(`"${id}" isn't in the library (node library.mjs list)`);
  if (LOCAL) for (const ext of ["webp", "png"]) { const p = path.join(LOCAL, style, `${id}.${ext}`); if (fs.existsSync(p)) return p; }
  const file = path.join(CACHE, style, `${id}.webp`);
  if (fs.existsSync(file) && fs.statSync(file).size > 1000) return file;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let last;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(`${BASE}/${style}/${id}.webp`);
      if (res.status === 404) throw Object.assign(new Error(`the art library has no ${style}/${id} yet`), { final: true });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      return file;
    } catch (e) { last = e; if (e.final) break; await new Promise((r) => setTimeout(r, 800 * (i + 1))); }
  }
  throw new Error(last?.final ? `${last.message}: pick another object (library.mjs list) or another style` : `couldn't download ${style}/${id} (${last?.message}); check the internet connection`);
}

export function match(text, n = 6) {
  const words = String(text).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  return OBJECTS.map(([id, subject, kw]) => {
    const bag = `${id} ${subject} ${kw}`.toLowerCase();
    let score = 0;
    for (const w of words) { if (kw.split(" ").includes(w) || id === w) score += 3; else if (bag.includes(w.slice(0, Math.max(4, w.length - 2)))) score += 1; }
    return { id, subject, score };
  }).filter((o) => o.score > 0).sort((a, b) => b.score - a.score).slice(0, n);
}

const isMain = process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]));
if (isMain) {
  const f = flags();
  const cmd = f._[0];
  if (cmd === "list") for (const [id, subject, kw] of OBJECTS) console.log(`${id.padEnd(10)} ${subject} · ${kw}`);
  else if (cmd === "match") {
    const m = match(f._.slice(1).join(" "));
    if (!m.length) console.log("No close match: choose by meaning from `library.mjs list` (bulb, target, chart and rocket suit most topics).");
    for (const o of m) console.log(`${o.id.padEnd(10)} ${o.subject}`);
  } else if (cmd === "sheet") {
    const style = f.style || "clay";
    const { sharp } = await import("./lib/util.mjs");
    const S = sharp();
    const cell = 220, cols = 8, rows = Math.ceil(IDS.length / cols);
    const tiles = [];
    for (let i = 0; i < IDS.length; i++) {
      let file; try { file = await fetchObject(style, IDS[i]); } catch { continue; }
      const label = Buffer.from(`<svg width="${cell}" height="30"><text x="${cell / 2}" y="22" font-family="Helvetica" font-size="18" text-anchor="middle" fill="#333">${IDS[i]}</text></svg>`);
      tiles.push({ input: await S(file).resize(cell - 30, cell - 30).png().toBuffer(), left: (i % cols) * cell + 15, top: Math.floor(i / cols) * (cell + 30) + 6 });
      tiles.push({ input: label, left: (i % cols) * cell, top: Math.floor(i / cols) * (cell + 30) + cell - 16 });
    }
    const out = path.join(HOME, `library-${style}.png`);
    await S({ create: { width: cols * cell, height: rows * (cell + 30), channels: 3, background: style === "clay" ? "#CFC8BC" : "#F2EDE4" } }).composite(tiles).png().toFile(out);
    console.log(out);
  } else { console.error("Usage: node library.mjs list | match \"topic\" | sheet [--style clay|cutout|ink]"); process.exit(2); }
}
