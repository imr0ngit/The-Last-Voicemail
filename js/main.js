'use strict';

/* ============================================================
   THE LAST VOICEMAIL - boot, UI, touch controls, main loop
   ============================================================ */

var UI = {
  el: {},
  modalKind: 'save',

  init: function () {
    var ids = ['title', 'pause', 'modal', 'how', 'credits', 'btnNew', 'btnContinue', 'btnHow',
      'btnResume', 'btnSave', 'btnLoad', 'btnMute', 'btnQuit', 'btnCloseHow',
      'modalTitle', 'modalText', 'codeDisplay', 'loadRow', 'codeInput', 'btnDoLoad',
      'modalMsg', 'btnCloseModal', 'btnPlayAgain', 'btnToTitle', 'btnPause', 'btnE', 'touch', 'pauseBtn'];
    for (var i = 0; i < ids.length; i++) this.el[ids[i]] = document.getElementById(ids[i]);

    var self = this;
    this.el['btnNew'].onclick = function () { Sfx.unlock(); UI.enterFullscreen(); Story.newGame(); };
    this.el['btnContinue'].onclick = function () { Sfx.unlock(); UI.enterFullscreen(); Story.load(Save.peek()); };
    this.el['btnHow'].onclick = function () { self.el['how'].classList.remove('hidden'); };
    this.el['btnCloseHow'].onclick = function () { self.el['how'].classList.add('hidden'); };

    this.el['btnResume'].onclick = function () { self.closePause(); };
    this.el['btnSave'].onclick = function () { self.showModal('save'); };
    this.el['btnLoad'].onclick = function () { self.showModal('load'); };
    this.el['btnMute'].onclick = function () { self.toggleMute(); };
    this.el['btnQuit'].onclick = function () { self.toTitle(); };
    this.el['btnCloseModal'].onclick = function () {
      self.el['modal'].classList.add('hidden');
      if (Game.mode === 'pause') self.el['pause'].classList.remove('hidden');
    };

    this.el['btnDoLoad'].onclick = function () { self.doLoad(); };
    this.el['codeInput'].addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); self.doLoad(); }
    });

    this.el['btnPlayAgain'].onclick = function () {
      self.el['credits'].classList.add('hidden');
      Game._ended = false;
      Story.newGame();
    };
    this.el['btnToTitle'].onclick = function () { self.toTitle(); };

    this.el['btnPause'].onclick = function () {
      if (Game.mode === 'play') self.openPause();
      else if (Game.mode === 'pause') self.closePause();
    };
    this.el['pauseBtn'].onclick = function () { self.openPause(); };

    this.refreshContinue();
  },

  refreshContinue: function () {
    var cp = Save.peek();
    this.el['btnContinue'].disabled = (cp < 0);
    if (cp >= 0) {
      this.el['btnContinue'].textContent = 'Continue - ' + CHECKPOINTS[cp].name;
    } else {
      this.el['btnContinue'].textContent = 'Continue';
    }
  },

  hideAll: function () {
    var names = ['title', 'pause', 'modal', 'how', 'credits'];
    for (var i = 0; i < names.length; i++) this.el[names[i]].classList.add('hidden');
  },

  setPlaying: function (on) {
    if (on) this.el['pauseBtn'].classList.remove('hidden');
    else this.el['pauseBtn'].classList.add('hidden');
  },

  enterFullscreen: function () {
    try {
      var el = document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        var p = el.requestFullscreen();
        if (p && p.catch) p.catch(function () {});
      }
      if (screen && screen.orientation && screen.orientation.lock) {
        var q = screen.orientation.lock('landscape');
        if (q && q.catch) q.catch(function () {});
      }
    } catch (e) {}
  },

  openPause: function () {
    if (Game.mode !== 'play') return;
    Game.mode = 'pause';
    this.el['pauseBtn'].classList.add('hidden');
    this.el['pause'].classList.remove('hidden');
    this.el['modal'].classList.add('hidden');
    this.el['btnMute'].textContent = 'Sound: ' + (Sfx.muted ? 'Off' : 'On');
  },

  closePause: function () {
    this.el['pause'].classList.add('hidden');
    this.el['modal'].classList.add('hidden');
    if (Game.mode === 'pause') Game.mode = 'play';
    if (Game.started && (Game.mode === 'play')) this.setPlaying(true);
  },

  toggleMute: function () {
    Sfx.unlock();
    var m = Sfx.toggleMute();
    this.el['btnMute'].textContent = 'Sound: ' + (m ? 'Off' : 'On');
  },

  showModal: function (kind) {
    this.modalKind = kind;
    this.el['pause'].classList.add('hidden');
    this.el['modal'].classList.remove('hidden');
    this.el['modalMsg'].textContent = '';
    var cp = Game.checkpoint;

    if (kind === 'save') {
      this.el['modalTitle'].textContent = 'Save Game';
      this.el['modalText'].textContent = 'Your place is saved. Write this code down - enter it under Load Game to come back here.';
      this.el['codeDisplay'].textContent = Save.encode(cp);
      this.el['codeDisplay'].classList.remove('hidden');
      this.el['loadRow'].classList.add('hidden');
      this.el['codeDisplay'].style.display = '';
      Save.store(cp);
      this.el['modalMsg'].textContent = 'Saved at: ' + CHECKPOINTS[cp].name;
    } else {
      this.el['modalTitle'].textContent = 'Load Game';
      this.el['modalText'].textContent = 'Enter your four-digit code.';
      this.el['codeDisplay'].classList.add('hidden');
      this.el['codeDisplay'].style.display = 'none';
      this.el['loadRow'].classList.remove('hidden');
      this.el['codeInput'].value = '';
      setTimeout(function () { UI.el['codeInput'].focus(); }, 60);
    }
  },

  doLoad: function () {
    var code = this.el['codeInput'].value;
    var cp = Save.decode(code);
    if (cp < 0) {
      this.el['modalMsg'].textContent = 'That code does not match any saved place.';
      return;
    }
    Story.load(cp);
    Game.mode = 'play';
    this.el['modal'].classList.add('hidden');
    this.el['pause'].classList.add('hidden');
    this.setPlaying(true);
  },

  showCredits: function () {
    Game.mode = 'credits';
    this.setPlaying(false);
    this.el['credits'].classList.remove('hidden');
    this.refreshContinue();
  },

  toTitle: function () {
    this.el['pause'].classList.add('hidden');
    this.el['modal'].classList.add('hidden');
    this.el['credits'].classList.add('hidden');
    this.el['title'].classList.remove('hidden');
    this.setPlaying(false);
    Game.mode = 'title';
    Game._ended = false;
    Game.lock = false;
    Game.fade = 0; Game.fadeTarget = 0;
    Dialogue.active = false;
    Game.flags = {};
    Game.room = Game.buildRoom('yard');
    Game.player.hidden = true;
    Game.player.x = 262; Game.player.y = 330;
    Game.rainLevel = 1;
    Game.snapCam();
    this.refreshContinue();
  }
};

