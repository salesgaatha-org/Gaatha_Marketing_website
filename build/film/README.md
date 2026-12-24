# The homepage film

`assets/gaatha-film-1080.mp4` (desktop) and `assets/gaatha-film-720.mp4` (phones) are drawn by
`film.js`, one frame at a time, and rendered by `make.js`. Nothing is edited by hand, so a new picture
means a new render, not a new edit. The same scenes also make the tall Instagram reel (`--reel`): `V` in `kit.js` is
true there, and each scene says how it sits in the tall frame. The reel shows one more website and is not kept in the repo.

- `graphics/` — pictures dropped here fill the picture slots in the collage and the book, in file-name order.
  Slots without a picture show a reel.
- `sites/` — tall captures of client websites, desktop (`-d`) and phone (`-m`).
- `logos/` — client logos. `reels.json` — which reels are used (`name@8.4` starts 8.4 seconds in). No Aathrr reels: the client's reels stay out of the film.
- Reel only: `hook.js` (the first seconds; `B` is one beat) and `music.py` (the music, made from scratch, 128 beats a
  minute). `ON` in `film.js` says which beat each scene lands on; move a scene and the music has to move with it.
  `designs.js` is the wall of static designs (from `assets/posts`). `sites/many-*.webp` is the page behind "and many more."
- `film.js` — the running order: how long each scene lasts and how one hands over to the next.
- The websites on the laptop are the list at the top of `devices.js`; each one adds 1.8 seconds.
- `opening.js` (the logo), `devices.js` (laptop, phones), `work.js` (cards, book,
  clients), `ending.js` (logo in metal, loops into the start) — the scenes, built in 3D. `logo.path` is the logo outline.
- `kit.js` — light, materials, type and the lens. Every frame is an average of 14 to 32 pictures, which is where
  the motion blur and the soft focus come from.
- `three/` — the parts of three.js (MIT) the film uses.
- `deva.woff2` is Mukta (OFL). The chapter words are रूप (form), गति (motion), कला (craft) and कथा (story).

```
node build/film/make.js --still 12.5,20 /tmp/frame.jpg   # check single moments
node build/film/make.js                               # full render, about 25 minutes
node build/film/make.js --reel /tmp/reel.mp4            # the tall version for Instagram, about 25 minutes
node build/film/make.js --only 0-9.8,34-40              # draw only these seconds again
node build/film/make.js --encode                      # only compress again, a few minutes
```

## Homepage cards
