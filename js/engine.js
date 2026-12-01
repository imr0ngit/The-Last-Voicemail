'use strict';

/* ============================================================
   THE LAST VOICEMAIL - engine
   Canvas, input, audio, weather, dialogue, game loop pieces
   ============================================================ */

var W = 480, H = 270;

var Util = {
  clamp: function (v, a, b) { return v < a ? a : (v > b ? b : v); },
  lerp: function (a, b, t) { return a + (b - a) * t; },
  rnd: function (a, b) { return a + Math.random() * (b - a); },
  hash: function (x, y) {
    var h = (x | 0) * 374761393 + (y | 0) * 668265263;
    h = (h ^ (h >> 13)) * 1274126177;
    return ((h ^ (h >> 16)) >>> 0) / 4294967296;
  },
  dist: function (x1, y1, x2, y2) { var dx = x2 - x1, dy = y2 - y1; return Math.sqrt(dx * dx + dy * dy); }
};

var canvas = document.getElementById('game');
var ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

/* ================= AUDIO ================= */
var Sfx = {
  ac: null, master: null, musicGain: null, rainGain: null, rainSrc: null,
  musicMode: 'none', musicNodes: [], muted: false,

  unlock: function () {
    if (this.ac) {
      if (this.ac.state === 'suspended') { try { this.ac.resume(); } catch (e) {} }
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ac = new AC();
      this.master = this.ac.createGain();
      this.master.gain.value = this.muted ? 0 : 0.65;
      this.master.connect(this.ac.destination);
      this.musicGain = this.ac.createGain();
      this.musicGain.gain.value = 1;
      this.musicGain.connect(this.master);
    } catch (e) { this.ac = null; }
  },

  noiseBuffer: function () {
    var ac = this.ac, len = Math.floor(ac.sampleRate * 2);
    var buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  },

  rain: function (on, level) {
    if (!this.ac) return;
    level = (level == null ? 1 : level);
    if (on) {
      if (!this.rainGain) {
        var src = this.ac.createBufferSource();
        src.buffer = this.noiseBuffer(); src.loop = true;
        var lp = this.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500;
        var hp = this.ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260;
        var g = this.ac.createGain(); g.gain.value = 0.0001;
        src.connect(lp); lp.connect(hp); hp.connect(g); g.connect(this.master);
        try { src.start(); } catch (e) {}
        this.rainSrc = src; this.rainGain = g;
      }
      var now = this.ac.currentTime;
      this.rainGain.gain.cancelScheduledValues(now);
      this.rainGain.gain.setValueAtTime(Math.max(this.rainGain.gain.value, 0.0001), now);
      this.rainGain.gain.linearRampToValueAtTime(0.055 * level, now + 1.4);
    } else if (this.rainGain) {
      var t2 = this.ac.currentTime;
      this.rainGain.gain.cancelScheduledValues(t2);
      this.rainGain.gain.setValueAtTime(this.rainGain.gain.value, t2);
      this.rainGain.gain.linearRampToValueAtTime(0.0001, t2 + 1.0);
    }
  },

  music: function (mode) {
    if (!this.ac) { this.musicMode = mode; return; }
    if (this.musicMode === mode) return;
    this.musicMode = mode;
    var now = this.ac.currentTime, i;
    var olds = this.musicNodes; this.musicNodes = [];
    for (i = 0; i < olds.length; i++) {
      (function (n) {
        try { n.g.gain.cancelScheduledValues(now); n.g.gain.linearRampToValueAtTime(0.0001, now + 0.7); n.o.stop(now + 0.8); n.lfo.stop(now + 0.8); } catch (e) {}
      })(olds[i]);
    }
    if (mode === 'none' || this.muted) return;
    var sets = {
      night: [110, 130.81, 164.81],
      warm: [130.81, 164.81, 196, 261.63],
      soft: [146.83, 174.61, 220]
    };
    var notes = sets[mode] || sets.night;
    for (i = 0; i < notes.length; i++) {
      var o = this.ac.createOscillator(), g = this.ac.createGain();
      o.type = (i % 2) ? 'sine' : 'triangle';
      o.frequency.value = notes[i] / 2;
      g.gain.value = 0.011;
      var lfo = this.ac.createOscillator(), lg = this.ac.createGain();
      lfo.frequency.value = 0.06 + i * 0.017; lg.gain.value = 0.005;
      lfo.connect(lg); lg.connect(g.gain); lfo.start();
      o.connect(g); g.connect(this.musicGain);
      o.start();
      this.musicNodes.push({ o: o, g: g, lfo: lfo });
    }
  },

  hiss: function (on) {
    if (!this.ac) return;
    if (on) {
      if (this._hiss) return;
      var src = this.ac.createBufferSource();
      src.buffer = this.noiseBuffer(); src.loop = true;
      var bp = this.ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 0.8;
      var g = this.ac.createGain(); g.gain.value = 0.018;
      src.connect(bp); bp.connect(g); g.connect(this.master);
      try { src.start(); } catch (e) {}
      this._hiss = { src: src, g: g };
    } else if (this._hiss) {
      try { this._hiss.g.gain.linearRampToValueAtTime(0.0001, this.ac.currentTime + 0.4); this._hiss.src.stop(this.ac.currentTime + 0.5); } catch (e) {}
      this._hiss = null;
    }
  },

  blip: function () {
    if (!this.ac || this.muted) return;
    var t = this.ac.currentTime;
    var o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = 'square'; o.frequency.value = 740 + Math.random() * 90;
    g.gain.setValueAtTime(0.012, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.06);
  },

  flash: function () {
    if (!this.ac || this.muted) return;
    var t = this.ac.currentTime;
    var src = this.ac.createBufferSource(); src.buffer = this.noiseBuffer();
    var g = this.ac.createGain(); g.gain.value = 0.09;
    src.connect(g); g.connect(this.master); src.start(t); src.stop(t + 0.3);
  },

  toggleMute: function () {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.65;
    return this.muted;
  }
};