/* ---------------- touch controls ---------------- */
function initTouch() {
  var touch = document.getElementById('touch');
  var touchy = Input.touchMode || ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || window.innerWidth < 900;
  if (touchy) touch.classList.remove('hidden');

  var stick = document.getElementById('stick');
  var knob = document.getElementById('knob');
  var R = 42, active = false, pid = null, cx = 0, cy = 0;

  function setKnob(dx, dy) {
    knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    var nx = dx / R, ny = dy / R;
    if (Math.sqrt(nx * nx + ny * ny) < 0.16) { nx = 0; ny = 0; }
    Input.touch.x = nx;
    Input.touch.y = ny;
  }

  function onDown(e) {
    e.preventDefault();
    Sfx.unlock();
    active = true; pid = e.pointerId;
    var r = stick.getBoundingClientRect();
    cx = r.left + r.width / 2;
    cy = r.top + r.height / 2;
    try { stick.setPointerCapture(pid); } catch (err) {}
    onMove(e);
  }

  function onMove(e) {
    if (!active || e.pointerId !== pid) return;
    e.preventDefault();
    var dx = e.clientX - cx, dy = e.clientY - cy;
    var m = Math.sqrt(dx * dx + dy * dy) || 1;
    var cl = Math.min(m, R);
    setKnob(dx / m * cl, dy / m * cl);
  }

  function onUp(e) {
    if (e.pointerId !== pid) return;
    active = false; pid = null;
    setKnob(0, 0);
  }

  stick.addEventListener('pointerdown', onDown);
  stick.addEventListener('pointermove', onMove);
  stick.addEventListener('pointerup', onUp);
  stick.addEventListener('pointercancel', onUp);

  var btnE = document.getElementById('btnE');
  btnE.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    Sfx.unlock();
    Input.pressed.interact = true;
  });
  document.getElementById('btnPause').addEventListener('pointerdown', function (e) {
    e.preventDefault();
  });
}

/* ---------------- main loop ---------------- */
var lastTime = 0, lastCp = -1;

function frame(ts) {
  var dt = Math.min(0.05, lastTime ? (ts - lastTime) / 1000 : 0.016);
  lastTime = ts;

  if (Input.take('pause')) {
    if (Game.mode === 'play') UI.openPause();
    else if (Game.mode === 'pause') UI.closePause();
  }

  Game.update(dt);
  Game.draw();

  var touchEl = document.getElementById('touch');
  if (touchEl) touchEl.classList.toggle('dim', Dialogue.active || Game.mode !== 'play');

  if (Game.started && Game.mode === 'play' && Game.checkpoint !== lastCp) {
    lastCp = Game.checkpoint;
    Save.store(Game.checkpoint);
    UI.refreshContinue();
  }

  requestAnimationFrame(frame);
}

function boot() {
  Input.init();
  UI.init();
  initTouch();

  var cv = document.getElementById('game');
  cv.addEventListener('pointerdown', function () {
    Sfx.unlock();
    if (Dialogue.active && (Game.mode === 'play')) Dialogue.advance();
  });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // title backdrop: the house in the rain
  Game.mode = 'title';
  Game.room = Game.buildRoom('yard');
  Game.room.location = null;
  Game.player.hidden = true;
  Game.player.x = 262;
  Game.player.y = 330;
  Game.rainLevel = 1;
  Game.snapCam();
  Game.fade = 0; Game.fadeTarget = 0;
  Game.setObjective('');
  Game.locTimer = 0;

  UI.refreshContinue();
  requestAnimationFrame(frame);
}

document.addEventListener('DOMContentLoaded', boot);
