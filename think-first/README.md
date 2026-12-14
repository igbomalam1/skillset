# think-first

Two things, by Tobia Donadon:

- **think-first-blueprint.pdf**: the prompt to fill in before you build anything, why each part works, two filled examples, and how to use it (the 2-correction rule included).
- **plugin/**: the think-first plugin for Claude Code. Before Claude builds anything real, it tells you in 2 lines exactly what it's going to build. Vague prompt: up to 3 short, specific questions first. Small task: it stays out of the way.

## Install the plugin (1 minute)

Open a terminal in this folder, type `claude`, then `hi`. It copies the plugin to `~/.claude/think-first-plugin` and installs it.

Or by hand, on a Mac or Linux, from this folder:

```
mkdir -p ~/.claude/think-first-plugin && cp -R plugin/. ~/.claude/think-first-plugin/ && claude plugin marketplace add ~/.claude/think-first-plugin && claude plugin install think-first@think-first
```

Then start a new Claude Code session. That's it. Details and the two optional modes: `plugin/README.md`.

tobiadonadon.com
