/*
 * The Little Atelier — dress drawing.
 *
 * Everything is drawn in one 300 x 420 box. Every piece is built around the
 * same joining points, so any bodice fits any sleeve and any skirt:
 *
 *   shoulder   left (112, 90)   right (188, 90)
 *   armhole    left (106,118)   right (194,118)
 *   waist      left (124,172)   right (176,172)   centre (150,172)
 *
 * Sleeves are drawn for the left side only and mirrored for the right.
 * Draw order: form, skirt, sleeves, bodice (so seams tuck under the bodice).
 */
(function () {
  var JOINS = {
    shoulderL: [112, 90], shoulderR: [188, 90],
    armholeL: [106, 118], armholeR: [194, 118],
    waistL: [124, 172], waistR: [176, 172], waistC: [150, 172]
  };

  var COLORS = [
    { id: 'stargazer', name: 'Stargazer',   hex: '#f2b4c6' },
    { id: 'bubblegum', name: 'Bubblegum',   hex: '#f78fbd' },
    { id: 'dollhouse', name: 'Dollhouse',   hex: '#e14f93' },
    { id: 'cherry',    name: 'Cherry Gloss', hex: '#cf3550' },
    { id: 'peach',     name: 'Peach Fizz',  hex: '#ffbf9e' },
    { id: 'butter',    name: 'Butter',      hex: '#ffe08a' },
    { id: 'mint',      name: 'Mint Chip',   hex: '#9fe3c6' },
    { id: 'babyblue',  name: 'Baby Blue',   hex: '#9ccbf2' },
    { id: 'lilac',     name: 'Lilac Dream', hex: '#c3a9ef' },
    { id: 'pearl',     name: 'Pearl',       hex: '#fbf2f4' },
    { id: 'chrome',    name: 'Chrome',      hex: '#c3c7d6' },
    { id: 'midnight',  name: 'Midnight',    hex: '#2e2547' }
  ];

  // Each piece: shape (filled), folds (light + shadow bands),
  // stitches (little dashed top-stitching), box (crop for sticker thumbnails).
  var PIECES = {
    bodice: [
      {
        id: 'rounded', name: 'Sweetie',
        shape: 'M112,90 Q150,128 188,90 L194,118 Q182,142 176,172 L124,172 Q118,142 106,118 Z',
        folds: ['M131,112 Q127,142 135,172', 'M169,112 Q173,142 165,172'],
        stitches: ['M116,95 Q150,127 184,95', 'M127,168 L173,168'],
        box: '98 80 104 112'
      },
      {
        id: 'laced', name: 'Corset',
        shape: 'M112,90 L124,90 L130,112 L170,112 L176,90 L188,90 L194,118 Q182,142 176,172 L150,186 L124,172 Q118,142 106,118 Z',
        folds: ['M134,116 Q130,146 138,176', 'M166,116 Q170,146 162,176'],
        stitches: ['M117,95 L126,95 L133,116 L167,116 L174,95 L183,95', 'M128,169 L150,181 L172,169'],
        lacing: true,
        box: '98 80 104 112'
      }
    ],
    sleeves: [
      {
        id: 'puff', name: 'Bubble',
        shape: 'M114,90 C96,74 68,86 70,112 C71,132 92,138 105,127 Q100,120 106,116 Z',
        folds: ['M100,86 Q88,104 96,128', 'M86,88 Q76,108 84,132'],
        stitches: ['M76,126 Q90,137 103,128'],
        box: '62 74 56 70'
      },
      {
        id: 'long', name: 'Angel',
        shape: 'M114,90 C97,84 87,96 85,112 L66,212 C60,234 76,246 92,243 L101,242 C112,238 111,226 105,219 L108,124 Q106,119 106,116 Z',
        folds: ['M96,104 L80,226', 'M103,128 L97,226'],
        stitches: ['M69,224 Q88,233 107,223'],
        box: '56 80 64 170'
      }
    ],
    skirt: [
      {
        id: 'aline', name: 'Swing',
        shape: 'M124,172 L176,172 C186,232 206,300 218,350 Q201,362 184,357 Q167,368 150,362 Q133,368 116,357 Q99,362 82,350 C94,300 114,232 124,172 Z',
        folds: ['M138,180 Q128,280 116,357', 'M150,182 L150,362', 'M162,180 Q172,280 184,357'],
        stitches: ['M88,344 Q150,364 212,344'],
        box: '70 164 160 212'
      },
      {
        id: 'full', name: 'Princess',
        shape: 'M124,172 L176,172 C198,186 232,242 244,330 C248,348 240,358 228,356 Q214,370 197,362 Q181,374 165,365 Q150,374 135,365 Q119,374 103,362 Q86,370 72,356 C60,358 52,348 56,330 C68,242 102,186 124,172 Z',
        folds: ['M130,180 Q96,270 72,356', 'M140,182 Q122,272 103,362', 'M150,182 L150,368', 'M160,182 Q178,272 197,362', 'M170,180 Q204,270 228,356'],
        stitches: ['M62,342 Q150,366 238,342'],
        box: '46 164 208 216'
      }
    ]
  };

  // Prints are drawn on top of the polish colour, in a soft tone of it.
  // Each is one small tile that repeats; `ink` is the print colour.
  var PRINTS = [
    { id: 'plain', name: 'Plain' },
    { id: 'gingham', name: 'Gingham', size: 12, tile: function (ink) {
      return '<rect width="6" height="12" fill="' + ink + '" opacity=".32"/><rect width="12" height="6" fill="' + ink + '" opacity=".32"/>';
    } },
    { id: 'dots', name: 'Polka Dots', size: 12, tile: function (ink) {
      return '<circle cx="3" cy="3" r="1.9" fill="' + ink + '" opacity=".85"/><circle cx="9" cy="9" r="1.9" fill="' + ink + '" opacity=".85"/>';
    } },
    { id: 'hearts', name: 'Hearts', size: 16, tile: function (ink) {
      return '<path transform="translate(5,5) scale(.5)" d="M0,-1.5 C-2,-4.5 -6,-3 -6,.5 C-6,3.5 -2.5,5.5 0,7.5 C2.5,5.5 6,3.5 6,.5 C6,-3 2,-4.5 0,-1.5Z" fill="' + ink + '" opacity=".85"/>' +
        '<path transform="translate(13,13) scale(.5)" d="M0,-1.5 C-2,-4.5 -6,-3 -6,.5 C-6,3.5 -2.5,5.5 0,7.5 C2.5,5.5 6,3.5 6,.5 C6,-3 2,-4.5 0,-1.5Z" fill="' + ink + '" opacity=".85"/>';
    } },
    { id: 'stripes', name: 'Candy Stripe', size: 10, tile: function (ink) {
      return '<rect width="4" height="10" fill="' + ink + '" opacity=".5"/>';
    } },
    { id: 'stars', name: 'Starry', size: 18, tile: function () {
      return '<path transform="translate(5,5) scale(.5)" d="M0,-6 Q1,-1 6,0 Q1,1 0,6 Q-1,1 -6,0 Q-1,-1 0,-6Z" fill="#fff6c9"/>' +
        '<path transform="translate(13,13) scale(.32)" d="M0,-6 Q1,-1 6,0 Q1,1 0,6 Q-1,1 -6,0 Q-1,-1 0,-6Z" fill="#ffffff"/>' +
        '<circle cx="14" cy="4" r=".8" fill="#fff"/>';
    } }
  ];

  // ---- colour helpers ----
  function hexToRgb(h) {
    h = h.replace('#', '');
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  function mix(hex, toward, amt) {
    var a = hexToRgb(hex), b = hexToRgb(toward);
    var c = a.map(function (v, i) { return Math.round(v + (b[i] - v) * amt); });
    return '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
  }
  // shadows lean plum, not grey, so the colours stay juicy
  function dark(hex, amt) { return mix(hex, '#4a1838', amt); }
  function light(hex, amt) { return mix(hex, '#ffffff', amt); }
  function colorHex(id) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return COLORS[i].hex;
    return COLORS[0].hex;
  }
  // white prints on most colours, a deeper tone on very light ones
  function inkFor(hex) {
    var c = hexToRgb(hex), lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
    return lum > 0.82 ? dark(hex, 0.3) : '#ffffff';
  }
  function findPrint(id) {
    for (var i = 0; i < PRINTS.length; i++) if (PRINTS[i].id === id) return PRINTS[i];
    return PRINTS[0];
  }
  function printFill(printId, hex, pid) {
    var pr = findPrint(printId);
    if (!pr.tile) return '';
    return '<pattern id="' + pid + '" width="' + pr.size + '" height="' + pr.size + '" patternUnits="userSpaceOnUse">' + pr.tile(inkFor(hex)) + '</pattern>';
  }
  function find(part, id) {
    var list = PIECES[part];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  // ---- drawing ----
  var uid = 0;

  function defs(p) {
    return '<defs>' +
      '<filter id="' + p + 'blur" filterUnits="userSpaceOnUse" x="0" y="0" width="300" height="420"><feGaussianBlur stdDeviation="2.6"/></filter>' +
      '<filter id="' + p + 'soft" filterUnits="userSpaceOnUse" x="0" y="0" width="300" height="420"><feGaussianBlur stdDeviation="5"/></filter>' +
      // satin sheen: light from the upper left, shade on the right
      '<linearGradient id="' + p + 'sheen" x1="0" y1="0" x2="1" y2=".35">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".38"/>' +
        '<stop offset=".3" stop-color="#fff" stop-opacity=".06"/>' +
        '<stop offset=".62" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset="1" stop-color="#3a0f2a" stop-opacity=".3"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + p + 'sheenM" x1="1" y1="0" x2="0" y2=".35">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".38"/>' +
        '<stop offset=".3" stop-color="#fff" stop-opacity=".06"/>' +
        '<stop offset=".62" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset="1" stop-color="#3a0f2a" stop-opacity=".3"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + p + 'chrome" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#9aa0b4"/><stop offset=".35" stop-color="#ffffff"/>' +
        '<stop offset=".55" stop-color="#cfd3e0"/><stop offset="1" stop-color="#7d8299"/>' +
      '</linearGradient>' +
      '<filter id="' + p + 'drop" filterUnits="userSpaceOnUse" x="-20" y="0" width="340" height="440"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#8a1f55" flood-opacity=".35"/></filter>' +
      '<radialGradient id="' + p + 'velvet" cx=".4" cy=".3" r=".8">' +
        '<stop offset="0" stop-color="#ffe3ee"/><stop offset="1" stop-color="#f2a9c6"/>' +
      '</radialGradient>' +
    '</defs>';
  }

  function drawPiece(piece, hex, p, mirror, key, printId) {
    var t = mirror ? ' transform="translate(300,0) scale(-1,1)"' : '';
    var clip = p + key + (mirror ? 'M' : '');
    var s = '<g' + t + '>';
    s += '<clipPath id="' + clip + '"><path d="' + piece.shape + '"/></clipPath>';
    s += '<path d="' + piece.shape + '" fill="' + hex + '"/>';
    var pat = printFill(printId, hex, clip + 'pr');
    if (pat) s += '<defs>' + pat + '</defs><path d="' + piece.shape + '" fill="url(#' + clip + 'pr)"/>';
    s += '<g clip-path="url(#' + clip + ')">';
    s += '<path d="' + piece.shape + '" fill="url(#' + p + (mirror ? 'sheenM' : 'sheen') + ')"/>';
    // folds: a soft shadow band with a bright satin highlight beside it
    (piece.folds || []).forEach(function (d, i) {
      s += '<path d="' + d + '" fill="none" stroke="' + dark(hex, 0.55) + '" stroke-opacity=".38" stroke-width="7" transform="translate(4,0)" filter="url(#' + p + 'blur)"/>';
      s += '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity="' + (i === 0 ? '.62' : '.4') + '" stroke-width="4" filter="url(#' + p + 'blur)"/>';
    });
    // inner rim shadow gives the piece roundness
    s += '<path d="' + piece.shape + '" fill="none" stroke="' + dark(hex, 0.6) + '" stroke-opacity=".45" stroke-width="10" filter="url(#' + p + 'soft)"/>';
    s += '</g>';
    s += '<path d="' + piece.shape + '" fill="none" stroke="' + dark(hex, 0.5) + '" stroke-opacity=".7" stroke-width="1.1" stroke-linejoin="round"/>';
    (piece.stitches || []).forEach(function (d) {
      s += '<path d="' + d + '" fill="none" stroke="' + light(hex, 0.75) + '" stroke-opacity=".9" stroke-width="1" stroke-dasharray="3 2.4" stroke-linecap="round"/>';
    });
    s += '</g>';
    return s;
  }

  function drawLacing(hex) {
    var ribbon = '#fff4f8', s = '';
    for (var y = 122; y < 172; y += 10) {
      s += '<path d="M144,' + y + ' L156,' + (y + 8) + ' M156,' + y + ' L144,' + (y + 8) + '" stroke="' + ribbon + '" stroke-width="1.6" stroke-linecap="round"/>';
      s += '<circle cx="143.5" cy="' + y + '" r="1.5" fill="#fff" stroke="' + dark(hex, 0.5) + '" stroke-width=".6"/><circle cx="156.5" cy="' + y + '" r="1.5" fill="#fff" stroke="' + dark(hex, 0.5) + '" stroke-width=".6"/>';
    }
    // a little bow at the top
    s += '<path d="M150,118 C142,110 136,116 141,121 C144,124 148,121 150,118 C152,121 156,124 159,121 C164,116 158,110 150,118 Z" fill="' + ribbon + '" stroke="' + dark(hex, 0.4) + '" stroke-width=".6"/>';
    s += '<circle cx="150" cy="118" r="2" fill="' + ribbon + '" stroke="' + dark(hex, 0.4) + '" stroke-width=".6"/>';
    return s;
  }

  function drawForm(p) {
    return '' +
      // glossy pedestal
      '<ellipse cx="150" cy="404" rx="62" ry="10" fill="#c94f86"/>' +
      '<ellipse cx="150" cy="400" rx="62" ry="10" fill="#f47bb0"/>' +
      '<ellipse cx="138" cy="397" rx="30" ry="3" fill="#fff" opacity=".45"/>' +
      // chrome pole
      '<rect x="146" y="196" width="8" height="204" rx="4" fill="url(#' + p + 'chrome)"/>' +
      // velvet torso
      '<path d="M141,80 Q122,85 111,92 Q104,104 108,118 Q118,142 125,174 L123,200 Q150,208 177,200 L175,174 Q182,142 192,118 Q196,104 189,92 Q178,85 159,80 Z" fill="url(#' + p + 'velvet)" stroke="#e48db2" stroke-width="1"/>' +
      '<rect x="141" y="58" width="18" height="26" fill="url(#' + p + 'velvet)" stroke="#e48db2" stroke-width="1"/>' +
      // chrome cap and a little star on top
      '<ellipse cx="150" cy="58" rx="15" ry="5" fill="url(#' + p + 'chrome)"/>' +
      '<rect x="148" y="42" width="4" height="14" rx="2" fill="url(#' + p + 'chrome)"/>' +
      '<path d="M150,28 L153,36 L161,37 L155,42 L157,50 L150,46 L143,50 L145,42 L139,37 L147,36 Z" fill="#ffd86b" stroke="#e0a93a" stroke-width="1"/>';
  }

  function parts(opts) {
    var c = opts.colors || {}, pr = opts.prints || {};
    return {
      prB: pr.bodice, prS: pr.sleeves, prK: pr.skirt,
      hexB: colorHex(c.bodice || opts.color),
      hexS: colorHex(c.sleeves || opts.color),
      hexK: colorHex(c.skirt || opts.color),
      bodice: find('bodice', opts.bodice),
      sleeves: find('sleeves', opts.sleeves),
      skirt: find('skirt', opts.skirt)
    };
  }

  /* The dress pieces only (no <svg> wrapper), so the room can place it. */
  function dressMarkup(opts) {
    var p = 'd' + (uid++) + '_';
    var x = parts(opts);
    var s = defs(p) + drawForm(p);
    s += '<g class="dress" filter="url(#' + p + 'drop)">';
    s += drawPiece(x.skirt, x.hexK, p, false, 'k', x.prK);
    s += drawPiece(x.sleeves, x.hexS, p, false, 's', x.prS) + drawPiece(x.sleeves, x.hexS, p, true, 's', x.prS);
    s += drawPiece(x.bodice, x.hexB, p, false, 'b', x.prB);
    if (x.bodice.lacing) s += drawLacing(x.hexB);
    s += '</g>';
    if (opts.showJoins) {
      Object.keys(JOINS).forEach(function (k) {
        s += '<circle cx="' + JOINS[k][0] + '" cy="' + JOINS[k][1] + '" r="3" fill="#7a2cff" stroke="#fff" stroke-width="1"/>';
      });
    }
    return s;
  }

  /*
   * opts: { bodice, sleeves, skirt, color }  or per-part colours:
   *       { colors: { bodice, sleeves, skirt } }
   *       showJoins: true draws the joining points (for the combo page).
   */
  function renderDress(opts) {
    return '<svg class="dress-svg" viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dress on a dress form">' +
      dressMarkup(opts) + '</svg>';
  }

  /* A single piece on its own, cropped tight: used for the sticker choices. */
  function renderPiece(part, id, colorId, printId) {
    var p = 'd' + (uid++) + '_';
    var piece = find(part, id), hex = colorHex(colorId);
    var s = '<svg viewBox="' + piece.box + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + defs(p);
    s += drawPiece(piece, hex, p, false, 'x', printId);
    if (piece.lacing) s += drawLacing(hex);
    return s + '</svg>';
  }

  /* A little fabric square showing a print in a colour (for the Prints tab). */
  function renderSwatch(printId, colorId) {
    var p = 'd' + (uid++) + '_', hex = colorHex(colorId);
    var shape = 'M6,4 L54,4 Q58,4 58,8 L58,52 Q58,56 54,56 L6,56 Q2,56 2,52 L2,8 Q2,4 6,4 Z';
    var pat = printFill(printId, hex, p + 'pr');
    return '<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' + pat + '<linearGradient id="' + p + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#4a1838" stop-opacity=".2"/></linearGradient></defs>' +
      '<path d="' + shape + '" fill="' + hex + '"/>' +
      (pat ? '<path d="' + shape + '" fill="url(#' + p + 'pr)"/>' : '') +
      '<path d="' + shape + '" fill="url(#' + p + 'g)"/>' +
      '<path d="M8,9 L52,9" stroke="#fff" stroke-opacity=".7" stroke-dasharray="3 2.4"/>' +
      '</svg>';
  }

  window.Atelier = {
    PIECES: PIECES, COLORS: COLORS, JOINS: JOINS,
    renderDress: renderDress, renderPiece: renderPiece, dressMarkup: dressMarkup,
    PRINTS: PRINTS, renderSwatch: renderSwatch,
    colorHex: colorHex, dark: dark, light: light
  };
})();
