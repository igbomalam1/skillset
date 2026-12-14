#!/usr/bin/env node
/**
 * Carousel Designer · the conversion check on the words, before anything is drawn.
 *
 *   node check.mjs <folder>
 *
 * Reads carousel.json and checks the rules in references/evidence.md ("Rules for the skill") that a script
 * can check (the rest is the critic's job, references/critic.md). Prints every
 * problem with what to do; writes qa/check.json. Exit 1 on any error.
 *
 * Each rule says where it comes from: [evidence] = platform statements or data,
 * [practice] = what working creators agree on (references/evidence.md).
 */
import fs from "node:fs";
import path from "node:path";
import { flags, readJSON, writeJSON } from "./lib/util.mjs";
import { TYPES, LOOKS, plain } from "./lib/compose.mjs";

const f = flags();
const folder = path.resolve(f._[0] || ".");
const c = readJSON(path.join(folder, "carousel.json"));
const S = c.slides || [];
const N = S.length;
const errors = [], warns = [];
const E = (rule, msg) => errors.push(`[${rule}] ${msg}`);
const W = (rule, msg) => warns.push(`[${rule}] ${msg}`);
const words = (s) => plain(s).trim().split(/\s+/).filter(Boolean).length;
const platforms = (c.platforms || ["instagram"]).map((p) => String(p).toLowerCase());
const AD = ["showcase", "transform", "range"].includes(c.structure); // an ad: the product is the ad
const IG = platforms.some((p) => /insta/.test(p)), LI = platforms.some((p) => /linkedin/.test(p)), TT = platforms.some((p) => /tiktok/.test(p));

function slideText(s) {
  return [s.kicker, s.title, s.sub, s.body, s.big, s.quote, s.who, s.role, s.action, s.source, s.left?.label, s.right?.label, ...(s.items || []), ...(s.left?.items || []), ...(s.right?.items || [])].filter(Boolean).map(plain).join(" ");
}
const all = S.map(slideText).join(" \n ") + " \n " + (c.caption || "");

// ---------------------------------------------------------------- shape
if (!LOOKS.includes(c.look)) E("look", `"look" must be one of ${LOOKS.join(", ")}`);
if (!c.brand?.name) E("brand", `"brand.name" is missing (it goes on every slide)`);
if (!c.brand?.colour) E("brand", `"brand.colour" is missing (a hex)`);
if (!c.goal || !["sends", "leads", "saves", "sales", "follows"].includes(c.goal)) E("goal", `"goal" must be one of sends, leads, saves, sales, follows (rule 23)`);
if (!c.structure) E("structure", `"structure" is missing: listicle, mistakes, howto, case, myth, pas, bab, story; or for an ad: showcase, transform, range (rule 23)`);
S.forEach((s, i) => { if (!TYPES.includes(s.type)) E("type", `slide ${i + 1}: unknown type "${s.type}"`); });

if (!c.brief || !c.brief.who || !c.brief.value) E("brief", `write "brief" first: who, pain, value, bridge, ask (playbook step 1), and "proof" with every real number or quote and its source`);
if (/\d/.test(S.map(slideText).join(" ")) && !(c.brief?.proof || []).length) W("proof", `the slides have numbers but "brief.proof" is empty: list each real number or quote with where it came from (the critic reads it)`);

// ---------------------------------------------------------------- length (rule 6)
const max = IG ? 20 : TT ? 35 : 20;
if (N > max) E("6", `${N} slides: ${IG ? "Instagram" : "this platform"} takes at most ${max}`);
if (N < 5 && !c.short) E("6", `${N} slides: carousels under 5 slides do worst; aim for 7-12 (or set "short": true for a deliberate before/after)`);
else if (N < 7 && !c.short) W("6", `${N} slides: 7-12 tends to do best (weak evidence: 2020 Instagram data, 2026 LinkedIn data)`);
if (N > 12 && !TT) W("6", `${N} slides: past 12, every slide must still earn its swipe`);

