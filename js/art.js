'use strict';

/* ============================================================
   THE LAST VOICEMAIL - pixel art helpers
   Everything is drawn procedurally on a 480x270 virtual screen.
   ============================================================ */

var Art = {
  r: function (g, c, x, y, w, h) {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  },

  glow: function (g, x, y, r, color) {
    var grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, color);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  },

  /* ---------- ground ---------- */
  grass: function (g, x, y, w, h, o) {
    o = o || {};
    var a = o.a || '#26352d', b = o.b || '#30453a', c = o.c || '#1d2a24', line = o.line || null;
    this.r(g, a, x, y, w, h);
    for (var ty = y; ty < y + h; ty += 8) {
      for (var tx = x; tx < x + w; tx += 8) {
        var n = Util.hash(tx, ty);
        if (n > 0.66) this.r(g, b, tx + Math.floor(n * 5), ty + Math.floor(n * 4), 2, 1);
        else if (n < 0.16) this.r(g, c, tx + 2, ty + 3, 2, 1);
        if (n > 0.94) this.r(g, b, tx + 4, ty + 5, 1, 2);
        if (line && n > 0.3 && n < 0.34) this.r(g, line, tx + 6, ty + 2, 1, 1);
      }
    }
  },

  sidewalk: function (g, x, y, w, h, o) {
    o = o || {};
    var a = o.a || '#565a62', b = o.b || '#4a4e56', line = o.line || '#62666e';
    this.r(g, a, x, y, w, h);
    for (var tx = x; tx < x + w; tx += 16) this.r(g, b, tx, y, 1, h);
    for (var ty = y; ty < y + h; ty += 16) this.r(g, b, x, ty, w, 1);
    for (var i = 0; i < w / 10; i++) {
      var n = Util.hash(x + i * 13, y);
      if (n > 0.6) this.r(g, line, x + n * w, y + n * h, 3, 1);
    }
  },

  pathStone: function (g, x, y, w, h) {
    this.r(g, '#4c4c50', x, y, w, h);
    for (var ty = y; ty < y + h; ty += 11) {
      for (var tx = x; tx < x + w; tx += 11) {
        var n = Util.hash(tx, ty);
        this.r(g, n > 0.5 ? '#5c5c60' : '#535358', tx + 1, ty + 1, 9, 9);
        if (n > 0.8) this.r(g, '#6a6a6e', tx + 2, ty + 2, 4, 1);
      }
    }
  },

  woodFloor: function (g, x, y, w, h, o) {
    o = o || {};
    var a = o.a || '#6a4c36', b = o.b || '#5e442f', line = o.line || '#4a3524';
    this.r(g, a, x, y, w, h);
    for (var yy = y; yy < y + h; yy += 12) {
      var n = Util.hash(yy, x);
      this.r(g, n > 0.5 ? b : a, x, yy, w, 12);
      this.r(g, line, x, yy, w, 1);
      this.r(g, 'rgba(255,255,255,0.035)', x, yy + 1, w, 1);
      if (n > 0.35) this.r(g, line, x + n * w * 0.7, yy + 4 + Math.floor(n * 5), 9, 1);
      if (n < 0.4) this.r(g, line, x + n * w * 1.3, yy + 8, 6, 1);
    }
  },

  tileFloor: function (g, x, y, w, h, o) {
    o = o || {};
    var a = o.a || '#6d6558', b = o.b || '#5d564b', line = o.line || '#4a443b';
    this.r(g, a, x, y, w, h);
    for (var ty = y; ty < y + h; ty += 16) {
      for (var tx = x; tx < x + w; tx += 16) {
        var n = Util.hash(tx, ty);
        this.r(g, n > 0.5 ? a : b, tx, ty, 15, 15);
        this.r(g, line, tx, ty + 15, 16, 1);
        this.r(g, line, tx + 15, ty, 1, 16);
      }
    }
  },

  carpet: function (g, x, y, w, h, o) {
    o = o || {};
    var a = o.a || '#4b5751', b = o.b || '#55625b';
    this.r(g, a, x, y, w, h);
    this.r(g, b, x + 2, y + 2, w - 4, h - 4);
    this.r(g, a, x + 5, y + 5, w - 10, h - 10);
    for (var i = 0; i < w * h / 90; i++) {
      var n = Util.hash(x + i * 7, y + i * 3);
      this.r(g, b, x + 4 + n * (w - 8), y + 4 + ((n * 13) % (h - 8)), 3, 1);
    }
  },

  wall: function (g, x, y, w, h, a, b) {
    this.r(g, a, x, y, w, h);
    if (w >= h) {
      for (var xx = x + 4; xx < x + w; xx += 8) this.r(g, b, xx, y, 1, h);
      this.r(g, 'rgba(0,0,0,0.25)', x, y + h - 3, w, 3);
      this.r(g, 'rgba(255,255,255,0.05)', x, y, w, 1);
    } else {
      for (var yy = y + 4; yy < y + h; yy += 8) this.r(g, b, x, yy, w, 1);
      this.r(g, 'rgba(0,0,0,0.25)', x + w - 3, y, 3, h);
    }
    this.r(g, '#2a232c', x, y + h - 5, w, 5);
    this.r(g, 'rgba(255,255,255,0.07)', x, y + h - 5, w, 1);
    this.r(g, '#3a3136', x, y + h - 2, w, 2);
  },

  /* ---------- outdoors ---------- */
  tree: function (g, x, y, s) {
    s = s || 1;
    this.r(g, 'rgba(0,0,0,0.28)', x - 14 * s, y - 4, 28 * s, 5);
    this.r(g, '#2b211d', x - 3 * s, y - 26 * s, 6 * s, 26 * s);
    this.r(g, '#392c26', x - 1 * s, y - 26 * s, 2 * s, 26 * s);
    this.r(g, '#1e3128', x - 26 * s, y - 50 * s, 52 * s, 18 * s);
    this.r(g, '#26402f', x - 30 * s, y - 60 * s, 60 * s, 16 * s);
    this.r(g, '#2f4c39', x - 24 * s, y - 70 * s, 48 * s, 14 * s);
    this.r(g, '#385a43', x - 16 * s, y - 76 * s, 32 * s, 10 * s);
    this.r(g, '#3f644b', x - 9 * s, y - 74 * s, 18 * s, 7 * s);
    this.r(g, '#20362b', x - 10 * s, y - 54 * s, 20 * s, 8 * s);
    this.r(g, '#20362b', x + 14 * s, y - 66 * s, 10 * s, 6 * s);
  },

  bush: function (g, x, y, s) {
    s = s || 1;
    this.r(g, 'rgba(0,0,0,0.22)', x - 12 * s, y - 2, 24 * s, 3);
    this.r(g, '#22362b', x - 12 * s, y - 12 * s, 24 * s, 12 * s);
    this.r(g, '#2c4434', x - 9 * s, y - 16 * s, 18 * s, 10 * s);
    this.r(g, '#354f3c', x - 5 * s, y - 17 * s, 10 * s, 5 * s);
  },

  fence: function (g, x, y, w, h) {
    for (var xx = x; xx < x + w; xx += 9) {
      this.r(g, '#6b5a44', xx, y - 12, 3, h + 12);
      this.r(g, '#7d6b51', xx, y - 12, 3, 3);
    }
    this.r(g, '#5a4b39', x, y - 8, w, 2);
    this.r(g, '#5a4b39', x, y + 2, w, 2);
  },

  hedge: function (g, x, y, w, h) {
    this.r(g, '#22382b', x, y, w, h);
    for (var xx = x; xx < x + w; xx += 6) {
      var n = Util.hash(xx, y);
      this.r(g, n > 0.5 ? '#2c4534' : '#1c2f24', xx, y + n * h * 0.5, 5, 4);
    }
  },

  houseFront: function (g, x, y, w, h, o) {
    o = o || {};
    var wallC = o.wall || '#443a3f', roofC = o.roof || '#251e23', trim = o.trim || '#5b4d52';
    this.r(g, roofC, x - 14, y - 6, w + 28, 16);
    this.r(g, '#302730', x - 8, y + 10, w + 16, 6);
    this.r(g, 'rgba(0,0,0,0.25)', x - 14, y + 3, w + 28, 3);
    this.r(g, wallC, x, y + 14, w, h - 14);
    for (var yy = y + 14; yy < y + h; yy += 8) this.r(g, trim, x, yy, w, 1);
    this.r(g, 'rgba(0,0,0,0.35)', x, y + h - 12, w, 12);
    this.r(g, trim, x, y + 12, w, 3);
  },

  doorFront: function (g, x, y, w, h) {
    this.glow(g, x + w / 2, y + h / 2, 34, 'rgba(240,190,110,0.16)');
    this.r(g, '#2a2024', x - 4, y - 4, w + 8, h + 4);
    this.r(g, '#e2b573', x - 1, y - 1, w + 2, h + 1);
    this.r(g, '#3a2b25', x + 3, y + 3, w - 6, h - 3);
    this.r(g, '#33241f', x + 6, y + 8, w - 12, h - 22);
    this.r(g, '#e6c186', x + 6, y + 6, w - 12, 2);
    this.r(g, '#c9a05e', x + w - 10, y + h / 2, 3, 3);
    this.r(g, '#1c1519', x + 3, y + h - 4, w - 6, 4);
  },

  windowLit: function (g, x, y, w, h) {
    this.glow(g, x + w / 2, y + h / 2, w * 0.9, 'rgba(245,196,110,0.16)');
    this.r(g, '#2a2228', x - 3, y - 3, w + 6, h + 6);
    this.r(g, '#e9c683', x, y, w, h);
    this.r(g, '#f4d79b', x + 4, y + 4, w / 2 - 6, h - 8);
    this.r(g, '#2a2228', x + w / 2 - 1, y, 2, h);
    this.r(g, '#2a2228', x, y + h / 2 - 1, w, 2);
    this.r(g, 'rgba(0,0,0,0.18)', x, y + h - 4, w, 4);
  },

  windowNight: function (g, x, y, w, h) {
    this.r(g, '#2a2228', x - 3, y - 3, w + 6, h + 6);
    this.r(g, '#1b2336', x, y, w, h);
    this.r(g, '#26314a', x + 3, y + 3, w - 6, h - 6);
    this.r(g, '#2f3d5c', x + 5, y + 4, w / 2 - 7, h - 9);
    this.r(g, '#2a2228', x + w / 2 - 1, y, 2, h);
    this.r(g, '#2a2228', x, y + h / 2 - 1, w, 2);
    this.r(g, 'rgba(150,170,210,0.16)', x - 6, y - 6, w + 12, h + 12);
  },

  mailbox: function (g, x, y) {
    this.r(g, 'rgba(0,0,0,0.25)', x - 7, y - 1, 14, 3);
    this.r(g, '#3a2e28', x - 1, y - 24, 2, 24);
    this.r(g, '#5b616b', x - 7, y - 33, 14, 10);
    this.r(g, '#6d737d', x - 7, y - 33, 14, 2);
    this.r(g, '#42474f', x - 7, y - 25, 14, 2);
    this.r(g, '#c96a58', x + 6, y - 36, 2, 6);
    this.r(g, '#c96a58', x + 6, y - 36, 4, 2);
  },

  streetLamp: function (g, x, y) {
    this.r(g, 'rgba(0,0,0,0.3)', x - 5, y - 2, 10, 3);
    this.r(g, '#2f3238', x - 2, y - 44, 4, 44);
    this.r(g, '#3a3d44', x - 2, y - 44, 4, 4);
    this.r(g, '#3a3d44', x - 4, y - 47, 8, 4);
    this.r(g, '#f0d49a', x - 3, y - 45, 6, 2);
    this.glow(g, x, y - 43, 40, 'rgba(245,210,150,0.16)');
  },

  puddle: function (g, x, y, w, h) {
    this.r(g, 'rgba(140,170,210,0.13)', x, y, w, h);
    this.r(g, 'rgba(180,205,240,0.2)', x + 3, y + 1, w - 8, 1);
    this.r(g, 'rgba(140,170,210,0.1)', x + 2, y + h, w - 4, 1);
  },

  /* ---------- interior furniture ---------- */
  couch: function (g, x, y, w, o) {
    o = o || {};
    var a = o.a || '#4d4350', b = o.b || '#5b505c', c = o.c || '#3e3540';
    this.r(g, 'rgba(0,0,0,0.30)', x - 7, y - 2, w + 14, 5);
    this.r(g, '#17131b', x - 6, y - 25, w + 12, 25);
    this.r(g, c, x - 5, y - 9, 5, 9);
    this.r(g, c, x + w, y - 9, 5, 9);
    this.r(g, a, x, y - 24, w, 16);
    this.r(g, b, x - 4, y - 14, w + 8, 8);
    this.r(g, a, x, y - 10, w, 9);
    this.r(g, b, x + 5, y - 22, w / 2 - 7, 6);
    this.r(g, b, x + w / 2 + 2, y - 22, w / 2 - 7, 6);
    this.r(g, 'rgba(255,255,255,0.05)', x + 2, y - 24, w - 4, 2);
  },

  armchair: function (g, x, y) {
    this.r(g, 'rgba(0,0,0,0.25)', x - 6, y - 2, 30, 4);
    this.r(g, '#17131b', x - 9, y - 25, 36, 25);
    this.r(g, '#423946', x - 8, y - 10, 4, 10);
    this.r(g, '#423946', x + 22, y - 10, 4, 10);
    this.r(g, '#4d4350', x - 4, y - 24, 26, 14);
    this.r(g, '#5a4f5c', x - 2, y - 12, 22, 9);
    this.r(g, '#3e3540', x - 2, y - 10, 22, 2);
    this.r(g, '#5f5462', x + 1, y - 22, 8, 5);
  },

  coffeeTable: function (g, x, y, w, h) {
    this.r(g, 'rgba(0,0,0,0.25)', x, y + h - 2, w, 4);
    this.r(g, '#17131b', x - 2, y - 2, w + 4, h + 3);
    this.r(g, '#4e3826', x, y, w, h - 4);
    this.r(g, '#5e452f', x, y, w, 4);
    this.r(g, '#3f2c1e', x + 3, y + 4, w - 6, h - 12);
    this.r(g, '#4a3424', x + 2, y + h - 4, w - 4, 3);
    this.r(g, '#c9c0a8', x + w - 22, y + 3, 6, 5);
    this.r(g, '#8a8270', x + w - 16, y + 4, 2, 2);
    this.r(g, '#8f7a63', x + 8, y + 4, 14, 9);
    this.r(g, '#b0a08a', x + 10, y + 2, 14, 9);
  },

  rug: function (g, x, y, w, h, o) {
    o = o || {};
    this.carpet(g, x, y, w, h, o);
  },

  tvSet: function (g, x, y) {
    this.r(g, 'rgba(0,0,0,0.3)', x - 2, y - 2, 34, 4);
    this.r(g, '#3a2c22', x, y - 16, 22, 16);
    this.r(g, '#4a382a', x, y - 16, 22, 2);
    this.r(g, '#14161c', x + 4, y - 40, 30, 24);
    this.r(g, '#232833', x + 6, y - 38, 26, 20);
    this.r(g, '#3e4a63', x + 8, y - 36, 22, 16);
    this.r(g, 'rgba(190,210,240,0.16)', x + 9, y - 35, 10, 6);
    this.r(g, '#101218', x + 34, y - 30, 3, 8);
  },

  photoFrame: function (g, x, y, w, h) {
    this.r(g, '#3a2b23', x - 3, y - 3, w + 6, h + 6);
    this.r(g, '#c8a06a', x - 2, y - 2, w + 4, h + 4);
    this.r(g, '#6f8fa0', x, y, w, h);
    this.r(g, '#8aa8b8', x, y, w, 3);
    this.r(g, '#5a7a52', x, y + h - 6, w, 6);
    this.r(g, '#e0b088', x + 4, y + 7, 3, 4);
    this.r(g, '#b8583f', x + 4, y + 11, 3, 5);
    this.r(g, '#e8bc98', x + 10, y + 6, 3, 4);
    this.r(g, '#6d7d8c', x + 10, y + 10, 3, 6);
    this.r(g, '#e2b189', x + 16, y + 8, 3, 4);
    this.r(g, '#4a5a70', x + 16, y + 12, 3, 4);
  },

  consoleTable: function (g, x, y, w, h) {
    this.r(g, 'rgba(0,0,0,0.25)', x, y + h - 2, w, 4);
    this.r(g, '#4a3426', x, y, w, h - 6);
    this.r(g, '#5c432f', x, y, w, 4);
    this.r(g, '#33241a', x + 2, y + h - 6, 3, 6);
    this.r(g, '#33241a', x + w - 5, y + h - 6, 3, 6);
  },

  floorLamp: function (g, x, y) {
    this.r(g, 'rgba(0,0,0,0.25)', x - 6, y - 2, 12, 3);
    this.r(g, '#3a2c24', x - 1, y - 34, 2, 34);
    this.r(g, '#4a3a2e', x - 6, y - 2, 12, 2);
    this.r(g, '#c9b58c', x - 7, y - 44, 14, 11);
    this.r(g, '#e2cda2', x - 5, y - 46, 10, 4);
    this.glow(g, x, y - 40, 34, 'rgba(245,200,130,0.14)');
  },

  counter: function (g, x, y, w, h, o) {
    o = o || {};
    var cab = o.cab || '#6d5a45', top = o.top || '#8a7a63';
    this.r(g, 'rgba(0,0,0,0.3)', x, y + h - 2, w, 5);
    this.r(g, '#17131b', x - 2, y - 2, w + 4, h + 3);
    this.r(g, cab, x, y, w, h);
    this.r(g, top, x, y, w, 5);
    this.r(g, 'rgba(255,255,255,0.08)', x, y, w, 1);
    for (var xx = x + 6; xx < x + w - 8; xx += 30) {
      this.r(g, '#5a4a38', xx, y + 8, 24, h - 14);
      this.r(g, '#7d6a52', xx + 1, y + 9, 22, 2);
      this.r(g, '#c9b58c', xx + 11, y + 14, 3, 2);
    }
  },

  sink: function (g, x, y) {
    this.r(g, '#9aa0a5', x, y - 3, 26, 9);
    this.r(g, '#7d848a', x + 2, y - 1, 22, 5);
    this.r(g, '#c6ced4', x + 3, y - 2, 20, 2);
    this.r(g, '#8a9198', x + 11, y - 12, 3, 10);
    this.r(g, '#8a9198', x + 11, y - 13, 8, 3);
  },

  stove: function (g, x, y) {
    this.r(g, '#a9aeb3', x, y - 5, 34, 18);
    this.r(g, '#c3c8cc', x, y - 5, 34, 3);
    this.r(g, '#3a3e44', x + 3, y - 2, 10, 8);
    this.r(g, '#3a3e44', x + 20, y - 2, 10, 8);
    this.r(g, '#2a2e34', x + 4, y + 7, 26, 6);
    this.r(g, '#d8b24a', x + 6, y + 9, 3, 2);
    this.r(g, '#d8b24a', x + 12, y + 9, 3, 2);
  },

  fridge: function (g, x, y, h) {
    this.r(g, 'rgba(0,0,0,0.3)', x - 2, y + h - 2, 38, 5);
    this.r(g, '#17131b', x - 3, y - h - 3, 40, h + 6);
    this.r(g, '#b8bcbf', x, y - h, 34, h);
    this.r(g, '#cfd3d6', x, y - h, 34, 4);
    this.r(g, '#9ba0a4', x, y - h + 4, 34, 1);
    this.r(g, '#9ba0a4', x, y - Math.round(h * 0.45), 34, 2);
    this.r(g, '#7d8286', x + 28, y - h + 12, 3, 14);
    this.r(g, '#7d8286', x + 28, y - Math.round(h * 0.4), 3, 14);
    this.r(g, '#c96a58', x + 6, y - h + 8, 5, 5);
    this.r(g, '#e8dcc0', x + 13, y - h + 9, 7, 4);
  },

  machine: function (g, x, y) {
    this.r(g, '#c9c0a8', x - 8, y - 10, 16, 10);
    this.r(g, '#a89e86', x - 8, y - 10, 16, 2);
    this.r(g, '#2a2f38', x - 6, y - 8, 9, 5);
    this.r(g, '#7ee0a0', x - 5, y - 7, 2, 1);
    this.r(g, '#8a8270', x + 4, y - 7, 2, 2);
    this.r(g, '#8a8270', x + 4, y - 4, 6, 1);
  },

  kitchenTable: function (g, x, y, w, h) {
    this.r(g, 'rgba(0,0,0,0.28)', x, y + h - 2, w, 5);
    this.r(g, '#17131b', x - 2, y - 1, w + 4, h + 2);
    this.r(g, '#5b422e', x, y, w, h - 4);
    this.r(g, '#6d5138', x, y, w, 5);
    this.r(g, '#4a3424', x + 3, y + h - 8, 3, 8);
    this.r(g, '#4a3424', x + w - 6, y + h - 8, 3, 8);
    this.r(g, '#7d5e40', x + 6, y + 2, w - 12, h - 12);
    this.r(g, '#a8b0a0', x + 10, y + 8, 22, 14);
    this.r(g, '#d8d2c0', x + w - 24, y + 4, 7, 6);
  },

  chair: function (g, x, y, flip) {
    var s = flip ? -1 : 1;
    this.r(g, '#4a3426', x - 6, y - 20, 12, 3);
    this.r(g, '#4a3426', x - 6, y - 18, 2, 12);
    this.r(g, '#4a3426', x + 4, y - 18, 2, 12);
    this.r(g, '#5c432f', x - 6, y - 8, 12, 3);
    this.r(g, '#3f2c1e', x - 5, y - 5, 2, 5);
    this.r(g, '#3f2c1e', x + 3, y - 5, 2, 5);
    return s;
  },

  doorInside: function (g, x, y, w, h) {
    this.glow(g, x + w / 2, y + h / 2, 30, 'rgba(245,210,160,0.13)');
    this.r(g, '#2a2024', x - 4, y - 4, w + 8, h + 4);
    this.r(g, '#5e4632', x, y, w, h);
    this.r(g, '#4a3524', x + 4, y + 5, w - 8, h - 10);
    this.r(g, '#6d5238', x + 6, y + 7, w - 12, h - 14);
    this.r(g, '#c9a05e', x + w - 10, y + Math.round(h * 0.55), 3, 3);
  },

  stairHall: function (g, x, y, w, h) {
    this.r(g, '#1b161c', x, y, w, h);
    for (var i = 0; i < 4; i++) {
      this.r(g, '#3b3138', x + 2 + i * 3, y + h - 6 - i * 4, w - 4 - i * 6, 4);
    }
    this.r(g, 'rgba(245,210,160,0.10)', x + 2, y + 2, w - 4, h - 8);
  },

  bed: function (g, x, y, w, h, o) {
    o = o || {};
    var frame = o.frame || '#54402f', sheet = o.sheet || '#b7b3a4', quilt = o.quilt || '#657b80';
    this.r(g, 'rgba(0,0,0,0.30)', x - 4, y + h - 2, w + 8, 7);
    this.r(g, '#17131b', x - 7, y - h - 12, w + 14, h + 14);
    this.r(g, frame, x - 4, y - h, w + 8, h);
    this.r(g, frame, x - 6, y - h - 10, w + 12, 12);
    this.r(g, '#6a523c', x - 6, y - h - 10, w + 12, 3);
    this.r(g, sheet, x, y - h + 4, w, h - 6);
    this.r(g, '#d6d2c4', x + 4, y - h - 2, w - 8, 8);
    this.r(g, quilt, x, y - 8, w, 8);
    this.r(g, quilt, x + 2, y - h + 18, w - 4, h - 28);
    this.r(g, 'rgba(255,255,255,0.07)', x + 4, y - h + 20, w - 8, 2);
    for (var qx = x + 14; qx < x + w - 10; qx += 18) {
      this.r(g, 'rgba(0,0,0,0.10)', qx, y - h + 22, 1, h - 34);
    }
    this.r(g, '#e9e5d9', x + 6, y - h + 1, 30, 13);
    this.r(g, '#e9e5d9', x + w - 36, y - h + 1, 30, 13);
    this.r(g, '#cfcabc', x + 6, y - h + 13, 30, 2);
    this.r(g, '#cfcabc', x + w - 36, y - h + 13, 30, 2);
  },

  nightstand: function (g, x, y, w, h) {
    this.r(g, 'rgba(0,0,0,0.25)', x - 2, y + h - 2, w + 4, 4);
    this.r(g, '#17131b', x - 3, y - h - 3, w + 6, h + 5);
    this.r(g, '#57412e', x, y - h, w, h);
    this.r(g, '#6a5038', x, y - h, w, 4);
    this.r(g, '#4a3626', x + 3, y - h + 8, w - 6, 6);
    this.r(g, '#c9b58c', x + w / 2 - 1, y - h + 11, 2, 2);
  },

  bookshelf: function (g, x, y, w, h) {
    this.r(g, 'rgba(0,0,0,0.25)', x - 2, y + h - 2, w + 4, 4);
    this.r(g, '#17131b', x - 3, y - h - 3, w + 6, h + 5);
    this.r(g, '#4a3524', x, y - h, w, h);
    for (var ry = y - h + 6; ry < y; ry += 16) {
      this.r(g, '#3a2818', x + 3, ry, w - 6, 12);
      var colors = ['#8a5a4a', '#5a7a6a', '#7a6a4a', '#6a5a7a', '#9a7a5a'];
      for (var bx = x + 5; bx < x + w - 6; bx += 5) {
        var n = Util.hash(bx, ry);
        this.r(g, colors[Math.floor(n * colors.length)], bx, ry + 1 + (n > 0.7 ? 1 : 0), 3, 10);
      }
    }
    this.r(g, '#5e4632', x, y - h, w, 3);
  },

  wardrobe: function (g, x, y, w, h) {
    this.r(g, 'rgba(0,0,0,0.3)', x - 2, y + h - 2, w + 4, 5);
    this.r(g, '#17131b', x - 3, y - h - 3, w + 6, h + 5);
    this.r(g, '#5a4230', x, y - h, w, h);
    this.r(g, '#6d5138', x, y - h, w, 4);
    this.r(g, '#4a3524', x + 3, y - h + 6, w / 2 - 5, h - 12);
    this.r(g, '#4a3524', x + w / 2 + 2, y - h + 6, w / 2 - 5, h - 12);
    this.r(g, '#c9a05e', x + w / 2 - 3, y - h / 2, 2, 5);
    this.r(g, '#c9a05e', x + w / 2 + 1, y - h / 2, 2, 5);
  },

  desk: function (g, x, y, w, h) {
    this.r(g, 'rgba(0,0,0,0.25)', x, y + h - 2, w, 4);
    this.r(g, '#17131b', x - 2, y - 2, w + 4, h + 3);
    this.r(g, '#5b422e', x, y, w, h);
    this.r(g, '#6d5138', x, y, w, 4);
    this.r(g, '#3f2c1e', x + 3, y + h - 10, 3, 10);
    this.r(g, '#3f2c1e', x + w - 6, y + h - 10, 3, 10);
    this.r(g, '#4a3424', x + 4, y + 6, w - 8, h - 16);
    this.r(g, '#3a3e44', x + 6, y + 4, 3, 6);
    this.r(g, '#c9b58c', x + 2, y - 1, 11, 5);
    this.glow(g, x + 7, y + 3, 16, 'rgba(245,200,130,0.13)');
  },

  deskChair: function (g, x, y) {
    this.r(g, 'rgba(0,0,0,0.25)', x - 8, y - 2, 16, 3);
    this.r(g, '#3a3e44', x - 1, y - 12, 2, 11);
    this.r(g, '#4a4e56', x - 8, y - 20, 16, 8);
    this.r(g, '#5a5e66', x - 7, y - 19, 14, 3);
    this.r(g, '#3a3e44', x - 8, y - 8, 16, 3);
    this.r(g, '#2e3238', x - 6, y - 2, 12, 2);
  },

  notebookProp: function (g, x, y) {
    this.r(g, '#2d4460', x - 7, y - 8, 14, 9);
    this.r(g, '#3e5a7d', x - 7, y - 8, 14, 2);
    this.r(g, '#d8d2c0', x - 5, y - 6, 10, 5);
    this.r(g, '#8a8374', x - 4, y - 5, 6, 1);
    this.r(g, '#8a8374', x - 4, y - 3, 8, 1);
  },

  poster: function (g, x, y, w, h) {
    this.r(g, '#2a2228', x - 2, y - 2, w + 4, h + 4);
    this.r(g, '#3d4b63', x, y, w, h);
    this.r(g, '#5d6f8c', x + 2, y + 2, w - 4, h - 4);
    this.r(g, '#8fa4c0', x + 4, y + 4, w - 8, 6);
    this.r(g, '#2b3346', x + 6, y + 12, w - 12, h - 16);
    this.r(g, '#c96a58', x + 8, y + h - 8, 6, 3);
  },

  dresser: function (g, x, y, w, h) {
    this.r(g, 'rgba(0,0,0,0.25)', x - 2, y + h - 2, w + 4, 4);
    this.r(g, '#17131b', x - 3, y - h - 3, w + 6, h + 5);
    this.r(g, '#57412e', x, y - h, w, h);
    this.r(g, '#6a5038', x, y - h, w, 4);
    for (var i = 0; i < 3; i++) {
      this.r(g, '#4a3626', x + 4, y - h + 8 + i * 15, w - 8, 12);
      this.r(g, '#c9b58c', x + w / 2 - 2, y - h + 13 + i * 15, 4, 2);
    }
  },

  coffeeMug: function (g, x, y) {
    this.r(g, '#d8d2c0', x, y, 7, 6);
    this.r(g, '#b8b2a0', x, y + 4, 7, 2);
    this.r(g, '#5a3a26', x + 1, y + 1, 5, 2);
    this.r(g, 'rgba(240,220,190,0.25)', x, y - 8, 7, 6);
  },

  cake: function (g, x, y) {
    this.r(g, '#d8d2c0', x - 16, y - 4, 32, 4);
    this.r(g, '#c9c2ae', x - 16, y - 1, 32, 2);
    this.r(g, '#e8d8c0', x - 11, y - 14, 22, 10);
    this.r(g, '#f2b8c0', x - 11, y - 14, 22, 3);
    this.r(g, '#d89aa4', x - 11, y - 10, 22, 2);
    this.r(g, '#a8606a', x - 11, y - 5, 22, 1);
    this.r(g, '#f4e6c8', x - 8, y - 17, 2, 4);
    this.r(g, '#f4e6c8', x - 1, y - 17, 2, 4);
    this.r(g, '#f4e6c8', x + 6, y - 17, 2, 4);
  },

  present: function (g, x, y, c, ribbon) {
    this.r(g, 'rgba(0,0,0,0.22)', x - 1, y - 1, 14, 3);
    this.r(g, c, x, y - 10, 12, 10);
    this.r(g, ribbon, x + 5, y - 10, 3, 10);
    this.r(g, ribbon, x, y - 6, 12, 3);
    this.r(g, ribbon, x + 3, y - 13, 6, 3);
  },

  balloon: function (g, x, y, c) {
    this.r(g, c, x - 4, y - 16, 8, 10);
    this.r(g, c, x - 3, y - 18, 6, 3);
    this.r(g, 'rgba(255,255,255,0.35)', x - 2, y - 15, 2, 3);
    this.r(g, '#8a8270', x, y - 6, 1, 8);
  },

  bunting: function (g, x, y, w) {
    this.r(g, '#8a8270', x, y, w, 1);
    var colors = ['#c96a58', '#d8b24a', '#6f8fa0', '#8aa87a'];
    for (var i = 0; i < w / 14; i++) {
      var cx = x + 6 + i * 14;
      this.r(g, colors[i % colors.length], cx, y + 1, 8, 6);
      this.r(g, colors[i % colors.length], cx + 2, y + 7, 4, 3);
    }
  },

  sunWindow: function (g, x, y, w, h) {
    this.r(g, '#2a2228', x - 4, y - 4, w + 8, h + 8);
    this.r(g, '#e8d6a8', x, y, w, h);
    this.r(g, '#f4e6be', x + 3, y + 3, w - 6, h - 6);
    this.r(g, '#f8edcf', x + 6, y + 6, w - 24, h - 18);
    this.r(g, '#2a2228', x + w / 2 - 1, y, 2, h);
    this.r(g, '#2a2228', x, y + h / 2 - 1, w, 2);
    g.fillStyle = 'rgba(255,236,180,0.10)';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w + 50, y + h + 90); g.lineTo(x + 10, y + h + 90); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,236,180,0.06)';
    g.beginPath(); g.moveTo(x + 12, y); g.lineTo(x + w - 12, y); g.lineTo(x + w + 20, y + h + 60); g.lineTo(x + 30, y + h + 60); g.closePath(); g.fill();
  },

  moonWindow: function (g, x, y, w, h) {
    this.r(g, '#2a2228', x - 4, y - 4, w + 8, h + 8);
    this.r(g, '#141c30', x, y, w, h);
    this.r(g, '#1c2740', x + 3, y + 3, w - 6, h - 6);
    this.r(g, '#dfe6f2', x + 10, y + 8, 6, 6);
    this.r(g, '#dfe6f2', x + 13, y + 6, 4, 3);
    this.r(g, '#2a2228', x + w / 2 - 1, y, 2, h);
    this.r(g, '#2a2228', x, y + h / 2 - 1, w, 2);
    g.fillStyle = 'rgba(160,190,235,0.09)';
    g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + w, y + 4); g.lineTo(x + w + 30, y + h + 70); g.lineTo(x - 10, y + h + 70); g.closePath(); g.fill();
  },

  plant: function (g, x, y) {
    this.r(g, '#7a5a42', x - 5, y - 10, 10, 10);
    this.r(g, '#8f6c50', x - 5, y - 10, 10, 2);
    this.r(g, '#33513c', x - 8, y - 22, 7, 12);
    this.r(g, '#2b4533', x + 1, y - 26, 7, 16);
    this.r(g, '#3d5f46', x - 4, y - 30, 6, 10);
  },

  /* ---------- neighborhood ---------- */
  swingSet: function (g, x, y) {
    this.r(g, 'rgba(0,0,0,0.24)', x - 4, y - 2, 100, 4);
    this.r(g, '#5b4a3a', x, y - 62, 4, 62);
    this.r(g, '#5b4a3a', x + 88, y - 62, 4, 62);
    this.r(g, '#6b5844', x - 2, y - 64, 96, 4);
    this.r(g, '#7d6a52', x - 2, y - 64, 96, 1);
    this.r(g, '#8a8a92', x + 20, y - 60, 1, 34);
    this.r(g, '#8a8a92', x + 38, y - 60, 1, 34);
    this.r(g, '#8a8a92', x + 56, y - 60, 1, 34);
    this.r(g, '#8a8a92', x + 74, y - 60, 1, 34);
    this.r(g, '#3a3a42', x + 16, y - 26, 27, 3);
    this.r(g, '#3a3a42', x + 52, y - 26, 27, 3);
  },

  slide: function (g, x, y) {
    this.r(g, 'rgba(0,0,0,0.24)', x - 2, y - 2, 46, 4);
    this.r(g, '#8a9198', x + 28, y - 54, 3, 54);
    this.r(g, '#8a9198', x + 34, y - 58, 3, 58);
    this.r(g, '#a9b0b6', x + 28, y - 58, 9, 3);
    this.r(g, '#c9a05e', x + 8, y - 34, 22, 5);
    this.r(g, '#d8b268', x + 6, y - 31, 26, 4);
    this.r(g, '#b8955a', x + 5, y - 27, 24, 3);
    this.r(g, '#8a9198', x + 14, y - 56, 2, 24);
    this.r(g, '#8a9198', x + 14, y - 56, 2, 24);
    this.r(g, '#6b5a44', x + 6, y - 8, 3, 8);
    this.r(g, '#6b5a44', x + 8, y - 12, 18, 3);
  },

  bench: function (g, x, y) {
    this.r(g, 'rgba(0,0,0,0.25)', x - 2, y - 2, 44, 4);
    this.r(g, '#5b4a3a', x, y - 20, 40, 4);
    this.r(g, '#6b5844', x, y - 18, 40, 3);
    this.r(g, '#5b4a3a', x - 2, y - 14, 44, 4);
    this.r(g, '#7d6a52', x - 2, y - 14, 44, 1);
    this.r(g, '#3f3328', x, y - 12, 3, 12);
    this.r(g, '#3f3328', x + 37, y - 12, 3, 12);
  },

  storefront: function (g, x, y, w, h) {
    this.r(g, '#2a2228', x, y, w, h);
    this.r(g, '#4a3f3a', x + 3, y + 3, w - 6, h - 3);
    this.r(g, '#8a4a3e', x - 4, y - 8, w + 8, 9);
    for (var i = 0; i < (w + 8) / 12; i++) this.r(g, '#a85a4a', x - 4 + i * 12, y - 8, 7, 9);
    this.r(g, '#e8dcc0', x + 8, y - 18, w - 16, 9);
    this.r(g, '#3a2e28', x + 12, y - 16, w - 24, 2);
    this.r(g, '#3a2e28', x + 12, y - 12, w - 30, 2);
    this.r(g, '#e2b573', x + 6, y + 6, w - 12, 22);
    this.r(g, '#f0d49a', x + 8, y + 8, w - 16, 18);
    this.r(g, '#3a2e28', x + Math.floor(w / 2), y + 6, 2, 22);
    this.r(g, '#2a2228', x + w / 2 - 9, y + 34, 18, h - 34);
    this.r(g, '#5a4030', x + w / 2 - 7, y + 36, 14, h - 36);
  },

  /* ---------- characters ---------- */
  chars: {
    ethan: { h: 20, skin: '#e2b189', hair: '#3b2a22', hair2: '#4e392c', shirt: '#3f4c63', shirt2: '#4e5e7a', pants: '#2b3243', shoe: '#1b202a' },
    young: { h: 14, skin: '#ecc096', hair: '#4a3226', hair2: '#5f4232', shirt: '#cf5b4c', shirt2: '#e07060', pants: '#3d4c6b', shoe: '#232a38' },
    teen: { h: 19, skin: '#e4b48c', hair: '#3d2b21', hair2: '#4d382a', shirt: '#4a4a55', shirt2: '#5b5b69', pants: '#33333d', shoe: '#1f1f27' },
    sarah: { h: 19, skin: '#ecc3a0', hair: '#6b4128', hair2: '#805030', shirt: '#b8594a', shirt2: '#cc6d5a', pants: '#493a44', shoe: '#2a2228' },
    daniel: { h: 20, skin: '#dcac84', hair: '#8e8a85', hair2: '#a5a09a', shirt: '#5c6674', shirt2: '#6f7a89', pants: '#3a3f4a', shoe: '#24282f' }
  },

  charLegacy: function (g, kind, x, y, dir, frame, o) {
    o = o || {};
    var P = this.chars[kind] || this.chars.ethan;
    var child = (kind === 'young');
    x = Math.round(x); y = Math.round(y);
    var sit = !!o.sit;
    var f = frame ? 1 : 0;
    if (o.alpha != null) { g.save(); g.globalAlpha = o.alpha; }

    if (!sit) this.r(g, 'rgba(0,0,0,0.24)', x - 5, y - 1, 10, 3);

    if (child) {
      var lh = f ? 3 : 4;
      if (sit) {
        this.r(g, P.pants, x - 3, y - 4, 7, 3);
        this.r(g, P.shoe, x + 3, y - 4, 2, 3);
      } else {
        this.r(g, P.pants, x - 3, y - lh, 3, lh);
        this.r(g, P.pants, x + 1, y - (f ? 4 : 3), 3, (f ? 4 : 3));
        this.r(g, P.shoe, x - 3, y - 1, 3, 1);
        this.r(g, P.shoe, x + 1, y - 1, 3, 1);
      }
      var ty = sit ? y - 7 : y - 9;
      this.r(g, P.shirt, x - 4, ty, 8, 5);
      this.r(g, P.shirt2, x - 4, ty, 2, 5);
      this.r(g, P.skin, x - 6, ty + 1, 2, 3);
      this.r(g, P.skin, x + 4, ty + 1, 2, 3);
      this.r(g, P.skin, x - 4, y - 15, 8, 6);
      this.r(g, P.hair, x - 5, y - 16, 10, 3);
      if (dir === 'up') {
        this.r(g, P.hair, x - 4, y - 14, 8, 5);
      } else if (dir === 'left') {
        this.r(g, '#2a211e', x - 3, y - 12, 1, 2);
        this.r(g, P.hair, x + 3, y - 14, 2, 4);
      } else if (dir === 'right') {
        this.r(g, '#2a211e', x + 2, y - 12, 1, 2);
        this.r(g, P.hair, x - 5, y - 14, 2, 4);
      } else {
        this.r(g, '#2a211e', x - 3, y - 12, 1, 2);
        this.r(g, '#2a211e', x + 2, y - 12, 1, 2);
        this.r(g, P.shirt2, x - 1, y - 10, 2, 1);
      }
    } else {
      var lh1 = f ? 4 : 6, lh2 = f ? 6 : 4;
      if (sit) {
        this.r(g, P.pants, x - 4, y - 6, 8, 3);
        this.r(g, P.pants, x + 2, y - 6, 4, 4);
        this.r(g, P.shoe, x + 4, y - 4, 3, 2);
      } else {
        this.r(g, P.pants, x - 4, y - lh1, 3, lh1);
        this.r(g, P.pants, x + 1, y - lh2, 3, lh2);
        this.r(g, P.shoe, x - 4, y - 1, 3, 1);
        this.r(g, P.shoe, x + 1, y - 1, 3, 1);
      }
      var by = sit ? y - 13 : y - 15;
      this.r(g, P.shirt, x - 5, by, 10, 9);
      this.r(g, P.shirt2, x - 5, by, 2, 9);
      this.r(g, P.skin, x - 7, by + 1, 2, 6);
      this.r(g, P.skin, x + 5, by + 1, 2, 6);
      this.r(g, P.skin, x - 4, y - 21, 8, 6);
      this.r(g, P.hair, x - 4, y - 22, 8, 3);
      this.r(g, P.hair, x - 5, y - 20, 1, 4);
      this.r(g, P.hair, x + 4, y - 20, 1, 4);
      if (kind === 'sarah') {
        this.r(g, P.hair, x - 6, y - 20, 2, 8);
        this.r(g, P.hair, x + 4, y - 20, 2, 8);
        this.r(g, P.hair2, x - 5, y - 22, 4, 2);
      }
      if (dir === 'up') {
        this.r(g, P.hair, x - 4, y - 20, 8, 5);
      } else if (dir === 'left') {
        this.r(g, '#2a211e', x - 3, y - 19, 1, 2);
        this.r(g, P.hair, x + 3, y - 20, 2, 3);
      } else if (dir === 'right') {
        this.r(g, '#2a211e', x + 2, y - 19, 1, 2);
        this.r(g, P.hair, x - 5, y - 20, 2, 3);
      } else {
        this.r(g, '#2a211e', x - 3, y - 19, 1, 2);
        this.r(g, '#2a211e', x + 2, y - 19, 1, 2);
        this.r(g, '#c08a68', x - 1, y - 17, 2, 1);
      }
      if (kind === 'ethan') this.r(g, P.hair2, x - 1, y - 22, 3, 1);
      if (kind === 'daniel') this.r(g, '#c9c2b2', x - 4, y - 15, 8, 1);
    }
    if (o.alpha != null) g.restore();
  },

  char: function (g, kind, x, y, dir, frame, o) {
    o = o || {};
    var P = this.chars[kind] || this.chars.ethan;
    var child = (kind === 'young');
    x = Math.round(x); y = Math.round(y);
    var sit = !!o.sit, f = frame ? 1 : 0;
    var OL = '#15111a';
    if (o.alpha != null) { g.save(); g.globalAlpha = o.alpha; }

    if (!sit) {
      g.fillStyle = 'rgba(0,0,0,0.28)';
      g.fillRect(x - 5, y - 2, 11, 3);
      g.fillRect(x - 3, y, 7, 1);
    }

    var parts = [];
    function add(c, px, py, pw, ph) { parts.push({ c: c, x: px, y: py, w: pw, h: ph }); }

    if (child) {
      var clh = f ? 3 : 4;
      if (sit) {
        add(P.pants, x - 3, y - 4, 7, 3);
        add(P.shoe, x + 3, y - 4, 3, 3);
      } else {
        add(P.pants, x - 3, y - clh, 3, clh);
        add(P.pants, x + 1, y - (f ? 4 : 3), 3, (f ? 4 : 3));
        add(P.shoe, x - 3, y - 1, 3, 2);
        add(P.shoe, x + 1, y - 1, 3, 2);
      }
      var cty = sit ? y - 7 : y - 9;
      add(P.shirt, x - 4, cty, 8, 6);
      add(P.skin, x - 6, cty + 1, 2, 3);
      add(P.skin, x + 4, cty + 1, 2, 3);
      add(P.skin, x - 4, y - 15, 8, 6);
      add(P.hair, x - 5, y - 16, 10, 3);
      add(P.hair, x - 5, y - 14, 2, 3);
      add(P.hair, x + 3, y - 14, 2, 3);
    } else {
      var lh1 = f ? 4 : 6, lh2 = f ? 6 : 4;
      if (sit) {
        add(P.pants, x - 4, y - 6, 9, 3);
        add(P.pants, x + 3, y - 6, 3, 4);
        add(P.shoe, x + 4, y - 4, 3, 2);
      } else {
        add(P.pants, x - 4, y - lh1, 3, lh1);
        add(P.pants, x + 1, y - lh2, 3, lh2);
        add(P.shoe, x - 4, y - 1, 3, 2);
        add(P.shoe, x + 1, y - 1, 3, 2);
      }
      var byy = sit ? y - 13 : y - 15;
      add(P.shirt, x - 5, byy, 10, 9);
      add(P.skin, x - 7, byy + 1, 2, 6);
      add(P.skin, x + 5, byy + 1, 2, 6);
      add(P.skin, x - 4, y - 21, 8, 6);
      add(P.hair, x - 4, y - 22, 8, 3);
      add(P.hair, x - 5, y - 20, 1, 3);
      add(P.hair, x + 4, y - 20, 1, 3);
      if (kind === 'sarah') {
        add(P.hair, x - 6, y - 20, 2, 9);
        add(P.hair, x + 4, y - 20, 2, 9);
      }
      if (kind === 'teen') {
        add(P.shirt2, x - 5, byy, 10, 3);
      }
    }

    var i, j;
    g.fillStyle = OL;
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      g.fillRect(p.x - 1, p.y - 1, p.w + 2, p.h + 2);
    }
    for (j = 0; j < parts.length; j++) {
      var q = parts[j];
      g.fillStyle = q.c;
      g.fillRect(q.x, q.y, q.w, q.h);
    }

    var bodyTop = child ? (sit ? y - 7 : y - 9) : (sit ? y - 13 : y - 15);
    var bw = child ? 8 : 10;
    g.fillStyle = 'rgba(0,0,0,0.20)';
    g.fillRect(x + Math.floor(bw / 2) - 1, bodyTop, 2, child ? 6 : 9);
    g.fillStyle = 'rgba(255,255,255,0.10)';
    g.fillRect(x - Math.floor(bw / 2), bodyTop, 2, child ? 6 : 9);
    g.fillStyle = P.shirt2;
    g.fillRect(x - 2, bodyTop, 4, 2);
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(x - 3, bodyTop + (child ? 5 : 8), 6, 1);

    var fy = child ? y - 15 : y - 21;
    var hy = child ? y - 17 : y - 23;

    function eye(px) { g.fillStyle = '#221a1c'; g.fillRect(px, fy + 2, 1, 2); }

    if (dir === 'up') {
      g.fillStyle = P.hair;
      g.fillRect(x - 4, fy - 1, 8, child ? 5 : 6);
      g.fillStyle = P.hair2;
      g.fillRect(x - 3, fy - 2, 6, 1);
    } else if (dir === 'left') {
      g.fillStyle = P.hair;
      g.fillRect(x - 4, hy + 1, 5, 2);
      g.fillRect(x + 2, fy, 2, 4);
      g.fillStyle = P.skin;
      g.fillRect(x - 6, fy + 3, 1, 2);
      eye(x - 3);
    } else if (dir === 'right') {
      g.fillStyle = P.hair;
      g.fillRect(x - 1, hy + 1, 5, 2);
      g.fillRect(x - 4, fy, 2, 4);
      g.fillStyle = P.skin;
      g.fillRect(x + 5, fy + 3, 1, 2);
      eye(x + 2);
    } else {
      g.fillStyle = P.hair;
      g.fillRect(x - 4, hy + 1, 8, 2);
      eye(x - 3);
      eye(x + 2);
      g.fillStyle = '#bb8462';
      g.fillRect(x - 1, fy + 3, 2, 1);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(x - 1, fy + 5, 3, 1);
    }

    g.fillStyle = P.hair2;
    g.fillRect(x - 3, hy + (dir === 'down' ? 2 : 1), 5, 1);

    if (kind === 'sarah' && dir !== 'up') {
      g.fillStyle = P.hair2;
      g.fillRect(x - 6, fy + 2, 1, 4);
      g.fillRect(x + 4, fy + 2, 1, 4);
    }
    if (kind === 'daniel') {
      g.fillStyle = '#c9c2b2';
      g.fillRect(x - 3, fy + 4, 6, 1);
    }
    if (kind === 'ethan') {
      g.fillStyle = P.hair2;
      g.fillRect(x - 2, hy + 1, 3, 1);
    }
    if (o.alpha != null) g.restore();
  },

  head: function (g, kind, x, y, size) {
    var P = this.chars[kind] || this.chars.ethan;
    var s = size || 30;
    this.r(g, '#0d0f14', x, y, s, s);
    this.r(g, '#242a36', x + 1, y + 1, s - 2, s - 2);
    var cx = x + s / 2, cy = y + s / 2;
    this.r(g, P.skin, cx - 7, cy - 4, 14, 11);
    this.r(g, P.hair, cx - 8, cy - 9, 16, 6);
    this.r(g, P.hair, cx - 8, cy - 5, 2, 9);
    this.r(g, P.hair, cx + 6, cy - 5, 2, 9);
    if (kind === 'sarah') {
      this.r(g, P.hair, cx - 10, cy - 5, 3, 13);
      this.r(g, P.hair, cx + 7, cy - 5, 3, 13);
    }
    if (kind === 'daniel') this.r(g, '#c9c2b2', cx - 6, cy + 4, 12, 2);
    this.r(g, '#2a211e', cx - 5, cy, 2, 2);
    this.r(g, '#2a211e', cx + 3, cy, 2, 2);
    this.r(g, '#c08a68', cx - 1, cy + 4, 3, 1);
    if (kind === 'young') { this.r(g, '#2a211e', cx - 5, cy + 6, 10, 1); }
  }
};
