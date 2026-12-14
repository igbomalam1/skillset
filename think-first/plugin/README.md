# think-first

Claude Code thinks before it builds, and makes you think too.

A lazy prompt doesn't fail anymore. It comes back looking done, built on decisions you never made. think-first sits in Claude Code and works on your prompt as you send it, so the first build is aimed at what you actually want to achieve.

## What it does

Before Claude builds anything real, think-first works out what success needs and tells you in 2 lines exactly what it's going to build. If your prompt is too vague for that, it first asks up to 3 short, specific questions. On small tasks it stays out of the way.

**Clear prompt: no questions, 2 lines, then it builds.**

```
> build the meal planner from @brief.md

◆ think-first · here's what i'll build:

  a 3am meal planner that shows a night nurse her next meal and what to grab in under 5 seconds.
  calm widgets, big numbers, one big "ate it" button. no calories, no streaks, no accounts.

building…
```

**Vague prompt: up to 3 questions, one line each, with options.** Never a second round.

```
> build a landing page for my app

◆ think-first · 3 things missing, quick ones:

  1  what's the app?   one line is enough
  2  who signs up?     [a] freelancers  [b] small agencies  [c] type it
  3  the one action?   [a] join waitlist  [b] book a demo

  reply like: invoice chaser, a, a · or "go" and i'll use my best guess
```

**Small task: nothing.** Fixes, tweaks, renames, questions, refactors.

## Install

From the download: open a terminal in the `think-first` folder (the one with the PDF), type `claude`, then `hi`. It copies this plugin to `~/.claude/think-first-plugin` and installs it.

By hand, on a Mac or Linux, from that folder:

```
mkdir -p ~/.claude/think-first-plugin && cp -R plugin/. ~/.claude/think-first-plugin/ && claude plugin marketplace add ~/.claude/think-first-plugin && claude plugin install think-first@think-first
```

Start a new Claude Code session and it's on. Nothing to configure.

What it installs: one skill, and one tiny hook (a few lines of `sh`). The hook does one thing: once Claude has shown you its 2 lines, it tells Claude to carry on and build in the same turn. The 2 lines end their own reply, so you always see them before anything gets written.

## Two optional modes (off by default)

- **during**: after a build, lists every decision Claude made that you didn't ask for. One line each, the ones it's least sure about marked `?`.
- **after**: before Claude says a build is done, it checks the result against the goal by actually running or opening it, and tells you `✓ passes`, `◐ partly`, `✗ not yet` or `? can't check here`, plus what it didn't check.

Turn them on or off by saying it: `think-first during on`, `think-first after on`, `think-first during off`. That saves one line to `~/.claude/CLAUDE.md` so it sticks. Add "just for now" to switch it for this session only.

## Handy

- Force it on any prompt, even a small one: `/think-first:think-first <your prompt>`
- Skip it once: add "skip think-first" or "just build it" to your prompt
- Two corrections didn't land? It offers to fold what was wrong into the brief and start clean.
- Uninstall: `claude plugin uninstall think-first@think-first`, then `claude plugin marketplace remove think-first`

## The blueprint

think-first is the automatic version of the blueprint, the prompt in the PDF that comes with it: what you want to achieve, how it should feel, the vision, what you don't want, UX, UI, features, the goal, review and subagents.

Made by Tobia Donadon · MIT
