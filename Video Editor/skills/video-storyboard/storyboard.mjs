#!/usr/bin/env node
// Video Editor storyboard: one frame per scene, and a review page the person
// edits before Claude edits the video.
//
//   node storyboard.mjs frames storyboard.json
//   node storyboard.mjs open   storyboard.json [--no-open] [--port 4747]
//
// Zero dependencies. Node 18+. macOS, Windows, Linux. `frames` needs ffmpeg.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import crypto from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const win = process.platform === "win32";

const USAGE = `Video Editor storyboard

  node storyboard.mjs frames <storyboard.json>
      Pulls one JPEG per scene (540 px wide) into frames/ next to the file.

  node storyboard.mjs open <storyboard.json> [--no-open] [--port N]
      Opens the review page. Every edit saves into the file. Exits 0 when the
      person clicks "Approve and edit".`;

function die(msg, code = 1) {
  console.error(msg);
  process.exit(code);
}

function parseArgs(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--no-open") o.noOpen = true;
    else if (a === "--port") o.port = argv[++i];
    else if (a.startsWith("--port=")) o.port = a.slice(7);
    else if (a === "-h" || a === "--help") o.help = true;
    else o._.push(a);
  }
  return o;
}

// ---------- storyboard file ----------

function load(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch {
    die(`Can't read ${file}. Check the path.`);
  }
  let sb;
  try {
    sb = JSON.parse(raw);
  } catch (e) {
    die(`${file} isn't valid JSON: ${e.message}`);
  }
  if (!Array.isArray(sb.scenes) || !sb.scenes.length) die(`${file} has no scenes[]. Write at least one scene.`);
  sb.scenes.forEach((s, i) => {
    if (s.id === undefined || s.id === null || s.id === "") s.id = i + 1;
    if (typeof s.start !== "number" || typeof s.end !== "number" || !(s.end > s.start)) {
      die(`Scene ${s.id}: start and end must be numbers in seconds, with end after start.`);
    }
    for (const k of ["say", "happening", "plan", "why", "note"]) if (typeof s[k] !== "string") s[k] = s[k] == null ? "" : String(s[k]);
  });
  return sb;
}

function save(file, sb) {
  const text = JSON.stringify(sb, null, 2) + "\n";
  const tmp = `${file}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmp, text);
    fs.renameSync(tmp, file);
  } catch {
    try { fs.rmSync(tmp, { force: true }); } catch {}
    fs.writeFileSync(file, text);
  }
}

// ---------- ffmpeg ----------

function findTool(name) {
  const candidates = [name];
  if (!win) candidates.push(`/opt/homebrew/opt/ffmpeg-full/bin/${name}`, `/opt/homebrew/bin/${name}`, `/usr/local/bin/${name}`);
  for (const c of candidates) {
    const r = spawnSync(c, ["-version"], { stdio: "ignore" });
    if (!r.error && r.status === 0) return c;
  }
  return null;
}

function ffmpegMissing() {
  const how =
    process.platform === "darwin"
      ? "brew install ffmpeg-full   (or: brew install ffmpeg)"
      : win
        ? "winget install Gyan.FFmpeg   (then open a new terminal)"
        : "sudo apt install ffmpeg   (or your distro's ffmpeg package)";
  die(`ffmpeg isn't installed, and the storyboard needs it to pull a frame from each scene.\nInstall it with:\n  ${how}\nThen run this again.`);
}

function jpegSize(file) {
  try {
    const b = fs.readFileSync(file);
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      }
      i += 2 + b.readUInt16BE(i + 2);
    }
  } catch {}
  return null;
}

function resolveVideo(sb, dir) {
  if (!sb.video || typeof sb.video !== "string") die(`The storyboard needs a "video" path.`);
  const v = path.resolve(dir, sb.video);
  if (!fs.existsSync(v)) die(`Can't find the video: ${v}`);
  return v;
}

