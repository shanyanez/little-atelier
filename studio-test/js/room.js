/*
 * The stage the dress form stands on: a moonlit lake painted on the
 * backdrop, dusty-rose velvet curtains, gold trim, footlights and drifting
 * feathers. 390 x 520 box plus 70 of headroom above for the title.
 * The whole box is always shown (any screen shape); backdrop, curtains and
 * floor carry on past its edges to fill the screen.
 * The dress form's pedestal sits at (195, 458).
 */
(function () {
  var W = 390, H = 520, TOP = -70;
  var VELVET = '#c98a93', VELVET_DK = '#8f5260', GOLD = '#cdab68';

  function star4(cx, cy, s, fill, cls) {
    return '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')"><path class="' + (cls || '') + '" d="M0,-6 Q1,-1 6,0 Q1,1 0,6 Q-1,1 -6,0 Q-1,-1 0,-6Z" fill="' + fill + '"/></g>';
  }

  // a swan gliding right; mirror it to glide left
  function swan(x, y, sc, flip) {
    var t = 'translate(' + x + ',' + y + ') scale(' + (flip ? -sc : sc) + ',' + sc + ')';
    var body = 'M0,-2 Q2,4 14,4 Q24,4 24,-2 Q22,-1 20,-2 C18,-8 22,-14 18,-17 C15,-19 12,-17 11,-15 L8,-14 L11.5,-13.5 C14,-15 17,-14 16,-10 C15,-6 16,-3 17,-2 Q10,-4 4,-7 Q1,-6 0,-2 Z';
    return '<g transform="' + t + '">' +
      '<path d="' + body + '" transform="translate(0,9) scale(1,-.5)" fill="#fff" opacity=".22"/>' +
      '<path d="' + body + '" fill="#fffaf4"/>' +
      '<path d="M8,-14 L5.5,-13.6 L8.4,-12.8 Z" fill="#e0a25a"/>' +
      '<path d="M4,-4 Q10,-1 16,-2" fill="none" stroke="#d9cfe0" stroke-width=".8"/>' +
      '</g>';
  }

  function backdrop() {
    var s = '';
    s += '<rect x="-800" y="' + (TOP - 900) + '" width="' + (W + 1600) + '" height="' + (300 - TOP + 900) + '" fill="url(#st_sky)"/>';
    // stars
    var stars = [[70, -20], [120, 20], [168, -36], [300, -10], [330, 40], [96, 80], [205, 30], [356, 110], [40, 130], [150, 120]];
    stars.forEach(function (p, i) {
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? .9 : 1.4) + '" fill="#fff" class="tw' + (i % 3 ? ' tw' + (i % 3 + 1) : '') + '"/>';
    });
    // the moon
    s += '<circle cx="262" cy="64" r="58" fill="#fff4ea" opacity=".18" filter="url(#st_glow)"/>';
    s += '<circle cx="262" cy="64" r="26" fill="#fff8ef"/>';
    s += '<circle cx="254" cy="58" r="5" fill="#f1e4dc" opacity=".7"/><circle cx="270" cy="72" r="3.5" fill="#f1e4dc" opacity=".7"/>';
    // far hills and trees, painted soft
    s += '<path d="M-800,236 L-800,214 C-200,206 -40,196 20,204 C60,180 92,196 120,206 C160,196 200,212 240,204 C276,188 316,198 350,206 C420,196 600,206 1190,212 L1190,236 Z" fill="#9a84a8" opacity=".75"/>';
    s += '<path d="M-800,236 L-800,222 C-100,222 0,214 40,220 C70,206 96,218 130,222 C200,216 240,224 300,218 C330,210 360,220 400,222 C600,220 900,224 1190,224 L1190,236 Z" fill="#7f6b93" opacity=".85"/>';
    // the lake
    s += '<rect x="-800" y="232" width="' + (W + 1600) + '" height="70" fill="url(#st_lake)"/>';
    for (var i = 0; i < 9; i++) {
      var w = 34 - i * 3;
      s += '<rect x="' + (262 - w / 2) + '" y="' + (240 + i * 6.5) + '" width="' + w + '" height="1.6" rx=".8" fill="#fff8ef" opacity="' + (0.75 - i * 0.07).toFixed(2) + '"/>';
    }
    // two swans meeting: their necks make a heart
    s += swan(46, 268, .95, false) + swan(94, 268, .95, true);
    s += swan(330, 286, .7, true);
    return s;
  }

  function floor() {
    var top = 300, bot = H + 40, vx = 195, vy = 40, s = '';
    s += '<rect x="-800" y="' + top + '" width="' + (W + 1600) + '" height="' + (bot - top + 400) + '" fill="url(#st_wood)"/>';
    function xAt(xb, y) { return vx + (xb - vx) * (y - vy) / (bot - vy); }
    for (var c = -40; c <= 40; c++) {
      var xb = vx + c * 34;
      s += '<path d="M' + xAt(xb, top).toFixed(1) + ',' + top + ' L' + xb.toFixed(1) + ',' + bot + '" stroke="#9f7266" stroke-opacity=".28" stroke-width="1"/>';
    }
    [318, 344, 380, 428].forEach(function (y) {
      s += '<rect x="-800" y="' + y + '" width="' + (W + 1600) + '" height=".8" fill="#9f7266" opacity=".14"/>';
    });
    s += '<rect x="-800" y="' + top + '" width="' + (W + 1600) + '" height="40" fill="url(#st_floorShine)"/>';
    // a pool of light where the dress stands
    s += '<ellipse cx="195" cy="458" rx="150" ry="34" fill="url(#st_pool)"/>';
    // stage lip and footlights
    s += '<rect x="-800" y="500" width="' + (W + 1600) + '" height="8" fill="#b8848a"/>';
    s += '<rect x="-800" y="508" width="' + (W + 1600) + '" height="600" fill="#4a2f3d"/>';
    s += '<rect x="-800" y="500" width="' + (W + 1600) + '" height="1.5" fill="' + GOLD + '"/>';
    for (var x = -785; x < W + 800; x += 46) {
      s += '<ellipse cx="' + x + '" cy="500" rx="16" ry="9" fill="#fff1d6" opacity=".35" filter="url(#st_glow)"/>';
      s += '<path d="M' + (x - 8) + ',502 Q' + x + ',491 ' + (x + 8) + ',502 Z" fill="#fff6e4"/>';
    }
    return s;
  }

  function curtain(mirror) {
    var t = mirror ? ' transform="translate(' + W + ',0) scale(-1,1)"' : '';
    var d = 'M-800,' + TOP + ' L64,' + TOP + ' C62,30 38,150 18,214 C34,246 50,282 60,316 L-800,316 Z';
    var s = '<g' + t + '>';
    s += '<path d="' + d + '" fill="' + VELVET + '"/>';
    s += '<path d="' + d + '" fill="url(#st_folds)"/>';
    s += '<path d="' + d + '" fill="url(#st_curtainShade)"/>';
    // gold rope tie-back with a tassel
    s += '<path d="M-20,206 Q6,222 22,212" fill="none" stroke="' + GOLD + '" stroke-width="4" stroke-linecap="round"/>';
    s += '<path d="M-20,206 Q6,222 22,212" fill="none" stroke="#f4e2b4" stroke-width="1.2" stroke-dasharray="2 3" stroke-linecap="round"/>';
    s += '<circle cx="22" cy="214" r="4.5" fill="' + GOLD + '"/>';
    s += '<path d="M18,217 L14,244 Q22,248 30,244 L26,217 Z" fill="' + GOLD + '"/>';
    s += '<path d="M17,236 L27,236" stroke="#9c7a3c" stroke-width="1"/>';
    s += '</g>';
    return s;
  }

  function valance() {
    var y0 = TOP, y1 = TOP + 44, s = '';
    var d = 'M-800,' + y0 + ' L1190,' + y0 + ' L1190,' + y1;
    for (var x = 1190; x > -800; x -= 65) d += ' Q' + (x - 32.5) + ',' + (y1 + 18) + ' ' + (x - 65) + ',' + y1;
    d += ' Z';
    s += '<path d="' + d + '" fill="' + VELVET_DK + '"/>';
    s += '<path d="' + d + '" fill="url(#st_folds)" opacity=".7"/>';
    // gold fringe along the swags
    var f = 'M1190,' + y1;
    for (var x2 = 1190; x2 > -800; x2 -= 65) f += ' Q' + (x2 - 32.5) + ',' + (y1 + 18) + ' ' + (x2 - 65) + ',' + y1;
    s += '<path d="' + f + '" fill="none" stroke="' + GOLD + '" stroke-width="2.4"/>';
    s += '<path d="' + f + '" fill="none" stroke="#e9cf8f" stroke-width="5" stroke-dasharray="1 2.2" transform="translate(0,3)"/>';
    // gilded band across the top
    s += '<rect x="-800" y="' + y0 + '" width="' + (W + 1600) + '" height="7" fill="url(#st_goldBand)"/>';
    for (var x3 = -790; x3 < W + 800; x3 += 14) s += '<circle cx="' + x3 + '" cy="' + (y0 + 3.5) + '" r="1.3" fill="#fff1c9" opacity=".8"/>';
    return s;
  }

  function spotlight() {
    return '<path d="M168,' + TOP + ' L222,' + TOP + ' L330,470 L60,470 Z" fill="url(#st_beam)"/>';
  }

  function feathers() {
    var f = 'M0,-9 C4.5,-4 4,4 0,10 C-3.5,4 -3.5,-4 0,-9 Z';
    var spots = [[96, 1, 0], [300, .8, 1], [210, .7, 2], [140, .9, 3]];
    return spots.map(function (p) {
      return '<g transform="translate(' + p[0] + ',0) scale(' + p[1] + ')"><g class="feather f' + p[2] + '">' +
        '<path d="' + f + '" fill="#fffaf6" opacity=".92"/><path d="M0,-8 L0,12" stroke="#e7d9dd" stroke-width=".7"/></g></g>';
    }).join('');
  }

  function stageDefs() {
    return '<defs>' +
      '<linearGradient id="st_sky" x1="0" y1="-120" x2="0" y2="236" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4c4672"/><stop offset=".55" stop-color="#a88cb2"/><stop offset="1" stop-color="#efc8cb"/></linearGradient>' +
      '<linearGradient id="st_lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb3c9"/><stop offset="1" stop-color="#8f88b0"/></linearGradient>' +
      '<linearGradient id="st_wood" x1="0" y1="300" x2="0" y2="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#cfa597"/><stop offset="1" stop-color="#e3c0b2"/></linearGradient>' +
      '<linearGradient id="st_floorShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3b4b" stop-opacity=".35"/><stop offset="1" stop-color="#5b3b4b" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="st_pool"><stop offset="0" stop-color="#fff7ee" stop-opacity=".75"/><stop offset="1" stop-color="#fff7ee" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="st_beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8ef" stop-opacity=".34"/><stop offset="1" stop-color="#fff8ef" stop-opacity=".04"/></linearGradient>' +
      '<linearGradient id="st_folds" x1="0" y1="0" x2="22" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="repeat">' +
        '<stop offset="0" stop-color="#5a2a3a" stop-opacity=".35"/><stop offset=".35" stop-color="#fff" stop-opacity=".16"/>' +
        '<stop offset=".55" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#5a2a3a" stop-opacity=".35"/></linearGradient>' +
      '<linearGradient id="st_curtainShade" x1="0" y1="0" x2="0" y2="1" gradientUnits="userSpaceOnUse" y1="-70" y2="316"><stop offset="0" stop-color="#3d1c2a" stop-opacity=".3"/><stop offset=".4" stop-color="#3d1c2a" stop-opacity="0"/><stop offset="1" stop-color="#3d1c2a" stop-opacity=".25"/></linearGradient>' +
      '<linearGradient id="st_goldBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3dea6"/><stop offset=".5" stop-color="#cdab68"/><stop offset="1" stop-color="#8f6d33"/></linearGradient>' +
      '<filter id="st_glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '</defs>';
  }

  /* dressOpts: what to put on the form */
  // the curtain call: a shower of sparkles and rose petals around the dress
  function showtime() {
    var s = '<g class="burst">', seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 16; i++) {
      var x = 70 + rnd() * 250, y = 110 + rnd() * 260, sc = .45 + rnd() * .8;
      s += star4(x.toFixed(1), y.toFixed(1), sc.toFixed(2), i % 4 ? '#fff8e8' : '#f3dea6', 'tw' + (i % 3 ? ' tw' + (i % 3 + 1) : ''));
    }
    var petal = 'M0,-7 C5,-5 6,3 0,8 C-6,3 -5,-5 0,-7 Z';
    [[60, .9, 0], [120, .7, 1], [180, 1, 2], [240, .8, 3], [300, .9, 1], [340, .7, 2], [30, .8, 3], [270, .6, 0]].forEach(function (q, i) {
      s += '<g transform="translate(' + q[0] + ',0) scale(' + q[1] + ')"><g class="feather petal f' + q[2] + '" style="animation-delay:-' + (i * 1.7).toFixed(1) + 's">' +
        '<path d="' + petal + '" fill="' + (i % 2 ? '#f2b8c4' : '#e8a0b0') + '"/><path d="M0,-5 Q1,0 0,6" stroke="#fff" stroke-opacity=".5" stroke-width=".8" fill="none"/></g></g>';
    });
    return s + '</g>';
  }

  function renderRoom(dressOpts, isShowtime) {
    var s = '<svg class="room" viewBox="0 ' + TOP + ' ' + W + ' ' + (H - TOP) + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A stage with a moonlit lake backdrop and your dress on a dress form">';
    s += stageDefs() + backdrop() + floor() + spotlight();
    s += '<svg x="' + (195 - 150 * 0.94) + '" y="' + (458 - 400 * 0.94) + '" width="' + (300 * 0.94) + '" height="' + (420 * 0.94) + '" viewBox="0 0 300 420" overflow="visible">' +
      window.Atelier.dressMarkup(dressOpts) + '</svg>';
    if (isShowtime) s += showtime();
    s += curtain(false) + curtain(true) + valance() + feathers();
    s += '<g class="dress-sparkles">' + star4(128, 190, .8, '#fff8e8', 'tw') + star4(262, 300, .7, '#fff8e8', 'tw tw2') + star4(250, 186, .55, '#fff8e8', 'tw tw3') + '</g>';
    return s + '</svg>';
  }

  window.Atelier.renderRoom = renderRoom;
})();
