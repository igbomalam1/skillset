// Builds the HTML of a carousel: every slide side by side on one strip, so
// anything placed across a seam (the hook's object, a line) continues exactly
// on the next slide when it's swiped. render.mjs photographs each slide.
import fs from "node:fs";
import path from "node:path";
import { SKILL, fileUrl } from "./util.mjs";
import { palette, inkOn, mix, contrast } from "./colour.mjs";

export const FORMATS = {
  // Instagram, LinkedIn and Facebook feed: the default.
  portrait: { w: 1080, h: 1350, pad: [84, 88, 92, 88], label: "4:5 · Instagram, LinkedIn, Facebook" },
  // Instagram's 3:4 (the profile grid's own shape since 2025).
  tall: { w: 1080, h: 1440, pad: [96, 88, 100, 88], label: "3:4 · Instagram" },
  square: { w: 1080, h: 1080, pad: [72, 80, 76, 80], label: "1:1 · X, LinkedIn" },
  // TikTok photo mode and Stories: the app's buttons cover the right edge and the bottom.
  story: { w: 1080, h: 1920, pad: [240, 180, 520, 90], label: "9:16 · TikTok photo mode, Stories" },
};
export const LOOKS = ["bold", "note", "editorial", "studio", "scrapbook", "midnight", "pop"];
export const TYPES = ["hook", "point", "list", "stat", "compare", "quote", "steps", "shot", "cta", "text"];

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** *word* = the accent, a new line = a line break. */
export const rich = (s) => esc(s)
  .replace(/\*([^*]+)\*/g, '<em class="hl">$1</em>')
  // a hyphenated word or a range ("7-point", "3-5 days") never breaks across lines
  .replace(/([\p{L}\p{N}$€£%+]+(?:[-–][\p{L}\p{N}$€£%+]+)+)/gu, '<span class="nb">$1</span>')
  .replace(/★/g, '<span class="star-g" aria-label="stars"></span>')
  .replace(/\n/g, "<br>");
export const plain = (s) => String(s ?? "").replace(/\*/g, "");

function fontFaces() {
  const F = (file) => fileUrl(path.join(SKILL, "assets", "fonts", file));
  const faces = [
    ["Bricolage", "bricolage.woff2", "400 800", "normal"],
    ["Inter", "inter.woff2", "400 800", "normal"],
    ["Instrument", "instrument.woff2", "400", "normal"],
    ["Instrument", "instrument-italic.woff2", "400", "italic"],
    ["Jakarta", "jakarta.woff2", "400 800", "normal"],
    ["Caveat", "caveat.woff2", "500 700", "normal"],
    ["ArchivoBlack", "archivoblack.woff2", "400", "normal"],
    ["SpaceGrotesk", "spacegrotesk.woff2", "400 700", "normal"],
    ["JBMono", "jbmono.woff2", "400 700", "normal"],
    ["Anton", "anton.woff2", "400", "normal"],
  ];
  return faces.map(([fam, file, w, st]) => `@font-face{font-family:"${fam}";src:url("${F(file)}") format("woff2");font-weight:${w};font-style:${st};font-display:block}`).join("\n");
}

const MARK = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.8h12v17l-6-4.4-6 4.4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3.5L10.2 13.8M21 3.5l-6.8 17.2-4-6.9-6.9-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.4L3.5 20.5l1.6-4.5A8.4 8.4 0 1 1 20.5 11.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4zM10 20.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 17l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.7z" fill="currentColor"/></svg>',
};

/**
 * Show it, don't only say it: small pictures of the thing a slide is about,
 * drawn in the look's own type and colours (never a fake screenshot of a
 * real product, and every number in one is the person's own).
 *   buttons  { bad: "Get started", good: "Start my free trial" }
 *   form     { fields: ["Name", "Company", "Email"], keep: ["Email"] }
 *   phone    { above: ["Headline", "Price"], below: "Buy button" }   the fold
 *   chat     { name: "Maria, 52", messages: [{ "from": "them" | "me", "text": "..." }] }
 *   bars     { items: [{ "label": "Before", "value": 40, "show": "40/mo" }, ...] }
 *   search   { query: "..." }
 *   notice   { title: "Payment received", text: "$1,200 from Acme" }
 */