function cmdFrames(file) {
  const dir = path.dirname(file);
  const sb = load(file);
  const video = resolveVideo(sb, dir);
  const ffmpeg = findTool("ffmpeg");
  if (!ffmpeg) ffmpegMissing();

  const ffprobe = findTool("ffprobe");
  if (ffprobe) {
    const r = spawnSync(ffprobe, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], { encoding: "utf8" });
    const d = parseFloat(r.stdout);
    if (d > 0) sb.duration = Math.round(d * 1000) / 1000;
  }

  const outDir = path.join(dir, "frames");
  fs.mkdirSync(outDir, { recursive: true });
  const pad = String(sb.scenes.length).length < 2 ? 2 : String(sb.scenes.length).length;
  let size = null;
  sb.scenes.forEach((s, i) => {
    let t = typeof s.frameAt === "number" ? s.frameAt : (s.start + s.end) / 2;
    if (sb.duration) t = Math.min(t, Math.max(0, sb.duration - 0.05));
    t = Math.max(0, t);
    const rel = `frames/scene-${String(i + 1).padStart(pad, "0")}.jpg`;
    const out = path.join(dir, rel);
    fs.rmSync(out, { force: true });
    const r = spawnSync(
      ffmpeg,
      ["-hide_banner", "-loglevel", "error", "-y", "-ss", t.toFixed(3), "-i", video, "-frames:v", "1", "-vf", "scale=540:-2", "-q:v", "3", out],
      { encoding: "utf8" },
    );
    if (r.status !== 0 || !fs.existsSync(out)) {
      die(`ffmpeg couldn't pull a frame for scene ${s.id} at ${t.toFixed(2)} s:\n${(r.stderr || "").trim()}`);
    }
    s.frame = rel;
    if (!size) size = jpegSize(out);
  });
  if (size) sb.frameSize = size;
  save(file, sb);
  console.log(`${sb.scenes.length} frames in ${outDir}${size ? ` (${size.width}x${size.height})` : ""}`);
  const q = (p) => (/\s/.test(p) ? `"${p}"` : p);
  console.log(`Next: node ${q(fileURLToPath(import.meta.url))} open ${q(path.relative(process.cwd(), file) || file)}`);
}

// ---------- review server ----------

const EDITABLE = ["plan", "why", "note"];

function merge(sb, patch) {
  if (!patch || typeof patch !== "object") return;
  if (typeof patch.direction === "string") sb.direction = patch.direction;
  if (Array.isArray(patch.scenes)) {
    for (const p of patch.scenes) {
      const s = sb.scenes.find((x) => String(x.id) === String(p && p.id));
      if (!s) continue;
      for (const k of EDITABLE) if (typeof p[k] === "string") s[k] = p[k];
    }
  }
}

function changesSince(orig, sb) {
  const out = [];
  if ((orig.direction || "") !== (sb.direction || "")) out.push("direction edited");
  for (const s of sb.scenes) {
    const o = orig.scenes.find((x) => String(x.id) === String(s.id)) || {};
    for (const k of EDITABLE) {
      if ((o[k] || "") === (s[k] || "")) continue;
      out.push(k === "note" ? `scene ${s.id} note: ${s.note.trim()}` : `scene ${s.id} ${k} edited`);
    }
  }
  return out;
}

