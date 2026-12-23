# The homepage film

`assets/gaatha-film-1080.mp4` (desktop) and `assets/gaatha-film-720.mp4` (phones) are drawn by
`film.js`, one frame at a time, and rendered by `make.js`. Nothing is edited by hand, so a new picture
means a new render, not a new edit.

- `graphics/` — pictures dropped here fill the picture slots in the collage and the book, in file-name order.
  Slots without a picture show a reel.
- `sites/` — tall captures of client websites, desktop (`-d`) and phone (`-m`).
- `logos/` — client logos. `reels.json` — which reels are used.
- `film.js` — scenes in order: tiles, logo, headline, laptop, phones, collage, book, clients, end card.

```
node build/film/make.js --still 12.5 /tmp/frame.jpg   # check one moment
node build/film/make.js                               # full render, about 5 minutes
```
