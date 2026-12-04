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
- The stage lives in `studio-test/js/room.js` (390 × 520 box plus 70 of
  headroom for the title; the dress form's pedestal sits at (195, 458)).
- Fonts are stored in `studio-test/fonts/` (Cormorant Garamond for titles and
  names, Jost for small labels; both free to use, licenses included).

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

- **Step 1d (mix and match)**: a "which part" row (Whole dress, Bodice,
  Sleeves, Skirt) on the Polish and Prints tabs, so every part can have its
  own polish and print. New Prints tab with fabric squares: Plain, Gingham,
  Polka Dots, Hearts, Candy Stripe, Starry. Prints are white on most colors
  and a deeper tone on very light ones (Pearl, Butter...). Prints live in
  `PRINTS` in `dress.js`; one small tile each.

- **Step 1e (Swan Lake look)**: replaced the Y2K bedroom with a ballet stage:
  moonlit lake backdrop with swans (two make a heart), velvet curtains with
  gold tassels, gold valance, wooden stage, spotlight, footlights, drifting
  feathers. Ivory-and-gold programme panel. New classical **Tutu** skirt with
  a second layer of net. Pieces renamed (Sweetheart, Odette, Petal, Bishop,
  Romantic, Ballgown, Tutu). Colors are 12 silk ribbon spools (Ballet Slipper,
  Stargazer, Rose Quartz, Dusty Rose, Odette White, Champagne, Gold Leaf,
  Moonlight, Lilac Mist, Lake Blue, Plum Velvet, Odile Black). Prints: Plain,
  Pearl Dots, Pinstripe, Lattice, Starlight, Feathers. Very light colors get
  gentler shadows so white stays white.

- **Step 1f (first trims + undo)**: new Trims tab. Pearls (neckline, waist,
  cuffs, hem), Lace (neckline, cuffs, hem), Satin Bow (neckline, waist). Tap
  to add, tap again to remove. Trims follow each piece's real edges (`edges`
  on every piece in `dress.js`), so they never float. The bow is ivory, or
  dusty rose on very light bodices. Undo button on the stage undoes any
  change (pieces, colors, prints, trims), and is remembered between visits.
- **Step 1f fix**: lace redrawn as real lace edging (woven band, round
  scallops, eyelet holes, picot dots). Quick taps no longer zoom the page on
  phones (double-tap zoom off). Pinch-zoom stays allowed (needed for
  decorating on a phone).
- **Stage zoom**: pinch on the stage zooms only the stage (panel and page
  stay still), up to 4×; one finger moves the view while zoomed; mouse wheel
  zooms on laptops; +, − and Fit buttons. The title fades while zoomed.
  Code in `studio-test/js/zoom.js` (changes the stage's viewBox, so it stays
  sharp). When Freestyle comes: one finger on a decoration moves the
  decoration, two fingers move the view.
- **Step 1g (curtain call)**: a "Bravo!" card shows the date and a
  suggested ballet name (tap the arrow for another, or type her own). "Add to
  scrapbook" saves the dress (kept in the browser); "Keep designing" goes
  back to the studio.
- **Step 1g, take 2 (cuter curtain call)**: a gold rope with a tassel and a
  "Curtain call" tag hangs at the side of the stage. Pull it down and let go
  (or just tap it). A velvet drop curtain (pleats, velvet pile, gold braid and
  fringe) falls with a soft bounce, then rises gathering into swags with
  little tassels. Behind it the house lights dim and the spotlight finds the
  dress; sparkles fly out and the skirt swings like real fabric (the bodice
  stays still, no more squashing). Code: `dropCurtain` / `setDropCurtain` in
  `room.js`, the cord and timing in `app.js`.
- **Step 1h (scrapbook, replaced in 1i)**: a "Scrapbook" button at the top left of the
  stage (and "Open scrapbook" on the Bravo card after saving). An album page
  with every saved dress as a mounted photo with gold corners, newest first,
  name and date. Tap one to see it large with "Make it again" (puts it back
  on the form; Undo brings back the dress from before) and "Take it out of
  the scrapbook" (asks first). Kind empty page when nothing is saved yet.
  Saved in the browser (`atelier.scrapbook.v1`).
- **Step 1i (shoes, wardrobe, redo)**: the scrapbook became a costume
  wardrobe. A pair of pink satin pointe shoes with a "Wardrobe" tag sits on
  the stage floor (bottom left). Tap them: velvet curtains close from the
  sides over the whole screen, then open on the wardrobe: an ivory armoire
  with a gold rail, every saved dress on a padded hanger with a name tag
  (newest first). Slide along the rail and the dresses sway; arrows and the
  mouse wheel work on laptops. Tap a dress to bring it forward: "Wear it
  again", "Back to the wardrobe", "Take it off the rail" (asks first).
  Undo moved to the right with a new Redo, above the zoom buttons; zoom out
  and Fit only show while zoomed, and the pull cord tucks away while zoomed.
  The Bravo card now says "Hang it in the wardrobe".
- **Step 1j (doors, paints, cuter shoes)**: the wardrobe has real doors
  with carved arched panels and glowing gold handles. She arrives with the
  doors shut; they swing open as the curtains part. To leave, tap a door or
  its "To the stage" tag: the doors swing shut, the curtains close and open
  on the stage (no more "Back to the stage" button). Six paint pots on the
  bottom shelf repaint the wardrobe (Ivory, Blush, Champagne, Lilac, Lake
  Blue, Plum), remembered in `atelier.wardrobe.v1`. Cuter pointe shoes (little
  satin bows, curly ribbons, a sparkle): the ribbons twirl on hover and when
  tapped. The curtain-call tassel bounces on hover.