/* ================= INPUT ================= */
var Input = {
  keys: { up: false, down: false, left: false, right: false },
  touch: { x: 0, y: 0 },
  pressed: { interact: false, pause: false },
  map: { w: 'up', arrowup: 'up', s: 'down', arrowdown: 'down', a: 'left', arrowleft: 'left', d: 'right', arrowright: 'right' },
  touchMode: false,

  init: function () {
    var self = this;
    window.addEventListener('keydown', function (e) {
      if (e.target && e.target.tagName === 'INPUT') return;
      var k = (e.key || '').toLowerCase();
      if (self.map[k]) { self.keys[self.map[k]] = true; e.preventDefault(); }
      if (k === 'e' || k === 'enter' || k === ' ') { self.pressed.interact = true; e.preventDefault(); }
      if (k === 'escape' || k === 'p') { self.pressed.pause = true; e.preventDefault(); }
      Sfx.unlock();
    });
    window.addEventListener('keyup', function (e) {
      var k = (e.key || '').toLowerCase();
      if (self.map[k]) self.keys[self.map[k]] = false;
    });
    window.addEventListener('blur', function () {
      self.keys.up = self.keys.down = self.keys.left = self.keys.right = false;
      self.touch.x = self.touch.y = 0;
    });
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) this.touchMode = true;
  },

  axis: function () {
    var x = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
    var y = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0);
    x += this.touch.x; y += this.touch.y;
    var m = Math.sqrt(x * x + y * y);
    if (m > 1) { x /= m; y /= m; }
    return { x: x, y: y };
  },

  take: function (n) { var v = !!this.pressed[n]; this.pressed[n] = false; return v; }
};

/* ================= WEATHER ================= */
var Weather = {
  drops: [],
  ensured: false,

  ensure: function () {
    if (this.ensured) return;
    for (var i = 0; i < 110; i++) {
      this.drops.push({
        x: Math.random() * (W + 100) - 50,
        y: Math.random() * H,
        s: 190 + Math.random() * 170,
        l: 5 + Math.random() * 9
      });
    }
    this.ensured = true;
  },

  update: function (dt, intensity) {
    if (intensity <= 0.01) return;
    this.ensure();
    for (var i = 0; i < this.drops.length; i++) {
      var d = this.drops[i];
      d.y += d.s * dt;
      d.x -= d.s * 0.22 * dt;
      if (d.y > H + 12) { d.y = -12; d.x = Math.random() * (W + 100) - 50; }
      if (d.x < -50) d.x = W + 40;
    }
  },

  draw: function (g, intensity) {
    if (intensity <= 0.01) return;
    this.ensure();
    g.strokeStyle = 'rgba(186,206,236,' + (0.3 * intensity) + ')';
    g.lineWidth = 1;
    g.beginPath();
    for (var i = 0; i < this.drops.length; i++) {
      var d = this.drops[i];
      g.moveTo(d.x, d.y);
      g.lineTo(d.x - 2, d.y - d.l);
    }
    g.stroke();
  }
};