function viz(v) {
  if (!v || !v.kind) return "";
  const r = (x) => rich(x);
  const out = vizInner(v, r);
  return out.replace('<div class="viz ', '<div data-fit="34,20" class="viz ');
}
function vizInner(v, r) {
  switch (v.kind) {
    case "buttons":
      return `<div class="viz viz-buttons">${v.bad ? `<span class="vb bad">${MARK.cross}<b>${r(v.bad)}</b></span>` : ""}${v.good ? `<span class="vb good">${MARK.check}<b>${r(v.good)}</b></span>` : ""}</div>`;
    case "form": {
      const keep = new Set(v.keep || []);
      return `<div class="viz viz-form">${(v.fields || []).map((x) => `<span class="vf${keep.size && !keep.has(x) ? " cut" : ""}"><i>${r(x)}</i></span>`).join("")}</div>`;
    }
    case "phone":
      return `<div class="viz viz-phone"><div class="vp"><div class="vp-in">${[].concat(v.above || []).map((x) => `<span class="vp-row">${r(x)}</span>`).join("")}<span class="vp-fold"><em>${r(v.foldLabel || "the first screen ends here")}</em></span>${v.below ? `<span class="vp-row vp-below">${r(v.below)}</span>` : ""}</div></div></div>`;
    case "chat":
      return `<div class="viz viz-chat">${v.name ? `<span class="vc-name"><i>${esc(String(v.name).trim()[0] || "?")}</i>${r(v.name)}</span>` : ""}${(v.messages || []).map((m) => `<span class="vc ${m.from === "me" ? "me" : "them"}">${r(m.text)}</span>`).join("")}</div>`;
    case "bars": {
      const max = Math.max(...(v.items || []).map((i) => +i.value || 0), 1);
      return `<div class="viz viz-bars">${(v.items || []).map((i, k) => `<div class="vbar${k === (v.items.length - 1) ? " last" : ""}"><span class="vl">${r(i.label)}</span><span class="vt"><i style="width:${Math.max(4, ((+i.value || 0) / max) * 100).toFixed(1)}%"></i></span><b>${r(i.show ?? i.value)}</b></div>`).join("")}</div>`;
    }
    case "search":
      return `<div class="viz viz-search"><span>${MARK.search}<b>${r(v.query)}</b></span></div>`;
    case "grid":
      // results side by side: 2 to 4 pictures (the person's own, or ones they made)
      return `<div class="viz viz-grid n${Math.min(4, (v.images || []).length)}">${(v.images || []).slice(0, 4).map((src, k) => `<figure class="vg">${img(src, "vg-i")}${v.labels?.[k] ? `<figcaption>${r(v.labels[k])}</figcaption>` : ""}</figure>`).join("")}</div>`;
    case "notice":
      return `<div class="viz viz-notice"><span class="vn-dot">${MARK.bell}</span><span><b>${r(v.title)}</b><em>${r(v.text || "")}</em></span></div>`;
    default:
      throw new Error(`Unknown visual "${v.kind}" (buttons, form, phone, chat, bars, search, notice, grid)`);
  }
}

function img(src, cls, alt = "") { return `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}">`; }

