'use strict';

/* ============================================================
   THE LAST VOICEMAIL - outdoor scenes
   ============================================================ */

var Rooms = {};

/* ---------------- SCENE 1: FRONT YARD ---------------- */
Rooms.yard = function (flags, game) {
  var w = 560, h = 380;
  var room = {
    w: w, h: h,
    location: { title: 'Miller Family Home', time: '6:42 PM' },
    rain: true, rainLevel: 1, music: 'night',
    tint: 'rgba(18,26,50,0.34)',
    playerKind: 'ethan',
    spawn: { x: 262, y: 356 },
    solids: [
      { x: 78, y: 60, w: 344, h: 146 },
      { x: 0, y: 326, w: 236, h: 18 },
      { x: 282, y: 326, w: 278, h: 18 },
      { x: 40, y: 158, w: 12, h: 12 },
      { x: 494, y: 132, w: 12, h: 12 },
      { x: 514, y: 302, w: 12, h: 12 },
      { x: 94, y: 288, w: 12, h: 12 },
      { x: 348, y: 322, w: 6, h: 18 }
    ],
    items: [
      {
        x: 320, y: 300, r: 30,
        onInteract: function () {
          Dialogue.play([{ who: 'Ethan', text: 'Still getting her mail.' }]);
        }
      },
      {
        x: 256, y: 208, r: 32,
        onInteract: function () {
          Dialogue.play([
            { who: 'Ethan', text: "I haven't been here in a while." },
            function () {
              if (flags.vm1) {
                game.go('neighborhood', { x: 130, y: 212 });
                game.setObjective('Walk around the neighborhood.');
              } else {
                game.go('house', { x: 240, y: 232 });
                game.setObjective('Look around the house.');
              }
            }
          ]);
        }
      },
      {
        x: 144, y: 116, r: 26,
        onInteract: function () {
          Dialogue.play([{ who: 'Ethan', text: "The porch light's still on. Dad must have left it for me." }]);
        }
      }
    ],
    actors: [],

    draw: function (g) {
      Art.grass(g, 0, 0, w, h, { a: '#24332c', b: '#2d4136', c: '#1c2923' });
      Art.sidewalk(g, 0, 344, w, 36, { a: '#4e525a', b: '#444850', line: '#5a5e66' });
      Art.r(g, '#3b3f47', 0, 340, w, 4);

      Art.houseFront(g, 80, 66, 340, 140, { wall: '#453b40', roof: '#241d22', trim: '#3a3136' });
      Art.windowLit(g, 120, 96, 48, 36);
      Art.windowLit(g, 332, 96, 48, 36);
      Art.doorFront(g, 238, 140, 36, 66);
      Art.r(g, '#565a62', 226, 206, 60, 7);
      Art.r(g, '#4a4e56', 226, 213, 60, 3);
      Art.glow(g, 256, 200, 74, 'rgba(245,200,130,0.20)');
      g.fillStyle = 'rgba(245,205,140,0.07)';
      g.beginPath();
      g.moveTo(238, 206); g.lineTo(274, 206); g.lineTo(300, 300); g.lineTo(212, 300);
      g.closePath(); g.fill();
      Art.r(g, '#c9b58c', 252, 84, 8, 4);
      Art.r(g, '#3a2b23', 250, 82, 12, 2);

      Art.pathStone(g, 238, 210, 44, 134);
      Art.puddle(g, 246, 232, 26, 8);
      Art.puddle(g, 254, 288, 20, 6);
      Art.puddle(g, 242, 322, 30, 7);

      Art.fence(g, 0, 326, 236, 16);
      Art.fence(g, 282, 326, 278, 16);

      Art.bush(g, 130, 216, 1);
      Art.bush(g, 196, 216, 0.9);
      Art.bush(g, 326, 216, 1);
      Art.bush(g, 392, 216, 0.9);
      Art.bush(g, 300, 344, 0.8);

      Art.tree(g, 44, 176, 1.25);
      Art.tree(g, 502, 152, 1.3);
      Art.tree(g, 522, 320, 0.95);
      Art.tree(g, 98, 300, 0.85);

      Art.mailbox(g, 320, 318);
      Art.streetLamp(g, 352, 340);

      for (var i = 0; i < 26; i++) {
        var n = Util.hash(i * 17, i * 31);
        Art.r(g, n > 0.5 ? '#5a4a32' : '#6a5236', 20 + n * (w - 40), 230 + ((n * 97) % 120), 2, 1);
      }
    },

    fore: function (g, t, gm) {
      for (var i = 0; i < 5; i++) {
        var p = (t * 0.7 + i * 0.3) % 1;
        var x = 240 + ((i * 13) % 36);
        var y = 226 + ((i * 41) % 110);
        g.strokeStyle = 'rgba(170,195,230,' + (0.25 * (1 - p)) + ')';
        g.beginPath();
        g.arc(x, y, 1 + p * 3, 0, Math.PI * 2);
        g.stroke();
      }
    },

    update: function () {}
  };
  return room;
};

