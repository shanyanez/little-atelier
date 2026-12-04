(function () {
  var A = window.Atelier;
  var SAVE_KEY = 'atelier.dress.v1';

  var TABS = [
    { id: 'bodice', label: 'Bodice' },
    { id: 'sleeves', label: 'Sleeves' },
    { id: 'skirt', label: 'Skirt' },
    { id: 'color', label: 'Color' }
  ];

  var dress = { bodice: 'rounded', sleeves: 'puff', skirt: 'full', color: 'stargazer' };
  try {
    var saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved) Object.keys(dress).forEach(function (k) { if (saved[k]) dress[k] = saved[k]; });
  } catch (e) { /* nothing saved yet */ }

  var tab = 'bodice';
  var stage = document.getElementById('stage');
  var tabsEl = document.getElementById('tabs');
  var optionsEl = document.getElementById('options');

  function save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(dress)); } catch (e) { /* private mode */ }
  }

  function drawStage(wiggle) {
    stage.innerHTML = A.renderDress(dress);
    if (wiggle) {
      var g = stage.querySelector('.dress');
      g.classList.add('settle');
    }
  }

  function drawTabs() {
    tabsEl.innerHTML = TABS.map(function (t) {
      return '<button role="tab" class="tab' + (t.id === tab ? ' on' : '') + '" data-tab="' + t.id + '" aria-selected="' + (t.id === tab) + '">' + t.label + '</button>';
    }).join('');
  }

  function drawOptions() {
    var html = '';
    if (tab === 'color') {
      html = '<div class="swatches">' + A.COLORS.map(function (c) {
        return '<button class="swatch' + (c.id === dress.color ? ' on' : '') + '" data-color="' + c.id + '">' +
          '<span class="spool" style="--c:' + c.hex + '"></span><span class="name">' + c.name + '</span></button>';
      }).join('') + '</div>';
    } else {
      html = '<div class="cards">' + A.PIECES[tab].map(function (p) {
        var preview = Object.assign({}, dress);
        preview[tab] = p.id;
        return '<button class="card' + (p.id === dress[tab] ? ' on' : '') + '" data-piece="' + p.id + '">' +
          '<span class="thumb">' + A.renderDress(preview) + '</span><span class="tag">' + p.name + '</span></button>';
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
    if (piece) dress[tab] = piece.dataset.piece;
    else if (color) dress.color = color.dataset.color;
    else return;
    save();
    drawStage(true);
    drawOptions();
  });

  drawStage(false);
  drawTabs();
  drawOptions();
})();