/** One slide's content, by type. Text that may be long carries data-fit="max,min" (px). */
function body(s, ctx) {
  const T = (t, max, min, tag = "h2", cls = "title") => (t ? `<${tag} class="${cls}" data-fit="${max},${min}">${rich(t)}</${tag}>` : "");
  const P = (t, max = ctx.size.body, min = ctx.size.bodyMin, cls = "body") => (t ? `<p class="${cls}" data-fit="${max},${min}">${rich(t)}</p>` : "");
  const K = (t) => (t ? `<p class="kicker">${rich(t)}</p>` : "");
  const Z = ctx.size;
  const media = (src, frame) => {
    if (!src) return "";
    const f = frame || ctx.frameFor(src);
    if (f === "phone") return `<figure class="shot phone"><div class="bezel">${img(src, "screen")}</div></figure>`;
    if (f === "browser") return `<figure class="shot browser"><div class="bar"><i></i><i></i><i></i></div>${img(src, "screen")}</figure>`;
    return `<figure class="shot plain">${img(src, "screen")}</figure>`;
  };
  // a still from a video: a play button and a scrub bar say "this moves"
  const vmedia = (src, frame) => media(src, frame);
  switch (s.type) {
    case "hook":
      return `${K(s.kicker)}${T(s.title, Z.hook, Z.hookMin, "h1")}${P(s.sub || s.body, Z.sub, Z.bodyMin, "sub")}${vmedia(s.image, s.frame)}`;
    case "point":
      return `<div class="num">${esc(s.n ?? "")}${s.of ? `<small>/${esc(s.of)}</small>` : ""}</div>${viz(s.visual)}${K(s.kicker)}${T(s.title, Z.title, Z.titleMin)}${P(s.body)}${vmedia(s.image, s.frame)}`;
    case "text":
      return `${viz(s.visual)}${K(s.kicker)}${T(s.title, Z.title, Z.titleMin)}${P(s.body)}${vmedia(s.image, s.frame)}`;
    case "list":
    case "steps": {
      const mark = s.type === "steps" ? "num" : s.mark || "check";
      const items = (s.items || []).map((it, i) => `<li class="m-${mark}"><span class="mk">${mark === "num" ? String(i + 1) : MARK[mark] || MARK.check}</span><span class="tx" data-fit="${Z.item},${Z.itemMin}">${rich(it)}</span></li>`).join("");
      return `${K(s.kicker)}${T(s.title, Z.title, Z.titleMin)}<ul class="items">${items}</ul>`;
    }
    case "stat":
      return `${K(s.kicker)}<div class="big" data-fit="${Z.big},${Z.bigMin}">${rich(s.big)}</div>${T(s.title, Z.title * 0.8, Z.titleMin)}${P(s.body)}${s.source ? `<p class="source">${rich(s.source)}</p>` : ""}`;
    case "compare": {
      const col = (c, kind) => (c ? `<div class="col ${kind}"><p class="label">${MARK[kind === "bad" ? "cross" : "check"]}<span>${rich(c.label || (kind === "bad" ? "Instead of" : "Do this"))}</span></p><ul>${(c.items || []).map((x) => `<li data-fit="${Z.item},${Z.itemMin}">${rich(x)}</li>`).join("")}</ul></div>` : "");
      return `${K(s.kicker)}${T(s.title, Z.title, Z.titleMin)}<div class="cols">${col(s.left, "bad")}${col(s.right, "good")}</div>`;
    }
    case "quote": {
      const stars = s.stars ? `<p class="stars">${MARK.star.repeat(Math.max(1, Math.min(5, +s.stars)))}</p>` : "";
      const av = s.image ? img(s.image, "qav") : `<span class="qav ini">${esc(plain(s.who || "?").trim()[0] || "?")}</span>`;
      return `${K(s.kicker)}${stars}<blockquote class="quote" data-fit="${Z.quote},${Z.quoteMin}">${rich(s.quote)}</blockquote><p class="who">${av}<span><b>${rich(s.who)}</b>${s.role ? `<em>${rich(s.role)}</em>` : ""}</span></p>`;
    }
    case "shot":
      return `${K(s.kicker)}${T(s.title, Z.title * 0.85, Z.titleMin)}${P(s.body)}${media(s.image, s.frame)}${viz(s.visual)}`;
    case "cta": {
      const act = s.action ? `<div class="action"><span class="aico">${MARK[s.icon || (s.keyword ? "chat" : "arrow")] || MARK.arrow}</span><span class="atx" data-fit="${Z.action},${Z.actionMin}">${rich(s.action)}</span></div>` : "";
      return `${K(s.kicker)}${T(s.title, Z.title, Z.titleMin)}${act}${P(s.body)}${s.sub ? `<p class="also">${rich(s.sub)}</p>` : ""}${viz(s.visual)}`;
    }
    default:
      throw new Error(`Unknown slide type "${s.type}" (use one of: ${TYPES.join(", ")})`);
  }
}

/** Type sizes in px for a 1080-wide slide, per format (the fit step only shrinks). */
function sizes(fmt, look) {
  const tall = fmt.h / fmt.w;
  const k = Math.min(1.12, Math.max(0.9, tall / 1.25));
  const base = {
    hook: 140, hookMin: 90, title: 108, titleMin: 64, sub: 50, body: 50, bodyMin: 42,
    item: 50, itemMin: 40, big: 300, bigMin: 150, quote: 72, quoteMin: 44, action: 64, actionMin: 44,
  };
  // Looks with a lighter voice set smaller, calmer titles.
  const scale = { bold: 1.06, note: 0.76, editorial: 1.06, studio: 0.94, scrapbook: 0.98, midnight: 0.96, pop: 1.3 }[look] || 1;
  const out = {};
  // the look's voice scales the headlines only; reading sizes stay put (>= 44 px body, Apple's 17 pt)
  for (const [key, v] of Object.entries(base)) out[key] = Math.round(v * (/^(hook|title|big|quote)$/.test(key) ? scale * k : 1));
  // pop: list items are stickers in the headline face, the ask a fat button
  if (look === "pop") Object.assign(out, { item: 64, itemMin: 44, action: 72, actionMin: 50 });
  for (const key of Object.keys(base)) if (!/Min$/.test(key) && out[key + "Min"] > out[key]) out[key] = out[key + "Min"];
  return out;
}