function readBody(req, limit = 1 << 20) {
  return new Promise((resolve, reject) => {
    let n = 0;
    const chunks = [];
    req.on("data", (c) => {
      n += c.length;
      if (n > limit) { reject(new Error("too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => {
      const s = Buffer.concat(chunks).toString("utf8");
      if (!s) return resolve({});
      try { resolve(JSON.parse(s)); } catch (e) { reject(e); }
    });
    req.on("error", reject);
  });
}

const TYPES = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

function openBrowser(url) {
  let cmd, args;
  if (process.platform === "darwin") [cmd, args] = ["open", [url]];
  else if (win) [cmd, args] = ["cmd", ["/c", "start", '""', url]];
  else [cmd, args] = ["xdg-open", [url]];
  try {
    const c = spawn(cmd, args, { stdio: "ignore", detached: true, windowsVerbatimArguments: win });
    c.on("error", () => console.log("Couldn't open a browser by itself. Open the link above."));
    c.unref();
  } catch {
    console.log("Couldn't open a browser by itself. Open the link above.");
  }
}

function listen(server, port) {
  return new Promise((resolve, reject) => {
    const onErr = (e) => { server.off("listening", onOk); reject(e); };
    const onOk = () => { server.off("error", onErr); resolve(server.address().port); };
    server.once("error", onErr);
    server.once("listening", onOk);
    server.listen(port, "127.0.0.1");
  });
}

async function cmdOpen(file, opts) {
  const dir = path.dirname(file);
  const first = load(file);
  if (first.approved) {
    // A new review round: the page starts editable again.
    first.approved = false;
    delete first.approvedAt;
    delete first.changes;
    save(file, first);
  }
  if (!first.scenes.some((s) => s.frame)) {
    console.log(`No frames yet. Run "node storyboard.mjs frames ${path.basename(file)}" first for the pictures.`);
  }
  const original = JSON.parse(JSON.stringify(first));
  const pagePath = path.join(here, "page.html");
  if (!fs.existsSync(pagePath)) die(`page.html is missing next to storyboard.mjs (${pagePath}). Reinstall the skill.`);
  const token = crypto.randomBytes(16).toString("hex");
  let done = false;

  const send = (res, code, body, type = "application/json; charset=utf-8") => {
    res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
    res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
  };

  const server = http.createServer(async (req, res) => {
    try {
      const host = String(req.headers.host || "").replace(/:\d+$/, "");
      if (!["127.0.0.1", "localhost"].includes(host)) return send(res, 403, { error: "forbidden" });
      const url = new URL(req.url, "http://127.0.0.1");

      if (req.method === "GET" && url.pathname === "/") {
        return send(res, 200, fs.readFileSync(pagePath), "text/html; charset=utf-8");
      }
      if (req.method === "GET" && url.pathname === "/favicon.ico") return send(res, 204, "");

      const authed = url.searchParams.get("t") === token || req.headers["x-storyboard-key"] === token;
      if (!authed) return send(res, 403, { error: "Open the link printed in the terminal; it carries the key." });

      if (url.pathname === "/api/storyboard" && req.method === "GET") {
        return send(res, 200, load(file));
      }
      if (url.pathname === "/api/storyboard" && req.method === "PUT") {
        if (done) return send(res, 409, { error: "already approved" });
        const patch = await readBody(req);
        const sb = load(file);
        merge(sb, patch);
        save(file, sb);
        return send(res, 200, { ok: true, savedAt: new Date().toISOString() });
      }
      if (url.pathname === "/api/approve" && req.method === "POST") {
        const patch = await readBody(req);
        const sb = load(file);
        if (!done) {
          merge(sb, patch);
          sb.approved = true;
          sb.approvedAt = new Date().toISOString();
          sb.changes = changesSince(original, sb);
          save(file, sb);
          done = true;
          res.on("finish", () => {
            console.log(`Approved at ${sb.approvedAt}.`);
            console.log(sb.changes.length ? `The person changed:\n  - ${sb.changes.join("\n  - ")}` : "No changes: the proposal stands as written.");
            console.log(`Read ${file} and edit from it.`);
            server.close();
            setTimeout(() => process.exit(0), 150);
          });
        }
        return send(res, 200, { ok: true, approvedAt: sb.approvedAt });
      }
      if (url.pathname === "/media" && req.method === "GET") {
        const p = url.searchParams.get("p") || "";
        const abs = path.resolve(dir, p);
        const ext = path.extname(abs).toLowerCase();
        if (!(abs.startsWith(path.resolve(dir) + path.sep)) || !TYPES[ext] || !fs.existsSync(abs)) return send(res, 404, { error: "not found" });
        res.writeHead(200, { "Content-Type": TYPES[ext], "Cache-Control": "no-cache" });
        return fs.createReadStream(abs).pipe(res);
      }
      return send(res, 404, { error: "not found" });
    } catch (e) {
      return send(res, 400, { error: String(e && e.message ? e.message : e) });
    }
  });

  let port;
  if (opts.port !== undefined) {
    const want = parseInt(opts.port, 10);
    if (!(want > 0 && want < 65536)) die(`--port needs a number between 1 and 65535.`);
    try { port = await listen(server, want); } catch (e) {
      die(e.code === "EADDRINUSE" ? `Port ${want} is busy. Pick another with --port, or leave it out.` : e.message);
    }
  } else {
    for (let p = 4747; p < 4767 && !port; p++) {
      try { port = await listen(server, p); } catch (e) { if (e.code !== "EADDRINUSE") die(e.message); }
    }
    if (!port) port = await listen(server, 0);
  }

  const link = `http://127.0.0.1:${port}/?t=${token}`;
  console.log(`Storyboard: ${link}`);
  console.log("Waiting for approval in the browser. Every edit saves into the file. (Ctrl+C stops; edits are kept.)");
  if (!opts.noOpen) openBrowser(link);

  const stop = () => {
    console.log("\nStopped before approval. The edits so far are saved in the storyboard.");
    process.exit(130);
  };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

// ---------- main ----------

const args = parseArgs(process.argv.slice(2));
const [cmd, fileArg] = args._;
if (args.help || !cmd) { console.log(USAGE); process.exit(cmd ? 0 : 1); }
if (+process.versions.node.split(".")[0] < 18) die(`Node ${process.versions.node} is too old. Install the LTS from https://nodejs.org.`);
if (!fileArg) die(`Which storyboard? Example: node storyboard.mjs ${cmd} storyboard.json`);
const file = path.resolve(fileArg);

if (cmd === "frames") cmdFrames(file);
else if (cmd === "open") cmdOpen(file, args);
else die(`Unknown command "${cmd}".\n\n${USAGE}`);
