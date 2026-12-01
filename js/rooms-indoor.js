'use strict';

/* ============================================================
   THE LAST VOICEMAIL - indoor scenes
   Every interior is exactly one screen (480x270).
   ============================================================ */

/* ---------------- THE HOUSE ---------------- */
function buildHouse(flags, game, opts) {
  opts = opts || {};
  var morning = !!opts.morning;
  var w = 480, h = 270;

  var wallC = morning ? '#8f7f68' : '#4f4854';
  var wallS = morning ? '#877761' : '#46404b';
  var woodA = morning ? '#93694a' : '#6b4c33';
  var woodB = morning ? '#886040' : '#61452d';
  var woodL = morning ? '#755033' : '#4c3623';
  var tileA = morning ? '#a49a86' : '#726a5c';
  var tileB = morning ? '#988e7b' : '#645d50';
  var tint = morning ? 'rgba(255,196,120,0.13)' : 'rgba(20,24,44,0.30)';

  var daniel = { kind: 'daniel', x: 204, y: 30, dir: 'down', hidden: true, frame: 0 };

  var room = {
    w: w, h: h,
    location: { title: 'The Miller House', time: morning ? '7:16 AM' : '7:04 PM' },
    rain: false, music: morning ? 'soft' : 'night',
    tint: tint,
    playerKind: 'ethan',
    spawn: { x: 240, y: 216 },
    solids: [
      { x: 0, y: 0, w: w, h: 26 },
      { x: 0, y: 254, w: w, h: 16 },
      { x: 0, y: 0, w: 16, h: h },
      { x: 464, y: 0, w: 16, h: h },
      { x: 30, y: 64, w: 120, h: 40 },
      { x: 56, y: 126, w: 72, h: 30 },
      { x: 16, y: 122, w: 26, h: 48 },
      { x: 18, y: 188, w: 58, h: 62 },
      { x: 186, y: 192, w: 36, h: 24 },
      { x: 154, y: 82, w: 58, h: 26 },
      { x: 276, y: 26, w: 188, h: 38 },
      { x: 274, y: 72, w: 38, h: 62 },
      { x: 334, y: 144, w: 82, h: 52 }
    ],
    items: [],
    actors: [daniel],

    draw: function (g) {
      Art.woodFloor(g, 16, 26, 260, 228, { a: woodA, b: woodB, line: woodL });
      Art.tileFloor(g, 276, 26, 188, 228, { a: tileA, b: tileB, line: morning ? '#877e6c' : '#544e43' });
      Art.r(g, '#332c36', 272, 26, 4, 228);

      Art.wall(g, 0, 0, w, 26, wallC, wallS);
      Art.wall(g, 0, 254, w, 16, wallC, wallS);
      Art.wall(g, 0, 0, 16, h, wallC, wallS);
      Art.wall(g, w - 16, 0, 16, h, wallC, wallS);

      Art.stairHall(g, 186, 0, 38, 26);
      Art.r(g, '#2a2228', 184, 0, 42, 3);
      Art.r(g, '#3a2b23', 300, 2, 16, 16);
      Art.r(g, '#e8dcc0', 302, 4, 12, 12);
      Art.r(g, '#3a2b23', 307, 6, 1, 5);
      Art.r(g, '#3a2b23', 308, 10, 4, 1);

      Art.glow(g, 252, 150, 66, morning ? 'rgba(255,220,150,0.13)' : 'rgba(245,201,138,0.11)');
      Art.glow(g, 140, 244, 90, morning ? 'rgba(255,225,170,0.10)' : 'rgba(180,150,110,0.06)');
      Art.glow(g, 392, 58, 52, morning ? 'rgba(255,222,160,0.10)' : 'rgba(245,201,138,0.07)');
      Art.rug(g, 40, 112, 150, 74, { a: '#4b5a56', b: '#56655f' });
      Art.bookshelf(g, 20, 250, 52, 60);
      Art.armchair(g, 196, 216);

      Art.couch(g, 34, 102, 112, { a: '#46525f', b: '#54616f', c: '#37414c' });
      Art.coffeeTable(g, 58, 128, 68, 26);
      Art.tvSet(g, 18, 168);
      Art.consoleTable(g, 156, 84, 54, 22);
      Art.photoFrame(g, 167, 66, 32, 20);
      Art.floorLamp(g, 252, 120);

      Art.counter(g, 276, 26, 188, 38, { cab: morning ? '#947f68' : '#705c47', top: morning ? '#b6a68e' : '#8d7d66' });
      Art.sink(g, 304, 34);
      Art.stove(g, 386, 38);
      Art.machine(g, 434, 54);
      Art.fridge(g, 278, 132, 58);
      Art.kitchenTable(g, 336, 144, 78, 52);
      Art.chair(g, 342, 150);
      Art.chair(g, 402, 150);
      Art.coffeeMug(g, 356, 152);

      if (morning) {
        Art.coffeeMug(g, 420, 56);
        Art.r(g, '#d8d2c0', 392, 54, 16, 2);
      }

      Art.doorInside(g, 220, 252, 40, 18);
      Art.r(g, '#5a5a60', 212, 250, 56, 4);
      Art.plant(g, 440, 214);

      if (!morning) Art.glow(g, 434, 54, 36, 'rgba(245,205,140,0.10)');
    },

    fore: function (g, t) {
      if (!morning && (Math.sin(t * 2.6) > 0.2)) Art.r(g, '#7ee0a0', 429, 47, 2, 1);
      if (morning) {
        g.fillStyle = 'rgba(255,225,170,0.07)';
        g.beginPath();
        g.moveTo(280, 26); g.lineTo(462, 26); g.lineTo(410, 150); g.lineTo(240, 150);
        g.closePath(); g.fill();
      }
    },

    update: function (dt, gm) {
      if (morning) return;
      if (!flags.daniel && !flags.danielEntering && !Dialogue.active && gm.player.x > 290) {
        flags.danielEntering = true;
        gm.lock = true;
        daniel.hidden = false;
        daniel.x = 204; daniel.y = 30; daniel.dir = 'down';
        gm.moveActor(daniel, 204, 96, 44, function () {
          daniel.dir = 'down';
          gm.player.dir = 'right';
          Dialogue.play([
            { who: 'Daniel', text: 'Hey, son.' },
            { who: 'Ethan', text: 'Hey.' },
            { who: 'Daniel', text: "Didn't think you'd be coming tonight." },
            { who: 'Ethan', text: 'Yeah. Took the bus.' },
            { who: 'Daniel', text: "There's food in the fridge if you're hungry." },
            { who: 'Ethan', text: "I'm alright." },
            { who: 'Daniel', text: 'Okay.' },
            { wait: 0.5 },
            function () {
              gm.moveActor(daniel, 204, 10, 44, function () { daniel.hidden = true; });
              flags.daniel = true;
              gm.checkpoint = 2;
              gm.setObjective('Look at the answering machine.');
              gm.lock = false;
            }
          ]);
        });
      }
    }
  };

  if (!morning) {
    room.items.push({
      x: 182, y: 80, r: 26,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: 'That was the summer we went to the lake.' }]);
      }
    });

    room.items.push({
      x: 90, y: 110, r: 30,
      onInteract: function () {
        if (flags.dadTalk) {
          Dialogue.play([{ who: 'Ethan', text: 'The couch still smells like her perfume.' }]);
          return;
        }
        if (flags.swing) {
          Dialogue.play([
            { who: 'Daniel', text: "Couldn't sleep?" },
            { who: 'Ethan', text: 'Not really.' },
            { who: 'Daniel', text: 'Me neither.' },
            { text: 'Ethan sits beside him.', narr: true, wait: 2.0 },
            { who: 'Ethan', text: 'Do you miss her?' },
            { who: 'Daniel', text: 'Every day.' },
            { who: 'Ethan', text: 'I keep thinking about stupid things.' },
            { who: 'Daniel', text: 'Like what?' },
            { who: 'Ethan', text: "The way she'd knock on my door. The food she'd make. Her stupid jokes." },
            { who: 'Daniel', text: 'She really did have terrible jokes.' },
            { text: 'They both smile, briefly.', narr: true, wait: 2.0 },
            { who: 'Ethan', text: 'I wish I spent more time with her.' },
            { who: 'Daniel', text: "She never thought you didn't love her, Ethan." },
            { wait: 1.2 },
            { who: 'Daniel', text: 'You were her whole world.' },
            { wait: 1.6 },
            function () {
              flags.dadTalk = true;
              game.checkpoint = 7;
              game.setObjective("Go to Mom's room.");
            }
          ]);
          return;
        }
        Dialogue.play([{ who: 'Ethan', text: 'She used to fall asleep here watching television.' }]);
      }
    });

    room.items.push({
      x: 30, y: 148, r: 26,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: "It's still on the same channel she left it on." }]);
      }
    });

    room.items.push({
      x: 320, y: 70, r: 28,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: 'Probably still has everything in the same places.' }]);
      }
    });

    room.items.push({
      x: 434, y: 72, r: 26,
      onInteract: function () {
        if (!flags.daniel) {
          Dialogue.play([{ who: 'Ethan', text: "An answering machine. I'll come back to that in a minute." }]);
          return;
        }
        if (flags.vm1) {
          Dialogue.play([{ who: 'Ethan', text: 'Three saved messages. I can only listen to one of them tonight.' }]);
          return;
        }
        game.lock = true;
        Dialogue.play([
          { who: 'Ethan', text: 'I forgot this thing was even here.' },
          { do: function () { Sfx.hiss(true); } },
          { wait: 0.6 },
          { who: 'Sarah', text: "Hey, sweetheart. It's Mom.", rec: true },
          { who: 'Sarah', text: "Just checking if you got home safely. There's some food in the fridge, so don't just eat cereal again.", rec: true },
          { who: 'Sarah', text: '(she laughs)', rec: true, wait: 1.0 },
          { who: 'Sarah', text: 'Love you. Call me when you get this.', rec: true },
          { do: function () { Sfx.hiss(false); } },
          { who: 'Ethan', text: 'I remember that.' },
          { wait: 0.8 },
          function () {
            flags.vm1 = true;
            game.checkpoint = 3;
            game.go('birthday', null, { fadeTime: 1.4 });
          }
        ]);
      }
    });

    room.items.push({
      x: 204, y: 44, r: 28,
      onInteract: function () {
        if (flags.dadTalk) {
          game.go('sarahroom', { x: 124, y: 232 });
          game.setObjective("Look around Mom's room.");
          return;
        }
        if (flags.swing) {
          game.go('bedroom', { x: 224, y: 226 });
          game.setObjective('Look around your old room.');
          return;
        }
        Dialogue.play([{ who: 'Ethan', text: 'Upstairs can wait. I should get some air first.' }]);
      }
    });

    room.items.push({
      x: 240, y: 250, r: 26,
      onInteract: function () {
        if (!flags.vm1) {
          Dialogue.play([{ who: 'Ethan', text: 'Not yet. I should look around first.' }]);
          return;
        }
        game.go('yard', { x: 262, y: 300 });
        game.setObjective('Take a walk around the neighborhood.');
      }
    });

    room.items.push({
      x: 374, y: 198, r: 26,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: 'Her chair is still pushed in.' }]);
      }
    });

    if (flags.daniel) daniel.hidden = true;
    if (flags.swing && !flags.dadTalk) {
      daniel.hidden = false;
      daniel.x = 90; daniel.y = 104; daniel.dir = 'down'; daniel.sit = true; daniel.frame = 0;
    }
  } else {
    daniel.hidden = false;
    daniel.x = 380; daniel.y = 116; daniel.dir = 'down'; daniel.sit = false;

    room.onEnter = function (gm) {
      gm.lock = true;
      gm.setObjective('');
      Dialogue.play([
        { wait: 0.9 },
        { text: 'The rain has stopped.', narr: true, wait: 3.0 }
      ], function () {
        gm.lock = false;
        gm.setObjective('Talk to Dad.');
      });
    };

    room.items.push({
      x: 380, y: 126, r: 38,
      cond: function () { return !flags.morningTalk; },
      onInteract: function () {
        Dialogue.play([
          { who: 'Daniel', text: 'Morning.' },
          { who: 'Ethan', text: 'Morning.' },
          { who: 'Daniel', text: 'Sleep alright?' },
          { who: 'Ethan', text: 'Yeah. Actually.' },
          { wait: 0.6 },
          { who: 'Daniel', text: "Your mother would've been happy you came over." },
          { who: 'Ethan', text: 'I know.' },
          function () {
            flags.morningTalk = true;
            game.checkpoint = 9;
            game.setObjective('Say goodbye.');
          }
        ]);
      }
    });

    room.items.push({
      x: 90, y: 110, r: 30,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: 'I slept here last night. I can still smell her on the cushions.' }]);
      }
    });

    room.items.push({
      x: 240, y: 250, r: 26,
      onInteract: function () {
        if (!flags.morningTalk) {
          Dialogue.play([{ who: 'Ethan', text: 'I should talk to Dad before I go.' }]);
          return;
        }
        game.lock = true;
        Dialogue.play([
          { who: 'Ethan', text: 'See you later, Dad.' },
          { who: 'Daniel', text: 'See you, son.' },
          { text: 'Ethan steps out into the morning.', narr: true, wait: 2.4 },
          function () {
            flags.ending = true;
            game.checkpoint = 10;
            game.go('endingwalk', { x: 100, y: 212 }, { fadeTime: 1.3 });
          }
        ], function () { game.lock = false; });
      }
    });

    room.items.push({
      x: 204, y: 44, r: 28,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: 'Not yet.' }]);
      }
    });
  }

  return room;
}

