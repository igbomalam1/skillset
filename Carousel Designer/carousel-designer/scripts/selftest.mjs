#!/usr/bin/env node
// Doctor's smoke test: write a small carousel, check it, render it. Exit 0 = fine.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const dir = process.argv[2];
const S = path.dirname(fileURLToPath(import.meta.url));
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "carousel.json"), JSON.stringify({
  brand: { name: "Test", handle: "@test", colour: "#3355FF" },
  brief: { who: "A first-time founder", pain: "No sales yet", value: "Three steps to a first sale", bridge: "-", ask: "Save it", proof: [] }, look: "studio", platforms: ["instagram"], goal: "saves", structure: "howto",
  slides: [
    { type: "hook", kicker: "For new founders", title: "Three steps to your *first* sale" },
    { type: "point", title: "Pick one buyer", body: "Name the one person you sell to, and write for them." },
    { type: "point", title: "Show the result", body: "A screenshot of the outcome beats any adjective." },
    { type: "point", title: "Ask once", body: "One action at the end, with a reward they can picture." },
    { type: "list", title: "Recap", items: ["One buyer", "One result", "One ask"] },
    { type: "cta", title: "Keep this for your launch", action: "Save this", body: "You'll want it the week you launch." },
  ],
  caption: "Three steps to a first sale, in the order that matters.\n\nSave this for launch week.\n#founders #startup",
  alt: ["Hook", "Step 1", "Step 2", "Step 3", "Recap", "Save this"],
}));
for (const s of ["check.mjs", "render.mjs"]) {
  const r = spawnSync(process.execPath, [path.join(S, s), dir], { encoding: "utf8" });
  if (r.status !== 0) { console.log(r.stdout + r.stderr); process.exit(1); }
}
process.exit(fs.existsSync(path.join(dir, "portrait", "06.png")) ? 0 : 1);
