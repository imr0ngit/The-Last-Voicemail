'use strict';

/* ============================================================
   THE LAST VOICEMAIL - story, checkpoints, save codes
   ============================================================ */

var CHECKPOINTS = [
  { name: 'Outside the house', scene: 'yard', x: 262, y: 356, objective: 'Walk up to the front door.', flags: {} },
  { name: 'The living room', scene: 'house', x: 240, y: 216, objective: 'Look around the house.', flags: {} },
  { name: 'After seeing Dad', scene: 'house', x: 330, y: 140, objective: 'Look at the answering machine.', flags: { daniel: true } },
  { name: 'The first voicemail', scene: 'house', x: 340, y: 150, objective: 'Step outside for some air.', flags: { daniel: true, vm1: true, birthday: true } },
  { name: 'The neighborhood', scene: 'neighborhood', x: 130, y: 212, objective: 'Walk around the neighborhood.', flags: { daniel: true, vm1: true, birthday: true } },
  { name: 'The playground', scene: 'neighborhood', x: 838, y: 302, objective: 'Head home.', flags: { daniel: true, vm1: true, birthday: true, photo: true, swing: true } },
  { name: 'Your old bedroom', scene: 'bedroom', x: 224, y: 226, objective: 'Go downstairs.', flags: { daniel: true, vm1: true, birthday: true, photo: true, swing: true, argue: true } },
  { name: 'Talking with Dad', scene: 'house', x: 240, y: 232, objective: "Go to Mom's room.", flags: { daniel: true, vm1: true, birthday: true, photo: true, swing: true, argue: true, dadTalk: true } },
  { name: 'Morning', scene: 'morning', x: 140, y: 150, objective: 'Talk to Dad.', flags: { daniel: true, vm1: true, birthday: true, photo: true, swing: true, argue: true, dadTalk: true, finalvm: true } },
  { name: 'Saying goodbye', scene: 'morning', x: 240, y: 232, objective: 'Say goodbye.', flags: { daniel: true, vm1: true, birthday: true, photo: true, swing: true, argue: true, dadTalk: true, finalvm: true, morningTalk: true } },
  { name: 'The walk', scene: 'endingwalk', x: 100, y: 212, objective: '', flags: { daniel: true, vm1: true, birthday: true, photo: true, swing: true, argue: true, dadTalk: true, finalvm: true, morningTalk: true, ending: true } }
];

var Save = {
  KEY: 'last_voicemail_save',
  encode: function (cp) {
    var code = (cp * 613 + 4919) % 10000;
    return ('0000' + code).slice(-4);
  },
  decode: function (code) {
    code = String(code || '').replace(/\D/g, '');
    if (code.length !== 4) return -1;
    for (var i = 0; i < CHECKPOINTS.length; i++) {
      if (this.encode(i) === code) return i;
    }
    return -1;
  },
  store: function (cp) {
    try { localStorage.setItem(this.KEY, JSON.stringify({ cp: cp })); } catch (e) {}
  },
  peek: function () {
    try {
      var raw = localStorage.getItem(this.KEY);
      if (!raw) return -1;
      var d = JSON.parse(raw);
      if (d && typeof d.cp === 'number' && d.cp >= 0 && d.cp < CHECKPOINTS.length) return d.cp;
    } catch (e) {}
    return -1;
  },
  clear: function () {
    try { localStorage.removeItem(this.KEY); } catch (e) {}
  }
};

/* black room used for the ending title card */
Rooms.ending = function () {
  return {
    w: W, h: H,
    rain: false, music: 'soft',
    tint: null,
    spawn: { x: -60, y: -60 },
    solids: [],
    items: [],
    actors: [],
    draw: function (g) {
      g.fillStyle = '#05060a';
      g.fillRect(0, 0, W, H);
    },
    update: function () {}
  };
};

var Story = {
  newGame: function () {
    Game.reset();
    Game.started = true;
    Game.checkpoint = 0;
    UI.hideAll();
    UI.setPlaying(true);
    Game.go('yard', { x: 262, y: 356 }, { instant: true });
    Game.fade = 1; Game.fadeTarget = 1;
    Dialogue.active = false;
    Dialogue.play([
      { text: 'December 14.', narr: true, wait: 2.6 },
      { text: 'Three weeks later.', narr: true, wait: 2.8 },
      { do: function () { Game.fadeTo(0, 2.2); } },
      { wait: 2.2 }
    ], function () {
      Game.lock = false;
      Game.setObjective('Walk up to the front door.');
      Save.store(0);
    });
    Game.lock = true;
    Game.rainLevel = 1;
    Sfx.unlock();
    Sfx.rain(true, 1);
    Sfx.music('night');
  },

  load: function (i) {
    var cp = CHECKPOINTS[i];
    if (!cp) return;
    Game.flags = {};
    for (var k in cp.flags) {
      if (Object.prototype.hasOwnProperty.call(cp.flags, k)) Game.flags[k] = cp.flags[k];
    }
    Game.checkpoint = i;
    Game.started = true;
    Game.mode = 'play';
    Game.lock = false;
    Game.flash = 0;
    Game.objective = '';
    Dialogue.active = false;
    Dialogue.cur = null;
    Dialogue.lines = [];
    UI.hideAll();
    UI.setPlaying(true);
    Game.go(cp.scene, { x: cp.x, y: cp.y }, { fadeTime: 0.7 });
    Game.setObjective(cp.objective || '');
    Save.store(i);
    Sfx.unlock();
  },

  finish: function () {
    if (Game._ended) return;
    Game._ended = true;
    Game.lock = true;
    Dialogue.active = false;
    Game.go('ending', null, { fadeTime: 2.4 });
    Dialogue.play([
      { wait: 2.6 },
      { text: 'Some voices never really leave us.', narr: true, wait: 5.0 },
      { wait: 0.8 },
      function () {
        UI.showCredits();
      }
    ]);
  }
};
