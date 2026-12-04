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
    { id: 'slipper',   name: 'Ballet Slipper', hex: '#f3d3d5' },
    { id: 'stargazer', name: 'Stargazer',      hex: '#e8b2bf' },
    { id: 'quartz',    name: 'Rose Quartz',    hex: '#d99eab' },
    { id: 'dusty',     name: 'Dusty Rose',     hex: '#bf7f8c' },
    { id: 'odette',    name: 'Odette White',   hex: '#f8f3ec' },
    { id: 'champagne', name: 'Champagne',      hex: '#ecdab9' },
    { id: 'gold',      name: 'Gold Leaf',      hex: '#cdab68' },
    { id: 'moonlight', name: 'Moonlight',      hex: '#bcc5de' },
    { id: 'lilac',     name: 'Lilac Mist',     hex: '#cbbfdc' },
    { id: 'lake',      name: 'Lake Blue',      hex: '#7f94b6' },
    { id: 'plum',      name: 'Plum Velvet',    hex: '#6c3f58' },
    { id: 'odile',     name: 'Odile Black',    hex: '#26222c' }
  ];

  // Each piece: shape (filled), folds (light + shadow bands),
  // stitches (little dashed top-stitching), box (crop for sticker thumbnails).
  var PIECES = {
    bodice: [
      {
        id: 'rounded', name: 'Sweetheart',
        shape: 'M112,90 Q150,128 188,90 L194,118 Q182,142 176,172 L124,172 Q118,142 106,118 Z',
        folds: ['M131,112 Q127,142 135,172', 'M169,112 Q173,142 165,172'],
        stitches: ['M116,95 Q150,127 184,95', 'M127,168 L173,168'],
        edges: { neck: 'Q:113,92 150,128 187,92', waist: [[124,172], [176,172]], neckMid: [150, 110], waistMid: [150, 173] },
        box: '98 80 104 112'
      },
      {
        id: 'laced', name: 'Odette',
        shape: 'M112,90 L124,90 L130,112 L170,112 L176,90 L188,90 L194,118 Q182,142 176,172 L150,186 L124,172 Q118,142 106,118 Z',
        folds: ['M134,116 Q130,146 138,176', 'M166,116 Q170,146 162,176'],
        stitches: ['M117,95 L126,95 L133,116 L167,116 L174,95 L183,95', 'M128,169 L150,181 L172,169'],
        lacing: true,
        edges: { neck: [[113,91], [124,91], [130,112], [170,112], [176,91], [187,91]], waist: [[124,172], [150,186], [176,172]], neckMid: [150, 113], waistMid: [150, 183] },
        box: '98 80 104 112'
      }
    ],
    sleeves: [
      {
        id: 'puff', name: 'Petal',
        shape: 'M114,90 C96,74 68,86 70,112 C71,132 92,138 105,127 Q100,120 106,116 Z',
        folds: ['M100,86 Q88,104 96,128', 'M86,88 Q76,108 84,132'],
        stitches: ['M76,126 Q90,137 103,128'],
        edges: { cuff: [[72,120], [78,130], [90,135], [104,127]] },
        box: '62 74 56 70'
      },
      {
        id: 'long', name: 'Bishop',
        shape: 'M114,90 C97,84 87,96 85,112 L66,212 C60,234 76,246 92,243 L101,242 C112,238 111,226 105,219 L108,124 Q106,119 106,116 Z',
        folds: ['M96,104 L80,226', 'M103,128 L97,226'],
        stitches: ['M69,224 Q88,233 107,223'],
        edges: { cuff: [[66,229], [72,239], [84,243], [96,242], [106,237]] },
        box: '56 80 64 170'
      }
    ],
    skirt: [
      {
        id: 'aline', name: 'Romantic',
        shape: 'M124,172 L176,172 C186,232 206,300 218,350 Q201,362 184,357 Q167,368 150,362 Q133,368 116,357 Q99,362 82,350 C94,300 114,232 124,172 Z',
        folds: ['M138,180 Q128,280 116,357', 'M150,182 L150,362', 'M162,180 Q172,280 184,357'],
        stitches: ['M88,344 Q150,364 212,344'],
        edges: { hem: [[82,350], [99,359], [116,357], [133,366], [150,362], [167,366], [184,357], [201,359], [218,350]] },
        box: '70 164 160 212'
      },
      {
        id: 'full', name: 'Ballgown',
        shape: 'M124,172 L176,172 C198,186 232,242 244,330 C248,348 240,358 228,356 Q214,370 197,362 Q181,374 165,365 Q150,374 135,365 Q119,374 103,362 Q86,370 72,356 C60,358 52,348 56,330 C68,242 102,186 124,172 Z',
        folds: ['M130,180 Q96,270 72,356', 'M140,182 Q122,272 103,362', 'M150,182 L150,368', 'M160,182 Q178,272 197,362', 'M170,180 Q204,270 228,356'],
        stitches: ['M62,342 Q150,366 238,342'],
        edges: { hem: [[55,348], [72,357], [86,358], [103,364], [118,362], [135,369], [150,364], [165,369], [182,362], [197,366], [214,358], [228,357], [245,348]] },
        box: '46 164 208 216'
      },
      {
        id: 'tutu', name: 'Tutu',
        shape: 'M124,172 L176,172 C200,176 246,189 266,204 Q273,212 262,216 Q248,222 236,219 Q222,226 206,221 Q190,228 174,222 Q160,229 150,223 Q140,229 126,222 Q110,228 94,221 Q78,226 64,219 Q52,222 38,216 Q27,212 34,204 C54,189 100,176 124,172 Z',
        folds: ['M140,178 Q100,196 64,218', 'M146,180 Q122,202 110,225', 'M150,180 L150,223', 'M154,180 Q178,202 190,225', 'M160,178 Q200,196 236,218'],
        stitches: ['M46,210 Q150,232 254,210'],
        underlayer: true,
        edges: { hem: [[33,209], [40,217], [64,219], [94,221], [126,222], [150,223], [174,222], [206,221], [236,219], [260,217], [267,209]] },
        box: '24 166 252 72'
      }
    ]
  };

  // Prints are drawn on top of the polish colour, in a soft tone of it.
  // Each is one small tile that repeats; `ink` is the print colour.
  var PRINTS = [
    { id: 'plain', name: 'Plain' },
    { id: 'dots', name: 'Pearl Dots', size: 12, tile: function (ink) {
      return '<circle cx="3" cy="3" r="1.4" fill="' + ink + '" opacity=".8"/><circle cx="9" cy="9" r="1.4" fill="' + ink + '" opacity=".8"/>';
    } },
    { id: 'pinstripe', name: 'Pinstripe', size: 8, tile: function (ink) {
      return '<rect width="1" height="8" fill="' + ink + '" opacity=".55"/>';
    } },
    { id: 'lattice', name: 'Lattice', size: 14, tile: function (ink) {
      return '<path d="M0,7 L7,0 L14,7 L7,14 Z" fill="none" stroke="' + ink + '" stroke-width=".8" opacity=".6"/><circle cx="7" cy="7" r=".9" fill="' + ink + '" opacity=".7"/>';
    } },
    { id: 'starlight', name: 'Starlight', size: 18, tile: function () {
      return '<path transform="translate(5,5) scale(.42)" d="M0,-6 Q1,-1 6,0 Q1,1 0,6 Q-1,1 -6,0 Q-1,-1 0,-6Z" fill="#fff8e2"/>' +
        '<path transform="translate(13,13) scale(.26)" d="M0,-6 Q1,-1 6,0 Q1,1 0,6 Q-1,1 -6,0 Q-1,-1 0,-6Z" fill="#ffffff"/>' +
        '<circle cx="14" cy="4" r=".6" fill="#fff"/>';
    } },
    { id: 'feathers', name: 'Feathers', size: 20, tile: function (ink) {
      var f = 'M0,-6 Q3,-2 0,6 Q-3,-2 0,-6 Z';
      return '<path transform="translate(5,6) rotate(-30) scale(.75)" d="' + f + '" fill="' + ink + '" opacity=".7"/>' +
        '<path transform="translate(15,15) rotate(25) scale(.6)" d="' + f + '" fill="' + ink + '" opacity=".55"/>';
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
  function dark(hex, amt) { return mix(hex, '#3d2236', amt); }
  function light(hex, amt) { return mix(hex, '#ffffff', amt); }
  function colorHex(id) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return COLORS[i].hex;
    return COLORS[0].hex;
  }
  // white prints on most colours, a deeper tone on very light ones
  function lum(hex) {
    var c = hexToRgb(hex);
    return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
  }
  function inkFor(hex) { return lum(hex) > 0.82 ? dark(hex, 0.3) : '#ffffff'; }
  // very light colours get gentler shadows so white stays white, not grey
  function isPale(hex) { return lum(hex) > 0.9; }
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
        '<stop offset="0" stop-color="#9c7a3c"/><stop offset=".35" stop-color="#f5e3b0"/>' +
        '<stop offset=".55" stop-color="#cfab62"/><stop offset="1" stop-color="#83632c"/>' +
      '</linearGradient>' +
      '<filter id="' + p + 'drop" filterUnits="userSpaceOnUse" x="-20" y="0" width="340" height="440"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="#8a1f55" flood-opacity=".35"/></filter>' +
      '<radialGradient id="' + p + 'pearl" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f1e9ee"/><stop offset="1" stop-color="#c9bccb"/></radialGradient>' +
      '<radialGradient id="' + p + 'velvet" cx=".4" cy=".3" r=".8">' +
        '<stop offset="0" stop-color="#fbeeec"/><stop offset="1" stop-color="#e2bfc0"/>' +
      '</radialGradient>' +
    '</defs>';
  }

  function drawPiece(piece, hex, p, mirror, key, printId) {
    var t = mirror ? ' transform="translate(300,0) scale(-1,1)"' : '';
    var clip = p + key + (mirror ? 'M' : '');
    var s = '<g' + t + '>';
    s += '<clipPath id="' + clip + '"><path d="' + piece.shape + '"/></clipPath>';
    if (piece.underlayer) {
      // a second, softer layer of net peeking out below
      s += '<path d="' + piece.shape + '" transform="translate(150,0) scale(1.05,1) translate(-150,7)" fill="' + light(hex, 0.35) + '" fill-opacity=".85" stroke="' + dark(hex, 0.3) + '" stroke-opacity=".4" stroke-width=".8"/>';
    }
    s += '<path d="' + piece.shape + '" fill="' + hex + '"/>';
    var pat = printFill(printId, hex, clip + 'pr');
    if (pat) s += '<defs>' + pat + '</defs><path d="' + piece.shape + '" fill="url(#' + clip + 'pr)"/>';
    s += '<g clip-path="url(#' + clip + ')">';
    s += '<path d="' + piece.shape + '" fill="url(#' + p + (mirror ? 'sheenM' : 'sheen') + ')"/>';
    // folds: a soft shadow band with a bright satin highlight beside it
    var pale = isPale(hex);
    (piece.folds || []).forEach(function (d, i) {
      s += '<path d="' + d + '" fill="none" stroke="' + dark(hex, 0.55) + '" stroke-opacity="' + (pale ? '.2' : '.38') + '" stroke-width="7" transform="translate(4,0)" filter="url(#' + p + 'blur)"/>';
      s += '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity="' + (i === 0 ? '.62' : '.4') + '" stroke-width="4" filter="url(#' + p + 'blur)"/>';
    });
    // inner rim shadow gives the piece roundness
    s += '<path d="' + piece.shape + '" fill="none" stroke="' + dark(hex, 0.6) + '" stroke-opacity="' + (pale ? '.2' : '.45') + '" stroke-width="10" filter="url(#' + p + 'soft)"/>';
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
      // ivory and gold pedestal
      '<ellipse cx="150" cy="404" rx="60" ry="10" fill="#a8864a"/>' +
      '<ellipse cx="150" cy="400" rx="60" ry="10" fill="#efe3cc"/>' +
      '<ellipse cx="150" cy="400" rx="60" ry="10" fill="none" stroke="#cdab68" stroke-width="1.5"/>' +
      '<ellipse cx="138" cy="397" rx="28" ry="3" fill="#fff" opacity=".6"/>' +
      // chrome pole
      '<rect x="146" y="196" width="8" height="204" rx="4" fill="url(#' + p + 'chrome)"/>' +
      // velvet torso
      '<path d="M141,80 Q122,85 111,92 Q104,104 108,118 Q118,142 125,174 L123,200 Q150,208 177,200 L175,174 Q182,142 192,118 Q196,104 189,92 Q178,85 159,80 Z" fill="url(#' + p + 'velvet)" stroke="#d4aeb0" stroke-width="1"/>' +
      '<rect x="141" y="58" width="18" height="26" fill="url(#' + p + 'velvet)" stroke="#d4aeb0" stroke-width="1"/>' +
      // chrome cap and a little star on top
      '<ellipse cx="150" cy="58" rx="15" ry="5" fill="url(#' + p + 'chrome)"/>' +
      '<rect x="148" y="42" width="4" height="14" rx="2" fill="url(#' + p + 'chrome)"/>' +
      // a tiny gold crown on top
      '<path d="M140,48 L142.5,36 L146.5,43 L150,32 L153.5,43 L157.5,36 L160,48 Z" fill="url(#' + p + 'chrome)" stroke="#9c7a3c" stroke-width=".8"/>' +
      '<circle cx="142.5" cy="36" r="1.6" fill="#fffaf0"/><circle cx="150" cy="32" r="1.8" fill="#fffaf0"/><circle cx="157.5" cy="36" r="1.6" fill="#fffaf0"/>';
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

  // ---- trims: pearls, lace and bows that follow each piece's real edges ----
  var TRIMS = [
    { id: 'pearls', name: 'Pearls', spots: ['neck', 'waist', 'cuffs', 'hem'] },
    { id: 'lace', name: 'Lace', spots: ['neck', 'cuffs', 'hem'] },
    { id: 'bow', name: 'Satin Bow', spots: ['neck', 'waist'] }
  ];
  var SPOTS = { neck: 'Neckline', waist: 'Waist', cuffs: 'Cuffs', hem: 'Hem' };

  // an edge is a list of points, or 'Q:x0,y0 cx,cy x1,y1' for a curve
  function edgePoints(e) {
    if (typeof e !== 'string') return e;
    var n = e.slice(2).split(' ').map(function (q) { return q.split(',').map(Number); }), pts = [];
    for (var i = 0; i <= 16; i++) {
      var t = i / 16, u = 1 - t;
      pts.push([u * u * n[0][0] + 2 * u * t * n[1][0] + t * t * n[2][0], u * u * n[0][1] + 2 * u * t * n[1][1] + t * t * n[2][1]]);
    }
    return pts;
  }
  // evenly spaced points along a polyline
  function along(pts, gap) {
    var out = [pts[0]], carry = 0;
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), d = gap - carry;
      while (d <= len) { out.push([a[0] + (b[0] - a[0]) * d / len, a[1] + (b[1] - a[1]) * d / len]); d += gap; }
      carry = len - (d - gap);
    }
    return out;
  }

  function pearlsOn(pts, p) {
    return along(pts, 5.2).map(function (q) {
      return '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.3" fill="url(#' + p + 'pearl)" stroke="#b7a6b4" stroke-width=".35"/>';
    }).join('');
  }

  // lace edging: a woven band along the edge with soft round scallops
  // hanging off it, an eyelet in each scallop and a tiny picot dot on its tip.
  // up = true for necklines (the lace peeks up out of the neckline).
  function laceOn(pts, up) {
    var q = along(pts, 7), dir = up ? -1 : 1, h = 4.6;
    var d = 'M' + q[0][0].toFixed(1) + ',' + q[0][1].toFixed(1), dots = '';
    for (var i = 0; i < q.length - 1; i++) {
      var a = q[i], b = q[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      var nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny) || 1;
      nx /= nl; ny /= nl; if (ny * dir < 0) { nx = -nx; ny = -ny; }
      var k = h * 1.33;
      d += ' C' + (a[0] + nx * k).toFixed(1) + ',' + (a[1] + ny * k).toFixed(1) + ' ' + (b[0] + nx * k).toFixed(1) + ',' + (b[1] + ny * k).toFixed(1) + ' ' + b[0].toFixed(1) + ',' + b[1].toFixed(1);
      dots += '<circle cx="' + (mx + nx * h * 0.45).toFixed(1) + '" cy="' + (my + ny * h * 0.45).toFixed(1) + '" r="1.05" fill="#d9c9c9" fill-opacity=".85"/>';
      dots += '<circle cx="' + (mx + nx * (h + 1.1)).toFixed(1) + '" cy="' + (my + ny * (h + 1.1)).toFixed(1) + '" r=".75" fill="#fffaf3"/>';
    }
    for (var j = q.length - 1; j >= 0; j--) d += ' L' + q[j][0].toFixed(1) + ',' + q[j][1].toFixed(1);
    var line = q.map(function (r) { return r[0].toFixed(1) + ',' + r[1].toFixed(1); }).join(' ');
    return '<path d="' + d + ' Z" fill="#fffaf3" fill-opacity=".9" stroke="#e8dad3" stroke-width=".5" stroke-linejoin="round"/>' + dots +
      '<polyline points="' + line + '" fill="none" stroke="#fbf3ea" stroke-width="3" stroke-linejoin="round"/>' +
      '<polyline points="' + line + '" fill="none" stroke="#dccbc4" stroke-width=".7" stroke-dasharray="1.2 1.6"/>';
  }

  function bowAt(x, y, sc, color, p) {
    var edge = dark(color, 0.35), hi = light(color, 0.6);
    return '<g transform="translate(' + x + ',' + y + ') scale(' + sc + ')">' +
      '<path d="M-2,3 C-6,14 -10,22 -8,32 L-3,31 C-4,22 -1,14 1,4 Z" fill="' + color + '" stroke="' + edge + '" stroke-width=".7"/>' +
      '<path d="M2,3 C6,14 11,21 10,31 L5,32 C5,22 1,14 -1,4 Z" fill="' + color + '" stroke="' + edge + '" stroke-width=".7"/>' +
      '<path d="M0,0 C-8,-12 -22,-8 -18,3 C-15,11 -6,7 0,0 Z" fill="' + color + '" stroke="' + edge + '" stroke-width=".8"/>' +
      '<path d="M0,0 C8,-12 22,-8 18,3 C15,11 6,7 0,0 Z" fill="' + color + '" stroke="' + edge + '" stroke-width=".8"/>' +
      '<path d="M-3,-1 C-8,-7 -15,-6 -15,-1" fill="none" stroke="' + hi + '" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M3,-1 C8,-7 15,-6 15,-1" fill="none" stroke="' + hi + '" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>' +
      '<ellipse cx="0" cy="0" rx="3.6" ry="3.2" fill="' + color + '" stroke="' + edge + '" stroke-width=".8"/>' +
      '<ellipse cx="-1" cy="-1" rx="1.2" ry=".9" fill="' + hi + '"/>' +
      '</g>';
  }

  function drawTrims(trims, x, p) {
    if (!trims || !trims.length) return '';
    var has = {};
    trims.forEach(function (t) { has[t.type + ':' + t.spot] = true; });
    var be = x.bodice.edges, se = x.sleeves.edges, ke = x.skirt.edges, s = '';
    var mirror = function (inner) { return inner + '<g transform="translate(300,0) scale(-1,1)">' + inner + '</g>'; };
    // lace first (it sits under pearls), then pearls, then bows on top
    // hem trims swing with the skirt at the curtain call
    var hem = (has['lace:hem'] ? laceOn(ke.hem, false) : '') + (has['pearls:hem'] ? pearlsOn(ke.hem, p) : '');
    if (hem) s += '<g class="sway">' + hem + '</g>';
    if (has['lace:cuffs']) s += mirror(laceOn(se.cuff, false));
    if (has['lace:neck']) s += laceOn(edgePoints(be.neck), true);
    if (has['pearls:cuffs']) s += mirror(pearlsOn(se.cuff, p));
    if (has['pearls:waist']) s += pearlsOn(be.waist, p);
    if (has['pearls:neck']) s += pearlsOn(edgePoints(be.neck), p);
    var bowColor = isPale(x.hexB) ? '#bf7f8c' : '#fbf6ef';
    if (has['bow:waist']) s += bowAt(be.waistMid[0], be.waistMid[1], 0.85, bowColor, p);
    if (has['bow:neck']) s += bowAt(be.neckMid[0], be.neckMid[1], 0.5, bowColor, p);
    return s;
  }

  /* For the wardrobe: the inside back of the dress (seen through the
     neckline) and a padded satin hanger with a gold hook, instead of the form. */
  function drawHanger(x) {
    return '' +
      '<path d="M112,90 Q150,80 188,90 L182,134 L118,134 Z" fill="' + dark(x.hexB, .35) + '"/>' +
      '<path d="M112,90 Q150,80 188,90 L182,134 L118,134 Z" fill="#000" opacity=".12"/>' +
      '<path d="M150,86 L150,64 C150,52 163,52 163,42 C163,31 147,30 145,39" fill="none" stroke="#9c7a3c" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M150,86 L150,64 C150,52 163,52 163,42 C163,31 147,30 145,39" fill="none" stroke="#f3dea6" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M102,104 Q126,86 150,85 Q174,86 198,104" fill="none" stroke="#c9a6ad" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M102,103 Q126,85 150,84 Q174,85 198,103" fill="none" stroke="#f6e8ea" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M146,84 L154,84 L153,92 L147,92 Z" fill="#cdab68"/>';
  }

  /* The dress pieces only (no <svg> wrapper), so the room can place it. */
  function dressMarkup(opts) {
    var p = 'd' + (uid++) + '_';
    var x = parts(opts);
    var s = defs(p) + (opts.hanging ? drawHanger(x) : drawForm(p));
    s += '<g class="dress" filter="url(#' + p + 'drop)">';
    s += '<g class="sway">' + drawPiece(x.skirt, x.hexK, p, false, 'k', x.prK) + '</g>';
    s += drawPiece(x.sleeves, x.hexS, p, false, 's', x.prS) + drawPiece(x.sleeves, x.hexS, p, true, 's', x.prS);
    s += drawPiece(x.bodice, x.hexB, p, false, 'b', x.prB);
    if (x.bodice.lacing) s += drawLacing(x.hexB);
    s += drawTrims(opts.trims, x, p);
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

  /* A dress on its hanger, cropped from the hook to the hem (for the wardrobe). */
  function renderHanging(opts) {
    var o = {}; Object.keys(opts).forEach(function (k) { o[k] = opts[k]; });
    o.hanging = true;
    var k = find('skirt', o.skirt), low = 0;
    k.shape.replace(/-?[\d.]+,(-?[\d.]+)/g, function (m, y) { low = Math.max(low, +y); return m; });
    var h = Math.min(420, low + (k.underlayer ? 7 : 0) + 12) - 26; // the tutu's net hangs 7 lower
    return '<svg class="hanging-svg" viewBox="18 26 264 ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A dress on a hanger">' +
      dressMarkup(o) + '</svg>';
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
    renderDress: renderDress, renderHanging: renderHanging, renderPiece: renderPiece, dressMarkup: dressMarkup,
    PRINTS: PRINTS, renderSwatch: renderSwatch, TRIMS: TRIMS, SPOTS: SPOTS,
    colorHex: colorHex, dark: dark, light: light
  };
})();
