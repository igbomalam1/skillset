#!/usr/bin/env node
// Installs Motion Designer into your personal skills folder (Claude Code, Codex, or both: whichever you
// have) and checks it by making a short test video. Same steps on macOS, Windows and Linux.
//
//   node install.mjs             every tool found on this computer
//   node install.mjs --claude    only Claude Code (~/.claude/skills)
//   node install.mjs --codex     only Codex (~/.agents/skills, where Codex reads skills)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, "motion-designer");
const home = os.homedir();
const TOOLS = {
  claude: { name: "Claude Code", dir: path.join(home, ".claude"), bin: "claude", use: "type /motion-designer, or ask Claude for a video (\"a 20-second launch video for my app\")" },
  codex: { name: "Codex", dir: path.join(home, ".codex"), skills: path.join(home, ".agents", "skills"), bin: "codex", use: "type $motion-designer, or ask Codex for a video" },
};

const major = +process.versions.node.split(".")[0];
if (major < 22) {
  console.error(`Node ${process.versions.node} is too old: the renderer needs Node 22 or newer. Install the LTS from https://nodejs.org and run this again.`);
  process.exit(1);
}
if (!fs.existsSync(path.join(src, "SKILL.md"))) {
  console.error("Run this from the unzipped Motion Designer folder (the one with the motion-designer folder inside).");
  process.exit(1);
}

const onPath = (bin) => spawnSync(process.platform === "win32" ? "where" : "which", [bin], { encoding: "utf8" }).status === 0;
const forced = Object.keys(TOOLS).filter((k) => process.argv.includes(`--${k}`));
let targets = forced.length ? forced : Object.keys(TOOLS).filter((k) => fs.existsSync(TOOLS[k].dir) || onPath(TOOLS[k].bin));
if (!targets.length) targets = ["claude"];
const dest = (k) => path.join(TOOLS[k].skills ?? path.join(TOOLS[k].dir, "skills"), "motion-designer");

for (const k of targets) {
  console.log(`Installing Motion Designer to ${dest(k)}`);
  fs.mkdirSync(path.dirname(dest(k)), { recursive: true });
  fs.rmSync(dest(k), { recursive: true, force: true });
  fs.cpSync(src, dest(k), { recursive: true });
}

console.log("");
const doctor = spawnSync(process.execPath, [path.join(dest(targets[0]), "scripts", "doctor.mjs")], { stdio: "inherit" });
if (doctor.status !== 0) {
  console.error("\nInstalled, but the check did not pass. Fix the lines marked !! above, then run:");
  console.error(`  node "${path.join(dest(targets[0]), "scripts", "doctor.mjs")}"`);
  process.exit(1);
}
console.log("\nMotion Designer is installed.");
for (const k of targets) console.log(`  ${TOOLS[k].name}: ${TOOLS[k].use}.`);
