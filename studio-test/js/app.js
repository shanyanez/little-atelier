(function () {
  var A = window.Atelier;
  var SAVE_KEY = 'atelier.dress.v4';
  var PARTS = ['bodice', 'sleeves', 'skirt'];

  var ICONS = {
    bodice: '<path d="M7,4 Q12,9 17,4 L19,8 Q16,13 16,20 L8,20 Q8,13 5,8 Z"/>',
    sleeves: '<path d="M14,5 C8,1 2,5 3,11 C4,16 10,17 13,13 Q11,11 13,9 Z"/>',
    skirt: '<path d="M9,4 L15,4 Q19,12 21,20 Q12,23 3,20 Q5,12 9,4 Z"/>',
    color: '<ellipse cx="11" cy="5" rx="7" ry="2.5"/><rect x="5" y="5" width="12" height="13"/><ellipse cx="11" cy="18" rx="7" ry="2.5"/><path d="M16,11 C22,12 20,18 23,22 L20,22 C18,18 19,14 15,13 Z"/>',
    print: '<path d="M12,2 C18,7 17,15 12,22 C7,15 6,7 12,2 Z"/>',
    all: '<path d="M12,2 Q13.5,10.5 22,12 Q13.5,13.5 12,22 Q10.5,13.5 2,12 Q10.5,10.5 12,2 Z"/>'
  };

  var TABS = [
    { id: 'bodice', label: 'Bodice' },
    { id: 'sleeves', label: 'Sleeves' },
    { id: 'skirt', label: 'Skirt' },
    { id: 'color', label: 'Color' },
    { id: 'print', label: 'Prints' }
  ];

  var TARGETS = [
    { id: 'all', label: 'All' },
    { id: 'bodice', label: 'Bodice' },
    { id: 'sleeves', label: 'Sleeves' },
    { id: 'skirt', label: 'Skirt' }
  ];

  var dress = {
    bodice: 'laced', sleeves: 'puff', skirt: 'tutu',
    colors: { bodice: 'slipper', sleeves: 'slipper', skirt: 'slipper' },
    prints: { bodice: 'plain', sleeves: 'plain', skirt: 'plain' }
  };

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(SAVE_KEY));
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

  function spool(c) {
    var edge = A.dark(c.hex, 0.3);
    return '<svg viewBox="0 0 46 60" aria-hidden="true">' +
      // ribbon tail curling off the spool
      '<path d="M30,28 C42,30 38,44 44,56 L37,58 C33,47 36,37 29,35 Z" fill="' + c.hex + '" stroke="' + edge + '" stroke-width=".7"/>' +
      '<path d="M30,28 C42,30 38,44 44,56 L37,58 C33,47 36,37 29,35 Z" fill="url(#ribbonShine)"/>' +
      '<ellipse cx="20" cy="47" rx="16" ry="5" fill="#efe5d6" stroke="#cdab68" stroke-width="1"/>' +
      '<rect x="7" y="11" width="26" height="36" fill="' + c.hex + '"/>' +
      '<rect x="7" y="11" width="26" height="36" fill="url(#ribbonShine)"/>' +
      '<path d="M7,17 L33,17 M7,23 L33,23 M7,29 L33,29 M7,35 L33,35 M7,41 L33,41" stroke="' + edge + '" stroke-opacity=".25" stroke-width=".7"/>' +
      '<rect x="7" y="11" width="26" height="36" fill="none" stroke="' + edge + '" stroke-width=".7"/>' +
      '<ellipse cx="20" cy="11" rx="16" ry="5" fill="#f8f1e6" stroke="#cdab68" stroke-width="1"/>' +
      '<ellipse cx="20" cy="11" rx="4" ry="1.4" fill="#d9c7a8"/>' +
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
        '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="ribbonShine" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#3d2236" stop-opacity=".18"/><stop offset=".3" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3d2236" stop-opacity=".25"/></linearGradient></defs></svg>' +
        '<div class="polish">' + A.COLORS.map(function (c) {
          return '<button class="bottle spool' + (c.id === cur ? ' on' : '') + (pop === c.id ? ' pop' : '') + '" data-color="' + c.id + '" aria-label="' + c.name + '">' +
            spool(c) + '<span>' + c.name + '</span></button>';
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