/** Slides whose ground is dark or the brand colour take the light version of the art. */
function darkSlide(look, s, first, last, c) {
  if (s.tone === "brand" || s.tone === "ink") return true;
  if (look === "note") return !!c.dark;
  if (look === "midnight" || look === "scrapbook") return false;
  if (look === "pop") return s.ground !== "paper" && s.ground !== "brand-light";
  return first || last;
}

/**
 * POP: every slide on its own colour (the brand, ink, a second colour, paper),
 * big flat shapes in the others, and discs that sit on the seam so the deck
 * joins up as it's swiped. Few words: the shapes and the pictures do the work.
 */
function popPlan(S, pal, brand, fmt) {
  const W = fmt.w, H = fmt.h, N = S.length;
  const ink = brand.ink || "#121212";
  const second = brand.second || pal.second;
  const paper = brand.paper || "#F3F0E8";
  const G = { brand: pal.brand, ink, second, paper };
  const cycle = ["ink", "second", "paper", "brand"];
  let k = 0;
  S.forEach((s, i) => {
    if (s.tone && G[s.tone]) { s.ground = s.tone; return; }
    if (s.bg) { s.ground = "ink"; return; } // a photo slide: its headline sits on ink bars
    if (i === 0 || i === N - 1) { s.ground = "brand"; return; }
    let g = cycle[k++ % cycle.length];
    if (g === S[i - 1].ground || (i === N - 2 && g === "brand")) g = cycle[k++ % cycle.length];
    if (g === S[i - 1].ground) g = cycle[k++ % cycle.length];
    s.ground = g;
  });
  const masks = ["round", "round", "arch", "tilt", "circle"];
  const tallF = H / W > 1.6; // 9:16: the app's caption covers the bottom, the swipe cue sits above it
  // shape colours: the two grounds that stand out most on this one
  const others = (g) => ["brand", "ink", "second", "paper"].filter((x) => x !== g)
    .sort((a, b) => contrast(G[b], G[g]) - contrast(G[a], G[g]));
  const svg = (inner) => `<svg class="shapes" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
  const burst = (cx, cy, r, n, fill, rot = 0) => brand.calm || S.calm
    ? `<circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="none" stroke="${fill}" stroke-width="${r * 0.22}"/>`
    : spiky(cx, cy, r, n, fill, rot);
  const spiky = (cx, cy, r, n, fill, rot = 0) => {
    const pts = [];
    for (let j = 0; j < n * 2; j++) { const a = (Math.PI * j) / n + rot, rr = j % 2 ? r * 0.72 : r; pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`); }
    return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
  };
  // the seams: a disc centred on the edge between two slides, in a colour that's on neither
  const seam = [];
  for (let i = 0; i < N - 1; i++) {
    const flat = (x) => !x.bg && !x.image && !x.art && x.visual?.kind !== "grid";
    if (i % 2 || !flat(S[i]) || !flat(S[i + 1])) { seam.push(null); continue; }
    const c = ["brand", "second", "ink", "paper"].find((x) => x !== S[i].ground && x !== S[i + 1].ground);
    seam.push({ y: H * (i % 4 === 0 ? 0.82 : 0.76), r: W * 0.17, fill: G[c] });
  }
  S.forEach((s, i) => {
    const [a, b] = others(s.ground);
    const A = G[a], B = G[b];
    s.mask = s.mask || masks[i % masks.length];
    s.popVars = `--pop2:${second};--g:${G[s.ground]};--on:${inkOn(G[s.ground])};--s1:${A};--on-s1:${inkOn(A)};--s2:${B};--on-s2:${inkOn(B)};`;
    let inner = "";
    const v = i % 4;
    if (s.bg || s.image || s.visual?.kind === "grid") inner = "";
    else if (i === 0) inner = tallF ? `<circle cx="${W * 0.3}" cy="${H * 0.78}" r="${W * 0.36}" fill="${A}"/>` + burst(W * 0.8, H * 0.9, W * 0.1, 12, B, 0.2)
      : `<circle cx="${W * 0.84}" cy="${H * 0.86}" r="${W * 0.4}" fill="${A}"/>` + burst(W * 0.2, H * 0.86, W * 0.11, 12, B, 0.2);
    else if (i === N - 1) inner = `<circle cx="${W * 0.5}" cy="${H * 1.1}" r="${W * 0.52}" fill="${A}"/>` + burst(W * 0.84, H * (tallF ? 0.9 : 0.74), W * 0.09, 10, B);
    else if (v === 1) inner = `<path d="M${W * 0.12} ${H} V${H * 0.6 + W * 0.38} a${W * 0.38} ${W * 0.38} 0 0 1 ${W * 0.76} 0 V${H} Z" fill="${A}"/>`;
    else if (v === 2) inner = `<rect x="${-W * 0.1}" y="${H * 0.66}" width="${W * 0.8}" height="${H * 0.16}" rx="${H * 0.08}" fill="${A}" transform="rotate(-12 ${W * 0.3} ${H * 0.74})"/>` + `<circle cx="${W * 0.8}" cy="${H * 0.86}" r="${W * 0.1}" fill="${B}"/>`;
    else if (v === 3) inner = `<circle cx="0" cy="${H}" r="${W * 0.5}" fill="${A}"/>` + burst(W * 0.78, H * (tallF ? 0.9 : 0.76), W * 0.13, 14, B, 0.1);
    else inner = `<rect x="${W * 0.56}" y="${H * 0.62}" width="${W * 0.6}" height="${W * 0.6}" rx="${W * 0.3}" fill="${A}"/>` + `<circle cx="${W * 0.14}" cy="${H * 0.9}" r="${W * 0.07}" fill="${B}"/>`;
    // the seam discs, half on each side
    const L = seam[i - 1], R = seam[i];
    if (L && !s.bg) inner += `<circle cx="0" cy="${L.y}" r="${L.r}" fill="${L.fill}"/>`;
    if (R && !s.bg) inner += `<circle cx="${W}" cy="${R.y}" r="${R.r}" fill="${R.fill}"/>`;
    s.shapes = svg(inner);
  });
}

