# After Hours — website proposal

Single-page demo site for [@afterhoursdecor](https://instagram.com/afterhoursdecor) (event decor & design studio, Maputo).
Static HTML/CSS/JS, no build step. Libraries are vendored in `vendor/` (GSAP 3.13 + ScrollTrigger + Draggable, Lenis 1.1, Three.js r170); fonts load from Google Fonts. Design rules live in `DESIGN.md`.

## Run
    python3 -m http.server 5173
    # open http://localhost:5173

## Structure
- `index.html`: embossed cover (swings open on scroll), opening page, five plates, samples table, enquiry card, back cover.
- `js/cover.js`: Three.js blind-emboss cover. The wordmark is a height map lit by a raking light that follows the pointer.
- `js/main.js`: Lenis scroll, the cover swing, plate scrubs, draggable samples, and the enquiry form.
- `assets/instagram/`: raw downloads from the public profile (gallery-dl, with metadata JSON).
- `assets/img/`: crops used by the site; `assets/img/mat/` holds material samples cut from her photos.
- `archive/v1/`: the first version.

## Before launch
- Set `WHATSAPP` in `js/main.js` (digits only, e.g. 2588XXXXXXXX). While empty, WhatsApp buttons fall back to Instagram DM and the brief is copied to the clipboard.
- Copy is in Portuguese, adapted from the studio's own captions. Process steps and contact blurb are proposals to confirm with the client.