/* ================= DIALOGUE ================= */
var Dialogue = {
  active: false, cur: null, lines: [], i: 0, text: '', shown: 0,
  typing: false, hold: 0, auto: 0, done: null,

  play: function (lines, onDone) {
    this.lines = lines || [];
    this.i = -1;
    this.done = onDone || null;
    this.active = true;
    this.cur = null;
    this.next();
  },

  next: function () {
    if (!this.active) return;
    for (var guard = 0; guard < 500; guard++) {
      this.i++;
      if (this.i >= this.lines.length) { this.finish(); return; }
      var l = this.lines[this.i];
      if (typeof l === 'function') { l(); continue; }
      if (l.do) { l.do(); continue; }
      if (l.text == null && l.wait != null) { this.cur = { wait: l.wait, wt: 0 }; return; }
      this.cur = l;
      this.text = l.text || '';
      this.shown = 0;
      this.typing = true;
      this.hold = 0;
      this.auto = (l.auto != null) ? l.auto : (l.narr ? (l.wait || 2.2) : 0);
      return;
    }
    this.finish();
  },

  finish: function () {
    this.active = false;
    this.cur = null;
    var d = this.done; this.done = null;
    if (d) d();
  },

  update: function (dt) {
    if (!this.active || !this.cur) return;
    if (this.cur.wt != null) {
      this.cur.wt += dt;
      if (this.cur.wt >= this.cur.wait) { this.cur = null; this.next(); }
      return;
    }
    if (this.typing) {
      var before = Math.floor(this.shown);
      this.shown = Math.min(this.text.length, this.shown + dt * 46);
      if (Math.floor(this.shown) > before && Math.floor(this.shown) % 4 === 1) Sfx.blip();
      if (this.shown >= this.text.length) this.typing = false;
    } else if (this.auto > 0) {
      this.hold += dt;
      if (this.hold >= this.auto) { this.auto = 0; this.advance(); }
    }
  },

  advance: function () {
    if (!this.active) return;
    if (this.cur && this.cur.wt != null) return;
    if (this.typing) { this.shown = this.text.length; this.typing = false; return; }
    this.cur = null;
    this.next();
  },

  wrap: function (text, maxW, font) {
    ctx.save();
    ctx.font = font || '10px "Courier New", monospace';
    var words = String(text).split(' '), out = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { out.push(line); line = words[i]; }
      else line = test;
    }
    if (line) out.push(line);
    ctx.restore();
    return out;
  },

  draw: function (g) {
    if (!this.active || !this.cur) return;
    var c = this.cur;
    if (c.wt != null) return;
    if (c.narr) { this.drawNarr(g); return; }

    var bx = 24, by = H - 86, bw = W - 48, bh = 70;
    g.fillStyle = 'rgba(9,11,16,0.86)';
    g.fillRect(bx, by, bw, bh);
    g.strokeStyle = 'rgba(201,169,122,0.42)';
    g.lineWidth = 1;
    g.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);
    g.strokeStyle = 'rgba(201,169,122,0.14)';
    g.strokeRect(bx + 3.5, by + 3.5, bw - 7, bh - 7);
    g.fillStyle = 'rgba(224,180,122,0.55)';
    g.fillRect(bx + 2, by + 2, 6, 1);
    g.fillRect(bx + 2, by + 2, 1, 6);
    g.fillRect(bx + bw - 8, by + bh - 3, 6, 1);
    g.fillRect(bx + bw - 3, by + bh - 8, 1, 6);

    var who = c.who || '';
    var hasPortrait = !!who && !c.rec;
    var nameColors = {
      'ethan': '#e6c07a', 'young ethan': '#f0b48a', 'teen ethan': '#cfd0dc',
      'sarah': '#e6a08c', 'daniel': '#a8b8c8'
    };
    if (who) {
      var label = who.toUpperCase();
      g.font = 'bold 9px "Courier New", monospace';
      var lw = g.measureText(label).width + 14;
      g.fillStyle = 'rgba(9,11,16,0.98)';
      g.fillRect(bx + 12, by - 9, lw, 14);
      g.strokeStyle = 'rgba(201,169,122,0.45)';
      g.strokeRect(bx + 12.5, by - 8.5, lw - 1, 13);
      g.fillStyle = nameColors[who.toLowerCase()] || '#e0b47a';
      g.fillText(label, bx + 19, by + 1.5);
    }

    if (hasPortrait && Art.head) {
      Art.head(g, this.portraitKind(who), bx + 13, by + 15, 32);
    }
    if (c.rec) {
      g.fillStyle = 'rgba(200,90,70,0.85)';
      g.fillRect(bx + bw - 52, by + 11, 5, 5);
      g.font = '8px "Courier New", monospace';
      g.fillStyle = 'rgba(200,90,70,0.8)';
      g.fillText('REC', bx + bw - 43, by + 16);
    }

    var tx = bx + (hasPortrait ? 56 : 16);
    var tw = bw - (tx - bx) - 16;
    g.font = '10px "Courier New", monospace';
    g.fillStyle = '#efe6d2';
    var lines = this.wrap(this.text, tw);
    var shown = Math.floor(this.shown), count = 0;
    for (var i = 0; i < lines.length && i < 3; i++) {
      var seg = lines[i];
      var keep = Math.max(0, Math.min(seg.length, shown - count));
      g.fillText(seg.slice(0, keep), tx, by + 23 + i * 14);
      count += seg.length + 1;
    }

    if (!this.typing && (Math.floor(Game.t * 2.4) % 2) === 0) {
      g.fillStyle = '#e0b47a';
      g.beginPath();
      g.moveTo(bx + bw - 20, by + bh - 16);
      g.lineTo(bx + bw - 11, by + bh - 16);
      g.lineTo(bx + bw - 15.5, by + bh - 10);
      g.closePath();
      g.fill();
    }
  },

  portraitKind: function (who) {
    var w = (who || '').toLowerCase();
    if (w.indexOf('sarah') === 0) return 'sarah';
    if (w.indexOf('daniel') === 0) return 'daniel';
    if (w.indexOf('young') === 0) return 'young';
    if (w.indexOf('teen') === 0) return 'teen';
    return 'ethan';
  },

  drawNarr: function (g) {
    var font = 'italic 14px Georgia, serif';
    g.font = font;
    g.textAlign = 'center';
    var lines = this.wrap(this.text, 340, font);
    var shown = Math.floor(this.shown), count = 0;
    var top = H / 2 - (lines.length * 20) / 2;
    g.fillStyle = 'rgba(0,0,0,0.4)';
    var widest = 0;
    for (var k = 0; k < lines.length; k++) {
      widest = Math.max(widest, g.measureText(lines[k]).width);
    }
    g.fillRect(W / 2 - widest / 2 - 22, top - 26, widest + 44, lines.length * 20 + 34);
    g.fillStyle = '#f2e9d6';
    for (var i = 0; i < lines.length; i++) {
      var seg = lines[i];
      var keep = Math.max(0, Math.min(seg.length, shown - count));
      g.fillText(seg.slice(0, keep), W / 2, top + i * 20);
      count += seg.length + 1;
    }
    g.textAlign = 'left';
  }
};

