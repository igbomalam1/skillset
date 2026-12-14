# The playbook: carousels that sell

Read this before writing a word. Where a rule comes from is in `evidence.md`
(platform statements, large studies, and where the evidence is thin).

## What a carousel is for

There are two kinds, and the first decision is which one this is:

- **A post** (the default): it sells by being **useful first**. The reader
  gets something they'd save or send to a friend, and the ask at the end is
  the natural next step. Steps 1-8 below.
- **An ad**: the person asked to *advertise*, *promote*, *launch* or *make an
  ad for* a product, or it will run as a paid ad. **The product is the ad**:
  every card shows the product doing something the reader wants, and nothing
  is a lesson that works without it. See "When it's an ad" at the end. Never
  turn an ad into a tutorial ("5 camera moves…", "low tracking sells
  speed"): that's a post wearing the brand's logo, and it sells nothing.

If it's unclear, ask in the questions: "An ad that shows [product] off, or a
helpful post that leads to it?"

Three facts shape everything:
1. **Slide 1 stops the thumb, slide 2 gets a second chance.** Instagram shows
   a carousel again, opened at slide 2, to people who didn't swipe. Slide 2 is a
   second cover. (Mosseri, Oct 2024)
2. **Sends reach new people.** Likes, watch time and sends rank posts; sends
   matter most for people who don't follow you yet. Saves help the account's
   standing but aren't the top signal. (Mosseri, Jan 2025)
3. **One clear ask converts; three don't.** In 798k automated DM
   conversations, one button converted 32% vs 2% for three. (Inrō, 2026)

## Step 1. The one reader

Before the slides: one sentence each, in `brief` in carousel.json.
- **Who**: one specific person ("a Shopify founder doing $20-50k a month who
  runs ads but hasn't touched the checkout"), not "small businesses".
- **What hurts or what they want**, in their own words.
- **What they get from this carousel even if they never buy** (the value).
- **The bridge**: why the offer is the obvious next step after this value.
- **The ask**: one action, one reward.

If you can't write the value line, the carousel will read as an ad. Find a
real insight in what they sell: the mistake their customers make before
buying, the method behind the product, the numbers they've seen, the
before/after, the checklist they use themselves.

## Step 2. The goal decides the ask and the structure

| Goal | The ask on the last slide | Structures that fit | Why |
|---|---|---|---|
| **leads** (a lead magnet, a call, a waitlist) | `Comment KEYWORD` → a DM with the thing | mistakes, howto, case, pas | A keyword DM is allowed (Instagram, Jun 2024) and converts in seconds; the thing promised must be what's delivered |
| **sales** (buy now, start a trial) | `Comment KEYWORD` for the link, or "Tap the link in bio" | case, bab, pas, myth, mistakes (care and use tips for a product) | Proof and a before/after carry a purchase; a DM link beats a bio link because it's one tap |
| **sends** (reach, new followers) | `Send this to [a specific person]` | mistakes, myth, listicle, story | Sends are the top reach signal for non-followers |
| **saves** (authority, nurture) | `Save this for [a specific moment]` | howto, listicle (checklists, templates) | Practical reference earns saves (9× single images) |
| **follows** | `Follow for [the specific thing you post]` | story, myth, listicle | Name what they'll get, never "follow for more" |

Never stack two asks as equals. A secondary line ("Save it for later") may sit
small under the main one; the caption can carry a second one at the end.

## Step 3. The structure (pick one)

Slide 1 is always the hook, the last slide always the ask. N = slide count.

**mistakes** (best for sends and leads): "N mistakes costing you X"
- 1 hook · 2 the most common mistake + its fix (second cover) · 3…N-2 one
  mistake a slide, each with its fix (never a mistake alone: fear is not the
  emotion, relief is) · N-1 proof (a number, a customer) · N ask.

**listicle / howto** (best for saves): "N ways / How to X in N steps"
- 1 hook · 2 step 1 or the quick win · 3…N-2 one step a slide, each with
  the specific action · N-1 recap (a list of the steps, saveable) · N ask.

**case** (best for sales): "How [name] went from A to B in [time]"
- 1 hook with the result · 2 the starting point, specific · 3 what they
  tried that failed · 4-6 what changed (the method) · 7 the result with a
  screenshot or number · N-1 how you can do the same (the bridge to the
  offer) · N ask.

**myth** (best for sends, comments, and for a buyer held back by a fear: "lifting will make me bulky", "AI will leak my data"): "Stop doing X" / "X won't happen"
- 1 hook (the contrarian claim) · 2 why everyone believes it · 3 what's
  actually true (with proof) · 4-6 what to do instead · N-1 proof · N ask.

**pas** (problem, agitate, solve: best for sales of a fix)
- 1 hook (the problem as the reader says it) · 2 the cost of it, specific ·
  3-4 why the usual fixes fail · 5-6 the way that works · N-1 proof · N ask.

**bab** (before, after, bridge)
- 1 hook (the after) · 2 the before, vivid · 3 the after, specific · 4-6 the
  bridge: what gets you there · N-1 proof · N ask.

**story** (best for follows and trust): a founder or customer story
- 1 hook (the turning point) · 2 where it started · 3-5 the struggle and the
  decision · 6 the result · N-1 the lesson for the reader · N ask.

Length: **8-10 slides** for most; 7 is the floor for a full arc, 12 the most
on LinkedIn. Every slide must earn the next swipe, or cut it.

## Step 4. The hook

Write **ten** hooks before choosing. Then keep the three strongest for the
cover choice (§ in SKILL.md). A hook has:
- **≤ 8 words** in the headline (12 at the very most), one idea.
- **Something concrete**: a number, a named audience, a timeframe, a tool, a
  result. "7 checkout mistakes" beats "Checkout tips".
- **The topic, not the answer.** The reader knows what they'll learn, and
  has to swipe to learn it. (Specific helps up to a point, then hurts:
  don't put the payoff on the cover.)
- **A promise the deck keeps.** If the hook says 7, there are 7. A hook the
  deck doesn't pay off is clickbait, and Instagram stops recommending it.
- **An audience call-out in the kicker** when the reader is specific: "For
  Shopify stores under $50k a month", "If you coach on Zoom".
- **One accent**: the word or two that carry the tension, in `*stars*`.

Patterns that work, from strongest evidence down:
1. **Mistakes / stop doing**: "5 pricing mistakes that keep you broke".
   Negative words raise clicks (22,743 headline tests); pair every mistake
   with its fix.
2. **Specific result + time**: "How we cut refunds 31% in 6 weeks". Precise
   numbers persuade; only use a number that's true and sourced.
3. **A question they already have**: "Why does nobody finish your onboarding?"
4. **Contrarian**: "Your homepage doesn't need a hero video".
5. **The list they'd save**: "9 prompts I use every Monday".
6. **Before/after**: "From 40 sign-ups a month to 400".

Never: "You won't believe…", "This changed everything", "The secret to…",
"Unlock", "Game-changer", emoji in the headline, ALL CAPS sentences.

## Step 5. Slide 2, the second cover

Slide 2 must work for someone who sees it first:
- its headline names the subject: "Visitors can't tell what you do", never "They can't…",
- a kicker restates the promise: "Why visitors leave" (a `point` slide numbers itself "01/06": don't repeat the number),
- restate the promise in other words (or name the reader's problem sharply),
- **deliver the first real piece of value** right there,
- no bio, no "here's why this matters", no "let's dive in".

## Step 6. The body slides

- **One idea a slide**: a headline that makes the point on its own, and at
  most 25 words under it (40 is the ceiling). If you need more, it's two slides.
- The headline is the point, not a label: "Show shipping on the product
  page", not "Shipping".
- Use the slide types: `point` (a numbered idea), `list` (3-5 items),
  `steps`, `compare` (instead of / do this), `stat` (a big true number, with
  its source), `quote` (a real customer's words, with name and role),
  `shot` (a screenshot of the product or a result), `text`.
- **Show it**: two or three body slides carry a `visual` (the button, the form, the phone fold, the message) or a real screenshot. A row of six text cards reads as a blog post.
- **Make it yours**: tie at least two slides to something only this seller has (their number, their customer's words, what they saw in their own work). Generic advice any competitor could post is the critic's most common complaint.
- **Every slide gives a reason to swipe**: the list isn't finished, the
  next point is the biggest, the fix comes next. Every loop you open, close.
- Value first: at least 70% of the slides help without the product. The
  product appears on at most 2 slides, no earlier than slide N-2 (mark them
  `"pitch": true`).
- Proof before the ask: a number with a source, a named customer, a
  screenshot, a before/after. **Never invent any of it**: numbers, quotes,
  names and results come from the person, their site, or their data. No
  proof from the person? Show the method working on a real, named example
  (a public page scored, the product doing its job on screen, a before/after
  you can see) and say nothing you can't back. Ask for one real result first
  (SKILL.md §2, question 6): it's what moves a deck from 15 to 18.

## Step 7. The ask (last slide)

- Title: the reward, specific ("Get the 7-point checklist").
- `action`: one verb, shown big: `Comment AUDIT`, `Send this to a founder
  who still asks for an account at checkout`, `Save this for your next launch`.
- `body`: what happens and what they get, in one line ("I'll DM you the
  checklist we use on every store. Free.").
- For a keyword: one word, ≤ 10 letters, on topic, in capitals. Write the
  DM too (`dm.first` ≤ 120 characters, no link; `dm.second` with the link and
  one button). It must deliver exactly the named thing, not a homepage.
- Never "comment YES", "like for part 2", "tag 3 friends": that's
  engagement bait and loses recommendation.

## Step 8. The caption

```
[Line 1-2: the hook said another way + why it matters now, under 125 characters]

[2-4 short lines: the context, one specific detail, who it's for]

[The ask again, exactly as on the last slide]

#three #to #five #topic #tags
```
- The first 125 characters show above "more" (140 on LinkedIn): the reason
  to swipe goes there, with 1-3 words people search for.
- ≤ 5 hashtags on Instagram (the limit since Dec 2025), on topic. None on
  LinkedIn beyond 3.
- LinkedIn: no link in the post body (put it on the PDF's last page or in
  the first comment).
- Alt text for every slide: its words and its meaning, ≤ 250 characters.

## Platforms

| | Size | Slides | Notes |
|---|---|---|---|
| Instagram | 1080×1350 (`portrait`) | ≤ 20, best 8-10 | 3:4 (`tall`, 1080×1440) only when they post in the app and want it; the grid crops slide 1's sides by ~34 px |
| LinkedIn | the same, as a PDF | 8-12 | Upload the PDF as a document; give it a title ≤ 60 characters |
| TikTok photo mode | 1080×1920 (`story`) | ≤ 35, best 5-10 | Words stay clear of the top 240 px, the bottom 520 px and the right 180 px (the app's buttons): the `story` format does this |
| X | 1080×1080 (`square`) | 1-4 images a post | X has no carousel: post a thread, one slide per post, slide 1 with the hook |
| Facebook, Threads | `portrait` | ≤ 10 (FB) | Same deck |


## When it's an ad

Sources and strength in `evidence.md` ("Ads"). In one line: **make the
product the ad, brand it early, show it working, ask last** (Google/Kantar
ABCD, 11,000 ads: up to +30% short-term sales likelihood).

1. **Read the product first.** Its homepage and its product pages, rendered:
   the headline promise in its own words, what it makes or does, the names
   customers use, real numbers (users, ratings), the free plan or offer.
   Collect its **real outputs**: the product's own showcase images and video
   frames, screenshots of it working, the person's own results. Real output
   beats any illustration (and AI-made "results" that aren't the product's
   risk platform flags and trust).
2. **Pick the shape** (`"structure"`):
   - `showcase` (output-first): 1 the most impressive real result, full
     bleed, a 3-6 word claim · 2-5 one thing it does a card, each shown
     by a real result · N-1 proof · N the offer and the ask.
   - `transform` (input → result): 1 the dull input ("This one line…", a
     phone photo) · 2 the reveal · 3-5 more pairs · N-1 proof · N ask.
   - `range` (one input, many outputs): 1 "1 photo. 5 ads." · 2-6 one
     output a card · N-1 proof · N ask.
3. **Card 1 names the product and the promise.** 3-7 words, in the words a
   customer would use ("Make cinematic AI video" beats "Cinema Studio 4.0").
   The brand is on card 1 and the last card at least.
4. **One benefit a card, said as the outcome**: what the reader gets
   ("Direct every camera move"), never the internal feature or model name
   alone, never jargon, never a numbered tip. 6-8 words of headline, one
   short line or none under it.
5. **The picture is ~70% of every card.** Words in a band, under ~20% of
   the area. Same type, palette and frame on every card. No profile badge at
   the top and no labels on the pictures: the app shows who posted; the brand
   is in the words of card 1 and the last card.
6. **Proof**: the product's own real numbers (users, ratings, a customer),
   sourced. A big number alone is weak; tie it to the reader ("25M+
   creators already make with it").
7. **The ask**: one action and the offer: "Try it free", "Make your first
   video free" (if there is a free plan), or a keyword for a DM'd link on
   an organic post. 3 cards or 7-9 work best on TikTok.