export function compose(c, { format = "portrait", folder, artDir } = {}) {
  const fmt = FORMATS[format];
  if (!fmt) throw new Error(`Unknown format ${format}: ${Object.keys(FORMATS).join(", ")}`);
  const look = c.look || "bold";
  if (!LOOKS.includes(look)) throw new Error(`Unknown look ${look}: ${LOOKS.join(", ")}`);
  const brand = c.brand || {};
  const pal = palette(brand.colour || "#FF5A1F");
  const slides = c.slides || [];
  const N = slides.length;
  const size = sizes(fmt, look);
  // calm: the same hierarchy, a size quieter
  if (look === "pop" && c.calm) for (const k of ["hook", "title"]) size[k] = Math.max(size[k + "Min"], Math.round(size[k] * (k === "hook" ? 0.66 : 0.86)));
  const resolve = (p) => (!p ? "" : /^(https?:|data:|file:)/.test(p) ? p : fileUrl(path.resolve(folder, p)));
  const frameCache = {};
  const ctx = {
    size,
    frameFor: (src) => frameCache[src] || "plain",
  };
  // Number the points in order unless the writer set them.
  let pn = 0;
  const totalPoints = slides.filter((s) => s.type === "point").length;
  const S = slides.map((s) => ({ ...s, n: s.type === "point" ? (s.n ?? String(++pn).padStart(2, "0")) : s.n, of: s.type === "point" && totalPoints > 1 && c.numberOf !== false ? String(totalPoints).padStart(2, "0") : "", image: s.image ? resolve(s.image) : "", visual: s.visual?.kind === "grid" ? { ...s.visual, images: (s.visual.images || []).map(resolve) } : s.visual }));
  for (const s of slides) if (s.image && s.frameAuto) frameCache[resolve(s.image)] = s.frameAuto;

  const art = c.art || {};
  const artSrc = (id, light = false) => {
    if (!id) return "";
    const a = art[id];
    const dir = artDir || path.join(folder, "art");
    const lf = path.join(dir, `${id}-light.png`);
    if (light && fs.existsSync(lf)) return fileUrl(lf);
    const file = path.join(dir, `${id}.png`);
    if (fs.existsSync(file)) return fileUrl(file);
    if (a?.file) return resolve(a.file);
    return "";
  };

  const avatar = brand.avatar ? `<img class="av" src="${esc(resolve(brand.avatar))}" alt="">` : `<span class="av ini">${esc((brand.name || "?").trim()[0] || "?")}</span>`;
  const who = `<span class="who">${avatar}<span class="names"><b>${esc(brand.name || "")}</b>${brand.handle ? `<em>${esc(brand.handle)}</em>` : ""}</span></span>`;

  if (look === "pop") { S.calm = !!c.calm; popPlan(S, pal, brand, fmt); }
  const html = S.map((s, i) => {
    const first = i === 0, last = i === N - 1;
    const cue = first ? `<span class="cue">${esc(s.cue || "Swipe")}${MARK.arrow}</span>` : last ? "" : `<span class="cue mini">${MARK.arrow}</span>`;
    const progress = `<span class="prog"><i style="width:${(((i + 1) / N) * 100).toFixed(2)}%"></i></span>`;
    const a = artSrc(s.art, darkSlide(look, s, first, last, c));
    const artPos = s.artPos || (s.type === "hook" ? "bleed" : s.type === "cta" ? "low" : "corner");
    const artEl = a ? `<img class="art art-${artPos}" src="${a}" alt="">` : "";
    // a still from a video: a small tag says so (no fake play button: tapping a still plays nothing)
    // a small tag on a photo: what made it ("Made with Higgsfield"), or that it's a still from a video
    const vUI = "";
    const bg = s.bg ? `<div class="fullbg${vUI ? " is-video" : ""}"><img src="${artSrc(s.bg) || resolve(s.bg)}" alt="">${vUI}</div>` : "";
    const tone = s.tone || "";
    const popAttr = look === "pop" ? ` g-${s.ground} m-${s.mask}` : "";
    return `<section class="slide t-${s.type}${popAttr}${first ? " first" : ""}${last ? " last" : ""}${a ? " has-art" : ""}${s.image ? " has-shot" : ""}${s.bg ? " has-bg" : ""}${s.visual ? " has-viz" : ""}${tone ? " tone-" + tone : ""}${s.place === "bottom" ? " place-bottom" : ""}" data-i="${i + 1}" style="left:${i * fmt.w}px;${s.popVars || ""}">
  <div class="deco">${s.shapes || ""}</div>${bg}
  <header class="chrome top${c.header ? "" : " bare"}">${c.header ? who : ""}${c.counter ? `<span class="count">${String(i + 1).padStart(2, "0")}<i>/</i>${String(N).padStart(2, "0")}</span>` : ""}</header>
  <div class="main">${look === "pop" && s.bg ? `<div class="pile">${body(s, ctx)}</div>` : body(s, ctx)}</div>
  <footer class="chrome bottom">${progress}${cue}</footer>
  ${artEl}
</section>`;
  }).join("\n");

  const base = fs.readFileSync(path.join(SKILL, "looks", "base.css"), "utf8");
  const lookCss = fs.readFileSync(path.join(SKILL, "looks", `${look}.css`), "utf8");
  const vars = `:root{--W:${fmt.w}px;--H:${fmt.h}px;--pt:${fmt.pad[0]}px;--pr:${fmt.pad[1]}px;--pb:${fmt.pad[2]}px;--pl:${fmt.pad[3]}px;
--brand:${pal.brand};--on-brand:${pal.onBrand};--deep:${pal.deep};--bright:${pal.bright};--tint:${pal.tint};--soft:${pal.soft};--shade:${pal.shade};--second:${pal.second};
--brand-08:${mix(pal.brand, "#FFFFFF", 0.92)};--brand-20:${mix(pal.brand, "#FFFFFF", 0.8)};--ink-on-soft:${inkOn(pal.soft)};
--N:${N};--k:${(fmt.h / 1350).toFixed(3)};}`;

  return `<!doctype html><html><head><meta charset="utf-8"><style>
${fontFaces()}
${vars}
${base}
${lookCss}
${c.css || ""}
</style></head>
<body class="look-${look} f-${format}${c.calm ? " calm" : ""}${c.counter ? " show-count" : ""}${pal.light ? " brand-light" : " brand-dark"}${pal.muddy ? " brand-ink" : ""}${c.dark ? " dark" : ""}">
<div id="strip" style="width:${fmt.w * N}px;height:${fmt.h}px">
${html}
</div>
<script>${FIT_SCRIPT}</script>
</body></html>`;
}

