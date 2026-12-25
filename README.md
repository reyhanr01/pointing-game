# They Point At You 👉

A little game: the whole page is a photo of people pointing. Hold your
cursor still at any spot (or tap, on a phone), wait a moment, and the
photo zooms so the finger points EXACTLY at your cursor. Move again,
hold still, and they re-aim.

## How the trick works

The photos never rotate and never slide — the only motion allowed is
zooming in or out. That still permits exact aim: when a photo zooms
about the center of the screen, the pointing hand travels along a line
from the center, so for the right photo there is one zoom level where
the finger's line passes precisely through your cursor.

The app keeps a pool of 188 calibrated pointing shots (94 landscape
photos plus mirrored copies), all real photos from Pexels, plus 10
point-at-the-camera shots for when your cursor sits near the middle. Every photo
knows its knuckle and fingertip positions, measured from the actual
pixels, and its finger's TRUE angle (corrected for the photo's aspect
ratio — ignoring that skews angles by up to ~11°). When your cursor
settles, the app:

1. solves, for every photo in the pool, the exact zoom level that would put
   your cursor on the finger's ray,
2. scores each candidate — zoom near 1× looks most natural, the
   fingertip must not overshoot your cursor, hand and fingertip stay
   on screen, person-scale photos beat giant close-up hands,
3. crossfades to the winner with a gentle zoom settle into exact aim.

A blurred copy of the photo fills the background, and when your cursor
sits near the middle you get someone pointing straight at the camera.
Simulated over a dense grid of cursor spots on common desktop
screens, 97-98% of spots land within 2px of the finger's ray and
~99% within 6px; the worst spots (upper-middle of the screen) are
off by about a dozen pixels at 1440x900.

## Photos

Real, freely-licensed photos from [Pexels](https://www.pexels.com/license/)
(free to use, no attribution required — thanks to the photographers
there). 94 gathered landscape photos pointing in measured directions — up,
down, sideways, diagonal — each with a horizontally-mirrored twin,
for 188 aimable shots, plus 10 people pointing straight at the camera. Each
directional photo was calibrated from the actual image: knuckle and
fingertip located in the pixels, finger angle computed in true pixel
space.

## Run it

Open `index.html` in any browser (or visit the GitHub Pages link),
hover somewhere, and hold still.

## Files

- `index.html` — two stacked full-screen photos (for crossfading), a
  lock-on ring, and the intro hint
- `styles.css` — oversized photos, zoom-only motion, the filling
  progress ring, vignette
- `app.js` — cursor settle detection (2.5 s mouse, tap on touch),
  zoom-solve aim math, calibrated photo pool
- `img/` — 198 photos: 188 directional (94 real photos + mirrors) and
  10 pointing at the camera (a core set loads first, the rest follow
  immediately; aim uses the whole pool from the start)
- `tools/` — coverage simulator and preview renderer used to verify aim