Rooms.house = function (flags, game) { return buildHouse(flags, game, {}); };
Rooms.morning = function (flags, game) { return buildHouse(flags, game, { morning: true }); };

/* ---------------- SCENE 4: THE BIRTHDAY ---------------- */
Rooms.birthday = function (flags, game) {
  var w = 480, h = 270;
  var sarah = { kind: 'sarah', x: 300, y: 136, dir: 'right', frame: 0 };

  var room = {
    w: w, h: h,
    location: { title: 'The Miller House', time: 'Summer' },
    rain: false, music: 'warm',
    memoryAge: 8, memoryYear: 'Eleven years ago',
    playerKind: 'young',
    spawn: { x: 130, y: 210 },
    solids: [
      { x: 0, y: 0, w: w, h: 26 },
      { x: 0, y: 254, w: w, h: 16 },
      { x: 0, y: 0, w: 16, h: h },
      { x: 464, y: 0, w: 16, h: h },
      { x: 34, y: 150, w: 106, h: 34 },
      { x: 326, y: 128, w: 100, h: 28 }
    ],
    items: [],
    actors: [sarah],

    draw: function (g) {
      Art.woodFloor(g, 16, 26, 448, 228, { a: '#b9855a', b: '#ad7a50', line: '#9c6c46' });
      Art.wall(g, 0, 0, w, 26, '#d2a87e', '#c89d72');
      Art.wall(g, 0, 254, w, 16, '#d2a87e', '#c89d72');
      Art.wall(g, 0, 0, 16, h, '#d2a87e', '#c89d72');
      Art.wall(g, w - 16, 0, 16, h, '#d2a87e', '#c89d72');

      Art.sunWindow(g, 66, 2, 92, 24);
      Art.bunting(g, 196, 2, 250);
      Art.rug(g, 126, 136, 176, 96, { a: '#b5785a', b: '#c68a68' });
      Art.couch(g, 34, 184, 104, { a: '#96564a', b: '#a86452', c: '#7f473d' });
      Art.photoFrame(g, 300, 4, 24, 18);

      Art.r(g, 'rgba(90,50,30,0.25)', 326, 156, 100, 6);
      Art.r(g, '#8a5f3d', 334, 152, 4, 8);
      Art.r(g, '#8a5f3d', 412, 152, 4, 8);
      Art.r(g, '#ddceac', 328, 132, 96, 9);
      Art.r(g, '#f2e6c8', 330, 139, 92, 14);
      Art.r(g, '#e0d0ad', 330, 151, 92, 3);
      Art.r(g, '#f7efd9', 330, 139, 92, 2);
      Art.cake(g, 374, 132);

      Art.present(g, 168, 222, '#6f8fa0', '#ecdfc2');
      Art.present(g, 192, 226, '#c96a58', '#f7efd9');
      Art.present(g, 212, 220, '#8aa87a', '#ecdfc2');

      Art.balloon(g, 288, 74, '#c96a58');
      Art.balloon(g, 308, 64, '#d8b24a');
      Art.balloon(g, 442, 78, '#6f8fa0');
    },

    fore: function (g, t) {
      for (var i = 0; i < 3; i++) {
        var fx = 367 + i * 7;
        var fy = 112 + Math.sin(t * 6 + i) * 1;
        Art.r(g, '#e8a44a', fx, fy, 2, 3);
        Art.r(g, '#f8e0a0', fx, fy, 1, 1);
      }
    },

    onEnter: function (gm) {
      gm.lock = true;
      gm.setObjective('');
      Dialogue.play([
        { who: 'Sarah', text: "Someone's finally awake!" },
        { who: 'Young Ethan', text: 'Is it time?' },
        { who: 'Sarah', text: 'Is what time?' },
        { who: 'Young Ethan', text: 'My birthday!' },
        { who: 'Sarah', text: "Oh, I don't know. Maybe we should cancel it." },
        { who: 'Young Ethan', text: 'MOM!' },
        { who: 'Sarah', text: '(laughing) Come on, come here. Make a wish.' },
        function () {
          gm.lock = false;
          gm.setObjective('Walk to the cake.');
        }
      ]);
    },

    update: function () {}
  };

  room.items.push({
    x: 374, y: 166, r: 32,
    onInteract: function () {
      if (flags.birthday) return;
      flags.birthday = true;
      game.lock = true;
      game.setObjective('');
      Dialogue.play([
        { who: 'Young Ethan', text: 'I wish for a bicycle.' },
        { who: 'Sarah', text: "Ethan! You're not supposed to tell anyone!" },
        { who: 'Young Ethan', text: "What? You said don't tell YOU." },
        { who: 'Sarah', text: '(laughing) Fair enough.' },
        { wait: 0.7 },
        { who: 'Sarah', text: 'Hold still. Say birthday!' },
        { do: function () { game.flash = 1; Sfx.flash(); } },
        { wait: 1.1 },
        { do: function () { game.go('house', { x: 340, y: 150 }, { fadeTime: 1.2 }); } },
        { wait: 1.4 },
        { who: 'Ethan', text: 'You actually bought me that bike.' },
        {
          do: function () {
            game.checkpoint = 3;
            game.lock = false;
            game.setObjective('Step outside for some air.');
          }
        }
      ]);
    }
  });

  return room;
};
