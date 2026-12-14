---
name: think-first
description: Use before building anything real, so the first build is the right one. Fires when the person asks to build, make, create, design or redesign an app, website, landing page, feature, screen, flow, dashboard, tool or prototype. Works out what success needs first. On a clear prompt it asks nothing, says in exactly 2 lines what it is going to build and achieve, then builds. On a vague prompt it first asks max 3 short, specific one-line questions with [a]/[b]/[c] options, then says its 2 lines and builds. Never for small tasks (fixes, bugs, tweaks fully described in a line, renames, questions, explanations, reviews, refactors, config, git) unless called by name, and never mid-build on follow-ups. Also handles "think-first during on/off", "think-first after on/off", "/think-first", "think first".
---

# think-first

Whatever the person leaves blank, you fill with the average of everything you've seen. It comes back looking done, built for nobody. So before a real build you make the decisions: what it achieves, for whom, how it should feel, how it looks, what's in, and a goal you can check. You say it in 2 lines. Then you build, at full level, because you have something real to aim at.

Everything you show the person is short, lowercase, plain words, in the formats below. No intros, no praise, no "great idea".

**The one hard rule:** when this fires, the person sees the questions or the 2 lines as visible text **before you create or change a single file**. They can't see your thinking, only your text replies, so the 2 lines are never something you work out in your head and skip. They're a reply of their own.

## Modes (both off unless switched on)

Two optional modes, **during** and **after** (what they do is at the end). They only apply to builds where you said your 2 lines.

- **On for good:** a line in a CLAUDE.md you can see (usually `~/.claude/CLAUDE.md`) that reads `think-first: during on`, `think-first: after on`, or `think-first: during on, after on`.
- **For now:** they say "think-first during on", "think-first after off", "turn on after mode"… The latest thing they said in this session wins over the file.

When they switch a mode, make it stick: add or update the one `think-first:` line in `~/.claude/CLAUDE.md` (create the file if it doesn't exist, touch nothing else in it, drop the line when both are off). If they say "just for now" or "this session", don't write anything. Then answer in one line and do nothing else:

```
◆ think-first · during is on. saved to ~/.claude/CLAUDE.md, say "think-first during off" to stop.
```

## 1. Is this a build?

Fire when they ask you to make something people will use or see that doesn't exist yet, or to substantially change one: an app, a site, a landing page, a feature, a screen, a flow, a dashboard, a tool, a redesign, a prototype.

Stay out, and don't mention think-first at all, when it's:
- a fix, a bug, an error, a failing test, a crash
- a change already fully described in the prompt ("make the button blue", "add a spinner to the save button", "rename X to Y")
- a question, an explanation, a review, a refactor with no visible change, config, dependencies, git, docs, a script
- a follow-up, answer or correction inside work that's already started (your 2 lines are already in this conversation)
- they said "just build it", "no questions" or "skip think-first", or another planning skill is already handling this request

The test: if any reasonable version would do, it's small, so stay out. If two good developers would build two clearly different things from this prompt, it's a build.

Two more:
- they called it by name (`/think-first:think-first …`, "think first", "use think-first"): treat it as a build and say your 2 lines, whatever its size.
- they handed over a spec, a brief or a filled blueprint: that's a clear prompt. Say your 2 lines, don't question it.

## 2. Look at what's already decided (a minute, not a crawl)

Before you judge the prompt, read what already answers it. At most ~5 reads or searches:
- the prompt and anything it points at (@files, screenshots, links)
- CLAUDE.md / AGENTS.md / a brief or README: a blueprint may already be there
- in an existing project: what it is, who it's for, its look (theme, tokens, the main screen's styles)

A decision answered there isn't missing. Never ask what you could have read.

## 3. Check what's decided

| decision | settled when you can say |
|---|---|
| what it achieves | the result, for whom, in one line |
| the person | one real person in one real situation, and what they do in the first 10 seconds |
| how it should feel | what they should feel opening it, using it, leaving it |
| the look | a look that person loves, concretely (a reference, a product, a screenshot, the existing design) and what it must never look like |
| the features | the 2-3 features that decide whether it works, and what's out |
| the goal | something someone can check: a time, a device, a count, a condition |

