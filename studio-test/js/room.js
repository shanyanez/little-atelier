/*
 * The dream bedroom the dress form stands in. 390 x 520 box, plus 70 of
 * headroom above for the title sign. The whole box is always shown (any
 * screen shape); wall and floor carry on past its edges to fill the screen.
 * Wall 0–290, wainscot 290–330, checkerboard floor 330–520.
 * The dress form sits on the fluffy rug, centred at (195, 455).
 */
(function () {
  var W = 390, H = 520;

  function heart(cx, cy, s, fill, extra) {
    return '<path transform="translate(' + cx + ',' + cy + ') scale(' + s + ')" d="M0,-1.5 C-2,-4.5 -6,-3 -6,.5 C-6,3.5 -2.5,5.5 0,7.5 C2.5,5.5 6,3.5 6,.5 C6,-3 2,-4.5 0,-1.5Z" fill="' + fill + '"' + (extra || '') + '/>';
  }
  function sparkle(cx, cy, s, fill, cls) {
    return '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')"><path class="' + (cls || '') + '" d="M0,-6 Q1,-1 6,0 Q1,1 0,6 Q-1,1 -6,0 Q-1,-1 0,-6Z" fill="' + fill + '"/></g>';
  }

  function floor() {
    // perspective checkerboard: rows get taller towards the viewer,
    // columns run toward a vanishing point above the room
    var top = 330, bot = H, vx = 195, vy = 120, s = '';
    var rows = [];
    for (var i = 0; i <= 16; i++) rows.push(top + (bot - top) * Math.pow(i / 6, 1.35));
    function xAt(xb, y) { return vx + (xb - vx) * (y - vy) / (bot - vy); }
    for (var r = 0; r < 16; r++) {
      for (var c = -24; c < 25; c++) {
        var x0 = vx + c * 62 - 31, x1 = x0 + 62, y0 = rows[r], y1 = rows[r + 1];
        var fill = (r + c) % 2 === 0 ? '#ff9cc7' : '#fff3f8';
        s += '<path d="M' + xAt(x0, y0).toFixed(1) + ',' + y0.toFixed(1) + ' L' + xAt(x1, y0).toFixed(1) + ',' + y0.toFixed(1) +
          ' L' + xAt(x1, y1).toFixed(1) + ',' + y1.toFixed(1) + ' L' + xAt(x0, y1).toFixed(1) + ',' + y1.toFixed(1) + 'Z" fill="' + fill + '"/>';
      }
    }
    // glossy floor reflection
    s += '<rect x="-800" y="' + top + '" width="' + (W + 1600) + '" height="' + (bot - top) + '" fill="url(#rm_floorShine)"/>';
    return s;
  }

  function windowArch() {
    var s = '';
    s += '<path d="M28,250 L28,128 A54,54 0 0 1 136,128 L136,250 Z" fill="url(#rm_sky)"/>';
    // clouds
    s += '<g fill="#fff" opacity=".95"><ellipse cx="62" cy="150" rx="20" ry="9"/><ellipse cx="76" cy="144" rx="14" ry="10"/><ellipse cx="50" cy="146" rx="11" ry="7"/>' +
      '<ellipse cx="108" cy="200" rx="16" ry="7"/><ellipse cx="118" cy="195" rx="10" ry="8"/></g>';
    s += sparkle(104, 112, .9, '#fff', 'tw tw2') + sparkle(48, 210, .7, '#fff', 'tw tw3');
    // panes and frame
    s += '<path d="M82,74 L82,250 M28,170 L136,170" stroke="#fff" stroke-width="5"/>';
    s += '<path d="M28,250 L28,128 A54,54 0 0 1 136,128 L136,250 Z" fill="none" stroke="#fff" stroke-width="8"/>';
    s += '<rect x="20" y="248" width="124" height="10" rx="4" fill="#fff"/>';
    // ruffled curtains with a heart tie-back
    s += '<rect x="8" y="56" width="148" height="6" rx="3" fill="#f7c9dc"/><circle cx="8" cy="59" r="6" fill="#ffd86b"/><circle cx="156" cy="59" r="6" fill="#ffd86b"/>';
    var curtain = 'M10,60 L50,60 Q40,120 44,168 Q36,214 50,272 Q40,280 30,272 Q20,280 10,272 Z';
    s += '<path d="' + curtain + '" fill="#f78fbd"/><path d="' + curtain + '" fill="url(#rm_curtain)"/>';
    s += '<g transform="translate(164,0) scale(-1,1)"><path d="' + curtain + '" fill="#f78fbd"/><path d="' + curtain + '" fill="url(#rm_curtain)"/></g>';
    s += heart(42, 166, 1.3, '#fff') + heart(122, 166, 1.3, '#fff');
    return s;
  }

  function mirror() {
    var cx = 322, cy = 142, s = '';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="52" fill="url(#rm_chrome)"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="44" fill="url(#rm_glass)"/>';
    s += '<path d="M' + (cx - 26) + ',' + (cy - 12) + ' L' + (cx - 6) + ',' + (cy - 34) + ' M' + (cx - 18) + ',' + (cy + 4) + ' L' + (cx + 8) + ',' + (cy - 24) + '" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>';
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * Math.PI * 2;
      var bx = cx + Math.cos(a) * 52, by = cy + Math.sin(a) * 52;
      s += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="7" fill="#fff6d8" opacity=".55" filter="url(#rm_glow)"/>';
      s += '<circle cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" r="4" fill="#fffbea" stroke="#e8d9a8" stroke-width=".8"/>';
    }
    // sticker on the mirror
    s += heart(cx + 26, cy + 26, 1.4, '#ff6fa8', ' stroke="#fff" stroke-width="1.6"');
    return s;
  }

  function lavaLamp() {
    var s = '';
    // side table
    s += '<rect x="292" y="300" width="88" height="10" rx="5" fill="#fff"/><rect x="292" y="306" width="88" height="5" fill="#f0c6d8"/>';
    s += '<rect x="300" y="310" width="6" height="56" fill="#fff"/><rect x="366" y="310" width="6" height="56" fill="#fff"/>';
    // lamp
    s += '<path d="M322,300 L318,286 L354,286 L350,300 Z" fill="url(#rm_chrome)"/>';
    s += '<path d="M324,286 L330,226 L342,226 L348,286 Z" fill="url(#rm_lava)"/>';
    s += '<g clip-path="url(#rm_lavaClip)"><ellipse class="blob b1" cx="336" cy="270" rx="7" ry="9" fill="#ffd0e6"/><ellipse class="blob b2" cx="333" cy="250" rx="4" ry="5" fill="#ffd0e6"/></g>';
    s += '<path d="M330,226 L332,214 L340,214 L342,226 Z" fill="url(#rm_chrome)"/>';
    s += '<ellipse cx="336" cy="256" rx="30" ry="40" fill="#ff8fc4" opacity=".18" filter="url(#rm_glow)"/>';
    return s;
  }

  function pouf() {
    var s = '<ellipse cx="58" cy="420" rx="50" ry="8" fill="#b23a74" opacity=".18"/>';
    // a fuzzy marabou pouf
    s += '<ellipse cx="58" cy="398" rx="46" ry="22" fill="#d8b8f2"/>';
    for (var i = 0; i < 22; i++) {
      var a = i / 22 * Math.PI * 2;
      s += '<circle cx="' + (58 + Math.cos(a) * 44).toFixed(1) + '" cy="' + (398 + Math.sin(a) * 20).toFixed(1) + '" r="6" fill="#d8b8f2"/>';
    }
    s += '<ellipse cx="58" cy="386" rx="36" ry="10" fill="#efe1ff"/>';
    return s;
  }

  function rug() {
    var cx = 195, cy = 458, s = '';
    s += '<ellipse cx="' + cx + '" cy="' + (cy + 6) + '" rx="132" ry="30" fill="#b23a74" opacity=".15"/>';
    for (var i = 0; i < 36; i++) {
      var a = i / 36 * Math.PI * 2;
      s += '<circle cx="' + (cx + Math.cos(a) * 120).toFixed(1) + '" cy="' + (cy + Math.sin(a) * 24).toFixed(1) + '" r="9" fill="#fff"/>';
    }
    s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="122" ry="26" fill="#fff"/>';
    s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="98" ry="18" fill="#ffe4f0"/>';
    return s;
  }

  function wall() {
    var s = '';
    s += '<rect x="-800" y="-900" width="' + (W + 1600) + '" height="1200" fill="#fbc4dc"/>';
    s += '<rect x="-800" y="-900" width="' + (W + 1600) + '" height="1200" fill="url(#rm_paper)"/>';
    // soft spotlight behind the dress
    s += '<ellipse cx="195" cy="230" rx="175" ry="190" fill="url(#rm_spot)"/>';
    // wainscot
    s += '<rect x="-800" y="288" width="' + (W + 1600) + '" height="44" fill="#fff4f8"/>';
    for (var x = -792; x < W + 800; x += 16) s += '<rect x="' + x + '" y="294" width="1.5" height="38" fill="#f6cfe0"/>';
    s += '<rect x="-800" y="284" width="' + (W + 1600) + '" height="7" fill="#ff9cc7"/>';
    s += '<rect x="-800" y="328" width="' + (W + 1600) + '" height="4" fill="#f2b6cf"/>';
    return s;
  }

  function wallDecor() {
    var s = '';
    // butterflies
    function fly(x, y, sc, c) {
      return '<g transform="translate(' + x + ',' + y + ') scale(' + sc + ')"><g class="flutter"><path d="M0,0 C-10,-14 -20,-6 -14,2 C-20,8 -10,14 0,4 C10,14 20,8 14,2 C20,-6 10,-14 0,0Z" fill="' + c + '" stroke="#fff" stroke-width="1.5"/><rect x="-1" y="-6" width="2" height="12" rx="1" fill="#6b3a5a"/></g></g>';
    }
    s += fly(236, 96, .9, '#a8d8ff') + fly(258, 230, .7, '#c3a9ef');
    s += sparkle(176, 60, 1.1, '#fff', 'tw') + sparkle(262, 52, .8, '#fff', 'tw tw3') + sparkle(208, 268, .7, '#fff', 'tw tw2');
    return s;
  }

  function roomDefs() {
    return '<defs>' +
      '<pattern id="rm_paper" width="36" height="36" patternUnits="userSpaceOnUse">' +
        heart(9, 8, .75, '#f79cc2') +
        '<path transform="translate(27,26) scale(.55)" d="M0,-6 Q1,-1 6,0 Q1,1 0,6 Q-1,1 -6,0 Q-1,-1 0,-6Z" fill="#fff" opacity=".85"/>' +
      '</pattern>' +
      '<radialGradient id="rm_spot" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".6" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="rm_sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3ff"/><stop offset="1" stop-color="#ffd6ea"/></linearGradient>' +
      '<linearGradient id="rm_curtain" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".55" stop-color="#9c2f64" stop-opacity=".22"/><stop offset=".8" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#9c2f64" stop-opacity=".2"/></linearGradient>' +
      '<linearGradient id="rm_chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f5fb"/><stop offset=".4" stop-color="#b9bdcf"/><stop offset=".6" stop-color="#ffffff"/><stop offset="1" stop-color="#8c91a8"/></linearGradient>' +
      '<linearGradient id="rm_glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f4ff"/><stop offset=".5" stop-color="#f6e6ff"/><stop offset="1" stop-color="#ffd6ea"/></linearGradient>' +
      '<linearGradient id="rm_lava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3a9ef"/><stop offset="1" stop-color="#ff6fa8"/></linearGradient>' +
      '<linearGradient id="rm_floorShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="rm_lavaClip"><path d="M324,286 L330,226 L342,226 L348,286 Z"/></clipPath>' +
      '<filter id="rm_glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>' +
    '</defs>';
  }

  /* dressOpts: what to put on the form */
  function renderRoom(dressOpts) {
    var s = '<svg class="room" viewBox="0 -70 ' + W + ' ' + (H + 70) + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A pink bedroom with your dress on a dress form">';
    s += roomDefs() + wall() + windowArch() + mirror() + wallDecor() + floor() + pouf() + lavaLamp() + rug();
    // the dress form stands on the rug: its pedestal (y 400 in dress space) lands on y 458
    s += '<svg x="' + (195 - 150 * 0.94) + '" y="' + (458 - 400 * 0.94) + '" width="' + (300 * 0.94) + '" height="' + (420 * 0.94) + '" viewBox="0 0 300 420" overflow="visible">' +
      window.Atelier.dressMarkup(dressOpts) + '</svg>';
    // sparkles that twinkle over the dress
    s += '<g class="dress-sparkles">' + sparkle(140, 180, 1, '#fff', 'tw') + sparkle(262, 300, .8, '#fff', 'tw tw2') +
      sparkle(132, 360, .7, '#fff', 'tw tw3') + sparkle(250, 180, .6, '#fff', 'tw tw2') + '</g>';
    return s + '</svg>';
  }

  window.Atelier.renderRoom = renderRoom;
})();
