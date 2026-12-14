# carousel.json: every field

`*word*` in any text is the accent (one per slide). A new line (`\n`) breaks the line.

## The deck

| Field | What it is |
|---|---|
| `brand` | `{ "name", "handle", "colour": "#hex", "avatar": "logo.png" }` (pop also reads `"second"`, `"ink"`, `"paper"`: its other grounds). The avatar (logo or face) sits on every slide; without one, the name's initial on the brand colour. |
| `brief` | `{ "who", "pain", "value", "bridge", "ask", "proof": [{ "what", "source" }] }`. Written first (playbook step 1). `proof` lists every real number, quote, name and result **and where it came from**; the critic trusts these and nothing else. |
| `look` | `pop` `bold` `note` `editorial` `studio` `scrapbook` `midnight` (references/looks.md). `"dark": true` for `note` in dark mode. |
| `platforms` | `["instagram", "linkedin", "tiktok", "x"]`. Decides the formats: `portrait` 1080×1350, `story` 1080×1920 (TikTok, safe zones built in), `square` 1080×1080 (X). `"formats": ["tall"]` forces 3:4 (1080×1440) for Instagram. |
| `goal` | `leads` `sales` `sends` `saves` `follows`: decides the ask (playbook step 2). |
| `structure` | A post: `mistakes` `listicle` `howto` `case` `myth` `pas` `bab` `story`. An ad (the product is the ad, playbook "When it's an ad"): `showcase` `transform` `range`. |
| `keyword` | The comment keyword for `leads`/`sales`: one word, ≤ 10 letters, capitals. |
| `slides` | The slides, in order (below). First is `hook`, last is `cta`. |
| `art` | `{ "<id>": { "subject": "a jar of honey with a dipper", "object": "coffee" } }`. `subject` is drawn with an account (one object, no colours: clay is drawn white and tinted to the brand); `object` is the closest of the built-in ones (`library.mjs list`). `"scene": "..."` instead asks for a photograph (with an account). `"style": "clay" | "cutout" | "ink"` overrides the look's. |
| `covers` | Three alternative hooks `[{ "kicker", "title" }]` for the cover choice. |
| `caption` | The post text: hook in the first 125 characters, the ask in the last line, ≤ 5 hashtags. |
| `alt` | One description per slide, ≤ 250 characters. |
| `dm` | `{ "first": "≤ 120 characters, no link", "second": "the link and what it is", "button": "Get the checklist", "link": "https://… the exact thing" }`. |
| `linkedin` | `{ "title": "≤ 60 characters", "text": "the post, ending on the first comment", "comment": "the first comment, with the link", "action": "the PDF's last ask, e.g. Link in the first comment", "body": "the line under it in the PDF (default: the ask slide's body, left out when it promises a DM)" }`. |
| `delivers` | When the hook's number is split on purpose ("3 fixes" told over a `compare` and two `point`s), one line saying how: the check then trusts it. |
| `short` | `true` for a deliberate short deck (a before/after under 5 slides). |
| `header` | `true` puts the account badge (avatar, name, handle) at the top of every slide. Off by default: the app already shows who posted, and a fake header reads as a template. |
| `counter` | `true` shows "02 / 09" in the corner (off by default: the apps show their own). |
| `calm` | `true` (pop): the same system, quieter: mixed-case grotesk instead of the tall capitals, soft rings instead of bursts, a size smaller. For premium, relaxed brands; when loud would read fake. |
| `css` | Extra CSS on top of the look, for a style the looks don't cover (a reference the person showed, a brand book): the deck's own fonts, bars, gradients, spacing. Keep the look's structure; change only what the reference asks for. |
| `numberOf` | `point` slides number themselves "01/06"; set `"numberOf": false` to turn that off. With it on, don't also write "Fix 1" in their kickers. |

## Slides

Every slide: `type`, and optionally `kicker` (a small line above), `art` (an art id), `artPos` (`bleed` `low` `corner` `top` `none`), `bg` (a photo behind the whole slide), `place: "bottom"` (pop: the words at the bottom),  `tone` (`brand` or `ink`, in pop also `second` `paper`: one or two slides at most), `pitch: true` (the slide is about the product; the `cta` doesn't count).

| type | Fields |
|---|---|
| `hook` | `title` (≤ 8 words), `kicker` (the audience call-out), `sub`, `image`, `bg` (a photo or a `scene` art id full-bleed behind it, with a scrim), `cue` (the swipe label, default "Swipe") |
| `point` | `title` (the point itself), `body` (≤ 25 words), `visual`, `image`. Numbered automatically "01/06". |
| `text` | `title`, `body`, `visual`, `image`. Not numbered: for the turn, the context, a story beat. |
| `list` | `title`, `items` (3-5), `mark`: `check` `cross` `dot` |
| `steps` | `title`, `items` (numbered) |
| `stat` | `big` ("+18%"), `title`, `body`, `source` (required) |
| `compare` | `title`, `left: { "label": "Instead of", "items": [...] }`, `right: { "label": "Do this", "items": [...] }` |
| `quote` | `quote`, `who` (a real person), `role`, `stars` (1-5), `image` (their photo) |
| `shot` | `title`, `body`, `image` (a screenshot: tall gets a phone frame, wide a browser frame; `frame` overrides), `visual` |
| `cta` | `title` (the reward), `action` (one verb: "Comment AUDIT"), `keyword`, `body` (what they get), `sub` (one small extra line), `icon` (`chat` `arrow` `save` `send`) |

## `visual`: show the thing

On `point`, `text` and `shot`. Drawn in the look's own style.

| kind | Fields | For |
|---|---|---|
| `buttons` | `bad`, `good` | Before/after of any short phrase: a button, a headline, a habit ("Burn 1 hour" → "Burn until the pool reaches the edge") |
| `form` | `fields`, `keep` | Asking for less |
| `phone` | `above` (2-3 short rows), `below`, `foldLabel` | What fits on the first screen |
| `chat` | `messages: [{ "from": "them" \| "me", "text" }]`, `name` (the sender, "Maria, 52": a real message reads as one when it has a name), `real` | A DM, a customer message, a reply |
| `bars` | `items: [{ "label", "value", "show" }]`, `real` | Before/after numbers |
| `search` | `query` | What people type |
| `notice` | `title`, `text`, `real` | A notification: a payment, a booking, a review |
| `grid` | `images` (2-4 paths), `labels` | Results side by side: four ads, four dishes, two befores and afters |

`chat`, `bars` and `notice` look like evidence: use only real ones (`"real": true`, listed in `brief.proof`), or put "Example" in the kicker.