/**
 * In the page: shrink text that doesn't fit (never below its floor), then
 * report every slide: does it fit, the smallest type, words, collisions,
 * contrast. render.mjs reads window.__report().
 */
const FIT_SCRIPT = String.raw`
(function(){
  const px = (el) => parseFloat(getComputedStyle(el).fontSize);
  function overflow(slide){
    const m = slide.querySelector('.main');
    if (m.scrollHeight > m.clientHeight + 1) return 'tall';
    // with the words anchored at the bottom, too much spills out of the top instead
    const mt = m.getBoundingClientRect().top;
    for (const ch of m.children) if (ch.getBoundingClientRect().top < mt - 1) return 'tall';
    // nothing may ride up into the brand line at the top
    const head = slide.querySelector('.chrome.top');
    if (head) { const hb = head.getBoundingClientRect().bottom; for (const ch of m.children) { const r = ch.getBoundingClientRect(); if (r.height && r.top < hb + 6) return 'tall'; } }
    for (const el of m.querySelectorAll('h1,h2,.big,.atx')) if (el.scrollWidth > el.clientWidth + 2) return 'wide';
    // words set inline (an accent kept on one line, a headline on bars): every line inside the frame
    { const mr = m.getBoundingClientRect(); for (const el of m.querySelectorAll('.hl, .pile .title')) for (const r of el.getClientRects()) if (r.width && r.right > mr.right + 2) return 'wide'; }
    for (const el of m.querySelectorAll('*')) {
      if (el.matches('.vb,.vc,.viz-search span,.viz-notice')) { const er = el.getBoundingClientRect(), mr = m.getBoundingClientRect(); if (er.right > mr.right + 1) return 'wide'; }
      if (el.closest('.viz')) {
        // the phone and the form clip on purpose; a button, a message or a search box must show all its words
        if (el.closest('.viz-buttons,.viz-chat,.viz-search,.viz-notice') && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) {
          if (el.scrollWidth > el.clientWidth + 2) return 'wide';
          const er = el.getBoundingClientRect(), mr = m.getBoundingClientRect();
          if (er.right > mr.right + 2 || er.left < mr.left - 2) return 'wide';
        }
        continue;
      }
      if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible' ) return 'wide';
    }
    const box = slide.getBoundingClientRect();
    for (const el of m.querySelectorAll('h1,h2,p,li,blockquote,.big,.atx,.tx')) {
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > box.right - 8 || r.left < box.left + 8)) return 'wide';
    }
    return '';
  }
  function fit(slide){
    const els = [...slide.querySelectorAll('[data-fit]')];
    els.forEach(el => { const [mx] = el.dataset.fit.split(',').map(Number); el.style.fontSize = mx + 'px'; });
    // Long single words: a headline must never break inside a word.
    for (let step = 0; step < 60 && overflow(slide); step++) {
      let moved = false;
      for (const el of els) {
        const [, mn] = el.dataset.fit.split(',').map(Number);
        const now = px(el);
        if (now > mn) { el.style.fontSize = Math.max(mn, now * 0.965) + 'px'; moved = true; }
      }
      if (!moved) break;
    }
    // A headline whose words don't fit on a line at all.
    for (const el of slide.querySelectorAll('h1,h2,.big')) {
      const words = el.textContent.split(/\s+/);
      const r = document.createRange(); r.selectNodeContents(el);
      if (el.scrollWidth > el.clientWidth + 2) el.dataset.wordTooWide = '1';
    }
    return overflow(slide);
  }
  function lum(c){ const m = c.match(/[\d.]+/g); if(!m) return null; const [r,g,b,a=1] = m.map(Number); if (a < 0.5) return null; const L = (v)=>{v/=255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4)}; return 0.2126*L(r)+0.7152*L(g)+0.0722*L(b); }
  function bgOf(el){ for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage)) return null; const l = lum(cs.backgroundColor); if (l !== null) return l; } return null; }
  const ratio = (a,b) => (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
  const inter = (a,b) => Math.max(0, Math.min(a.right,b.right)-Math.max(a.left,b.left)) * Math.max(0, Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
  // The picture takes the room the words leave: it shrinks (never below 30% of
  // the slide's width) until it clears the text above it.
  function room(slide){
    const art = slide.querySelector('.art'); if (!art || !art.naturalWidth) return;
    const sel = '.main h1,.main h2,.main p,.main li,.main blockquote,.main .big,.main .action,.main .shot,.main .viz,.chrome .cue';
    const texts = [...slide.querySelectorAll(sel)].filter(e => e.offsetParent);
    const W = slide.getBoundingClientRect().width;
    for (let i = 0; i < 40; i++) {
      const a = art.getBoundingClientRect();
      const m = a.width * 0.08; // the transparent margin around the object
      const box = { left: a.left + m, right: a.right - m, top: a.top + m, bottom: a.bottom - m };
      let hit = false;
      for (const el of texts) { const r = document.createRange(); r.selectNodeContents(el); for (const q of (el.matches('.action,.shot,.viz,.cue') ? [el.getBoundingClientRect()] : r.getClientRects())) if (inter(box, q) > 0) hit = true; }
      if (!hit) return;
      // At the smallest size it still touches the words: leave it out on this slide
      // (words over a picture read worse than no picture); the report says so.
      if (art.offsetWidth <= W * (document.body.classList.contains('f-story') ? 0.2 : 0.3)) { art.dataset.dropped = '1'; art.style.display = 'none'; return; }
      art.style.width = (art.offsetWidth * 0.94) + 'px';
    }
  }
  window.__fit = function(){
    return [...document.querySelectorAll('.slide')].map(s => { const r = fit(s); room(s); return r; });
  };
  window.__report = function(){
    return [...document.querySelectorAll('.slide')].map((slide, i) => {
      const box = slide.getBoundingClientRect();
      const texts = [...slide.querySelectorAll('.main h1,.main h2,.main p,.main li,.main blockquote,.main .big,.main .atx, .main .tx')].filter(el => el.offsetParent && [...el.childNodes].some(n => (n.nodeType === 3 && n.textContent.trim()) || (n.nodeType === 1 && n.tagName === 'EM')));
      const cue = slide.querySelector('.chrome .cue');
      let minPx = 999, minEl = '', lowContrast = [];
      for (const el of texts) {
        const f = px(el); if (f < minPx) { minPx = f; minEl = el.className || el.tagName; }
        const fg = lum(getComputedStyle(el).color), bg = bgOf(el);
        if (fg !== null && bg !== null) { const r = ratio(fg,bg); const need = f >= 48 ? 3 : 4.5; if (r < need) lowContrast.push((el.className||el.tagName) + ' ' + r.toFixed(2) + ':1'); }
      }
      const main = slide.querySelector('.main');
      const words = (main.innerText || '').trim().split(/\s+/).filter(Boolean).length;
      // The art must not sit on the words of its own slide.
      // No picture may sit on the words (its own slide's, or the next one's when it crosses the seam).
      let artHits = 0;
      for (const art of document.querySelectorAll('.art')) {
        if (!art.naturalWidth || getComputedStyle(art).display === 'none') continue;
        const a = art.getBoundingClientRect(), own = art.closest('.slide').getBoundingClientRect();
        // slides clip their pictures: only the part inside its own slide counts
        const shrink = { left: Math.max(own.left, a.left + a.width*0.1), right: Math.min(own.right, a.right - a.width*0.1), top: Math.max(own.top, a.top + a.height*0.1), bottom: Math.min(own.bottom, a.bottom - a.height*0.1) };
        if (shrink.right <= shrink.left) continue;
        for (const el of texts) { const r = el.getBoundingClientRect(); const range = document.createRange(); range.selectNodeContents(el); for (const rr of range.getClientRects()) artHits += inter(shrink, rr); }
        if (cue && art.closest('.slide') === slide) artHits += inter(shrink, cue.getBoundingClientRect());
      }
      const imgs = [...slide.querySelectorAll('img')].filter(im => !im.complete || !im.naturalWidth).map(im => im.src.split('/').pop());
      const headline = slide.querySelector('.main h1, .main h2, .main .big');
      return { slide: i+1, type: (slide.className.match(/t-(\w+)/)||[])[1], overflow: overflow(slide), minPx: Math.round(minPx), minEl, words,
        headlinePx: headline ? Math.round(px(headline)) : 0, lowContrast, artOverlapPx: Math.round(artHits), artDropped: !!slide.querySelector('.art[data-dropped]'), brokenImages: imgs,
        wordTooWide: !!slide.querySelector('[data-word-too-wide]') };
    });
  };
})();
`;
