# Notes

## How the pages work
- `index.html` (top of the site) is the **live page** for her. It's a cozy
  "getting ready" note for now.
- `studio-test/` is the **test page**. All new work goes here first.
- `studio-test/combos.html` is the hidden "check every combo" page (not linked
  from anywhere).
- **Publish** = copy everything in `studio-test/` to the top of the site
  (except `combos.html` stays test-only). Only when Nez says "publish".

## Drawing rules (so nothing looks awkward)
- One drawing box: 300 × 420. Every piece uses the same joining points:
  shoulders (112,90)/(188,90), armholes (106,118)/(194,118),
  waist (124,172)/(176,172).
- Sleeves are drawn once (left) and mirrored.
- Draw order: dress form → skirt → sleeves → bodice.
- All pieces live in `studio-test/js/dress.js`. Adding a piece = adding one
  entry there; it shows up in the studio and on the combo page by itself.

## Done
- **Step 1a (tiny first step)**
  - Dress form on a stand, striped wallpaper, wooden floor, soft shadow.
  - 2 bodices (Rounded, Laced), 2 sleeves (Puff, Bishop), 2 skirts (A-line, Full).
  - 8 colors as thread spools (Stargazer, Rosewood, Sage, Dusk Blue, Plum,
    Oat, Marigold, Ink). One color for the whole dress.
  - Soft shading, fold lines and little dashed stitches on every piece.
  - Small sway when a piece or color changes.
  - Her dress is remembered on her phone between visits.
  - Check-every-combo page: all 8 combos, any color, "mix colors per part",
    "show joining points".

## Next (rest of build-order step 1)
1. Different color per part (bodice / sleeves / skirt) on the fabric shelf.
2. A few prints (gingham, dots, stripes) as fabric.
3. Quick automatic cutting + sewing animations between steps.
4. Decorating drawer: first trims (lace along the hem, buttons, a bow), Neat
   mode first, with undo.
5. "See it sway" finish moment + save to scrapbook.
6. Then: neckline tab and more pieces, Stargazer swatch with its rose center.
