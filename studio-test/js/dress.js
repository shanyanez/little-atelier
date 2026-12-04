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
    { id: 'stargazer', name: 'Stargazer', hex: '#e6b3ba' },
    { id: 'rosewood',  name: 'Rosewood',  hex: '#a5636b' },
    { id: 'sage',      name: 'Sage',      hex: '#9dae8b' },
    { id: 'dusk',      name: 'Dusk Blue', hex: '#8ca2b4' },
    { id: 'plum',      name: 'Plum',      hex: '#5d4257' },
    { id: 'oat',       name: 'Oat',       hex: '#e8dcc5' },
    { id: 'marigold',  name: 'Marigold',  hex: '#c99b4b' },
    { id: 'ink',       name: 'Ink',       hex: '#34323e' }
  ];

  // Each piece: shape (filled), lines (soft darker folds/seams),
  // stitches (little dashed handmade stitches).
  var PIECES = {
    bodice: [
      {
        id: 'rounded', name: 'Rounded',
        shape: 'M112,90 Q150,126 188,90 L194,118 Q182,142 176,172 L124,172 Q118,142 106,118 Z',
        lines: ['M132,110 Q128,140 136,172', 'M168,110 Q172,140 164,172'],
        stitches: ['M116,95 Q150,126 184,95', 'M127,167 L173,167']
      },
      {
        id: 'laced', name: 'Laced',
        shape: 'M112,90 L124,90 L130,112 L170,112 L176,90 L188,90 L194,118 Q182,142 176,172 L150,186 L124,172 Q118,142 106,118 Z',
        lines: ['M134,116 Q130,146 138,176', 'M166,116 Q170,146 162,176'],
        stitches: ['M117,95 L126,95 L133,116 L167,116 L174,95 L183,95', 'M128,169 L150,181 L172,169'],
        lacing: true
      }
    ],
    sleeves: [
      {
        id: 'puff', name: 'Puff',
        shape: 'M114,90 C96,76 70,88 72,112 C73,130 92,136 105,126 Q100,120 106,116 Z',
        lines: ['M101,86 Q90,104 97,128', 'M87,89 Q79,108 86,131'],
        stitches: ['M78,124 Q90,134 102,126']
      },
      {
        id: 'long', name: 'Bishop',
        shape: 'M114,90 C97,84 87,96 85,112 L68,214 C64,232 76,242 90,240 L100,240 C110,236 110,226 105,219 L108,124 Q106,119 106,116 Z',
        lines: ['M96,104 L82,214', 'M102,130 L96,214'],
        stitches: ['M71,222 Q88,230 106,222']
      }
    ],
    skirt: [
      {
        id: 'aline', name: 'A-line',
        shape: 'M124,172 L176,172 L216,352 Q150,370 84,352 Z',
        lines: ['M140,188 Q132,280 120,360', 'M160,188 Q168,280 180,360', 'M150,188 L150,362'],
        stitches: ['M90,345 Q150,362 210,345']
      },
      {
        id: 'full', name: 'Full',
        shape: 'M124,172 L176,172 C200,200 238,282 246,352 Q232,366 214,358 Q198,372 182,362 Q166,374 150,364 Q134,374 118,362 Q102,372 86,358 Q68,366 54,352 C62,282 100,200 124,172 Z',
        lines: ['M132,180 Q100,270 86,358', 'M142,180 Q126,270 118,362', 'M158,180 Q174,270 182,362', 'M168,180 Q200,270 214,358'],
        stitches: ['M60,346 Q150,364 240,346']
      }
    ]
  };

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
  function dark(hex, amt) { return mix(hex, '#2a1c22', amt); }
  function light(hex, amt) { return mix(hex, '#fff8ee', amt); }
  function colorHex(id) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return COLORS[i].hex;
    return COLORS[0].hex;
  }
  function find(part, id) {
    var list = PIECES[part];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  // ---- drawing ----
  var uid = 0;

  function drawPiece(piece, hex, p, mirror) {
    var t = mirror ? ' transform="translate(300,0) scale(-1,1)"' : '';
    var edge = dark(hex, 0.35);
    var s = '<g' + t + '>';
    s += '<path d="' + piece.shape + '" fill="' + hex + '" stroke="' + edge + '" stroke-width="1.2" stroke-linejoin="round"/>';
    // soft light from the upper left
    s += '<path d="' + piece.shape + '" fill="url(#' + p + (mirror ? 'shadeM' : 'shade') + ')"/>';
    (piece.lines || []).forEach(function (d) {
      s += '<path d="' + d + '" fill="none" stroke="' + dark(hex, 0.3) + '" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>';
    });
    (piece.stitches || []).forEach(function (d) {
      s += '<path d="' + d + '" fill="none" stroke="' + light(hex, 0.55) + '" stroke-opacity=".8" stroke-width=".9" stroke-dasharray="3 2.5" stroke-linecap="round"/>';
    });
    s += '</g>';
    return s;
  }

  function drawLacing(hex) {
    var cord = '#efe2c4', s = '';
    for (var y = 122; y < 172; y += 10) {
      s += '<path d="M144,' + y + ' L156,' + (y + 8) + ' M156,' + y + ' L144,' + (y + 8) + '" stroke="' + cord + '" stroke-width="1.3" stroke-linecap="round"/>';
      s += '<circle cx="143.5" cy="' + y + '" r="1.3" fill="' + dark(hex, 0.5) + '"/><circle cx="156.5" cy="' + y + '" r="1.3" fill="' + dark(hex, 0.5) + '"/>';
    }
    return s;
  }

  function drawForm() {
    var linen = '#d8c9ad', wood = '#6e5240';
    return '' +
      // shadow on the floor
      '<ellipse cx="150" cy="402" rx="104" ry="9" fill="#3a2a22" opacity=".18"/>' +
      // stand
      '<path d="M150,372 L112,402 M150,372 L188,402 M150,372 L150,404" stroke="' + wood + '" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="146.5" y="196" width="7" height="180" rx="3" fill="' + wood + '"/>' +
      // torso
      '<path d="M141,80 Q122,85 111,92 Q104,104 108,118 Q118,142 125,174 L123,200 Q150,208 177,200 L175,174 Q182,142 192,118 Q196,104 189,92 Q178,85 159,80 Z" fill="' + linen + '" stroke="#b9a685" stroke-width="1"/>' +
      // neck + cap
      '<rect x="141" y="58" width="18" height="26" fill="' + linen + '" stroke="#b9a685" stroke-width="1"/>' +
      '<ellipse cx="150" cy="58" rx="15" ry="5" fill="' + wood + '"/>' +
      '<rect x="148" y="44" width="4" height="12" rx="2" fill="' + wood + '"/>' +
      '<circle cx="150" cy="43" r="4" fill="#b8925a"/>';
  }

  /*
   * opts: { bodice, sleeves, skirt, color }  or per-part colours:
   *       { colors: { bodice, sleeves, skirt } }
   *       showJoins: true draws the joining points (for the combo page).
   */
  function renderDress(opts) {
    var p = 'd' + (uid++) + '_';
    var c = opts.colors || {};
    var hexB = colorHex(c.bodice || opts.color);
    var hexS = colorHex(c.sleeves || opts.color);
    var hexK = colorHex(c.skirt || opts.color);
    var bodice = find('bodice', opts.bodice);
    var sleeves = find('sleeves', opts.sleeves);
    var skirt = find('skirt', opts.skirt);

    var s = '<svg class="dress-svg" viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Dress on a dress form">';
    s += '<defs>' +
      '<linearGradient id="' + p + 'shade" x1="0" y1="0" x2="1" y2="0.25">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".22"/>' +
        '<stop offset=".38" stop-color="#fff" stop-opacity="0"/>' +
        '<stop offset=".7" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset="1" stop-color="#000" stop-opacity=".2"/>' +
      '</linearGradient>' +
      // mirrored pieces flip the gradient too, so flip it back
      '<linearGradient id="' + p + 'shadeM" x1="1" y1="0" x2="0" y2="0.25">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".22"/>' +
        '<stop offset=".38" stop-color="#fff" stop-opacity="0"/>' +
        '<stop offset=".7" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset="1" stop-color="#000" stop-opacity=".2"/>' +
      '</linearGradient>' +
    '</defs>';
    s += drawForm();
    s += '<g class="dress">';
    s += drawPiece(skirt, hexK, p, false);
    s += drawPiece(sleeves, hexS, p, false) + drawPiece(sleeves, hexS, p, true);
    s += drawPiece(bodice, hexB, p, false);
    if (bodice.lacing) s += drawLacing(hexB);
    s += '</g>';
    if (opts.showJoins) {
      Object.keys(JOINS).forEach(function (k) {
        s += '<circle cx="' + JOINS[k][0] + '" cy="' + JOINS[k][1] + '" r="3" fill="#d1344b" stroke="#fff" stroke-width="1"/>';
      });
    }
    s += '</svg>';
    return s;
  }

  window.Atelier = { PIECES: PIECES, COLORS: COLORS, JOINS: JOINS, renderDress: renderDress, colorHex: colorHex };
})();