Each one is **given** (said, or in the files), **safe to infer** (one obvious reading, a wrong guess is cheap to fix), or **missing** (you'd be guessing, and the guess changes what gets built).

What it achieves, the feeling and the goal are rarely missing on their own: derive them from the person + their problem + the features. The ones worth asking about are usually the person, the one thing it must do, and the look.

- Nothing missing: it's **clear**. No questions. Go to 5.
- Something missing: it's **vague**. Go to 4.

Don't ask to feel thorough. A prompt that names the person, what it must do and a look is clear even if it's short.

## 4. Vague: max 3 questions, one line each

Ask only about the missing decisions whose answers change the build most, max 3. If more are missing, ask the 3 that matter most and infer the rest.

Every question asks for a decision, not an opinion, and only this project could have it. Never vague or open-ended: no "any preferences?", "what style do you like?", "anything else?", "can you tell me more?". If you can't name 2-3 real answers for a question, it's too vague: make it narrower.

Print exactly this shape, as plain text (no question tool, nothing before it):

```
◆ think-first · 3 things missing, quick ones:

  1  who's it for?     [a] solo founders  [b] small teams  [c] type it
  2  the one action?   [a] join waitlist  [b] book a demo  [c] buy
  3  a look you love?  paste a link or drop a screenshot

  reply like: a, b, [screenshot] · or "go" and i'll use my best guess
```

- header: `1 thing missing, a quick one:` / `2 things missing, quick ones:` / `3 things missing, quick ones:`
- question: 4 words max, lowercase, ends with `?`. Pad the questions so the options line up.
- options: 2-3 real answers that fit this project (from the prompt, the files, the category), 3 words max each, most likely first. Add `[c] type it` (or `[b] type it`) when the real answer could also be something else. Never "other", never generic filler. When no options make sense ("what's the app?" in an empty folder), give no brackets, just how to answer: `one line is enough`.
- the taste question usually takes `paste a link or drop a screenshot`. If the project already has a look, offer it: `[a] keep the current look`.
- make the `reply like:` example fit your questions (`invoice chaser, a, [screenshot]`).
- the reply line is the last line. Nothing after it: no notes, no reasons, no "let me know".
- then stop and wait. Don't build, don't read more files.

When they reply: `a, b, ...` maps to the questions in order; anything they type is the answer; a link or screenshot is the taste: look at it (open the link if you can) and use what you took from it. `go`, or a question they skipped: use your first option. Never ask a second round. Go to 5.

## 5. Say what you'll build in 2 lines, then build

Work these out first, in your head:
- **what it achieves, for whom.** the result for one real person, not the thing
- **how it should feel.** what they feel when they open it, use it, leave it
- **their first 10 seconds.** what they see, what they do, the moment they get value
- **the look.** the reference turned into specifics, and the generic version of this category it must not look like (purple gradients, glass cards, emoji headers, KPI grids, "10x" copy, whatever it is here)
- **the features.** the 2-3 that decide it; everything else is out
- **the goal.** something someone could check in a minute

Then print exactly 2 lines, nothing more:

```
◆ think-first · here's what i'll build:

  a 3am meal planner that shows a night nurse her next meal and what to grab in under 5 seconds.
  calm widgets, big numbers, one big "ate it" button. no calories, no streaks, no accounts.

building…
```

- after questions the header is `◆ think-first · got it. here's what i'll build:`
- line 1: what it achieves, for whom, and the goal in something measurable. line 2: how it looks and feels, and what's out. Exactly 2 lines, never a third, never a list, never labels.
- each line fits on one screen line: about 100 characters max. cut detail, not meaning. the detail goes into the build, not into the 2 lines.
- plain words, specific to this project. None of: clean, modern, premium, sleek, intuitive, seamless, user-friendly, beautiful, powerful.
- the 2 lines are a reply of their own: write them, end with `building…`, and stop there, the same way you stop after the questions. think-first's hook sees them and tells you to carry on, and then you build straight away, in the same turn, without asking anything. (If nothing tells you to carry on, the person will say go.) In plan mode, put the 2 lines at the top of the plan instead.

If they correct something, the corrected version is the spec. Don't re-print both lines for a small change.

## 6. Build against the 2 lines

- Every visible choice traces back to the 2 lines and what you worked out behind them. When they don't cover something, pick what serves the person in line 1.
- Out means out. Don't build what line 2 excludes, even when it's easy.
- Mode **during** on: keep a running list of the decisions you make that they didn't ask for (see below).
- Before you finish: mode **after** on, run the done check (it replaces the line below). Off, end your summary with the goal so they can check it themselves: `your finish line: <the goal>`.

## Mode: during

While you build, note every decision you make that the person didn't ask for and the 2 lines didn't settle: defaults (numbers, formats, limits, time zones), copy and labels, names, data shape and where it's stored, libraries, layout calls, edge cases (empty, error, loading, offline, long text), and anything you dropped or bent when two requirements clashed. Skip the trivial ones nobody would ever ask about (indentation, import order).

In plan mode, put them in the plan under `decisions i'm making that you didn't:`.

At the end, before your summary:

```
◆ think-first · 6 decisions you didn't make:

  · 3 breaks per shift by default
  · times in 12h format
  · empty state: "add your first shift", one button
  · meals saved on this device only, no sync
  ? prep list resets at the end of each shift
  ? "ate it" can't be undone

  ? = the ones i'm least sure about. say which to change.
```

All of them, not a sample. One line each, plain words, `?` lines last. The number in the header is the number of lines you list. If there are more than ~15, keep everything that changes what they see, what's stored or what's in and out, and fold pure styling calls into one line (`· + 9 styling calls: spacing, icon sizes, shadows`).

## Mode: after

When the build is finished, and before you say it's done, check it against the goal from line 1. Do what the line says, don't reason about the code: run it, open it in a real browser at the size or device it names, time it, count the taps, measure. Then:

```
◆ think-first · done check

  done when    next meal + what to grab in <5s, phone, 30% brightness
  result       ◐ partly: both on screen at load, no scroll · real 30% brightness needs a real phone
  how          opened at 390×844, both visible on load, no scroll, read in 2s, screenshot dimmed to 30%
  not checked  a real phone in a real dark room
```

- `result` is `✓ passes`, `◐ partly: <what passed> · <what can't be checked here>`, `✗ not yet: <what fails>` or `? can't check here: <why>`. `✓` only when every part of the line was checked. A line with a human in it ("a stranger can say…") is at best `◐` until a person tries it.
- `✗`: fix it and check again. After 2 tries that still fail, stop. Say what's blocking and what in the 2 lines should change: two corrections that don't land mean the brief is wrong, not the build.
- never call it done when the line fails, and never write `✓` for something you didn't actually run or see.
- `not checked` is honest, never empty: there's always something (a real device, real users, another browser, real data).

## The 2-correction rule (always)

When they've corrected the same build twice and the third try still isn't right, don't take round 3 quietly. Say, in one line:

```
◆ think-first · 2 corrections in. want me to fold what was wrong into the brief and start clean?
```

If yes: write what was wrong as one line each, work out which part it was really about (the person, the feeling, the look, the features, the goal), then send new 2 lines as their own reply with the header `◆ think-first · fixed. here's what i'll build:` and `building…`, and rebuild from them (suggest `/clear` first if the session is long).

## Right now

If this is a build: take the quick look from step 2 (reads only), then reply with plain text that starts with `◆ think-first`: the questions, or the 2 lines ending in `building…`. End that reply there. Nothing is written before it. Your thinking is invisible to the person: lines you only wrote while thinking were never shown. When you're told to carry on, build. If it isn't a build, ignore all of this and just do the task.
