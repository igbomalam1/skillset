#!/usr/bin/env node
/**
 * Mascot Designer · installer. Copies the skill where Claude Code (and Codex,
 * if you have it) find skills, then sets up its small runtime.
 *
 *   node install.mjs
 *
 * Installs into ~/.claude/skills/mascot-designer (and ~/.agents/skills for
 * Codex when ~/.codex exists). The runtime (sharp and playwright-core, about
 * 40 MB) goes into ~/.mascot-designer. It uses your own Chrome or Edge; only if
 * neither starts does it download a private Chromium. Nothing is installed system-wide.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, "mascot-designer");
if (!fs.existsSync(path.join(src, "SKILL.md"))) { console.error("Can't find the mascot-designer folder next to install.mjs. Unzip the whole download and run this from inside it."); process.exit(1); }
const major = +process.versions.node.split(".")[0];
if (major < 18) { console.error(`Node ${process.versions.node} is too old: install Node 18 or newer from https://nodejs.org and run this again.`); process.exit(1); }

const home = os.homedir();
const targets = [path.join(home, ".claude", "skills", "mascot-designer")];
if (fs.existsSync(path.join(home, ".codex"))) targets.push(path.join(home, ".agents", "skills", "mascot-designer"));

for (const dest of targets) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
  console.log(`  ok   skill installed: ${dest}`);
}

console.log("\nSetting up the runtime (about a minute, once)...\n");
const r = spawnSync(process.execPath, [path.join(targets[0], "scripts", "doctor.mjs"), "--fix"], { stdio: "inherit" });
if (r.status !== 0) { console.log("\nThe skill is installed, but the doctor found something to fix (the !! lines above)."); process.exit(1); }
console.log(`\nDone. In Claude Code, in your app's folder, type:  make a mascot for my app`);
