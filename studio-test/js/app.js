(function () {
  var A = window.Atelier;
  var SAVE_KEY = 'atelier.dress.v3';
  var PARTS = ['bodice', 'sleeves', 'skirt'];

  var ICONS = {
    bodice: '<path d="M7,4 Q12,9 17,4 L19,8 Q16,13 16,20 L8,20 Q8,13 5,8 Z"/>',
    sleeves: '<path d="M14,5 C8,1 2,5 3,11 C4,16 10,17 13,13 Q11,11 13,9 Z"/>',
    skirt: '<path d="M9,4 L15,4 Q19,12 21,20 Q12,23 3,20 Q5,12 9,4 Z"/>',
    color: '<rect x="9" y="2" width="6" height="7" rx="1.5"/><path d="M6,11 Q6,9.5 7.5,9.5 L16.5,9.5 Q18,9.5 18,11 L18,19 Q18,22 15,22 L9,22 Q6,22 6,19 Z"/>',
    print: '<path d="M12,21 C6,16 2,13 2,8.5 C2,5.5 4.5,3.5 7,3.5 C9,3.5 11,4.8 12,6.5 C13,4.8 15,3.5 17,3.5 C19.5,3.5 22,5.5 22,8.5 C22,13 18,16 12,21 Z"/>',
    all: '<path d="M12,2 Q13.5,10.5 22,12 Q13.5,13.5 12,22 Q10.5,13.5 2,12 Q10.5,10.5 12,2 Z"/>'
  };

  var TABS = [
    { id: 'bodice', label: 'Bodice' },
    { id: 'sleeves', label: 'Sleeves' },
    { id: 'skirt', label: 'Skirt' },
    { id: 'color', label: 'Polish' },
    { id: 'print', label: 'Prints' }
  ];

  var TARGETS = [
    { id: 'all', label: 'Whole dress' },
    { id: 'bodice', label: 'Bodice' },
    { id: 'sleeves', label: 'Sleeves' },
    { id: 'skirt', label: 'Skirt' }
  ];

  var dress = {
    bodice: 'laced', sleeves: 'puff', skirt: 'full',
    colors: { bodice: 'stargazer', sleeves: 'stargazer', skirt: 'stargazer' },
    prints: { bodice: 'plain', sleeves: 'plain', skirt: 'plain' }
  };

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!saved) {
        // carry over a dress made before parts could have their own polish
        var old = JSON.parse(localStorage.getItem('atelier.dress.v2'));
        if (old) saved = { bodice: old.bodice, sleeves: old.sleeves, skirt: old.skirt,
          colors: { bodice: old.color, sleeves: old.color, skirt: old.color } };
      }
      if (!saved) return;
      PARTS.forEach(function (k) {
        if (saved[k]) dress[k] = saved[k];
        if (saved.colors && saved.colors[k]) dress.colors[k] = saved.colors[k];
        if (saved.prints && saved.prints[k]) dress.prints[k] = saved.prints[k];
      });
    } catch (e) { /* nothing saved yet */ }
  }
  load();

  var tab = 'bodice';
  var target = 'all';
  var room = document.getElementById('room');
  var tabsEl = document.getElementById('tabs');
  var optionsEl = document.getElementById('options');

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(dress)); } catch (e) { /* private mode */ }
  }

  // the value shown as chosen for the current target ('' when parts differ)
  function chosen(kind) {
    var map = dress[kind];
    if (target !== 'all') return map[target];
    return (map.bodice === map.sleeves && map.sleeves === map.skirt) ? map.bodice : '';
  }
  function targetColor() { return target === 'all' ? dress.colors.skirt : dress.colors[target]; }

  function setFor(kind, value) {
    (target === 'all' ? PARTS : [target]).forEach(function (k) { dress[kind][k] = value; });
  }

  function drawRoom(wiggle) {
    room.innerHTML = A.renderRoom(dress);
    if (wiggle) room.querySelector('.dress').classList.add('settle');
  }

  function drawTabs() {
    tabsEl.innerHTML = TABS.map(function (t) {
      return '<button role="tab" class="tab' + (t.id === tab ? ' on' : '') + '" data-tab="' + t.id + '" aria-selected="' + (t.id === tab) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[t.id] + '</svg><span>' + t.label + '</span></button>';
    }).join('');
  }

  function bottle(c) {
    return '<svg viewBox="0 0 40 64" aria-hidden="true">' +
      '<rect x="13" y="1" width="14" height="24" rx="3.5" fill="#2b2233"/>' +
      '<rect x="15.5" y="3" width="3" height="19" rx="1.5" fill="#fff" opacity=".35"/>' +
      '<rect x="11" y="23" width="18" height="5" rx="1.5" fill="#c3c7d6"/>' +
      '<path d="M5,32 Q5,27 10,27 L30,27 Q35,27 35,32 L35,56 Q35,63 28,63 L12,63 Q5,63 5,56 Z" fill="' + c.hex + '" stroke="' + A.dark(c.hex, 0.35) + '" stroke-width="1"/>' +
      '<path d="M5,32 Q5,27 10,27 L30,27 Q35,27 35,32 L35,56 Q35,63 28,63 L12,63 Q5,63 5,56 Z" fill="url(#glassShine)"/>' +
      '<rect x="9" y="31" width="4" height="24" rx="2" fill="#fff" opacity=".65"/>' +
      '<path transform="translate(24,46) scale(.75)" d="M0,-1.5 C-2,-4.5 -6,-3 -6,.5 C-6,3.5 -2.5,5.5 0,7.5 C2.5,5.5 6,3.5 6,.5 C6,-3 2,-4.5 0,-1.5Z" fill="#fff" opacity=".85"/>' +
      '</svg>';
  }

  function targetRow() {
    return '<div class="targets" role="group" aria-label="Which part">' + TARGETS.map(function (t) {
      var icon = ICONS[t.id] ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[t.id] + '</svg>' : '';
      return '<button class="target' + (t.id === target ? ' on' : '') + '" data-target="' + t.id + '">' + icon + t.label + '</button>';
    }).join('') + '</div>';
  }

  function drawOptions(pop) {
    var html;
    if (tab === 'color') {
      var cur = chosen('colors');
      html = targetRow() +
        '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs></svg>' +
        '<div class="polish">' + A.COLORS.map(function (c) {
          return '<button class="bottle' + (c.id === cur ? ' on' : '') + (pop === c.id ? ' pop' : '') + '" data-color="' + c.id + '" aria-label="' + c.name + '">' +
            bottle(c) + '<span>' + c.name + '</span></button>';
        }).join('') + '</div>';
    } else if (tab === 'print') {
      var curP = chosen('prints'), col = targetColor();
      html = targetRow() + '<div class="prints">' + A.PRINTS.map(function (pr, i) {
        return '<button class="swatch' + (pr.id === curP ? ' on' : '') + (pop === pr.id ? ' pop' : '') + '" data-print="' + pr.id + '" style="--tilt:' + ((i % 3) - 1) * 3 + 'deg">' +
          '<span class="art">' + A.renderSwatch(pr.id, col) + '</span><span class="name">' + pr.name + '</span></button>';
      }).join('') + '</div>';
    } else {
      html = '<div class="sheet">' + A.PIECES[tab].map(function (p, i) {
        var on = p.id === dress[tab];
        return '<button class="sticker' + (on ? ' on' : '') + (pop === p.id ? ' pop' : '') + '" data-piece="' + p.id + '" style="--tilt:' + (i % 2 ? 4 : -4) + 'deg">' +
          '<span class="art">' + A.renderPiece(tab, p.id, dress.colors[tab], dress.prints[tab]) + '</span>' +
          '<span class="name">' + p.name + '</span>' +
          (on ? '<span class="badge" aria-hidden="true">&#9829;</span>' : '') +
          '</button>';
      }).join('') + '</div>';
    }
    optionsEl.innerHTML = html;
  }

  tabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]');
    if (!b) return;
    tab = b.dataset.tab;
    drawTabs();
    drawOptions();
  });

  optionsEl.addEventListener('click', function (e) {
    var t = e.target.closest('[data-target]');
    if (t) { target = t.dataset.target; drawOptions(); return; }
    var piece = e.target.closest('[data-piece]');
    var color = e.target.closest('[data-color]');
    var print = e.target.closest('[data-print]');
    var picked;
    if (piece) { dress[tab] = piece.dataset.piece; picked = piece.dataset.piece; }
    else if (color) { setFor('colors', color.dataset.color); picked = color.dataset.color; }
    else if (print) { setFor('prints', print.dataset.print); picked = print.dataset.print; }
    else return;
    save();
    drawRoom(true);
    drawOptions(picked);
  });

  drawRoom(false);
  drawTabs();
  drawOptions();
})();
