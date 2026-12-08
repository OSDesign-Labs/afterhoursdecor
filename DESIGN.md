# After Hours: design contract

## Idea
The site is After Hours' printed folio. It opens on the blind-embossed oxblood cover from her profile picture, and that cover swings open as you scroll. Inside, each discipline is a plate laid out the way her Instagram carousel is: a photograph on cream stock with a two-line caption set beneath it, in her own words.

## Signature detail
The cover is embossed and lit by a raking light. In WebGL, the light follows the pointer like a lamp held over the paper (when idle, it drifts on its own). Nothing else on the site competes with it.

## Colour (60 / 30 / 10)
| Name    | Hex       | Role |
|---------|-----------|------|
| Stock   | `#F6F0E6` | Page paper, sampled from her posts. About 60%. |
| Oxblood | `#34080F` | Covers, primary button, sampled from her logo. About 30%. |
| Ink     | `#2A2320` | Body text, the warm near-black of her captions. |
| Wine    | `#6E1A24` | Secondary headings, rules, hover. |
| Cobalt  | `#2238B8` | The one sharp accent (her glassware): links, focus, chosen samples. Under 10%. |

Muted text is `#6A5D56` on Stock (about 5.6:1, so it passes AA).

## Type
- **Libre Caslon Display**, 400: headings only, very large (56–132px).
- **Libre Caslon Text**, 400/700 and italic: body, captions, UI. Captions copy her post captions, with a regular title and a smaller second line beneath.
- **Marcellus**: only the wordmark (the embossed cover and the nav mark), as the nearest free face to her flared logo caps.
- Scale jumps by about 3x: 15 / 17 / 22 / 56+. Sentence case everywhere. No letter-spaced all-caps labels.

## Layout
A 12-column page with generous margins. Plates sit at different widths and heights, never as a row of identical cards. The section order follows the folio, not a SaaS template: cover, opening statement, plates, samples, enquiry card, back cover.

## Motion
- One orchestrated moment: the cover opens, rotating on its spine as you scroll.
- Plates: each photo settles inside its frame (a slight scale), scrubbed to the scroll. Text does not fade up.
- Samples can be dragged around the table.
- No bounce. Easing is `expo.out` or `power2`. `prefers-reduced-motion` turns off the cover rotation, the scrubs and the idle light drift.

## Banned here
Pill badges and pill buttons, uppercase letter-spaced eyebrows, one italic accent word in headlines, 01/02/03 numbering, arrow glyphs in links, custom cursor blobs, marquees, percentage loaders, gradient blobs, glassmorphism, identical card rows, and slogans written by us. All copy comes from her captions, or is plain and practical (the enquiry form).
