# Website pages: /websites/<name>

Each client website has a page showing its screens on a wall you can drag
(`gaatha-wall.js`, `gaatha-wall.css`). `node build/build.js` writes the pages.

To add a website, or refresh one after a redesign:

1. Add the site to the list in `shoot.js`: scroll positions of its homepage
   sections, its inner pages, and its phone pages.
2. Run `OUT=/some/folder node build/screens/shoot.js <name>`. Check every picture.
   Leave out contact details, client logos and half-loaded screens.
3. Save the good ones as WebP in `assets/websites/screens/<name>/`: 1440×900 for
   desktop, 640×1385 for phone.
4. List them in `content/website-screens.json` with a title each. The first one is
   the homepage and opens the page. `<name>` is the file name of the website's video.
5. Run `node build/build.js`.

A website without an entry here still shows on /websites and links to the live site.
