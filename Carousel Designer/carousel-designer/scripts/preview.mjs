#!/usr/bin/env node
/**
 * Carousel Designer · see it in the feed first.
 *
 *   node preview.mjs <folder> [--format portrait] [--fps 30] [--still]
 *
 * Puts the rendered slides in a phone, in a feed post with the caption under
 * it, and films a thumb swiping through them: <folder>/preview.mp4 (vertical,
 * 1080×1920) and <folder>/preview.png (the post as it lands in the feed).
 * No likes or follower numbers are shown: nothing in it is made up.
 */
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { flags, readJSON, HOME, SKILL, fileUrl } from "./lib/util.mjs";
import { launch } from "./lib/browser.mjs";
import { FORMATS } from "./lib/compose.mjs";

const f = flags();
const folder = path.resolve(f._[0] || ".");
const c = readJSON(path.join(folder, "carousel.json"));
const format = f.format || (fs.existsSync(path.join(folder, "portrait")) ? "portrait" : fs.readdirSync(folder).find((d) => FORMATS[d] && fs.existsSync(path.join(folder, d, "01.png"))));
if (!format) { console.error("Render the slides first: node render.mjs <folder>"); process.exit(2); }
const fmt = FORMATS[format];
const N = c.slides.length;
const slides = Array.from({ length: N }, (_, i) => fileUrl(path.join(folder, format, `${String(i + 1).padStart(2, "0")}.png`)));
const fps = +(f.fps || 30);
const HOLD = 2.1, MOVE = 0.5, LEAD = 0.8;
const total = LEAD + N * HOLD + (N - 1) * MOVE + 0.6;
const story = format === "story";
const bare = !!f.bare; // just the screen, for a page that draws its own phone (860×1656)

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
const capFirst = (c.caption || "").split("\n")[0].replace(/#[\p{L}\p{N}_]+/gu, "").trim();
const name = c.brand?.name || "";
const handle = (c.brand?.handle || name).replace(/^@/, "");
const av = c.brand?.avatar ? `<img src="${fileUrl(path.resolve(folder, c.brand.avatar))}">` : esc(name.trim()[0] || "?");
const W = 860, slideH = Math.round((W * fmt.h) / fmt.w);

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url("${fileUrl(path.join(SKILL, "assets", "fonts", "inter.woff2"))}") format("woff2");font-weight:400 800}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,system-ui,sans-serif;background:radial-gradient(80% 60% at 50% 30%, #F7F5F0 0%, #E7E3DA 100%);}
.phone{position:absolute;left:50%;top:${story ? 90 : 110}px;transform:translateX(-50%);width:${W + 44}px;height:${story ? 1740 : 1700}px;border-radius:118px;background:#0D0D0F;padding:22px;box-shadow:0 60px 120px -40px rgba(30,25,15,.45), inset 0 0 0 3px #2A2A2E;}
.screen{position:relative;width:100%;height:100%;border-radius:98px;overflow:hidden;background:#fff;}
.status{height:110px;display:flex;align-items:flex-end;justify-content:space-between;padding:0 70px 18px;font:600 34px/1 Inter;color:#000}
.island{position:absolute;top:26px;left:50%;transform:translateX(-50%);width:250px;height:72px;border-radius:40px;background:#000}
.bars{display:flex;gap:10px;align-items:center}.bars i{display:block;width:44px;height:22px;border:3px solid #000;border-radius:7px;position:relative}.bars i::after{content:"";position:absolute;inset:3px;right:8px;background:#000;border-radius:3px}
.top{height:96px;display:flex;align-items:center;padding:0 34px;gap:22px;border-bottom:1px solid #EEE}
.top b{font:800 40px/1 Inter;letter-spacing:-.02em}
.post-h{display:flex;align-items:center;gap:20px;padding:22px 26px}
.av{width:68px;height:68px;border-radius:50%;background:${c.brand?.colour || "#111"};color:#fff;display:grid;place-items:center;font:700 30px/1 Inter;overflow:hidden;box-shadow:0 0 0 4px #fff,0 0 0 7px #DDD}
.av img{width:100%;height:100%;object-fit:cover}
.post-h b{font:700 30px/1 Inter}.post-h span{margin-left:auto;font:700 34px/1 Inter;letter-spacing:4px;color:#222}
.view{position:relative;width:${W}px;height:${slideH}px;overflow:hidden;background:#EEE}
.track{position:absolute;left:0;top:0;height:100%;display:flex;will-change:transform}
.track img{width:${W}px;height:${slideH}px;display:block;flex:none}
.pill{position:absolute;top:24px;right:24px;padding:10px 18px;border-radius:30px;background:rgba(20,20,20,.62);color:#fff;font:600 26px/1 Inter}
.icons{display:flex;align-items:center;gap:34px;padding:22px 30px 10px}
.icons svg{width:52px;height:52px}
.dots{position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:9px}
.dots i{width:12px;height:12px;border-radius:50%;background:#C7C7CC;transition:none}.dots i.on{background:#0A84FF}
.cap{padding:8px 30px;font:400 30px/1.38 Inter;color:#111}.cap b{font-weight:700;margin-right:10px}.cap em{font-style:normal;color:#8E8E93}
.thumb{position:absolute;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle, rgba(255,255,255,.95) 0%, rgba(255,255,255,.55) 45%, rgba(255,255,255,0) 70%);box-shadow:0 0 0 3px rgba(0,0,0,.08);opacity:0;pointer-events:none}
.story .view{width:100%;height:100%;position:absolute;inset:0}
.tt-side{position:absolute;right:22px;bottom:330px;display:flex;flex-direction:column;gap:46px}.tt-side svg{width:72px;height:72px;filter:drop-shadow(0 2px 6px rgba(0,0,0,.35))}
.tt-cap{position:absolute;left:34px;right:150px;bottom:120px;color:#fff;font:400 30px/1.35 Inter;text-shadow:0 1px 6px rgba(0,0,0,.55)}.tt-cap b{font:700 32px/1 Inter;display:block;margin-bottom:12px}
.tt-dots{position:absolute;left:0;right:0;bottom:70px;display:flex;justify-content:center;gap:9px}.tt-dots i{width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.45)}.tt-dots i.on{background:#fff}
${bare ? `body{width:860px;height:1656px;background:#fff}.phone{left:0;top:0;transform:none;padding:0;border-radius:0;box-shadow:none;background:#fff;width:860px;height:1656px}.screen{border-radius:0}.island{display:none}` : ""}
.story .track img{width:${W}px;height:auto}
</style></head><body>
<div class="phone"><div class="screen ${story ? "story" : ""}">
${story ? `<div class="view"><div class="track" id="tr">${slides.map((s) => `<img src="${s}" style="height:100%;width:${W}px;object-fit:cover">`).join("")}</div></div>
<div class="tt-side">${["M12 20.5s-8-4.6-8-10.4A4.5 4.5 0 0 1 12 7.3a4.5 4.5 0 0 1 8 2.8c0 5.8-8 10.4-8 10.4z", "M20.5 11.6a8.4 8.4 0 0 1-12.3 7.4L3.5 20.5l1.6-4.5A8.4 8.4 0 1 1 20.5 11.6z", "M6 3.8h12v17l-6-4.4-6 4.4z", "M21 3.5L10.2 13.8M21 3.5l-6.8 17.2-4-6.9-6.9-4z"].map((d) => `<svg viewBox="0 0 24 24"><path d="${d}" fill="rgba(255,255,255,.95)" stroke="rgba(0,0,0,.25)" stroke-width="1"/></svg>`).join("")}</div>
<div class="tt-cap"><b>@${esc(handle)}</b><p>${esc(capFirst.slice(0, 90))}${capFirst.length > 90 ? "…" : ""}</p></div>
<div class="tt-dots" id="dots">${slides.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>` : `
<div class="status"><span>9:41</span><div class="bars"><i></i></div></div><div class="island"></div>
<div class="top"><b>Feed</b></div>
<div class="post-h"><div class="av">${av}</div><b>${esc(handle)}</b><span>···</span></div>
<div class="view"><div class="track" id="tr">${slides.map((s) => `<img src="${s}">`).join("")}</div><div class="pill" id="pill">1/${N}</div></div>
<div class="icons" style="position:relative">
<svg viewBox="0 0 24 24"><path d="M12 20.5s-8-4.6-8-10.4A4.5 4.5 0 0 1 12 7.3a4.5 4.5 0 0 1 8 2.8c0 5.8-8 10.4-8 10.4z" fill="none" stroke="#111" stroke-width="1.8"/></svg>
<svg viewBox="0 0 24 24"><path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.4L3.5 20.5l1.6-4.5A8.4 8.4 0 1 1 20.5 11.6z" fill="none" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/></svg>
<svg viewBox="0 0 24 24"><path d="M21 3.5L10.2 13.8M21 3.5l-6.8 17.2-4-6.9-6.9-4z" fill="none" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/></svg>
<div class="dots" id="dots">${slides.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>
<svg viewBox="0 0 24 24" style="margin-left:auto"><path d="M6 3.8h12v17l-6-4.4-6 4.4z" fill="none" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/></svg>
</div>
<p class="cap"><b>${esc(handle)}</b>${esc(capFirst.slice(0, 118))}${capFirst.length > 118 ? "…" : ""} <em>more</em></p>`}
</div></div>
<div class="thumb" id="th"></div>
<script>
const N=${N}, HOLD=${HOLD}, MOVE=${MOVE}, LEAD=${LEAD}, W=${W};
const ease=(x)=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
window.at=function(t){
  let pos=0, swipe=-1, u=0; let x=t-LEAD;
  for(let i=0;i<N;i++){ if(x<HOLD){pos=i;break;} x-=HOLD; if(i===N-1){pos=N-1;break;} if(x<MOVE){pos=i;swipe=i;u=x/MOVE;break;} x-=MOVE; }
  const p = swipe>=0 ? swipe+ease(u) : pos;
  document.getElementById('tr').style.transform='translateX('+(-p*W)+'px)';
  const cur=Math.round(p);
  const pill=document.getElementById('pill'); if(pill) pill.textContent=(cur+1)+'/'+N;
  const dots=document.getElementById('dots'); if(dots) [...dots.children].forEach((d,i)=>d.className=i===cur?'on':'');
  const th=document.getElementById('th'), view=document.querySelector('.view').getBoundingClientRect();
  // the thumb: comes in just before the swipe, drags across, lifts off
  const local = swipe>=0 ? u : (x>HOLD-0.35 && pos<N-1 ? (x-HOLD)/0.35 : null);
  if (swipe>=0){ th.style.opacity=String(1-Math.max(0,(u-0.7)/0.3)); th.style.left=(view.left+view.width*0.78-u*view.width*0.55-75)+'px'; th.style.top=(view.top+view.height*0.62-75)+'px'; }
  else if (pos<N-1 && x>HOLD-0.3 && t>LEAD){ const k=(x-(HOLD-0.3))/0.3; th.style.opacity=String(k); th.style.left=(view.left+view.width*0.78-75)+'px'; th.style.top=(view.top+view.height*0.62-75)+'px'; }
  else th.style.opacity='0';
};
window.at(0);
</script></body></html>`;

const build = path.join(folder, "build");
fs.mkdirSync(build, { recursive: true });
const htmlFile = path.join(build, "preview.html");
fs.writeFileSync(htmlFile, html);

function ffmpegBin() {
  for (const cand of [process.env.FFMPEG, "ffmpeg"]) if (cand && spawnSync(cand, ["-version"]).status === 0) return cand;
  const p = path.join(HOME, "node_modules", "ffmpeg-static", process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg");
  return fs.existsSync(p) ? p : null;
}

const browser = await launch();
const page = await browser.newPage({ viewport: bare ? { width: 860, height: 1656 } : { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(fileUrl(htmlFile), { waitUntil: "load" });
await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))); });
await page.evaluate(() => window.at(0));
await page.screenshot({ path: path.join(folder, `${bare ? "preview-screen" : story ? "preview-tiktok" : "preview"}.png`) });
if (f.still) { await browser.close(); console.log(path.join(folder, "preview.png")); process.exit(0); }

const ff = ffmpegBin();
if (!ff) { await browser.close(); console.error("No ffmpeg for the video (run doctor.mjs --fix); preview.png is there."); process.exit(0); }
const out = path.join(folder, `${bare ? "preview-screen" : story ? "preview-tiktok" : "preview"}.mp4`);
const tmp = out + ".part.mp4";
const enc = spawn(ff, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "20", "-movflags", "+faststart", tmp], { stdio: ["pipe", "inherit", "inherit"] });
const frames = Math.round(total * fps);
for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => window.at(t), i / fps);
  const buf = await page.screenshot({ type: "jpeg", quality: 90 });
  if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once("drain", r));
}
enc.stdin.end();
const code = await new Promise((r) => enc.on("close", r));
await browser.close();
if (code === 0) { fs.renameSync(tmp, out); console.log(`${out}  (${total.toFixed(1)} s)`); }
else { console.error("ffmpeg couldn't encode the preview."); process.exit(1); }