/* ================= GAME ================= */
var Game = {
  mode: 'title',
  room: null, roomId: null,
  player: { x: 0, y: 0, dir: 'down', kind: 'ethan', anim: 0, frame: 0, speed: 66, hidden: false },
  cam: { x: 0, y: 0 },
  fade: 0, fadeTarget: 0, fadeSpeed: 2, fadeCb: null,
  flash: 0, t: 0, lock: false,
  flags: {}, checkpoint: 0,
  objective: '', objectiveA: 0,
  rainLevel: 0, locTimer: 0,
  _vignette: null,

  reset: function () {
    this.flags = {};
    this.checkpoint = 0;
    this.lock = false;
    this.player.kind = 'ethan';
    this.player.hidden = false;
    this.mode = 'play';
    this.objective = '';
    this.objectiveA = 0;
    this.flash = 0;
  },

  go: function (id, spawn, opts) {
    opts = opts || {};
    var self = this;
    var swap = function () {
      var room = Rooms[id](self.flags, self);
      var c = document.createElement('canvas');
      c.width = room.w; c.height = room.h;
      var g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      room.draw(g, room);
      room.bg = c;
      room.id = id;
      self.room = room; self.roomId = id;
      var s = spawn || room.spawn || { x: room.w / 2, y: room.h / 2 };
      self.player.x = s.x; self.player.y = s.y;
      self.player.dir = s.dir || 'down';
      self.player.kind = room.playerKind || 'ethan';
      self.player.hidden = false;
      self.snapCam();
      self.rainLevel = room.rain ? (room.rainLevel == null ? 1 : room.rainLevel) : 0;
      self.locTimer = 6;
      Sfx.rain(!!room.rain, room.rainLevel);
      Sfx.music(room.music || 'none');
      if (room.onEnter) room.onEnter(self);
    };
    if (opts.instant) {
      swap();
      this.fade = 0; this.fadeTarget = 0; this.fadeCb = null;
      return;
    }
    this.fadeTo(1, opts.fadeTime || 0.5, function () {
      swap();
      self.fadeTo(0, opts.fadeTime || 0.7);
    });
  },

  fadeTo: function (target, dur, cb) {
    this.fadeTarget = target;
    this.fadeSpeed = 1 / Math.max(0.05, dur || 0.5);
    this.fadeCb = cb || null;
  },

  fading: function () { return this.fade > 0.02 || this.fadeTarget > 0.02; },

  setObjective: function (text, silent) {
    this.objective = text || '';
    this.objectiveA = 0;
    if (text && !silent) this._toast = 0;
  },

  buildRoom: function (id) {
    var room = Rooms[id](this.flags, this);
    var c = document.createElement('canvas');
    c.width = room.w; c.height = room.h;
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    room.draw(g, room);
    room.bg = c;
    room.id = id;
    return room;
  },

  snapCam: function () {
    var r = this.room;
    if (!r) return;
    var tx = r.w <= W ? (r.w - W) / 2 : Util.clamp(this.player.x - W / 2, 0, r.w - W);
    var ty = r.h <= H ? (r.h - H) / 2 : Util.clamp(this.player.y - H / 2, 0, r.h - H);
    this.cam.x = tx; this.cam.y = ty;
  },

  updateCam: function (dt) {
    var r = this.room;
    if (!r) return;
    var tx = r.w <= W ? (r.w - W) / 2 : Util.clamp(this.player.x - W / 2, 0, r.w - W);
    var ty = r.h <= H ? (r.h - H) / 2 : Util.clamp(this.player.y - H / 2, 0, r.h - H);
    var k = 1 - Math.exp(-dt * 7);
    this.cam.x = Util.lerp(this.cam.x, tx, k);
    this.cam.y = Util.lerp(this.cam.y, ty, k);
  },

  blocked: function (x, y) {
    var bx = x - 4, by = y - 6, bw = 8, bh = 6, i;
    var s = this.room.solids || [];
    for (i = 0; i < s.length; i++) {
      var r = s[i];
      if (bx < r.x + r.w && bx + bw > r.x && by < r.y + r.h && by + bh > r.y) return true;
    }
    return false;
  },

  moveEntity: function (dx, dy) {
    var p = this.player, r = this.room;
    if (dx) {
      var nx = p.x + dx;
      if (!this.blocked(nx, p.y)) p.x = nx;
    }
    if (dy) {
      var ny = p.y + dy;
      if (!this.blocked(p.x, ny)) p.y = ny;
    }
    p.x = Util.clamp(p.x, 10, r.w - 10);
    p.y = Util.clamp(p.y, 20, r.h - 6);
  },

  nearest: function () {
    var p = this.player, items = (this.room && this.room.items) || [];
    var best = null, bd = 1e9;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.hidden) continue;
      if (it.cond && !it.cond()) continue;
      var d = Util.dist(p.x, p.y - 3, it.x, it.y);
      if (d < (it.r || 24) && d < bd) { bd = d; best = it; }
    }
    return best;
  },

  moveActor: function (a, tx, ty, speed, cb) {
    a.tx = tx; a.ty = ty; a.speed = speed || 42; a.cb = cb || null; a.moving = true;
    a.hidden = false;
  },

  updateActors: function (dt) {
    var acts = (this.room && this.room.actors) || [];
    for (var i = 0; i < acts.length; i++) {
      var a = acts[i];
      if (!a.moving) continue;
      var dx = a.tx - a.x, dy = a.ty - a.y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < 1.5) {
        a.x = a.tx; a.y = a.ty; a.moving = false; a.frame = 0;
        if (a.cb) { var cb = a.cb; a.cb = null; cb(); }
      } else {
        var sp = (a.speed || 42) * dt;
        a.x += dx / d * sp; a.y += dy / d * sp;
        a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
        a.anim = (a.anim || 0) + dt * 9;
        a.frame = Math.floor(a.anim) % 2;
      }
    }
  },

  update: function (dt) {
    this.t += dt;
    if (this.fade !== this.fadeTarget) {
      var dir = this.fadeTarget > this.fade ? 1 : -1;
      this.fade += dir * this.fadeSpeed * dt;
      var done = (dir > 0 && this.fade >= this.fadeTarget) || (dir < 0 && this.fade <= this.fadeTarget);
      if (done) {
        this.fade = this.fadeTarget;
        var cb = this.fadeCb; this.fadeCb = null;
        if (cb) cb();
      }
    }
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.9);
    if (this.locTimer > 0) this.locTimer -= dt;
    Weather.update(dt, this.rainLevel);

    if (this.mode !== 'play') return;

    Dialogue.update(dt);
    this.updateActors(dt);
    if (this.room && this.room.update) this.room.update(dt, this);
    this.handleInput(dt);
    this.updateCam(dt);
    this.objectiveA = Math.min(1, this.objectiveA + dt * 0.9);
  },

  handleInput: function (dt) {
    var p = this.player;
    if (Input.take('interact')) {
      if (Dialogue.active) Dialogue.advance();
      else if (!this.lock && this.room && !this.fading() && this.mode === 'play') {
        var it = this.nearest();
        if (it && it.onInteract) it.onInteract();
      }
    }
    if (Dialogue.active || this.lock || this.fading()) { p.frame = 0; return; }
    var a = Input.axis();
    if (a.x || a.y) {
      p.dir = Math.abs(a.x) > Math.abs(a.y) ? (a.x > 0 ? 'right' : 'left') : (a.y > 0 ? 'down' : 'up');
      this.moveEntity(a.x * p.speed * dt, a.y * p.speed * dt);
      p.anim += dt * 8;
      p.frame = Math.floor(p.anim) % 2;
    } else {
      p.frame = 0; p.anim = 0;
    }
  },

  drawPrompt: function (g) {
    if (this.mode !== 'play' || Dialogue.active || this.lock) return;
    var it = this.nearest();
    if (!it) return;
    var sx = Math.round(it.x - this.cam.x);
    var sy = Math.round(it.y - this.cam.y - 24 + Math.sin(this.t * 3) * 1.5);
    var label = Input.touchMode ? 'TAP' : 'E';
    g.font = 'bold 8px "Courier New", monospace';
    var tw = g.measureText(label).width;
    var bw = tw + 10, bh = 12;
    g.fillStyle = 'rgba(9,11,16,0.85)';
    g.fillRect(sx - bw / 2, sy - bh / 2, bw, bh);
    g.strokeStyle = 'rgba(224,180,122,0.9)';
    g.strokeRect(sx - bw / 2 + 0.5, sy - bh / 2 + 0.5, bw - 1, bh - 1);
    g.fillStyle = '#f2e2c4';
    g.fillText(label, sx - tw / 2, sy + 3);
  },

  drawObjective: function (g) {
    if (!this.objective || Dialogue.active || this.mode !== 'play') return;
    if (this.room && this.room.memoryAge != null) return;
    var a = 0.55 * this.objectiveA;
    g.font = '9px "Courier New", monospace';
    var t = this.objective;
    var tw = g.measureText(t).width;
    var ox = Input.touchMode ? W - 14 - (tw + 18) : 14;
    var oy = Input.touchMode ? 12 : H - 24;
    g.fillStyle = 'rgba(8,10,14,' + (0.35 * this.objectiveA) + ')';
    g.fillRect(ox, oy, tw + 18, 16);
    g.fillStyle = 'rgba(224,180,122,' + a + ')';
    g.fillRect(ox + 5, oy + 6, 3, 3);
    g.fillStyle = 'rgba(238,230,210,' + a + ')';
    g.fillText(t, ox + 13, oy + 12);
  },

  draw: function () {
    var g = ctx;
    g.fillStyle = '#06070a';
    g.fillRect(0, 0, W, H);
    var r = this.room;
    if (!r) return;
    var camx = Math.round(this.cam.x), camy = Math.round(this.cam.y);

    g.save();
    g.translate(-camx, -camy);
    if (r.bg) g.drawImage(r.bg, 0, 0);
    if (r.actors) {
      var list = [];
      for (var i = 0; i < r.actors.length; i++) if (!r.actors[i].hidden) list.push(r.actors[i]);
      if (!this.player.hidden) list.push(this.player);
      list.sort(function (a, b) { return a.y - b.y; });
      for (var j = 0; j < list.length; j++) {
        var a = list[j];
        Art.char(g, a.kind || 'ethan', a.x, a.y, a.dir || 'down', a.frame || 0, { sit: a.sit, alpha: a.alpha });
      }
    }
    if (r.fore) r.fore(g, this.t, this);
    g.restore();

    if (r.tint) { g.fillStyle = r.tint; g.fillRect(0, 0, W, H); }
    if (r.glow) r.glow(g, this.t, this, camx, camy);

    if (!this._vignette) {
      var vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.55)');
      this._vignette = vg;
    }
    g.fillStyle = this._vignette;
    g.fillRect(0, 0, W, H);

    if (r.memoryAge != null) {
      var sep = g.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.95);
      sep.addColorStop(0, 'rgba(255,196,120,0)');
      sep.addColorStop(1, 'rgba(120,70,25,0.42)');
      g.fillStyle = sep;
      g.fillRect(0, 0, W, H);
      g.textAlign = 'right';
      g.font = 'italic 13px Georgia, serif';
      g.fillStyle = 'rgba(255,238,208,0.75)';
      g.fillText('Age ' + r.memoryAge, W - 16, 26);
      if (r.memoryYear) {
        g.font = '9px "Courier New", monospace';
        g.fillStyle = 'rgba(255,238,208,0.5)';
        g.fillText(r.memoryYear, W - 16, 38);
      }
      g.textAlign = 'left';
    }

    Weather.draw(g, this.rainLevel);

    if (r.location && this.locTimer > 0 && this.mode === 'play') {
      var la = Math.min(1, this.locTimer / 1.6);
      g.fillStyle = 'rgba(8,10,14,' + (0.42 * la) + ')';
      g.fillRect(12, 10, 150, 30);
      g.font = '9px "Courier New", monospace';
      g.fillStyle = 'rgba(238,230,210,' + (0.85 * la) + ')';
      g.fillText(r.location.title.toUpperCase(), 20, 23);
      g.fillStyle = 'rgba(224,180,122,' + (0.8 * la) + ')';
      g.fillText(r.location.time, 20, 34);
    }

    this.drawPrompt(g);
    this.drawObjective(g);
    Dialogue.draw(g);

    if (this.flash > 0) {
      g.fillStyle = 'rgba(255,247,228,' + Math.min(1, this.flash) + ')';
      g.fillRect(0, 0, W, H);
    }
    if (this.fade > 0.001) {
      g.fillStyle = 'rgba(0,0,0,' + Math.min(1, this.fade) + ')';
      g.fillRect(0, 0, W, H);
    }
  }
};
