# The homepage film

`assets/gaatha-film-1080.mp4` (desktop) and `assets/gaatha-film-720.mp4` (phones) are drawn by
`film.js`, one frame at a time, and rendered by `make.js`. Nothing is edited by hand, so a new picture
means a new render, not a new edit.

- `graphics/` — pictures dropped here fill the picture slots in the collage and the book, in file-name order.
  Slots without a picture show a reel.
- `sites/` — tall captures of client websites, desktop (`-d`) and phone (`-m`).
- `logos/` — client logos. `reels.json` — which reels are used.
- `film.js` — the running order: when each scene starts and how one hands over to the next.
- `opening.js` (word, tiles, arches, logo), `devices.js` (headline, laptop, phones), `work.js` (cards, book,
  clients, end card) — the scenes, built in 3D.
- `kit.js` — light, materials, type and the lens. Every frame is an average of 14 to 32 pictures, which is where
  the motion blur and the soft focus come from.
- `three/` — the parts of three.js (MIT) the film uses.
- `deva.woff2` is Mukta (OFL). The chapter words are रूप (form), गति (motion), कला (craft) and कथा (story).

```
node build/film/make.js --still 12.5 /tmp/frame.jpg   # check one moment
node build/film/make.js                               # full render, about 25 minutes
```
