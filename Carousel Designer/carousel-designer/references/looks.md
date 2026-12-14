# The seven looks

Choose by who's selling to whom, and what the feed around it looks like. A
look is a whole system (type, colour, layout, art style), so every slide
reads as one deck. The brand colour drives all seven.

| Look | Feels like | Art | Choose it for |
|---|---|---|---|
| `pop` | Colour and shapes, few words: every slide on its own ground (brand, ink, a second colour, paper), big flat shapes, discs on the seams that join up as it is swiped, photos cut into arches and circles, a tall condensed headline (Anton) | paper cut-outs; best with real photos (`image`, `bg`) | Products, e-commerce, fashion, food, launches, ads, apps with a strong visual; whenever the picture should sell it. 4-6 words a headline, one short line or none under it |
| `bold` | A poster: the brand colour, huge tight grotesk, poster-style slides with the point at the bottom | white clay, tinted to the brand | Launches, offers, strong opinions, e-commerce, agencies; brands with one loud colour |
| `note` | A post from a person: white, plain type, the author's face or initial at the top | ink engravings (optional) | Founders, coaches, consultants, B2B on LinkedIn, opinions and threads; when "native" beats "designed" |
| `editorial` | A good magazine: serif headlines, italics in the brand colour, hairlines, a dark cover | ink engravings | Premium services, wellness, finance, real estate, B2B, anything that should feel considered and expensive |
| `studio` | A product launch: soft light in the brand's colour, glass cards, one clay object | white clay, tinted | Apps, SaaS, gadgets, fintech, health tech |
| `scrapbook` | A zine stuck together by hand: paper, tape, cut-outs, a pen | paper cut-outs (their own colours) | Creators, food, lifestyle, events, education, anything with a human, playful voice |
| `midnight` | Dark and precise: a glow in the brand colour, mono labels, a grid | white clay, tinted (it glows) | AI, dev tools, crypto, trading, cybersecurity, anything technical |

- `"dark": true` turns `note` into dark mode.
- A slide can take `"tone": "brand"` (the brand colour as its ground) or
  `"tone": "ink"` in `bold`, to give one slide a beat (the stat, the turn).
  Use it once or twice, not every other slide.
- Art positions: `"artPos"`: `bleed` (the hook's default: the object is cut by
  the right edge, a swipe cue; it does not spill onto slide 2, which must stand alone), `low`, `corner`,
  `top`, `none`. The renderer shrinks a picture until it clears the words.
- Pictures earn their place: the hook (almost always), the ask, and one or
  two body slides where the object adds meaning. Not on every slide.
- A product screenshot (`"image": "path"` on a `shot` slide) beats any
  illustration when the product is software: it is the proof. Phones get a
  phone frame, wide screenshots a browser frame (`"frame": "phone" |
  "browser" | "plain"`).
- The person's own photo (`"bg": "photo.jpg"` on the hook) puts a face on the
  cover: faces draw more likes and comments. The renderer adds a scrim.

## Pop, in practice

- `brand.second` (a second colour, e.g. a violet next to a lime), `brand.ink`
  and `brand.paper` set its four grounds; without them it derives a second
  colour from the brand. `"tone": "brand" | "ink" | "second" | "paper"` pins a slide.
- Photos carry it. `"bg": "photo.jpg"` puts a photo behind a whole slide (the
  headline sits on ink bars, the accent in the brand); `"place": "bottom"`
  moves the words to the bottom when the subject is at the top. `"image"`
  cuts a photo into a shape under the headline. A `grid` visual shows 2-4
  results side by side (four ads, four dishes, before and after twice).
- Few words: the check warns past 8 words in a headline or 14 under it.
- Vary the photos: the same object at the same angle on every slide reads
  as one cut-out pasted around; ask for different angles, a pair, a flat lay.
- `"calm": true` quiets it: mixed-case Bricolage headlines, rings instead of
  bursts, smaller type. Pair it with a relaxed palette (an indigo, a
  terracotta, sand, a deep plum ink) rather than a neon. Loud colours plus
  loud shapes read as fake for premium brands.
- No profile badge and no labels on the pictures ("Made with…", "Still
  from…"): the app already shows who posted, and labels read as a template.
  The brand lives in the design: the cover's words, the last card.