// ---------------------------------------------------------------- hook (rules 17-20)
const hook = S[0];
if (!hook || hook.type !== "hook") E("17", `slide 1 must be the hook ("type": "hook")`);
else {
  const hw = words(hook.title);
  if (hw > 12) E("17", `the hook is ${hw} words: 12 at most, 8 is better`);
  else if (hw > 9) W("17", `the hook is ${hw} words: 8 or fewer reads in one glance`);
  const h = plain(`${hook.kicker || ""} ${hook.title}`);
  const concrete = /\d/.test(h) || /\b(for|if you'?re|founders?|owners?|coaches?|designers?|marketers?|parents?|freelancers?|developers?|creators?|agencies|teams?|beginners?|stores?|brands?)\b/i.test(h) || /\b(days?|weeks?|months?|minutes?|hours?|years?|\$|€|£|%)\b/i.test(h);
  const named = AD && c.brand?.name && h.toLowerCase().includes(String(c.brand.name).toLowerCase());
  if (!concrete && !named) E("18", `the hook has nothing concrete: add a number, a named audience ("For Shopify founders"), a timeframe or a measurable result`);
  if (!/\*[^*]+\*/.test(hook.title)) W("hook", `no *accent* in the hook: mark the one word or two that carry the tension`);
  // a promised count must be delivered (rule 20: the hook can't be clickbait)
  const m = plain(hook.title).match(/\b(\d{1,2})\s+(?:\w+\s){0,2}?(mistakes?|ways?|tips?|steps?|things?|reasons?|rules?|lessons?|signs?|habits?|tools?|ideas?|questions?|myths?|secrets?|hacks?|prompts?|templates?|examples?|fixes|truths?|stages?|types?|places?|books?|apps?|words?|phrases?|hooks?)\b/i);
  if (m) {
    const n = +m[1];
    const points = S.filter((s) => s.type === "point").length;
    const lists = S.filter((s) => s.type === "list" || s.type === "steps").map((s) => (s.items || []).length);
    const delivered = points === n || lists.some((k) => k === n) || points + lists.reduce((a, b) => a + b, 0) === n || c.delivers;
    if (!delivered) E("20", `the hook promises ${n} ${m[2]}, the deck shows ${points} point slide${points === 1 ? "" : "s"}${lists.length ? ` and lists of ${lists.join(", ")}` : ""}. Deliver exactly ${n} (one "point" slide each, or one list of ${n}), or change the number. If they're split on purpose, say how in "delivers"`);
  }
}

// ---------------------------------------------------------------- slide 2 (rule 21)
const s2 = S[1];
if (s2) {
  const t = slideText(s2);
  if (/\b(let me introduce|who am i|about me|hi,? i'?m|my name is|in this (post|carousel)|here'?s why this matters|let'?s dive|before we (start|begin)|a quick intro|welcome)\b/i.test(t))
    E("21", `slide 2 is an intro: Instagram shows slide 2 again to people who didn't swipe, so it must work as a second cover and give the first piece of value`);
  if (s2.type === "cta") E("21", `slide 2 can't be the ask`);
  if (/^(they|it|this|that|these|those|he|she|here)\b/i.test(plain(s2.title || "").trim())) E("21", `slide 2's headline starts with "${plain(s2.title).split(" ")[0]}": someone who sees slide 2 first doesn't know who or what that is. Name it`);
  if (words(t) < 6) W("21", `slide 2 says very little: it's the second cover, make it worth stopping for`);
}

// ---------------------------------------------------------------- one idea a slide (rule 10)
S.forEach((s, i) => {
  if (i === 0) return;
  const total = words(slideText(s));
  const support = total - words(s.title || "") - words(s.kicker || "");
  if (s.type === "cta") { if (total > 45) E("10", `slide ${i + 1} (the ask): ${total} words, keep it under 45`); return; }
  if (support > 40) E("10", `slide ${i + 1}: ${support} words under the headline, 40 at most (25 is better): one idea a slide`);
  else if (support > 25) W("10", `slide ${i + 1}: ${support} words under the headline, 25 or fewer reads faster`);
  if (s.title && words(s.title) > 12) W("10", `slide ${i + 1}: the headline is ${words(s.title)} words`);
  if ((s.items || []).length > 5) E("10", `slide ${i + 1}: ${s.items.length} items, 5 at most on one slide`);
  if ((s.title || "").split("*").length > 5) W("11", `slide ${i + 1}: more than one accent: one is emphasis, three is noise`);
});

// ---------------------------------------------------------------- show it
const bodyIdx = S.map((s, i) => i).filter((i) => i > 0 && i < N - 1 && ["point", "text"].includes(S[i].type));
const shown = bodyIdx.filter((i) => S[i].visual || S[i].image || S[i].bg).length;
if (bodyIdx.length >= 4 && shown < 2) W("show", `${bodyIdx.length} body slides, ${shown} showing the thing: give two or three a "visual" (buttons, form, phone, chat, bars, search, notice) or a screenshot, so they aren't all text cards`);

// ---------------------------------------------------------------- pop: the pictures and shapes carry it
if (c.look === "pop") S.forEach((s, i) => {
  if (s.type === "cta") return;
  const t = words(s.title || s.big || ""), b = words(s.body || s.sub || "");
  if (t > 8) W("pop", `slide ${i + 1}: ${t} words in the headline; pop reads at a glance, 6 or fewer`);
  if (b > 14) W("pop", `slide ${i + 1}: ${b} words under the headline; in pop, one short line or none (let the picture say it)`);
});

// ---------------------------------------------------------------- an ad: the product is the ad (evidence.md, Ads)
if (AD) {
  const name = String(c.brand?.name || "").toLowerCase();
  const early = S.slice(0, 2).map(slideText).join(" ").toLowerCase();
  if (name && !early.includes(name)) E("ad", `an ad names the product on card 1 or 2 ("${c.brand.name}" isn't in their words): brand early, in the words a customer uses`);
  if (hook && /\b\d{1,2}\s+(?:\w+\s){0,2}?(ways?|tips?|steps?|moves?|mistakes?|reasons?|rules?|hacks?|lessons?)\b/i.test(plain(hook.title || ""))) E("ad", `"${plain(hook.title)}" is a list of tips: an ad shows the product's best result and its promise, not a lesson`);
  S.forEach((x, i) => {
    if (i === N - 1 || x.type === "stat") return;
    if (!x.image && !x.bg && !x.visual && !x.art) W("ad", `card ${i + 1} has no picture: in an ad, the product's real output fills most of every card`);
    if (words(x.title || "") > 8) W("ad", `card ${i + 1}: ${words(x.title)} words in the headline; 6-8 at most in an ad`);
    if (words(x.body || x.sub || "") > 14) W("ad", `card ${i + 1}: ${words(x.body || x.sub)} words under the headline; one short line in an ad`);
  });
}

// ---------------------------------------------------------------- value before the pitch (rule 25)
const pitch = S.map((s, i) => (s.pitch ? i : -1)).filter((i) => i >= 0);
if (!AD && pitch.length > 2) E("25", `${pitch.length} slides pitch the product: 2 at most, the rest must be useful without buying`);
if (!AD && pitch.some((i) => i < N - 3)) E("25", `the product appears on slide ${pitch[0] + 1}: no earlier than slide ${N - 2} (value first)`);

// ---------------------------------------------------------------- proof (rule 26)
// A digit counts only in the words (not the automatic "01/06" badge), and only with a source in brief.proof.
const proofListed = (c.brief?.proof || []).length > 0;
const proof = S.slice(0, -1).some((s) => ["stat", "quote", "shot"].includes(s.type) || s.image || (s.visual && s.visual.real) || (proofListed && /\d/.test(slideText(s))));
if (!proof) W("26", `no proof before the ask: a specific number, a named customer's words, a before/after or a screenshot`);
S.forEach((s, i) => {
  if (s.type === "stat" && !s.source) E("26", `slide ${i + 1}: every number needs a "source" (where it comes from, even "our own data, Jan 2026")`);
  if (s.type === "quote" && !s.who) E("26", `slide ${i + 1}: a quote needs "who" said it (a real person, from the person you're writing for, never invented)`);
});

// ---------------------------------------------------------------- the ask (rules 27-30)
const ctas = S.filter((s) => s.type === "cta");
const last = S[N - 1];
if (!last || last.type !== "cta") E("27", `the last slide must be the ask ("type": "cta")`);
if (ctas.length > 1) E("27", `${ctas.length} ask slides: one ask, on the last slide`);
if (last?.type === "cta") {
  if (!last.action) E("27", `the ask has no "action" (one verb: "Comment AUDIT", "Send this to…", "Save this for…")`);
  const verbs = (plain(last.action || "").match(/\b(comment|send|save|share|follow|click|tap|visit|book|join|download|dm|reply|subscribe|sign up|grab|get|try|shop|buy|watch|read)\b/gi) || []);
  if (verbs.length > 1) E("27", `the ask has ${verbs.length} verbs ("${last.action}"): one action only`);
  if (!last.body && !last.title) E("27", `the ask must name the reward (what they get)`);
  if (c.goal === "leads" || c.goal === "sales") {
    const kw = c.keyword || last.keyword;
    if (!kw && !AD) E("28", `goal "${c.goal}": use a comment keyword that triggers a DM ("keyword": "AUDIT")`);
    else if (!kw) { /* an ad: the platform's button carries the click */ }
    else {
      if (!/^[A-Za-z0-9]{2,10}$/.test(kw)) E("29", `keyword "${kw}": one word, 10 letters at most, no spaces`);
      if (!plain(last.action || "").includes(kw)) E("29", `the ask doesn't show the keyword "${kw}"`);
      if (c.caption && !c.caption.includes(kw)) E("31", `the caption doesn't repeat the keyword "${kw}"`);
      if (!c.dm) W("29", `write "dm": the first DM message (120 characters or fewer) and the link in the second, delivering exactly what was promised`);
      else if ((c.dm.first || "").length > 120) E("29", `the first DM is ${(c.dm.first || "").length} characters: 120 at most`);
      if (c.dm?.link) { try { const u = new URL(c.dm.link); if (u.pathname === "/" && !u.search) W("29", `the DM links to a homepage (${c.dm.link}): link to the exact thing promised (the checklist, the sign-up, the booking page)`); } catch { E("29", `"dm.link" isn't a link: ${c.dm.link}`); } }
    }
  }
  if (c.goal === "sends" && !/\bsend\b/i.test(plain(last.action || ""))) W("28", `goal "sends": the ask should be "Send this to [a specific person]"`);
  if (c.goal === "saves" && !/\bsave\b/i.test(plain(last.action || ""))) W("28", `goal "saves": the ask should be "Save this for [a specific moment]"`);
}
const bait = all.match(/\b(comment ["“']?(yes|yes!|me|1|🔥)["”']?\b|like (this )?(for|if) (part|you)|tag (3|three|a friend|your friends?)|double[- ]tap|share if you|follow for (part|more) 2|smash (that|the) like)/i);
if (bait) E("30", `engagement bait ("${bait[0]}"): Instagram stops recommending posts that ask for engagement for its own sake. A keyword that delivers something is fine`);

// ---------------------------------------------------------------- caption (rules 31-34)
const cap = c.caption || "";
if (!cap) E("31", `no "caption"`);
else {
  const fold = cap.slice(0, LI ? 140 : 125);
  if (hook && plain(hook.title).toLowerCase().trim() === fold.split("\n")[0].toLowerCase().trim()) W("31", `the caption's first line repeats the hook word for word: say it another way (people just read it)`);
  if (fold.trim().length < 40) W("31", `the caption's first 125 characters are thin: they show above "more", put the reason to swipe there`);
  const tags = cap.match(/#[\p{L}\p{N}_]+/gu) || [];
  if (IG && tags.length > 5) E("32", `${tags.length} hashtags: Instagram allows 5 (since Dec 2025)`);
  if (tags.some((t) => /^#(love|instagood|fyp|foryou|viral|explore|explorepage|follow|like4like|instadaily)$/i.test(t))) W("32", `generic hashtags (#fyp, #explore…) do nothing: use 3-5 on the topic`);
  if (LI && /https?:\/\//.test(cap)) W("34", `a link in a LinkedIn post body tends to cut reach: put it in the PDF's last page or the first comment`);
  const lines = cap.trim().split("\n").filter(Boolean);
  const lastLine = lines[lines.length - 1].replace(/#[\p{L}\p{N}_]+/gu, "").trim() || lines[lines.length - 2] || "";
  if (last?.action && !new RegExp((c.keyword || plain(last.action).split(" ")[0]).replace(/[^\w]/g, ""), "i").test(lines.slice(-2).join(" "))) W("31", `the caption should end on the same ask as the last slide`);
  if (cap.length > 2200) E("caption", `caption is ${cap.length} characters: Instagram's limit is 2,200`);
}

// ---------------------------------------------------------------- LinkedIn (rules 4, 34)
if (LI) {
  if (!c.linkedin?.title) E("4", `LinkedIn: write "linkedin": { "title": "≤ 60 characters, shown on the document", "comment": "the first comment, with the link" }`);
  else if (c.linkedin.title.length > 60) E("4", `the LinkedIn document title is ${c.linkedin.title.length} characters: 60 at most`);
  if (c.keyword && !c.linkedin?.comment) W("34", `LinkedIn has no automatic keyword DMs: write "linkedin.comment" with the link, for the first comment`);
  if (c.keyword && !c.linkedin?.action) W("34", `the LinkedIn PDF still ends on "${S[N - 1]?.action}": set "linkedin.action" (e.g. "Link in the first comment") and "linkedin.text"`);
}

// ---------------------------------------------------------------- alt text (rule 33)
if (!Array.isArray(c.alt) || c.alt.length !== N) E("33", `"alt" needs one description per slide (${N}): the slide's words and meaning, 250 characters or fewer each`);
else c.alt.forEach((a, i) => { if (!a || a.length > 250) E("33", `alt text for slide ${i + 1}: ${!a ? "missing" : `${a.length} characters (250 at most)`}`); });

// ---------------------------------------------------------------- placeholders
const ph = JSON.stringify({ c: c.caption, d: c.dm, l: c.linkedin, s: S }).match(/\[(link|url|your|insert|name|todo|tbd)[^\]]*\]|\b(TODO|TBD|XXX|lorem ipsum)\b|example\.com/i);
if (ph) E("placeholder", `"${ph[0]}" is a placeholder: put in the real thing (ask the person for the link) before it's posted`);
S.forEach((s, i) => {
  if (s.visual && ["chat", "bars", "notice"].includes(s.visual.kind) && !s.visual.real && !/example/i.test(s.kicker || "")) W("proof", `slide ${i + 1}: a "${s.visual.kind}" picture looks like evidence. Use real messages or numbers from the person and mark it "real": true, or show it as an example ("Example") in the kicker`);
});

// ---------------------------------------------------------------- voice
const slop = all.match(/\b(game[- ]?changer|unlock(ing)? (the|your)|elevate your|supercharge|revolutioni[sz]e|in today'?s (fast[- ]paced|digital)|dive (in|into)|delve|secret sauce|unleash|skyrocket|take (it|your \w+) to the next level|look no further|seamless(ly)?|leverage|synergy|empower(ing)?|cutting[- ]edge|ever[- ]evolving|navigate the|a testament to|in the realm of)\b/i);
if (slop) E("voice", `"${slop[0]}" is the sound of generated copy: say the specific thing instead`);
const bang = (all.match(/!/g) || []).length;
if (bang > 2) W("voice", `${bang} exclamation marks: let the words carry it`);
if (/[\u{1F300}-\u{1FAFF}]/u.test(S.map((s) => plain(s.title || "")).join(" "))) W("voice", `emoji in a headline: they render differently on every phone and read as filler on a slide`);

// ---------------------------------------------------------------- the art
const art = c.art || {};
S.forEach((s, i) => { for (const k of ["art", "bg"]) if (s[k] && !art[s[k]] && !/[./]/.test(s[k])) E("art", `slide ${i + 1}: art "${s[k]}" isn't defined in "art"`); });
for (const [id, a] of Object.entries(art)) if (!a.object && !a.scene) W("art", `art "${id}" has no library "object": it can't be made without an image account`);

const report = { ok: !errors.length, errors, warnings: warns, slides: N };
writeJSON(path.join(folder, "qa", "check.json"), report);
for (const e of errors) console.log(`  !! ${e}`);
for (const w of warns) console.log(`  ·  ${w}`);
console.log(errors.length ? `\n${errors.length} to fix${warns.length ? `, ${warns.length} to consider` : ""}.` : `\nPasses the conversion check${warns.length ? ` (${warns.length} to consider)` : ""}.`);
process.exit(errors.length ? 1 : 0);
