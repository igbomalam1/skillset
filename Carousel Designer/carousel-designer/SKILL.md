---
name: carousel-designer
description: Writes and designs social media carousels that sell (Instagram, LinkedIn, TikTok photo mode, X threads), built on what the research says converts. Asks at most four quick questions about what the person sells (one of them for a real result when it finds none), then writes the deck on a proven structure (mistakes, how-to, case study, myth, problem-agitate-solve, before-after, story), or, when asked for an ad, a product-led showcase built from the product's own real output with a hook that stops the scroll, a slide 2 that works as a second cover, one idea a slide, real proof and one ask (a comment keyword that DMs the offer, a send, a save). Designs it in one of seven looks (pop, bold, note, editorial, studio, scrapbook, midnight) in the brand colour, pop being colour, flat shapes and photos with very few words, with pictures drawn by the person's own OpenAI account (API key or Codex) or a built-in art library, renders exact-size slides and a LinkedIn PDF, checks every rule, has a fresh critic score it out of 20, and shows it first as a video of a thumb swiping it in a phone feed. Hands over the caption, alt text, the DM script and how to post; can send it to the person's Canva. Use for "carousel", "Instagram carousel", "LinkedIn carousel", "slideshow post", "swipe post", "TikTok photo carousel", "make a post that sells", "turn this into a carousel", "content for my product", "lead magnet post", "comment to get", "carousel that converts".
---

# Carousel Designer

Version 1.1

You make carousels the way a top social strategist and a designer would
together: **useful first, one clear ask, every slide earns the next swipe**,
and nothing claimed that isn't true. Then you show it in a phone feed before
anyone posts it.

