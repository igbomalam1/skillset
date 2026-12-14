#!/usr/bin/env node
// Installs Video Editor: 21 video skills for Claude Code.
//
//   node install.mjs
//
// 1. Copies the 7 Video Editor skills (motion and caption rules, editing,
//    titling, the storyboard) into ~/.claude/skills, and the editing workspace (scripts,
//    presets, fonts) into ~/.video-editor.
// 2. Installs the 14 HyperFrames skills they build on, fresh from HeyGen
//    (open source, Apache-2.0), with HyperFrames' own installer, so they are
//    always the latest version.
// 3. Checks what is there: Node, ffmpeg (and its drawtext filter), and the 21
//    skills.
// Same steps on macOS, Windows and Linux.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const home = os.homedir();
const skillsDir = path.join(home, ".claude", "skills");
const workspace = path.join(home, ".video-editor");
const win = process.platform === "win32";

const OURS = ["captions-overlay", "motion-doctrine", "cut-the-curve", "seam-craft", "video-editing-ffmpeg", "titling-and-typography", "video-storyboard"];
const HYPERFRAMES = [
  "hyperframes",
  "hyperframes-core",
  "hyperframes-cli",
  "hyperframes-registry",
  "hyperframes-animation",
  "hyperframes-keyframes",
  "hyperframes-creative",
  "media-use",
  "embedded-captions",
  "talking-head-recut",
  "product-launch-video",
  "faceless-explainer",
  "general-video",
  "motion-graphics",
];

const ok = (s) => console.log(`  ok  ${s}`);
const bad = (s) => console.log(`  !!  ${s}`);

const major = +process.versions.node.split(".")[0];
if (major < 18) {
  console.error(`Node ${process.versions.node} is too old. Install the LTS from https://nodejs.org and run this again.`);
  process.exit(1);
}
if (!fs.existsSync(path.join(here, "skills", "motion-doctrine", "SKILL.md"))) {
  console.error("Run this from the unzipped Video Editor folder (the one with the skills folder inside).");
  process.exit(1);
}

// 1. Our skills and the workspace.
console.log(`Installing the Video Editor skills to ${skillsDir}`);
fs.mkdirSync(skillsDir, { recursive: true });
for (const k of OURS) {
  fs.rmSync(path.join(skillsDir, k), { recursive: true, force: true });
  fs.cpSync(path.join(here, "skills", k), path.join(skillsDir, k), { recursive: true });
}
console.log(`Installing the editing workspace to ${workspace}`);
fs.rmSync(path.join(workspace, "pipeline"), { recursive: true, force: true });
fs.cpSync(path.join(here, "workspace"), workspace, { recursive: true });
if (!win) {
  for (const f of fs.readdirSync(path.join(workspace, "pipeline", "ffmpeg"))) {
    if (f.endsWith(".sh")) fs.chmodSync(path.join(workspace, "pipeline", "ffmpeg", f), 0o755);
  }
  // A downloaded zip is quarantined on macOS, and quarantined scripts refuse to run.
  if (process.platform === "darwin") {
    spawnSync("xattr", ["-dr", "com.apple.quarantine", workspace], { stdio: "ignore" });
    for (const k of OURS) spawnSync("xattr", ["-dr", "com.apple.quarantine", path.join(skillsDir, k)], { stdio: "ignore" });
  }
}

// 2. HyperFrames, from its own installer.
console.log("\nInstalling the HyperFrames skills from HeyGen (latest version, about a minute)");
const npx = win ? "npx.cmd" : "npx";
const hf = spawnSync(npx, ["-y", "hyperframes@latest", "skills", "update", ...HYPERFRAMES], {
  stdio: "inherit",
  shell: win,
});
if (hf.status !== 0) bad("The HyperFrames installer did not finish. Check your internet connection and run: node install.mjs");

// 3. The check.
console.log("\nChecking");
let missing = 0;
for (const k of [...OURS, ...HYPERFRAMES]) {
  if (!fs.existsSync(path.join(skillsDir, k, "SKILL.md"))) {
    bad(`skill missing: ${k}`);
    missing++;
  }
}
if (!missing) ok(`all ${OURS.length + HYPERFRAMES.length} skills are in ${skillsDir}`);

const ff = spawnSync("ffmpeg", ["-hide_banner", "-filters"], { encoding: "utf8", shell: win });
const ffFull = !win && fs.existsSync("/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg");
if (ff.status !== 0 && !ffFull) {
  bad("ffmpeg is not installed. " + (process.platform === "darwin" ? "Run: brew install ffmpeg-full" : "Install it from https://ffmpeg.org/download.html"));
} else if (!ffFull && !/ drawtext /.test(ff.stdout || "")) {
  bad(
    "ffmpeg is here, but without the drawtext filter, so the ffmpeg title cards won't work (the HyperFrames videos will)." +
      (process.platform === "darwin" ? " Fix it with: brew install ffmpeg-full" : ""),
  );
} else ok("ffmpeg, with drawtext");

if (missing || hf.status !== 0) {
  console.log("\nVideo Editor is installed, but not completely: fix the lines marked !! and run node install.mjs again.");
  process.exit(1);
}
console.log("\nVideo Editor is installed.");
console.log("  Ask Claude for the video you want, for example: make a 20-second launch video for mysite.com");
