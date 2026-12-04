(function () {
  var A = window.Atelier;
  var SAVE_KEY = 'atelier.dress.v2';

  var ICONS = {
    bodice: '<path d="M7,4 Q12,9 17,4 L19,8 Q16,13 16,20 L8,20 Q8,13 5,8 Z"/>',
    sleeves: '<path d="M14,5 C8,1 2,5 3,11 C4,16 10,17 13,13 Q11,11 13,9 Z"/>',
    skirt: '<path d="M9,4 L15,4 Q19,12 21,20 Q12,23 3,20 Q5,12 9,4 Z"/>',
    color: '<rect x="9" y="2" width="6" height="7" rx="1.5"/><path d="M6,11 Q6,9.5 7.5,9.5 L16.5,9.5 Q18,9.5 18,11 L18,19 Q18,22 15,22 L9,22 Q6,22 6,19 Z"/>'
  };

  var TABS = [
    { id: 'bodice', label: 'Bodice' },
    { id: 'sleeves', label: 'Sleeves' },
    { id: 'skirt', label: 'Skirt' },
    { id: 'color', label: 'Polish' }
  ];

  var dress = { bodice: 'laced', sleeves: 'puff', skirt: 'full', color: 'stargazer' };
  try {
    var saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved) Object.keys(dress).forEach(function (k) { if (saved[k]) dress[k] = saved[k]; });
  } catch (e) { /* nothing saved yet */ }

  var tab = 'bodice';
  var room = document.getElementById('room');
  var tabsEl = document.getElementById('tabs');
  var optionsEl = document.getElementById('options');

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(dress)); } catch (e) { /* private mode */ }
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

  function drawOptions(pop) {
    var html;
    if (tab === 'color') {
      html = '<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="glassShine" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs></svg>' +
        '<div class="polish">' + A.COLORS.map(function (c) {
          return '<button class="bottle' + (c.id === dress.color ? ' on' : '') + (pop === c.id ? ' pop' : '') + '" data-color="' + c.id + '" aria-label="' + c.name + '">' +
            bottle(c) + '<span>' + c.name + '</span></button>';
        }).join('') + '</div>';
    } else {
      html = '<div class="sheet">' + A.PIECES[tab].map(function (p, i) {
        var on = p.id === dress[tab];
        return '<button class="sticker' + (on ? ' on' : '') + (pop === p.id ? ' pop' : '') + '" data-piece="' + p.id + '" style="--tilt:' + (i % 2 ? 4 : -4) + 'deg">' +
          '<span class="art">' + A.renderPiece(tab, p.id, dress.color) + '</span>' +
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
    var piece = e.target.closest('[data-piece]');
    var color = e.target.closest('[data-color]');
    var picked;
    if (piece) { dress[tab] = piece.dataset.piece; picked = piece.dataset.piece; }
    else if (color) { dress.color = color.dataset.color; picked = color.dataset.color; }
    else return;
    save();
    drawRoom(true);
    drawOptions(picked);
  });

  drawRoom(false);
  drawTabs();
  drawOptions();
})();