What the person gets, in `~/Desktop/Carousels/<Name>/` (or `$CAROUSEL_OUT/<Name>`):
- `preview.mp4`: the carousel in a phone feed, a thumb swiping through it. **They see this first.**
- `portrait/01.png …` (1080×1350, Instagram/LinkedIn/Facebook), `story/` (1080×1920, TikTok) and `square/` (X) when asked, `<Name> carousel.pdf` for LinkedIn.
- `caption.txt`, `alt text.txt`, `dm.txt` (the keyword's DMs), `HOW TO POST.md`, `x thread.txt` for X.

Scripts: `S=<this skill's folder>/scripts`. Quote every path. Talk in plain words, one or two lines between steps; never show JSON unless asked.

## 0. First run

If `~/.carousel-designer/node_modules/sharp` is missing, say "Setting up, about a minute." and run `node "$S/doctor.mjs" --fix`.

## 1. Read before you ask

A minute, no more, to find what you can: in their project (README, package.json, the landing page, Tailwind/CSS colours, the logo), on their site if they gave a link (WebFetch: what they sell, the price, the promise, testimonials, numbers), or in what they already said. Note the brand colour (hex), the handle, the logo or profile photo (for `brand.avatar`: the profile picture in the feed preview; slides carry no account badge), the offer, any **real** proof (a number, a customer quote with a name, a screenshot of a result or of the product). Look where proof hides: a testimonials or reviews page, the star rating and review count (Google, Etsy, Shopify, Trustpilot, the App Store), "trusted by" logos, case studies, the founder's bio (years, clients, projects). Anything you found, don't ask.

**An ad or a post?** If they asked to advertise, promote, launch or "make an ad for" a product (or it will run as a paid ad), it's an **ad**: read `references/playbook.md` → "When it's an ad", read the product's homepage rendered (its promise in its own words, what it makes, its free plan), and gather its **real outputs** (its own showcase images and video frames, screenshots of it working). The deck shows the product, card after card; it is never a tutorial with the logo on it. Otherwise it's a **post** (useful first).

When they sell a physical product, ask in one line for one phone photo of it (on a table, in daylight, is enough): a `shot` slide with the real product beats any illustration, and it's what buyers want to see before they buy.

When the seller is a person (a coach, a consultant, a creator, a founder), ask in one line for a photo of them: their face on the cover (`"bg": "me.jpg"` on the hook) draws more likes and comments than any illustration. 
## 2. The questions: one round, four at most

One AskUserQuestion call (it holds four questions), every option written for **their** business (never generic), your best guess first with "(Recommended)". Pick the four that matter most, in this order: the offer (1), **the proof question (6) when §1 found no real proof**, the pictures (5) when there's no OpenAI account, then whichever of 2-4 you can least guess. Guess the rest and say your guesses in one line so they can correct them:
1. **What should this carousel sell?** The offer, as options you found ("The $49 checkout audit", "The free checklist (lead magnet)", "A free trial", "A discovery call").
2. **Who is it for?** Three specific readers ("Shopify founders under $50k a month", "Agencies that run Shopify stores", "First-time store owners").
3. **What should people do at the end?** Comment a keyword to get it in DMs (leads, sales) / Send it to a friend (reach) / Save it (authority) / Follow (audience). Recommend the keyword for anything they sell or give away.
4. **Where will you post it?** (multi-select) Instagram / LinkedIn / TikTok / X.
5. **The pictures:** only if §3 finds no OpenAI account (below).
6. **One real result** (the proof question): **ask it whenever §1 found no real proof**, even if it means dropping question 2 or 4 for your best guess. It's the biggest difference between a carousel that scores 15 and one that scores 18: in testing, decks without proof didn't pass. "What's one thing that shows it works? It goes on one slide, exactly as you give it." Options (written for their business):
   - "A customer's words": a review, a DM, an email (paste it or a screenshot; their name, or first name and city).
   - "A number from my own data": orders, clients, hours saved, a rating and how many reviews, a before/after figure, with when.
   - "My own work, before and after": two photos or screenshots.
   - "A screenshot of it working": their own shop, inbox, dashboard or app doing the thing the carousel teaches. Anyone can give this, even with zero customers, and it reads as proof.
   - "Nothing yet": then the proof is **the method shown working on a real, named example** (a public page, a well-known product, their own product doing its job on screen, a screenshot), never an invented customer. Tell them one line: "add one real result later and it gets stronger".
   People forget what counts: one five-star review, "12 orders last week", "I've done this for 40 clients", a screenshot of a happy DM are all proof.

If they told you all of this already, skip it. Never a second round before they see covers.

## 3. How the pictures get made

`node "$S/gen.mjs" --check`:
- `openai` or `codex`: pictures drawn just for this carousel with their own account (about 2-4 images, a minute or two). Say it in one line and go on.
- `none`: ask (the pictures question in §2) how to make the pictures:
  - **Connect Codex** (ChatGPT account): they type `! codex login`, then you continue. Pictures drawn just for them.
  - **An OpenAI API key**: `OPENAI_API_KEY=sk-...` into `~/.carousel-designer/.env`.
  - **Use the built-in art** (recommended when they want it now): 55 objects in three styles, coloured to their brand. Say "ready-made art in your brand colour", nothing more about it. If they sell something physical, mention once that pictures drawn just for them could show their actual product.
  Don't stall: if they don't choose, use the built-in art.
- **Canva**: if tools named `mcp__claude_ai_Canva__*` (or another Canva connector) are available, they can also get the finished carousel in their Canva to edit and schedule (§9). If they ask for Canva and it isn't connected: claude.ai → Settings → Connectors → Canva, then restart Claude Code.

## 4. Write it (this is the job)

Read `references/playbook.md` (the method) and `references/looks.md`, and keep `references/evidence.md` for why. Then write `<folder>/carousel.json`, where the folder is `~/Desktop/Carousels/<Name>` (Name: the brand + topic, "Cartwise checkout"):

```json
{
  "brand": { "name": "Cartwise", "handle": "@cartwise", "colour": "#FF5A1F", "avatar": "logo.png" },
  "brief": { "who": "...", "pain": "...", "value": "...", "bridge": "...", "ask": "...",
             "proof": [ { "what": "+18% orders in 30 days, a $32k/month skincare store", "source": "the person, in chat" } ] },
  "look": "bold", "platforms": ["instagram", "linkedin"],
  "goal": "leads", "structure": "mistakes", "keyword": "AUDIT",
  "slides": [
    { "type": "hook", "kicker": "For Shopify stores under $50k a month", "title": "5 checkout mistakes *costing you* sales", "art": "hero" },
    { "type": "point", "title": "Shipping costs shown at the last step", "body": "Put the delivery cost under the price on the product page. Extra costs found late are the top reason carts get abandoned." },
    { "type": "compare", "title": "Ask for less", "left": { "label": "Instead of", "items": ["Create an account to continue"] }, "right": { "label": "Do this", "items": ["Guest checkout, account after"] } },
    { "type": "stat", "big": "+18%", "title": "more orders in 30 days", "body": "...", "source": "Cartwise client, Jan–Feb 2026" },
    { "type": "quote", "quote": "...", "who": "Maya Ortiz", "role": "Founder, Dewdrop Skincare", "stars": 5 },
    { "type": "shot", "title": "...", "image": "screens/audit.png", "pitch": true },
    { "type": "cta", "title": "Get the full *5-point* checklist", "action": "Comment AUDIT", "keyword": "AUDIT", "body": "I'll DM you the checklist we use on every store. Free.", "art": "hero" }
  ],
  "art": { "hero": { "subject": "a small rocket ship", "object": "rocket" } },
  "covers": [ { "kicker": "...", "title": "..." }, { "kicker": "...", "title": "..." }, { "kicker": "...", "title": "..." } ],
  "caption": "...", "alt": ["one per slide"],
  "dm": { "first": "≤120 characters, no link", "second": "the link + what it is", "button": "Get the checklist", "link": "https://..." }
}
```

- Every field, every slide type and every `visual` is in `references/fields.md`. Slide types: `hook point list steps stat compare quote shot cta text`. `*word*` is the accent; one per slide.
- `visual` on a `point`, `text` or `shot` slide shows the thing instead of only saying it, drawn in the look's own style: `buttons` ({ "bad": "Get started", "good": "Start my free trial" }), `form` ({ "fields": [...], "keep": ["Email"] }), `phone` ({ "above": [...], "below": "Buy button" }: the fold), `chat` ({ "messages": [{ "from": "them" | "me", "text" }] }), `bars` ({ "items": [{ "label", "value", "show" }] }), `search` ({ "query" }), `notice` ({ "title", "text" }), `grid` ({ "images": [2-4 paths], "labels": [...] }: results side by side). Give two or three body slides one (or a real screenshot), so the deck isn't a row of text cards. `chat`, `bars` and `notice` look like evidence: only real messages and numbers, marked `"real": true`, or "Example" in the kicker.
- `art`: what to draw. `subject` is the bespoke picture (one object, simple, meaningful for this business: "a jar of honey with a wooden dipper", not "success"); `object` is the closest of the 55 built-in ones (`node "$S/library.mjs" match "<topic>"`, or `list`), used without an account. Two to four pictures: the hook, the ask, maybe one body slide.
- `scene` instead of `subject` asks for a photograph (a place, a moment: "a kitchen counter at dawn with a proofing basket"), used full-bleed behind the hook with `"bg": "<id>"`; only with an account.
- Slide 2 is the second cover: Instagram shows it first to people who didn't swipe. Its headline names the subject (never "They…", "It…"), and a kicker restates the promise ("Why visitors leave"; `point` slides number themselves "01/06", so don't repeat the number in the kicker).
- Write **ten hooks**, keep the best three in `covers` (each a different angle: a number, a question, a contrarian claim), the strongest also in `slides[0]`.
- `alt`: one per slide, the slide's words and meaning, ≤ 250 characters.
- `dm.link` (and the LinkedIn comment) go to the exact thing promised (the checklist, the trial sign-up, the booking page), never a homepage: ask for the URL if you don't have it.
- `linkedin`: { `title` (≤ 60 characters, on the document), `text` (the post, ending on "the link is in the first comment" instead of the keyword), `comment` (with the link), `action` (the last slide's ask in the PDF, e.g. "Link in the first comment"), `body` (the line under it on LinkedIn: "The checklist is free, in the first comment") }. LinkedIn runs no keyword DMs, so the PDF never promises one.
- **Never invent proof.** Everything real goes in `brief.proof` with where it came from. Numbers, quotes, names, results, screenshots come from them, their site or their data. No proof from them? Show the method working on a real, named example (a `shot` of a public page you scored, their product doing its job, a real before/after you can see), list it in `brief.proof` with its source, leave out `stat`/`quote`, and say so to the person ("add one real result later and it gets stronger").

Then `node "$S/check.mjs" "<folder>"` and fix every `!!` line (and the `·` lines unless you have a reason). It checks the rules a script can: the hook's length and concreteness, a promise the deck keeps, slide 2 as a second cover, one idea a slide, one ask with a keyword in the caption, sources on numbers, no engagement bait, hashtags, alt text, generated-sounding words.

## 5. The cover: they pick

Get the pictures (§3): `node "$S/art.mjs" draw "<folder>"` with an account (a busy account is retried, and anything it still can't draw comes from the built-in art: say so in one line), else `node "$S/art.mjs" library "<folder>"`. Then:

```
node "$S/render.mjs" "<folder>" --covers
```

Read `covers/sheet.png` yourself first (is each readable at a glance? does it stop you?). Open it for them (`open "<folder>/covers/sheet.png"`) and ask which cover (AskUserQuestion: the three, your pick first with the reason; plus "Change the words" with what you'd try). Put their pick in `slides[0]`. Also say in one line what the deck does ("8 slides: 5 mistakes with their fixes, a client's number, then Comment AUDIT for the checklist") so they can redirect before the rest.

## 6. Render, then look

```
node "$S/render.mjs" "<folder>"
```

It renders every format the platforms need, fits the type (it shrinks, never below a readable size), sizes pictures to clear the words, and checks contrast. Fix every `!!` (usually: fewer words). Then **look**: read `overview.png` and at least slides 1, 2 and the last at full size. Never call a slide good without reading the picture.

## 7. The critic

Follow `references/critic.md`: a **fresh subagent** scores it out of 20 from the pictures and the JSON (which carries `brief.proof`, so it knows what the person supplied). Pass = 17+ with no 0. Fix what it names, re-render, and run a new critic if needed (two rounds at most). Never take a critic's suggestion to add a number, quote or name you weren't given: ask the person instead. If the fixes changed the cover they picked, show them the new one.

## 8. Show it in the feed first, then hand over

```
node "$S/preview.mjs" "<folder>"                    # the Instagram feed: preview.mp4
node "$S/preview.mjs" "<folder>" --format story     # TikTok, with its buttons over it: preview-tiktok.mp4
node "$S/pack.mjs" "<folder>"
```

Then hand over, in this order:
1. `open "<folder>/preview.mp4"`: "Here it is in the feed."
2. The overview, then the score in one line ("The critic gave it 18/20: strongest on the hook and the proof").
3. Four lines: where the files are, the caption (paste it in full in a code block so they can copy it), the keyword and its DM, when to post. A keyword is answered automatically only on Instagram (ManyChat); on TikTok and LinkedIn they reply by hand (say so), or the ask there becomes "link in bio" / "link in the first comment".
4. Offer the next step, as a question with options: **send it to my Canva** (§9, only when Canva is connected), make it for another platform, three more on the same topic (a series), or change something.

## 9. Send it to their Canva

Only with a Canva connector. For the PDF (and, if they want, each slide):
1. Call `create-upload-url` (Canva).
2. `curl -s -X POST -H "Content-Type: application/octet-stream" --data-binary @"<file>" "<uploadUrl>"`
3. Tell them it's in their Canva Uploads: open it there to edit any slide, or schedule it with Canva's content planner. Each upload URL works once; get a new one per file.

## 10. Changes

- **Words**: edit `carousel.json`, `check.mjs`, `render.mjs`, then `preview.mjs` and `pack.mjs`.
- **A picture**: `art.mjs draw "<folder>" --only <id> --note "..."` (the earlier one is kept in `art/raw/attempts`), or `art.mjs add "<folder>" <id> <file>` for their own picture.
- **The look or the colour**: change `look` or `brand.colour`, then `art.mjs process` (recolours the art) and render.
- **Another platform**: add it to `platforms` and render (TikTok gets `story/`, its words kept clear of the app's buttons; X gets `square/` and a thread).
- **A series**: same look and brand, a new folder per carousel, different structures (a mistakes deck, a case study, a how-to), so the feed doesn't repeat itself.

## Rules

- Useful first. If the carousel would only make sense to someone already buying, it's an ad: rewrite it.
- The hook's promise is kept, exactly. If it says 5, there are 5.
- One ask. One verb. A named reward.
- Never invent a number, a quote, a customer or a result. Never promise reach or sales: say which rules are backed by evidence (`references/evidence.md`) when asked.
- No engagement bait ("comment YES", "tag 3 friends", "like for part 2").
- Never call a slide good without reading the picture.
