# The homepage film

`assets/gaatha-film-1080.mp4` (desktop) and `assets/gaatha-film-720.mp4` (phones) are drawn by
`film.js`, one frame at a time, and rendered by `make.js`. Nothing is edited by hand, so a new picture
means a new render, not a new edit.

- `graphics/` — pictures dropped here fill the picture slots in the collage and the book, in file-name order.
  Slots without a picture show a reel.
- `sites/` — tall captures of client websites, desktop (`-d`) and phone (`-m`).
- `logos/` — client logos. `reels.json` — which reels are used.
- `film.js` — the running order: when each scene starts and how one hands over to the next.
- `opening.js` (gold word, arches, logo), `silk.js`, `devices.js` (laptop, phones), `work.js` (cards, book,
  clients), `ending.js` (logo in metal, loops into the start) — the scenes, built in 3D. `logo.path` is the logo outline.
- `kit.js` — light, materials, type and the lens. Every frame is an average of 14 to 32 pictures, which is where
  the motion blur and the soft focus come from.
- `three/` — the parts of three.js (MIT) the film uses.
- `deva.woff2` is Mukta (OFL). The chapter words are रूप (form), गति (motion), कला (craft) and कथा (story).

```
node build/film/make.js --still 12.5 /tmp/frame.jpg   # check one moment
node build/film/make.js                               # full render, about 25 minutes
node build/film/make.js --only 0-9.8,34-40              # draw only these seconds again
node build/film/make.js --encode                      # only compress again, a few minutes
```

## Homepage cards

The moving pieces on the homepage feature cards use the same kit. Scenes are in `cards.js`, one per card, and each ends where it began so it loops.

    node build/film/make-cards.js                  draw all of them into assets/cards/
    node build/film/make-cards.js yantra pal       only these two
    node build/film/make-cards.js --look 0.3 out.png yantra   one frame, to check a change

Which card shows which piece, its Hindi word and its line are in `FEATURES` in `build/build.js`. The words are drawn shapes in `content/words.json`.
