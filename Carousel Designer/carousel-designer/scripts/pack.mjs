#!/usr/bin/env node
/**
 * Carousel Designer · everything needed to post it, next to the slides.
 *
 *   node pack.mjs <folder>
 *
 * Writes: caption.txt, alt text.txt, dm.txt (the keyword's two DMs),
 * x thread.txt (X has no carousels: one slide per post), and HOW TO POST.md.
 */
import fs from "node:fs";
import path from "node:path";
import { flags, readJSON } from "./lib/util.mjs";
import { plain } from "./lib/compose.mjs";

const f = flags();
const folder = path.resolve(f._[0] || ".");
const c = readJSON(path.join(folder, "carousel.json"));
const S = c.slides || [];
const N = S.length;
const w = (name, text) => { fs.writeFileSync(path.join(folder, name), text.trim() + "\n"); console.error(`  ok ${name}`); };
const formats = ["portrait", "tall", "story", "square"].filter((d) => fs.existsSync(path.join(folder, d, "01.png")));
const pdf = fs.readdirSync(folder).find((x) => x.endsWith(".pdf"));
const platforms = (c.platforms || ["instagram"]).map((p) => String(p).toLowerCase());

w("caption.txt", c.caption || "");
w("alt text.txt", (c.alt || []).map((a, i) => `Slide ${i + 1}: ${a}`).join("\n\n"));
if (c.dm) w("dm.txt", `When someone comments ${c.keyword || ""}, reply in DMs with these two messages (ManyChat, or by hand):\n\n1) ${c.dm.first}\n\n2) ${c.dm.second}${c.dm.button ? `\n   Button: ${c.dm.button}` : ""}${c.dm.link ? `\n   Link: ${c.dm.link}` : ""}`);

const slideWords = (s) => [s.kicker, s.title, s.big, s.sub, s.body, s.quote && `"${s.quote}" (${s.who})`, ...(s.items || []).map((x, i) => (s.type === "steps" ? `${i + 1}. ${x}` : `• ${x}`)), s.left && `${s.left.label || "Instead of"}: ${s.left.items.join("; ")}`, s.right && `${s.right.label || "Do this"}: ${s.right.items.join("; ")}`, s.action].filter(Boolean).map(plain).join("\n");
if (platforms.some((p) => /^x$|twitter/.test(p)) || f.x) {
  w("x thread.txt", S.map((s, i) => `${i + 1}/${N}  [attach ${formats.includes("square") ? "square" : formats[0]}/${String(i + 1).padStart(2, "0")}.png]\n${slideWords(s)}`).join("\n\n---\n\n"));
}

const lines = [`# How to post: ${c.brand?.name || ""}`, ""];
if (formats.includes("portrait") || formats.includes("tall")) {
  const d = formats.includes("tall") && !formats.includes("portrait") ? "tall" : "portrait";
  lines.push("## Instagram", "", `1. New post → select the ${N} images in \`${d}/\` in order (01 to ${String(N).padStart(2, "0")}).`, "2. Paste `caption.txt`. Add each slide's alt text from `alt text.txt` (Advanced settings → Accessibility → Write alt text).", "3. Add music if you like: carousels can carry a song.", c.keyword ? `4. Turn on the comment keyword **${c.keyword}** in ManyChat (or reply by hand) with the two messages in \`dm.txt\`. Reply to the first comments within the hour.` : "4. Reply to the first comments within the hour.", "");
}
if (pdf || platforms.some((p) => /linkedin/.test(p))) {
  const liText = c.linkedin?.text || (c.caption || "").replace(/(^|\s)#[\p{L}\p{N}_]+/gu, "").replace(/\n{3,}/g, "\n\n").trim();
  if (c.linkedin) w("linkedin.txt", `Document title (shown on the PDF):\n${c.linkedin.title || ""}\n\nPost text:\n${liText}\n\nFirst comment (post it right after publishing):\n${c.linkedin.comment || ""}`);
  lines.push("## LinkedIn", "", `1. Start a post → Add a document → upload \`${pdf || "the PDF"}\`. Title: the one in \`linkedin.txt\`.`, "2. Paste the post text from `linkedin.txt` (no link in the body). Right after publishing, post the first comment from `linkedin.txt`: it has the link.", c.linkedin?.action ? `3. The LinkedIn version asks for "${c.linkedin.action}", not the keyword: if someone comments ${c.keyword || "asking"} anyway, reply with the link from the first comment.` : c.keyword ? `3. LinkedIn has no automatic DMs: when someone comments ${c.keyword}, reply by hand with the messages in \`dm.txt\`, or point them to the first comment.` : "", "");
}
if (formats.includes("story")) lines.push("## TikTok (photo mode)", "", `1. + → Upload → Photos → select \`story/01.png\`…\`${String(N).padStart(2, "0")}.png\` in order.`, "2. Paste the caption, pick a sound, add alt text per photo.", c.keyword ? `3. TikTok sends no automatic DMs: reply to each ${c.keyword} comment by hand with the messages in \`dm.txt\`, or add "link in bio" to the caption.` : "", "");
if (fs.existsSync(path.join(folder, "x thread.txt"))) lines.push("## X", "", "X has no carousel: post `x thread.txt` as a thread, one slide per post.", "");
lines.push("## Then", "", "- Post when your audience is online (Instagram: Insights → Most active times).", c.goal === "sales" || c.goal === "leads" ? `- After 48 hours, count what the ask brought: ${c.keyword ? `comments with ${c.keyword}, DMs sent, ` : ""}clicks and sales. Then sends per reach: that's what carried it to new people.` : "- After 48 hours, look at sends and saves per reach, not likes. A carousel that gets sent is the one to make again.");
w("HOW TO POST.md", lines.join("\n"));
