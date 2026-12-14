# Mascot Designer · installer

This folder is the Mascot Designer skill, ready to install. When the person says anything (hi, install, set it up), do this, talking in plain, short lines:

1. Say: "Installing Mascot Designer, about a minute."
2. Run `node install.mjs` in this folder. It copies the skill to `~/.claude/skills/mascot-designer` (and to `~/.agents/skills` if Codex is installed) and sets up its runtime in `~/.mascot-designer`.
   - If Node is missing or older than 18, tell them to install it from https://nodejs.org and come back.
   - If it ends with `!!` lines, tell them the one thing to fix, in their words.
3. When it says Done, tell them it's installed, and say how it will draw, from the "drawing:" line: with their OpenAI account (one-of-a-kind mascots), or, with no account found, from the 20 ready-made mascots (and that `codex login` or an OpenAI API key unlocks their own).
4. Ask: "Which app is the mascot for? Open Claude Code in your app's folder and say \"make a mascot for my app\", or tell me about the app here."
5. When they answer, read `~/.claude/skills/mascot-designer/SKILL.md` and follow it.
