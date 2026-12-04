# Notes

## How the pages work
- `index.html` (top of the site) is the **live page** for her. It's a cozy
  "getting ready" note for now.
- `studio-test/` is the **test page**. All new work goes here first.
- `studio-test/combos.html` is the hidden "check every combo" page (not linked
  from anywhere).
- **Publish** = copy everything in `studio-test/` to the top of the site
  (except `combos.html` stays test-only). Only when Nez says "publish".
- Every update: bump the `?v=` number on the style and script links in the
  HTML pages, so phones load the fresh files instead of old saved ones.
- Work branch: `nez-studio`. Nez opens the pull request and merges with
  "Rebase and merge".

## Drawing rules (so nothing looks awkward)
- One drawing box for the dress: 300 × 420. Every piece uses the same joining
  points: shoulders (112,90)/(188,90), armholes (106,118)/(194,118),
  waist (124,172)/(176,172).
- Sleeves are drawn once (left) and mirrored.
- Draw order: dress form → skirt → sleeves → bodice.
- Every piece gets satin shading: sheen, soft fold shadows + highlights, a rim
  shadow, and dashed top-stitching.
- All pieces live in `studio-test/js/dress.js`. Adding a piece = adding one
  entry there; it shows up in the studio, as a sticker, and on the combo page.
- The room lives in `studio-test/js/room.js` (390 × 520 box; the dress form
  stands on the rug at (195, 458)).
- Fonts are stored in `studio-test/fonts/` (Pacifico for the title, Fredoka
  for everything else; both free to use, licenses included).

## Done
- **Step 1a (tiny first step)**: dress form, 2 bodices, 2 sleeves, 2 skirts,
  colors, check-every-combo page.
- **Step 1b (new look)**: Y2K dream bedroom
  - Room: heart-and-sparkle wallpaper, arched window with clouds and ruffled
    curtains, bulb mirror, lava lamp (blobs float), marabou pouf, checkerboard
    floor, fluffy rug, butterflies, twinkling sparkles.
  - Glossy pink pedestal, velvet form, chrome pole, gold star on top.
  - Satin dress with folds, shine and a soft shadow so it pops.
  - Script title sign + "on Stargazer Lane" pill.
  - Vanity drawer: chunky candy tabs (Bodice, Sleeves, Skirt, Polish).
  - Pieces are die-cut stickers on a holographic sheet (Sweetie, Corset,
    Bubble, Angel, Swing, Princess).
  - Colors are 12 nail-polish bottles (Stargazer, Bubblegum, Dollhouse,
    Cherry Gloss, Peach Fizz, Butter, Mint Chip, Baby Blue, Lilac Dream,
    Pearl, Chrome, Midnight).

- **Step 1c (fits every screen)**: the whole dress and title always show on
  any phone, tablet or laptop; laptops and sideways tablets get the room on
  the left and the vanity on the right; the page stays light even when a
  browser's dark mode is on.

## Next
1. Hear what Nez thinks of the new look and adjust.
2. Different polish per part (bodice / sleeves / skirt).
3. Prints: gingham, polka dots, stripes, hearts, leopard?
4. Quick automatic cutting + sewing animations between steps.
5. Decorating: first trims (lace hem, pearls, a bow, rhinestones), Neat mode
   first, with undo.
6. "See it twirl" finish moment + save to scrapbook.
7. Soft sounds and a mute button.
