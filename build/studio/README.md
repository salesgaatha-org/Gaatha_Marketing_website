# Studio: the pictures on the site

Every service, practice, guide and case-study picture is a small 3D set drawn here, with real client work on the screens and boards.

    node build/studio/make-screens.js                     1. draw the device screens (screens.html)
    node build/studio/make-pics.js p-pouch p-box p-jar p-bottle p-set p-shopf p-pouchw    2. products used on some screens
    node build/studio/make-pics.js list                   names of every picture
    node build/studio/make-pics.js --look out.png a b     quick contact sheet of a and b
    node build/studio/make-pics.js a b                    final pictures, straight into assets/
    node build/studio/make-open.js                        the homepage laptop that opens as you scroll

- `shots.js` one set per service, plus `c-*` for case studies. `pics.js` the tools and the seven practices (`g-*`); `-wide` and `-tall` are the big cards, `w-*` the three on /work.
- `covers.json` which set, colour and angle each guide uses.
- `/assets/posts/` holds the client designs, listed in `content/creatives.json`. Add a design there and it shows on /branding and on that client's case study.
- `out/` is scratch and is not committed.
