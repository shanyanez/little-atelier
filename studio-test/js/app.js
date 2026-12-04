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
    trim: '<circle cx="4.5" cy="9" r="2.6"/><circle cx="9.5" cy="12.5" r="2.6"/><circle cx="14.5" cy="12.5" r="2.6"/><circle cx="19.5" cy="9" r="2.6"/>',
    all: '<path d="M12,2 Q13.5,10.5 22,12 Q13.5,13.5 12,22 Q10.5,13.5 2,12 Q10.5,10.5 12,2 Z"/>'
  };

  var TRIM_ICONS = {
    pearls: '<circle cx="4.5" cy="9" r="2.6"/><circle cx="9.5" cy="12.5" r="2.6"/><circle cx="14.5" cy="12.5" r="2.6"/><circle cx="19.5" cy="9" r="2.6"/>',
    lace: '<path d="M2,7 L22,7 L22,9 Q19.5,15 17,9 Q14.5,15 12,9 Q9.5,15 7,9 Q4.5,15 2,9 Z"/>',
    bow: '<path d="M12,12 C8,5 2,6 3,11 C4,16 9,14 12,12 C15,14 20,16 21,11 C22,6 16,5 12,12 Z M11,13 L8,21 L10.5,20.5 L12,14 Z M13,13 L16,21 L13.5,20.5 L12,14 Z"/>'
  };

  var TABS = [
    { id: 'bodice', label: 'Bodice' },
    { id: 'sleeves', label: 'Sleeves' },
    { id: 'skirt', label: 'Skirt' },
    { id: 'color', label: 'Color' },
    { id: 'print', label: 'Prints' },
    { id: 'trim', label: 'Trims' }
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
    prints: { bodice: 'plain', sleeves: 'plain', skirt: 'plain' },
    trims: []
  };
  var HISTORY_KEY = 'atelier.history.v4';
  var history = [];

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!saved) return;
      PARTS.forEach(function (k) {
        if (saved[k]) dress[k] = saved[k];
        if (saved.colors && saved.colors[k]) dress.colors[k] = saved.colors[k];
        if (saved.prints && saved.prints[k]) dress.prints[k] = saved.prints[k];
      });
      if (Array.isArray(saved.trims)) dress.trims = saved.trims;
      history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch (e) { /* nothing saved yet */ }
  }
  load();

  var tab = 'bodice';
  var target = 'all';
  var room = document.getElementById('room');
  var tabsEl = document.getElementById('tabs');
  var optionsEl = document.getElementById('options');

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(dress));
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch (e) { /* private mode */ }
  }
  // remember how the dress looked before each change, so Undo always works
  var future = []; // changes taken back with Undo, ready for Redo
  function remember() {
    history.push(JSON.stringify(dress));
    if (history.length > 60) history.shift();
    future = [];
  }
  function hasTrim(type, spot) {
    return dress.trims.some(function (t) { return t.type === type && t.spot === spot; });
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

  // zoom and pan on the stage only
  var zoom = new window.StageZoom(document.querySelector('.stage'), function (z) {
    document.getElementById('zoomOut').disabled = z <= 1.001;
    document.getElementById('zoomFit').disabled = z <= 1.001;
  });
  document.getElementById('zoomIn').addEventListener('click', function () { zoom.step(1.5); });
  document.getElementById('zoomOut').addEventListener('click', function () { zoom.step(1 / 1.5); });
  document.getElementById('zoomFit').addEventListener('click', function () { zoom.fit(); });

  var showtime = false;
  var curtainAt = null; // where the drop curtain hangs during the curtain call
  function drawRoom(wiggle) {
    room.innerHTML = A.renderRoom(dress, showtime);
    zoom.apply();
    if (curtainAt) A.setDropCurtain(room.querySelector('svg.room'), curtainAt.D, curtainAt.f);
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
    } else if (tab === 'trim') {
      html = '<div class="trims">' + A.TRIMS.map(function (t) {
        return '<div class="trim-row"><span class="trim-name"><svg viewBox="0 0 24 24" aria-hidden="true">' + TRIM_ICONS[t.id] + '</svg>' + t.name + '</span>' +
          '<span class="spots">' + t.spots.map(function (sp) {
            var on = hasTrim(t.id, sp);
            return '<button class="spot' + (on ? ' on' : '') + '" data-trim="' + t.id + '" data-spot="' + sp + '" aria-pressed="' + on + '">' + A.SPOTS[sp] + '</button>';
          }).join('') + '</span></div>';
      }).join('') + '<p class="hint">Tap to add, tap again to take it off.</p></div>';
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
    var trim = e.target.closest('[data-trim]');
    var picked;
    if (!piece && !color && !print && !trim) return;
    remember();
    if (trim) {
      var type = trim.dataset.trim, spot = trim.dataset.spot;
      if (hasTrim(type, spot)) dress.trims = dress.trims.filter(function (t) { return !(t.type === type && t.spot === spot); });
      else dress.trims = dress.trims.concat([{ type: type, spot: spot }]);
    }
    else if (piece) { dress[tab] = piece.dataset.piece; picked = piece.dataset.piece; }
    else if (color) { setFor('colors', color.dataset.color); picked = color.dataset.color; }
    else if (print) { setFor('prints', print.dataset.print); picked = print.dataset.print; }
    save();
    drawUndo();
    drawRoom(true);
    drawOptions(picked);
  });

  var undoBtn = document.getElementById('undo');
  var redoBtn = document.getElementById('redo');
  function drawUndo() { undoBtn.disabled = !history.length; redoBtn.disabled = !future.length; }
  function putOn(json) {
    var d = JSON.parse(json);
    Object.keys(d).forEach(function (k) { dress[k] = d[k]; });
    save();
    drawRoom(true);
    drawOptions();
    drawUndo();
  }
  undoBtn.addEventListener('click', function () {
    if (!history.length) return;
    future.push(JSON.stringify(dress));
    putOn(history.pop());
  });
  redoBtn.addEventListener('click', function () {
    if (!future.length) return;
    history.push(JSON.stringify(dress));
    putOn(future.pop());
  });

  // ---------- curtain call ----------
  var SCRAPBOOK_KEY = 'atelier.scrapbook.v1';
  var stageEl = document.querySelector('.stage');
  var finishBtn = document.getElementById('finish');
  var bravo = document.getElementById('bravo');
  var nameInput = document.getElementById('dressName');
  var keepBtn = document.getElementById('keep');
  var savedNote = document.getElementById('savedNote');
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var FIRST = ['Moonlit', 'Midnight', 'Swan\u2019s', 'Silver', 'Velvet', 'Little', 'First', 'Starlit', 'Rose', 'Lakeside'];
  var SECOND = ['Waltz', 'Pas de Deux', 'Arabesque', 'Reverie', 'Serenade', 'Adagio', 'Pirouette', 'Curtsy', 'Encore', 'Nocturne'];
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function suggestName() {
    var c = A.COLORS.filter(function (x) { return x.id === dress.colors.skirt; })[0];
    return Math.random() < 0.4 && c ? c.name + ' ' + pick(SECOND) : pick(FIRST) + ' ' + pick(SECOND);
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, calm ? 0 : ms); }); }

  // move the drop curtain over `ms`, calling fn(t) with t from 0 to 1
  function animate(ms, fn) {
    return new Promise(function (done) {
      if (calm) { fn(1); done(); return; }
      var t0 = performance.now();
      function frame(now) {
        var t = Math.min(1, (now - t0) / ms);
        fn(t);
        if (t < 1) requestAnimationFrame(frame); else done();
      }
      requestAnimationFrame(frame);
    });
  }
  function hang(D, f) {
    curtainAt = D == null ? null : { D: D, f: f };
    A.setDropCurtain(room.querySelector('svg.room'), D, f);
  }
  var UP = -110, DOWN = 500; // hem fully raised (behind the valance) / resting on the stage lip

  // On phones (menu below the stage) the menu glides away and the stage grows
  // to fill the screen, while the view zooms gently to fill its new shape.
  var vanityEl = document.querySelector('.vanity'), vanityH = 0;
  function stacked() { return vanityEl.getBoundingClientRect().top >= stageEl.getBoundingClientRect().bottom - 40; }
  function bigStage(full) {
    var ms = calm ? 0 : 800;
    if (full && !stacked()) return Promise.resolve();
    if (!full && !vanityEl.style.height) return Promise.resolve();
    var v = vanityEl.style;
    if (full) {
      vanityH = vanityEl.offsetHeight;
      v.height = vanityH + 'px';
      v.overflow = 'hidden';
      void vanityEl.offsetWidth;
    }
    v.transition = 'height ' + ms + 'ms cubic-bezier(.45,0,.25,1), padding ' + ms + 'ms, margin ' + ms + 'ms, opacity ' + ms + 'ms';
    if (full) { v.height = '0px'; v.paddingTop = '0px'; v.paddingBottom = '0px'; v.marginTop = '0px'; v.opacity = '0'; }
    else { v.height = vanityH + 'px'; v.paddingTop = ''; v.paddingBottom = ''; v.marginTop = ''; v.opacity = ''; }
    var z0 = zoom.z;
    return animate(ms, function (t) {
      var e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      var target = full ? zoom.coverZ() : 1;
      zoom.z = z0 + (target - z0) * e;
      zoom.cx = 195; zoom.cy = 225;
      zoom.apply();
    }).then(function () {
      if (!full) { v.height = ''; v.overflow = ''; v.transition = ''; zoom.fit(); }
    });
  }

  var performing = false;
  function curtainCall() {
    if (performing) return;
    performing = true;
    zoom.fit();
    zoom.locked = true;
    stageEl.classList.add('performing');
    // the stage fills the phone, then the curtain falls:
    // speeding up like a heavy curtain, then a soft little bounce
    bigStage(true).then(function () {
      return animate(900, function (t) { hang(UP + (DOWN - UP) * t * t, 0); });
    }).then(function () {
      return animate(420, function (t) {
        var b = Math.sin(Math.PI * t) * (1 - t);
        hang(DOWN - 14 * b, .25 * Math.sin(Math.PI * t));
      });
    }).then(function () {
      // behind the curtain: the lights change (and on phones the stage takes the whole screen)
      showtime = true;
      drawRoom(false);
      return wait(650);
    }).then(function () {
      // it rises, gathering into swags, until it is out of sight (tall phone stages show more above)
      var r = stageEl.getBoundingClientRect(), top = zoom.toWorld(r.left, r.top, zoom.z, zoom.cx, zoom.cy).y;
      var up = Math.min(UP, top - 60);
      var revealed = false;
      return animate(2600, function (t) {
        var e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        hang(DOWN + (up - DOWN) * e, Math.min(1, t / .22));
        if (!revealed && t > .42) { revealed = true; stageEl.classList.add('reveal'); }
      });
    }).then(function () {
      hang(null);
      return wait(1500);
    }).then(function () {
      nameInput.value = suggestName();
      document.getElementById('bravoDate').textContent = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
      keepBtn.disabled = false;
      keepBtn.textContent = 'Hang it in the wardrobe';
      savedNote.hidden = true;
      bravo.hidden = false;
      requestAnimationFrame(function () { bravo.classList.add('open'); });
    });
  }

  function closeBravo() {
    bravo.classList.remove('open');
    setTimeout(function () { bravo.hidden = true; }, calm ? 0 : 300);
    showtime = false;
    stageEl.classList.remove('reveal');
    drawRoom(false);
    // the menu glides back up and the view eases back to the whole stage
    bigStage(false).then(function () {
      stageEl.classList.remove('performing');
      zoom.locked = false;
      performing = false;
    });
  }

  // the cord: pull it down and let go, or just tap it
  var pull = finishBtn, drag = null, PULL_MAX = 78;
  function pullTo(px) { pull.style.transform = px ? 'translateY(' + px + 'px)' : ''; }
  function boing() { pull.classList.remove('boing'); void pull.offsetWidth; pull.classList.add('boing'); }
  pull.addEventListener('animationend', function (e) { if (e.animationName === 'tasselHop') pull.classList.remove('boing'); });
  pull.addEventListener('pointerdown', function (e) {
    if (performing) return;
    boing();
    e.preventDefault();
    drag = { id: e.pointerId, y0: e.clientY, dy: 0 };
    pull.classList.add('held');
    try { pull.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
  });
  pull.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dy = Math.max(0, e.clientY - drag.y0);
    drag.dy = dy;
    pullTo(dy < 50 ? dy : Math.min(PULL_MAX, 50 + (dy - 50) * .4)); // gets heavier near the end
  });
  function letGo(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var pulled = drag.dy;
    drag = null;
    pull.classList.remove('held');
    if (e.type === 'pointercancel') { pullTo(0); return; }
    if (pulled < 30) tug(); else { pullTo(0); curtainCall(); }
  }
  pull.addEventListener('pointerup', letGo);
  pull.addEventListener('pointercancel', letGo);
  // a tap gives the cord a little tug for her
  function tug() {
    pull.classList.add('held');
    pullTo(0);
    requestAnimationFrame(function () {
      pull.classList.remove('held');
      pull.style.transition = 'transform .16s ease-in';
      pullTo(44);
      setTimeout(function () { pull.style.transition = ''; pullTo(0); curtainCall(); }, 170);
    });
  }
  // keyboard (Enter / Space)
  pull.addEventListener('click', function (e) { if (e.detail === 0 && !performing) tug(); });

  document.getElementById('back').addEventListener('click', closeBravo);
  document.getElementById('shuffleName').addEventListener('click', function () { nameInput.value = suggestName(); });
  keepBtn.addEventListener('click', function () {
    var book = readBook();
    book.push({
      id: Date.now(),
      name: nameInput.value.trim() || suggestName(),
      date: new Date().toISOString(),
      dress: JSON.parse(JSON.stringify(dress))
    });
    writeBook(book);
    keepBtn.disabled = true;
    keepBtn.textContent = 'In your wardrobe';
    savedNote.hidden = false;
  });

  // ---------- the wardrobe (saved dresses) ----------
  var bookEl = document.getElementById('book');
  var railEl = document.getElementById('pages');
  var lookEl = document.getElementById('look');
  var drapes = document.getElementById('drapes');
  var looking = null; // the dress brought forward
  var TILTS = [-3, 2, -1.5, 3, -2.5, 1.5];

  function readBook() {
    try { return JSON.parse(localStorage.getItem(SCRAPBOOK_KEY)) || []; } catch (e) { return []; }
  }
  function writeBook(book) {
    try { localStorage.setItem(SCRAPBOOK_KEY, JSON.stringify(book)); } catch (e) { /* private mode */ }
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function longDate(iso) { return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); }
  function shortDate(iso) { return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); }
  var EMPTY_HANGER = '<svg viewBox="18 26 264 356" aria-hidden="true">' +
    '<path d="M150,86 L150,64 C150,52 163,52 163,42 C163,31 147,30 145,39" fill="none" stroke="#9c7a3c" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M102,104 Q126,86 150,85 Q174,86 198,104" fill="none" stroke="#c9a6ad" stroke-width="10" stroke-linecap="round"/>' +
    '<path d="M102,103 Q126,85 150,84 Q174,85 198,103" fill="none" stroke="#f6e8ea" stroke-width="7" stroke-linecap="round"/></svg>';

  function drawWardrobe() {
    var book = readBook();
    document.getElementById('bookCount').textContent = book.length === 1 ? 'One dress' : book.length ? book.length + ' dresses' : 'Waiting for its first dress';
    lookEl.hidden = true;
    var empty = !book.length;
    bookEl.classList.toggle('is-empty', empty);
    if (empty) {
      railEl.innerHTML = [0, 1, 2].map(function () { return '<span class="hanger empty-hanger"><span class="swing">' + EMPTY_HANGER + '</span></span>'; }).join('');
      if (!bookEl.querySelector('.empty-note')) {
        bookEl.querySelector('.inside').insertAdjacentHTML('beforeend', '<p class="empty-note">Your wardrobe is waiting for its first dress.' +
          '<small>When a dress is finished, pull the gold tassel</small></p>');
      }
    } else {
      var note = bookEl.querySelector('.empty-note');
      if (note) note.remove();
      var hint = bookEl.querySelector('.rail-hint');
      if (!hint) { bookEl.querySelector('.inside').insertAdjacentHTML('beforeend', '<p class="rail-hint"></p>'); hint = bookEl.querySelector('.rail-hint'); }
      hint.textContent = book.length > 1 ? '\u2039  slide along the rail  \u203a' : '';
      // newest first
      railEl.innerHTML = book.slice().reverse().map(function (e, i) {
        return '<button class="hanger" data-id="' + e.id + '" aria-label="' + esc(e.name) + '"><span class="swing">' + A.renderHanging(e.dress) +
          '<span class="label" style="--tilt:' + TILTS[i % TILTS.length] + 'deg"><span class="name">' + esc(e.name) + '</span><span class="when">' + shortDate(e.date) + '</span></span></span></button>';
      }).join('');
    }
    railEl.scrollLeft = 0;
  }

  // the dresses sway as the rail slides, then settle
  var swayAngle = 0, swaySpeed = 0, lastLeft = 0, swaying = false;
  function swayFrame() {
    swaySpeed += -swayAngle * 0.06;
    swaySpeed *= 0.9;
    swayAngle += swaySpeed;
    var items = railEl.querySelectorAll('.swing');
    for (var i = 0; i < items.length; i++) {
      items[i].style.transform = 'rotate(' + (swayAngle * (1 + (i % 3) * 0.18)).toFixed(2) + 'deg)';
    }
    if (Math.abs(swayAngle) > 0.02 || Math.abs(swaySpeed) > 0.02) requestAnimationFrame(swayFrame);
    else { swaying = false; for (var j = 0; j < items.length; j++) items[j].style.transform = ''; }
  }
  railEl.addEventListener('scroll', function () {
    var dx = railEl.scrollLeft - lastLeft;
    lastLeft = railEl.scrollLeft;
    if (calm) return;
    swaySpeed = Math.max(-3, Math.min(3, swaySpeed + dx * 0.05));
    if (!swaying) { swaying = true; requestAnimationFrame(swayFrame); }
  }, { passive: true });
  // a mouse wheel slides the rail too (laptop)
  railEl.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { railEl.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });
  function nudge(dir) {
    var w = railEl.querySelector('.hanger');
    railEl.scrollBy({ left: dir * (w ? w.offsetWidth + 14 : 200) * 2, behavior: calm ? 'auto' : 'smooth' });
  }
  document.getElementById('railPrev').addEventListener('click', function () { nudge(-1); });
  document.getElementById('railNext').addEventListener('click', function () { nudge(1); });

  function showLook(id) {
    looking = readBook().filter(function (e) { return String(e.id) === String(id); })[0];
    if (!looking) return;
    document.getElementById('lookPhoto').innerHTML = A.renderHanging(looking.dress);
    document.getElementById('lookName').textContent = looking.name;
    document.getElementById('lookDate').textContent = longDate(looking.date);
    document.getElementById('removeRow').hidden = false;
    document.getElementById('confirmRow').hidden = true;
    lookEl.hidden = false;
    document.getElementById('again').focus({ preventScroll: true });
  }
  function hideLook() { lookEl.hidden = true; looking = null; }

  // the velvet curtains close over everything, the scene changes, they open
  var changing = false;
  function changeScene(swap) {
    if (changing) return Promise.resolve();
    changing = true;
    drapes.classList.add('closed');
    return wait(950).then(function () {
      swap();
      return wait(250);
    }).then(function () {
      drapes.classList.remove('closed');
      return wait(900);
    }).then(function () { changing = false; });
  }
  // paint pots: she can choose the wardrobe's colour (remembered)
  var PAINT_KEY = 'atelier.wardrobe.v1';
  var PAINTS = [
    { id: 'ivory', name: 'Ivory', hex: '#f6ebdf' }, { id: 'blush', name: 'Blush', hex: '#f2c6ca' },
    { id: 'champagne', name: 'Champagne', hex: '#eedcbc' }, { id: 'lilac', name: 'Lilac', hex: '#dccbe8' },
    { id: 'lake', name: 'Lake Blue', hex: '#c9d9ea' }, { id: 'plum', name: 'Plum', hex: '#5b3549' }
  ];
  var LININGS = [
    { id: 'rose', name: 'Rose', hex: '#a35e6d' }, { id: 'blush', name: 'Blush', hex: '#dba7ae' },
    { id: 'cream', name: 'Cream', hex: '#f1e6d8' }, { id: 'lilac', name: 'Lilac', hex: '#8a74ab' },
    { id: 'lake', name: 'Lake Blue', hex: '#5a6e98' }, { id: 'plum', name: 'Plum', hex: '#5b3549' }
  ];
  var paint = { outside: 'ivory', inside: 'rose' }, paintPart = 'outside';
  try {
    var savedPaint = localStorage.getItem(PAINT_KEY);
    if (savedPaint && savedPaint.charAt(0) === '{') {
      var sp = JSON.parse(savedPaint);
      if (sp.outside) paint.outside = sp.outside;
      if (sp.inside) paint.inside = sp.inside;
    } else if (savedPaint) paint.outside = savedPaint; // saved before there was an inside
  } catch (e) { /* private mode */ }
  function pot(c) {
    return '<svg viewBox="0 0 28 30" aria-hidden="true">' +
      '<ellipse cx="14" cy="27.5" rx="11" ry="2" fill="#000" opacity=".25"/>' +
      '<path d="M4,9 L24,9 L22.5,26 Q14,28.5 5.5,26 Z" fill="' + c.hex + '" stroke="#8f6d33" stroke-width=".8"/>' +
      '<path d="M7,11 L8,24" stroke="#fff" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/>' +
      '<path d="M4,9 Q9,13 12,9 Q12,15 14,15 Q16,15 16,9" fill="' + c.hex + '" stroke="#8f6d33" stroke-width=".6"/>' +
      '<rect x="3" y="5.5" width="22" height="4" rx="1.5" fill="#cdab68"/><rect x="3" y="5.5" width="22" height="1.4" rx=".7" fill="#f3dea6"/>' +
      '<path d="M11,5.5 Q14,1 17,5.5" fill="none" stroke="#cdab68" stroke-width="1.2"/></svg>';
  }
  var paintsEl = document.getElementById('paints');
  function drawPaints() {
    bookEl.dataset.paint = paint.outside;
    bookEl.dataset.lining = paint.inside;
    var list = paintPart === 'outside' ? PAINTS : LININGS, cur = paint[paintPart];
    paintsEl.innerHTML = list.map(function (c) {
      return '<button class="pot' + (c.id === cur ? ' on' : '') + '" data-paint="' + c.id + '" aria-label="Paint the ' + paintPart + ' ' + c.name + '" aria-pressed="' + (c.id === cur) + '">' + pot(c) + '</button>';
    }).join('');
    Array.prototype.forEach.call(bookEl.querySelectorAll('[data-part]'), function (b) {
      var on = b.dataset.part === paintPart;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  }
  bookEl.querySelector('.paint-part').addEventListener('click', function (e) {
    var b = e.target.closest('[data-part]');
    if (b) { paintPart = b.dataset.part; drawPaints(); }
  });
  paintsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-paint]');
    if (!b) return;
    paint[paintPart] = b.dataset.paint;
    try { localStorage.setItem(PAINT_KEY, JSON.stringify(paint)); } catch (err) { /* private mode */ }
    drawPaints();
  });
  drawPaints();

  // she arrives with the doors shut; they swing open as the curtains part
  function setDoors(state) { // 'open', 'shut', 'opening' or 'closing'
    bookEl.classList.remove('doors-shut', 'doors-opening', 'doors-closing');
    if (state !== 'open') bookEl.classList.add('doors-' + state);
  }
  var shoesEl = document.getElementById('openBook');
  function openWardrobe() {
    if (changing) return;
    zoom.fit();
    shoesEl.classList.remove('dance'); void shoesEl.offsetWidth; shoesEl.classList.add('dance');
    changing = true; // a few little steps first
    wait(650).then(function () { changing = false; return changeScene(function () {
      drawWardrobe();
      drawPaints();
      bookEl.hidden = false;
      setDoors(calm ? 'open' : 'shut');
      if (!calm) {
        setTimeout(function () { setDoors('opening'); }, 750);
        setTimeout(function () { if (bookEl.classList.contains('doors-opening')) setDoors('open'); }, 750 + 900);
      }
    }); }).then(function () {
      shoesEl.classList.remove('dance');
      document.getElementById('closeBook').focus({ preventScroll: true });
    });
  }
  // the doors swing shut, then the curtains take her back to the stage
  function closeWardrobe(after) {
    if (changing || bookEl.classList.contains('doors-closing')) return;
    hideLook();
    setDoors(calm ? 'open' : 'closing');
    wait(850).then(function () {
      return changeScene(function () {
        bookEl.hidden = true;
        setDoors('open');
        if (after) after();
      });
    });
  }

  document.getElementById('openBook').addEventListener('click', openWardrobe);
  document.getElementById('bravoBook').addEventListener('click', function () { closeBravo(); openWardrobe(); });
  Array.prototype.forEach.call(bookEl.querySelectorAll('.door, .door-tag'), function (d) {
    d.addEventListener('click', function () { closeWardrobe(); });
  });
  railEl.addEventListener('click', function (e) {
    var b = e.target.closest('.hanger[data-id]');
    if (b) showLook(b.dataset.id);
  });
  document.getElementById('backToBook').addEventListener('click', hideLook);
  lookEl.addEventListener('click', function (e) { if (e.target === lookEl) hideLook(); });
  // put the dress back on the form (Undo brings back the one before)
  document.getElementById('again').addEventListener('click', function () {
    if (!looking) return;
    var chosenDress = JSON.stringify(looking.dress);
    closeWardrobe(function () {
      remember();
      putOn(chosenDress);
    });
  });
  document.getElementById('remove').addEventListener('click', function () {
    document.getElementById('removeRow').hidden = true;
    document.getElementById('confirmRow').hidden = false;
  });
  document.getElementById('removeNo').addEventListener('click', function () {
    document.getElementById('removeRow').hidden = false;
    document.getElementById('confirmRow').hidden = true;
  });
  document.getElementById('removeYes').addEventListener('click', function () {
    if (!looking) return;
    var id = String(looking.id);
    writeBook(readBook().filter(function (e) { return String(e.id) !== id; }));
    drawWardrobe();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!bookEl.hidden) { if (!lookEl.hidden) hideLook(); else closeWardrobe(); }
    else if (!bravo.hidden) closeBravo();
  });

  drawRoom(false);
  drawTabs();
  drawOptions();
  drawUndo();
})();