- **Step 1k (dancing shoes, inside paint, phone curtain call)**: the pointe
  shoes now stand on their toes with crossed ribbons tied in bows; on hover
  or tap they do little steps on pointe (a bourree) before the curtains
  close. The tassel's bounce now really shows (it had been hidden behind
  the sway animation) and also happens when it is touched. The wardrobe has
  "Outside / Inside" on the shelf: paint the wood and the velvet lining
  separately (lining: Rose, Blush, Cream, Lilac, Lake Blue, Plum). On phones
  the menu disappears while the curtain is down, so the curtain call fills
  the screen, and slides back up after "Keep designing"; tall stages get
  velvet above the valance and the curtain rises fully out of sight.
- **Step 1l (smooth phone curtain call)**: on phones and iPads held upright,
  pulling the tassel now glides the menu away while the stage gently zooms in
  until it fills the whole screen; then the curtain falls. After "Keep
  designing" the stage zooms back out and the menu glides back. The title
  sign stays up during the show, and zooming is paused while it plays.
- Tried other art styles (ink & cel, watercolor sketch) in a test page; Nez
  preferred the current look, so the test was removed.

## Brief checklist (from PLAN.md)

### The vision
- [x] Plays in a phone browser from one link, one finger (also laptop and iPad)
- [x] Nothing can be failed; Undo and Redo for every change
- [x] All visuals drawn in code
- [x] A look of our own (now Swan Lake ballet theatre)
- [ ] Most options for her favorites: fabric, color, decorating (started:
      12 colors, 6 prints, 3 trims)

### Two ways to play
- [ ] Free making as its own mode (the studio works like it, but there is no
      title screen to choose it from)
- [ ] Story route: 4–6 customers, 2–3 requests each, letters and notes

### Rating and rewards
- [ ] Style labels on every piece, fabric and trim
- [ ] 1–5 stars and a kind note for story dresses
- [x] Scrapbook of every finished dress (as a costume wardrobe)
- [ ] Rosette with a tiny stargazer lily for five-star dresses
- [x] No money, shop or unlocks

### The steps of making a dress
- [ ] 1. Sketchbook: bodice 2 of ~5, sleeves 2 of ~6, skirt 3 of ~6,
      neckline/collar 0 of ~5, extra layer (overskirt, petticoat, train) 0
- [ ] 2. Fabric and color: 12 of ~30–40 colors; per-part color and print done;
      prints 6 (florals and damask still to do); "mix your own" jar to do;
      Stargazer swatch exists but not yet with its deeper rose center
- [ ] 3. Cutting: automatic scissors animation; "Let me do it" later
- [ ] 4. Sewing: automatic needle animation; "Let me do it" later
- [ ] 5. Decorating: pearls, lace and satin bow done (Neat placement, Undo).
      To do: buttons, cord, flowers, appliqué, stargazer lily appliqué,
      Neat / Freestyle switch
- [x] 6. Finished: the dress twirls and sparkles on the form (curtain call)

### Screens
- [ ] Title (Free Making, Story, Scrapbook)
- [x] Sketchbook tabs with live preview (bodice, sleeves, skirt; neckline
      and extra layer tabs still to come)
- [x] Fabric shelf (colors and prints, which part gets which)
- [ ] Cutting table
- [ ] Sewing / dress form step
- [x] Decorating drawer (Trims tab), Undo (Freestyle still to come)
- [ ] Finished screen: backdrops (plain, gradient, starry night, own photo),
      sway, save a picture, add to scrapbook
- [x] Scrapbook (the wardrobe)
- [ ] Story letters

### How it should look
- [x] Flat front view, soft shading, shadow, shiny trims
- [x] See-through layers (tutu net; more with overskirts later)
- [x] "Twirl": gentle twirl-and-sparkle at the curtain call

### The "nothing looks awkward" rule
- [x] Every piece meets at the same joining points
- [x] Trims follow each piece's real edge and never float
- [ ] Freestyle decorations can't leave the dress (Freestyle not built yet)
- [x] Color shelf picked so colors go together
- [x] Hidden "check every combo" page

### Sound
- [ ] Snip, sewing-machine hum, paper rustle, five-star chime; one mute button

### Build order
- [ ] 1. First playable: sketchbook, fabric and color, decorate, curtain call
      and wardrobe done; still to do: quick cutting and sewing animations
- [ ] 2. Finished screen: backdrops and save-a-picture
- [ ] 3. "Let me do it" for cutting and sewing
- [ ] 4. Story route
- [ ] 5. Polish: more pieces, trims and prints; stargazer lily touches

### Extras we added along the way
- Laptop and iPad layout; stays light in browser dark mode; fits narrow
  phones; quick taps don't zoom but pinch-zoom works; dress remembered
  between visits; VS Code + Live Server setup for working on a laptop.

## Next
1. Quick automatic cutting + sewing animations between steps.
   (That finishes build step 1.)
2. More trims: rhinestones, gold cord, flowers, a stargazer lily appliqué,
   feather trim; Freestyle placement (drag anywhere, stays on the dress).
3. More prints (florals, damask, lace) and more ballet pieces.
4. A "mix your own" jar for custom colors.
5. Soft sounds and a mute button.