/* ---------------- SCENE 5: THE NEIGHBORHOOD ---------------- */
function buildNeighborhood(flags, game, opts) {
  opts = opts || {};
  var morning = !!opts.morning;
  var ending = !!opts.ending;
  var w = 1040, h = 340;

  var grass = morning
    ? { a: '#3d5142', b: '#495f4d', c: '#334538' }
    : { a: '#25342d', b: '#2f4438', c: '#1d2a24' };

  var room = {
    w: w, h: h,
    location: { title: 'Maple Street', time: morning ? '7:26 AM' : '8:15 PM' },
    rain: !morning, rainLevel: 0.45, music: morning ? 'soft' : 'night',
    tint: morning ? 'rgba(255,196,120,0.10)' : 'rgba(18,26,50,0.36)',
    playerKind: 'ethan',
    spawn: { x: 130, y: 212 },
    solids: [
      { x: 0, y: 60, w: 96, h: 130 },
      { x: 282, y: 108, w: 116, h: 82 },
      { x: 470, y: 60, w: 120, h: 130 },
      { x: 640, y: 60, w: 120, h: 130 },
      { x: 830, y: 60, w: 120, h: 130 },
      { x: 198, y: 168, w: 12, h: 12 },
      { x: 418, y: 162, w: 12, h: 12 },
      { x: 598, y: 166, w: 12, h: 12 },
      { x: 988, y: 166, w: 12, h: 12 },
      { x: 316, y: 288, w: 12, h: 12 },
      { x: 456, y: 286, w: 12, h: 12 },
      { x: 646, y: 278, w: 12, h: 12 },
      { x: 786, y: 264, w: 4, h: 28 },
      { x: 874, y: 264, w: 4, h: 28 },
      { x: 508, y: 272, w: 44, h: 12 },
      { x: 926, y: 258, w: 8, h: 32 }
    ],
    items: [],
    actors: [],

    draw: function (g) {
      Art.grass(g, 0, 0, w, h, grass);
      Art.sidewalk(g, 0, 190, w, 42, morning
        ? { a: '#7a7d84', b: '#6e7178', line: '#888b92' }
        : { a: '#4c5058', b: '#43474f', line: '#585c64' });
      Art.r(g, '#33373e', 0, 186, w, 4);
      Art.r(g, '#33373e', 0, 232, w, 3);

      // home
      Art.houseFront(g, 0, 60, 96, 130, { wall: '#453b40', roof: '#241d22', trim: '#3a3136' });
      Art.windowLit(g, 16, 84, 30, 26);
      Art.doorFront(g, 44, 130, 34, 60);
      Art.r(g, '#565a62', 34, 190, 54, 6);

      // corner store
      Art.storefront(g, 282, 108, 116, 82);

      // other houses
      Art.houseFront(g, 470, 60, 120, 130, { wall: '#484250', roof: '#221d27', trim: '#524b5b' });
      Art.windowLit(g, 492, 88, 30, 26);
      Art.windowNight(g, 540, 88, 30, 26);
      Art.houseFront(g, 640, 60, 120, 130, { wall: '#4d4340', roof: '#241e1d', trim: '#574b47' });
      if (morning) Art.windowLit(g, 662, 88, 30, 26); else Art.windowNight(g, 662, 88, 30, 26);
      Art.windowLit(g, 710, 88, 30, 26);
      Art.houseFront(g, 830, 60, 120, 130, { wall: '#454852', roof: '#202228', trim: '#4f525d' });
      Art.windowNight(g, 852, 88, 30, 26);
      Art.windowLit(g, 900, 88, 30, 26);

      // park
      Art.r(g, '#6b5e48', 760, 250, 220, 74);
      Art.r(g, '#5f5340', 760, 250, 220, 3);
      Art.r(g, '#75674f', 764, 254, 212, 66);

      // bike path
      Art.r(g, '#4a4234', 380, 296, 340, 16);
      Art.r(g, '#554c3c', 380, 298, 340, 3);
      Art.r(g, '#3e372b', 380, 310, 340, 2);

      Art.bench(g, 508, 284);
      Art.swingSet(g, 790, 292);
      Art.slide(g, 930, 290);

      // flowers and a bin in the park
      for (var fi = 0; fi < 40; fi++) {
        var fn = Util.hash(fi * 41, fi * 7);
        var fx = 780 + fn * 180;
        var fy = 258 + ((fn * 97) % 54);
        Art.r(g, fn > 0.5 ? '#c96a58' : '#d8b24a', fx, fy, 1, 1);
        if (fn > 0.8) Art.r(g, '#8aa87a', fx + 1, fy + 1, 1, 1);
      }
      Art.r(g, '#3a4048', 740, 262, 12, 16);
      Art.r(g, '#4a525c', 739, 260, 14, 3);
      Art.r(g, '#2e343c', 741, 266, 10, 10);

      Art.tree(g, 198, 180, 1.15);
      Art.tree(g, 418, 174, 1.0);
      Art.tree(g, 598, 178, 1.2);
      Art.tree(g, 988, 178, 1.1);
      Art.tree(g, 316, 300, 0.9);
      Art.tree(g, 456, 298, 0.85);
      Art.tree(g, 646, 290, 0.95);

      Art.streetLamp(g, 160, 230);
      Art.streetLamp(g, 600, 230);
      Art.streetLamp(g, 980, 230);

      // bike path sign
      Art.r(g, '#4a3524', 380, 280, 2, 18);
      Art.r(g, '#c9b58c', 370, 272, 22, 10);
      Art.r(g, '#5a4a32', 373, 275, 16, 2);
      Art.r(g, '#5a4a32', 373, 278, 11, 2);

      if (!morning) {
        Art.puddle(g, 240, 204, 30, 7);
        Art.puddle(g, 700, 206, 24, 6);
        Art.puddle(g, 560, 216, 18, 5);
        Art.puddle(g, 400, 302, 28, 7);
      } else {
        // long morning shadows
        g.fillStyle = 'rgba(60,40,25,0.20)';
        g.beginPath(); g.moveTo(198, 180); g.lineTo(230, 190); g.lineTo(300, 232); g.lineTo(250, 232); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(790, 292); g.lineTo(890, 330); g.lineTo(820, 330); g.closePath(); g.fill();
      }
    },

    fore: function (g, t, gm) {
      if (morning) {
        // birds
        g.strokeStyle = 'rgba(40,40,50,0.45)';
        g.beginPath();
        var bx = 120 + Math.sin(t * 0.18) * 30;
        var by = 40 + Math.cos(t * 0.13) * 8;
        g.moveTo(bx, by); g.lineTo(bx + 3, by - 2); g.lineTo(bx + 6, by);
        g.moveTo(bx + 10, by + 6); g.lineTo(bx + 13, by + 4); g.lineTo(bx + 16, by + 6);
        g.stroke();
      } else {
        // blinking swing chains
        var gl = 0.6 + Math.sin(t * 1.7) * 0.4;
        g.fillStyle = 'rgba(200,220,255,' + (0.05 * gl) + ')';
        g.fillRect(790, 240, 100, 50);
      }
    },

    update: function (dt, gm) {
      if (ending) {
        if (!flags.endingFlash && gm.player.x > 780) {
          flags.endingFlash = true;
          gm.lock = true;
          gm.go('swingflash', null, { fadeTime: 1.2 });
          return;
        }
        if (gm.player.x > 985 && !flags.endingDone) {
          flags.endingDone = true;
          Story.finish();
        }
      }
    }
  };

  if (!ending) {
    room.items.push({
      x: 58, y: 196, r: 36,
      onInteract: function () {
        if (!flags.swing) {
          Dialogue.play([{ who: 'Ethan', text: "Not yet. There's something I want to see first." }]);
          return;
        }
        game.go('house', { x: 240, y: 232 });
        game.setObjective('Go up to your old room.');
      }
    });

    room.items.push({
      x: 340, y: 196, r: 34,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: "Closed. The sign says they open at seven." }]);
      }
    });

    room.items.push({
      x: 510, y: 270, r: 30,
      onInteract: function () {
        Dialogue.play([
          { who: 'Ethan', text: 'Someone carved initials into the wood.' },
          { who: 'Ethan', text: "It's not ours. I checked." }
        ]);
      }
    });

    room.items.push({
      x: 378, y: 278, r: 26,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: 'The bike path. We rode it every summer until I got too cool for it.' }]);
      }
    });

    room.items.push({
      x: 836, y: 300, r: 30,
      hidden: !!flags.photo,
      onInteract: function () {
        game.lock = true;
        Dialogue.play([
          { who: 'Ethan', text: 'There is a photograph on the ground.' },
          { who: 'Ethan', text: "It's me. And Mom. She must have dropped it here years ago." },
          function () {
            flags.photo = true;
            game.go('swing', null, { fadeTime: 1.3 });
          }
        ], function () { game.lock = false; });
      }
    });

    room.items.push({
      x: 880, y: 306, r: 24,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: 'The swing set is still here. It used to feel so much bigger.' }]);
      }
    });
  }

  return room;
}

