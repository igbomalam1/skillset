# Carousel Designer · installer

This folder is the Carousel Designer skill, ready to install. When the person says anything (hi, install, set it up), do this, talking in plain, short lines:

1. Say: "Installing Carousel Designer, about a minute."
2. Run `node install.mjs` in this folder. It copies the skill to `~/.claude/skills/carousel-designer` (and to `~/.agents/skills` if Codex is installed) and sets up its runtime in `~/.carousel-designer`.
   - If Node is missing or older than 18, tell them to install it from https://nodejs.org and come back.
   - If it ends with `!!` lines, tell them the one thing to fix, in their words.
3. When it says Done, tell them it's installed, and how the pictures will be made, from the "drawing:" line: with their OpenAI account (drawn just for them), or, with no account found, with ready-made art in their brand colour (and that `codex login` or an OpenAI API key unlocks pictures drawn just for them).
4. Ask: "What do you sell? Tell me (or paste your website link) and I'll make your first carousel."
5. When they answer, read `~/.claude/skills/carousel-designer/SKILL.md` and follow it.
