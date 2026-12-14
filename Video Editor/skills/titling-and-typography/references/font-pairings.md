# Font pairings — three proposals for the yacht sector

## The problem with Poppins

Poppins is a zero-contrast geometric: every stroke has the same thickness.
It works — it's clean, it reads, it doesn't offend. But it's also the default font of
half the internet, and on a card that has to say "serious studio, valuable asset"
it says nothing specific.

In the yacht segment the established visual code is the **high-contrast serif**:
it's the one of auction catalogues, trade magazines, shipyard
brochures. A serif says "this object has a history"; a geometric says
"this object is a product".

## The three proposals

Rendered proofs in `assets/fonts/proofs/`
(`proofs-comparison.png` puts them side by side on the same line of text).

Ready-made presets in `pipeline/templates/proposals/`. To try one:

```bash
pipeline/ffmpeg/font-proof.sh proposals/B-playfair-inter /tmp/test.png
```

To use it in an edit, in the manifest: `PRESET=proposals/B-playfair-inter`.

---

### A — "Broker" · Cormorant Garamond Light + Jost Light

Old-style serif: inclined axis, soft contrast, wedge serifs. It comes from
Garamond, that is, from book typography.

- **Says:** quiet expertise, professional firm, printed paper.
- **Risk:** at small sizes the Light disappears. It needs generous sizes
  and a dark background, which is exactly our case.
- **The partner:** Jost is a geometric inspired by Futura, with a clean
  structure that doesn't compete with the title's serifs.
- **When:** if the positioning is "the broker who knows the boat", not "the
  luxury brand".

### B — "Magazine" · Playfair Display + Inter Light

Transitional with high stroke contrast, crisp terminals, vertical axis. It's the
register of trade magazines and high-end real estate editorials.

- **Says:** authority, publication, expert judgement.
- **Risk:** the lowest of the three. Playfair holds up well at both large and
  medium sizes, and Inter is probably the most legible sans around.
- **When:** a sensible default if you don't want to take a gamble. It's the best
  compromise between character and safety.

### C — "Maison" · Bodoni Moda + Outfit ExtraLight

Didone: extreme contrast between thick and thin strokes, hairline serifs, a rigidly
vertical axis. It's the typeface of fashion and jewellery.

- **Says:** overt luxury, brand, object of desire.
- **Risk:** the highest. The hairline serifs disappear below a certain size and
  on a low-contrast background. On a long title the size drops (because of the width
  guard) and the typeface loses exactly what makes it interesting.
- **When:** if the client is a luxury charter brand, not a broker.
  On "BLUE HARBOUR YACHTS" — a long title — it's the least favoured.

---

## How to choose

Look at `assets/fonts/proofs/proofs-comparison.png` on the phone, vertical,
at arm's length. That's how it will be seen.

Then answer one question only: **who has to think "these people are serious"?**
The broker who replied to you, or the end buyer? A is for the first, C is for
the second, B speaks to both.

## Airbnb: no serif proposal

For short lets the serif is the wrong choice. Someone booking three nights
scans, doesn't read: you need a sans with a solid weight and high opacity. The
`airbnb` preset uses **Outfit** (Regular for the title, Light for the rest) on a
warm brown background `0x1C1712`, with quicker entrances. There's no choice to make here:
this is the system.

## If you want to add a font

**Static** instances only (not variable fonts: libfreetype uses the default
instance and a "Light" comes out Regular), only a licence that allows commercial use,
and update `assets/fonts/LICENSES.md`. The command to download them is documented there.
