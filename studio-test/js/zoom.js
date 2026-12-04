/*
 * Zoom and pan on the stage only. The panel and the page stay still.
 * Works by changing the stage drawing's viewBox, so the dress stays sharp.
 *
 *   pinch (two fingers)  zoom around the fingers, and move the view
 *   one finger drag      move the view while zoomed (later: Freestyle
 *                        decorations will claim one-finger drags on them)
 *   mouse wheel          zoom around the cursor (laptop)
 *   + / - / Fit buttons  zoom in, out, back to the whole stage
 */
(function () {
  var BOX = { x: 0, y: -70, w: 390, h: 590 }; // the stage's full view (see room.js)
  var MAX = 4;

  function StageZoom(stage, onChange) {
    this.stage = stage;
    this.onChange = onChange || function () {};
    this.z = 1;
    this.cx = BOX.x + BOX.w / 2;
    this.cy = BOX.y + BOX.h / 2;
    this.pointers = {};
    this.gesture = null;
    this.bind();
  }

  StageZoom.prototype.svg = function () { return this.stage.querySelector('svg.room'); };

  // how many drawing units one screen pixel covers (the view is fitted, centred)
  StageZoom.prototype.unitsPerPx = function (z) {
    var r = this.stage.getBoundingClientRect();
    return Math.max(BOX.w / z / r.width, BOX.h / z / r.height);
  };

  StageZoom.prototype.clamp = function () {
    this.z = Math.min(MAX, Math.max(1, this.z));
    var w = BOX.w / this.z, h = BOX.h / this.z, slack = 40;
    if (this.z <= 1.001) { this.cx = BOX.x + BOX.w / 2; this.cy = BOX.y + BOX.h / 2; return; }
    this.cx = Math.min(BOX.x + BOX.w - w / 2 + slack, Math.max(BOX.x + w / 2 - slack, this.cx));
    this.cy = Math.min(BOX.y + BOX.h - h / 2, Math.max(BOX.y + h / 2, this.cy));
  };

  StageZoom.prototype.apply = function () {
    var svg = this.svg();
    if (!svg) return;
    var w = BOX.w / this.z, h = BOX.h / this.z;
    svg.setAttribute('viewBox', (this.cx - w / 2).toFixed(2) + ' ' + (this.cy - h / 2).toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2));
    this.stage.classList.toggle('zoomed', this.z > 1.001);
    this.onChange(this.z);
  };

  // the drawing point under a screen point, for a given view
  StageZoom.prototype.toWorld = function (px, py, z, cx, cy) {
    var r = this.stage.getBoundingClientRect(), u = this.unitsPerPx(z);
    return { x: cx + (px - r.left - r.width / 2) * u, y: cy + (py - r.top - r.height / 2) * u };
  };

  // zoom to z, keeping the drawing point under (px, py) where it is
  StageZoom.prototype.zoomAt = function (z, px, py) {
    var r = this.stage.getBoundingClientRect();
    var wp = this.toWorld(px, py, this.z, this.cx, this.cy);
    this.z = Math.min(MAX, Math.max(1, z));
    var u = this.unitsPerPx(this.z);
    this.cx = wp.x - (px - r.left - r.width / 2) * u;
    this.cy = wp.y - (py - r.top - r.height / 2) * u;
    this.clamp();
    this.apply();
  };

  StageZoom.prototype.step = function (factor) {
    var r = this.stage.getBoundingClientRect();
    this.zoomAt(this.z * factor, r.left + r.width / 2, r.top + r.height / 2);
  };

  // the view that fills the whole stage area (cropping the sides on a tall phone)
  StageZoom.prototype.coverZ = function () {
    var r = this.stage.getBoundingClientRect(), a = BOX.w / r.width, b = BOX.h / r.height;
    return Math.max(a, b) / Math.min(a, b);
  };

  StageZoom.prototype.fit = function () { this.z = 1; this.clamp(); this.apply(); };

  StageZoom.prototype.bind = function () {
    var self = this, st = this.stage;

    function list() { return Object.keys(self.pointers).map(function (k) { return self.pointers[k]; }); }
    function start() {
      var p = list();
      if (p.length === 2) {
        var mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
        self.gesture = { kind: 'pinch', d0: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, z0: self.z,
          wp: self.toWorld(mx, my, self.z, self.cx, self.cy) };
      } else if (p.length === 1) {
        self.gesture = { kind: 'pan', x0: p[0].x, y0: p[0].y, cx0: self.cx, cy0: self.cy };
      } else self.gesture = null;
    }

    st.addEventListener('pointerdown', function (e) {
      if (self.locked || e.target.closest('button')) return;
      self.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { st.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
      start();
    });
    st.addEventListener('pointermove', function (e) {
      if (!self.pointers[e.pointerId]) return;
      self.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var g = self.gesture, p = list(), r = st.getBoundingClientRect();
      if (!g) return;
      if (g.kind === 'pinch' && p.length === 2) {
        var mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
        self.z = Math.min(MAX, Math.max(1, g.z0 * Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) / g.d0));
        var u = self.unitsPerPx(self.z);
        self.cx = g.wp.x - (mx - r.left - r.width / 2) * u;
        self.cy = g.wp.y - (my - r.top - r.height / 2) * u;
        self.clamp(); self.apply();
      } else if (g.kind === 'pan' && self.z > 1.001) {
        var u2 = self.unitsPerPx(self.z);
        self.cx = g.cx0 - (e.clientX - g.x0) * u2;
        self.cy = g.cy0 - (e.clientY - g.y0) * u2;
        self.clamp(); self.apply();
      }
    });
    function end(e) {
      if (!self.pointers[e.pointerId]) return;
      delete self.pointers[e.pointerId];
      start(); // carry on smoothly with whatever fingers are left
    }
    st.addEventListener('pointerup', end);
    st.addEventListener('pointercancel', end);

    st.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (self.locked) return;
      self.zoomAt(self.z * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
    }, { passive: false });
  };

  window.StageZoom = StageZoom;
})();
