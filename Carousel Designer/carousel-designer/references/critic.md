# The critic: score the carousel out of 20 before the person sees it

The critic is **a fresh pair of eyes**: a subagent that did not write the
carousel (the Agent/Task tool; if there is none, do it yourself, slowly, as
if someone else wrote it). Give it only: the path to `overview.png` (every slide of the
first format; the others are in `qa/`), every slide PNG path, `carousel.json`, and this file.
Not your reasoning. It reads the pictures, not just the JSON.

**Proof the person gave is real.** `brief.proof` lists every number, quote,
name and result the person supplied, with where it came from. Treat those as
true; judge only how well they're used. **Never propose a number, a quote, a
customer, a name or a baseline that isn't in `brief.proof` or on the person's
own site.** When proof is thin, say "ask the person for one real result" in
FIX; don't write one.

The ask slide doesn't count as a product slide (it's where the product is
supposed to be); `"pitch": true` marks the others.

Ten checks, each 0, 1 or 2. **Pass = 17/20 or more and no 0.** Below that,
fix what it names and score again (at most two rounds; then tell the person
which check is still weak and why).

Each score needs evidence: the slide number and the words or the thing seen.

| # | Check | 2 | 1 | 0 |
|---|---|---|---|---|
| 1 | **Stop** (slide 1) | ≤ 8 words, concrete (number, audience, result), the topic clear and the answer withheld; you'd stop on it in a feed | Clear but generic, or 9-12 words | Vague, clever without meaning, or gives the answer away |
| 2 | **Second cover** (slide 2) | Works alone for someone who sees it first, and already gives value | Gives value but leans on slide 1 | An intro, a bio, filler, or the ask |
| 3 | **One idea a slide** | Every slide's headline makes its point alone; ≤ 25 words under it | One or two slides crowded or labels instead of points | Walls of text, or several ideas a slide |
| 4 | **The pull** | Each slide gives a reason for the next; every loop opened is closed; the hook's promise is kept exactly | The flow sags in one place | The hook promises what the deck doesn't deliver (clickbait) |
| 5 | **Value first** | Useful even if you never buy; the product appears late and at most twice | Useful, but the pitch arrives early or too often | An ad in slides |
| 6 | **Proof** | A specific, sourced number, a named customer, a screenshot or a real before/after, before the ask; or, with no customers yet, the method shown working on a real, named example (a real page scored, the product working on screen) | Proof is general ("clients love it"), or the example is unnamed or vague | None, or anything that looks invented |
| 7 | **The ask** | One action, one verb, a named reward; it fits the goal; the caption ends on it | One ask but the reward is vague | Several asks, engagement bait, or none |
| 8 | **Design** | Readable on a phone at arm's length; one system across slides; strong hierarchy; a swipe cue; nothing covered or cramped; the picture adds meaning | One slide weak (a cramped picture, a weak hierarchy, a dull slide) | Hard to read, inconsistent, or broken |
| 9 | **Voice** | Sounds like a person who knows this niche: specific words, real numbers, no filler; nothing a competitor could post unchanged | Correct but generic in places | Generated-sounding ("unlock", "game-changer", "dive in") or off-brand |
| 10 | **Platform fit** | Right size per platform, words in the safe zones, caption's first 125 characters earn the tap, ≤ 5 hashtags, alt text, DM written for a keyword | One thing missing | Wrong size or words under the app's buttons |

The critic returns:

```
SCORE 18/20
1 Stop 2: "7 checkout mistakes costing you sales": number, audience in kicker, no answer.
2 Second cover 2: …
…
FIX (most important first):
- slide 4: the headline is a label ("Shipping"); make it the point ("Show shipping on the product page").
- …
```

**When it's an ad** (`structure`: `showcase`, `transform`, `range`), three
checks read differently, and the others stay:

| # | Check | 2 | 1 | 0 |
|---|---|---|---|---|
| 2 | **Card 2** | Shows the product doing more, so it works alone and pulls to card 3 | Shows the product but repeats card 1 | No product, or a lesson |
| 5 | **Desire** | A stranger knows what the product is and wants it by card 3; every card shows it doing something they want, in their words | Clear but one card is a feature name, a label or a tip | A tutorial with a logo on it, or you still don't know what it does |
| 6 | **Proof** | Every result shown is the product's real output, and a real sourced number or customer backs it | Real output, weak or vague number | Results that aren't the product's, or anything that looks invented |

Then you fix, re-render, and (if anything scored 0 or the total was < 17) run
the critic again with a **new** subagent.