Rooms.neighborhood = function (flags, game) {
  return buildNeighborhood(flags, game, {});
};

Rooms.endingwalk = function (flags, game) {
  var room = buildNeighborhood(flags, game, { morning: true, ending: true });
  room.location = { title: 'Maple Street', time: '7:26 AM' };
  room.spawn = { x: 100, y: 212 };
  return room;
};

/* ---------------- SCENE 5b: SWING MEMORY ---------------- */
function buildSwing(flags, game, opts) {
  opts = opts || {};
  var w = 480, h = 270;
  var room = {
    w: w, h: h,
    location: { title: 'The Playground', time: 'Summer' },
    rain: false, music: 'warm',
    memoryAge: 10, memoryYear: 'Eleven years ago',
    playerKind: 'young',
    spawn: { x: 200, y: 236 },
    solids: [
      { x: 188, y: 226, w: 4, h: 10 },
      { x: 276, y: 226, w: 4, h: 10 }
    ],
    items: [],
    actors: [
      { kind: 'young', x: 220, y: 208, dir: 'right', sit: true, frame: 0 },
      { kind: 'sarah', x: 256, y: 226, dir: 'left', frame: 0 }
    ],
    draw: function (g) {
      Art.grass(g, 0, 0, w, h, { a: '#4e5a38', b: '#5d6b42', c: '#434e30' });
      Art.r(g, '#8a7a52', 150, 240, 210, 30);
      Art.r(g, '#97885c', 154, 244, 202, 22);
      Art.tree(g, 46, 190, 1.2);
      Art.tree(g, 438, 178, 1.1);
      Art.tree(g, 400, 262, 0.8);
      Art.bush(g, 120, 236, 1);
      Art.bush(g, 356, 238, 0.9);
      Art.swingSet(g, 190, 232);
      Art.slide(g, 350, 236);

      // warm sky light
      g.fillStyle = 'rgba(255,206,130,0.16)';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w - 60, 120); g.lineTo(60, 120); g.closePath(); g.fill();
    },
    fore: function (g, t) {
      // floating dandelion seeds
      for (var i = 0; i < 14; i++) {
        var n = Util.hash(i * 23, i * 11);
        var x = (n * w + t * (6 + n * 10)) % w;
        var y = 60 + ((n * 140 + Math.sin(t * 0.5 + i) * 8) % 150);
        g.fillStyle = 'rgba(255,246,214,0.5)';
        g.fillRect(x, y, 1, 1);
      }
    },
    update: function (dt, gm) {
      var young = room.actors[0];
      young.y = 208 - Math.abs(Math.sin(gm.t * 1.6)) * 7;
      young.x = 220 + Math.sin(gm.t * 1.6) * 2;
    }
  };

  if (opts.flash) {
    room.music = 'soft';
    room.onEnter = function (gm) {
      gm.lock = true;
      room._t = 0;
    };
    var baseUpdate = room.update;
    room.update = function (dt, gm) {
      baseUpdate(dt, gm);
      room._t += dt;
      if (room._t > 4.2) {
        room._t = -999;
        gm.go('endingwalk', { x: 808, y: 212 }, { fadeTime: 1.1 });
      }
    };
    return room;
  }

  room.onEnter = function (gm) {
    gm.lock = true;
    gm.setObjective('');
    Dialogue.play([
      { who: 'Young Ethan', text: 'Push me higher!' },
      { who: 'Sarah', text: "You're already high enough!" },
      { who: 'Young Ethan', text: "No, I'm not!" },
      { who: 'Sarah', text: "You're going to end up in the next town!" },
      { who: 'Young Ethan', text: 'THEN PUSH!' },
      { who: 'Sarah', text: '(laughing) Hold on tight, then.' },
      { wait: 0.8 },
      function () {
        flags.swing = true;
        gm.go('neighborhood', { x: 838, y: 302 }, { fadeTime: 1.2 });
      },
      { wait: 1.0 },
      { who: 'Ethan', text: 'I used to come here every weekend.' },
      { text: 'He looks at the empty swing.', narr: true, wait: 2.6 },
      function () {
        gm.lock = false;
        gm.checkpoint = 5;
        gm.setObjective('Head home.');
      }
    ]);
  };
  return room;
}

Rooms.swing = function (flags, game) {
  return buildSwing(flags, game, {});
};

Rooms.swingflash = function (flags, game) {
  return buildSwing(flags, game, { flash: true });
};
