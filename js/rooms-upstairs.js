/* ---------------- SCENE 6: OLD BEDROOM ---------------- */
function buildTeenRoom(flags, game, opts) {
  opts = opts || {};
  var memory = !!opts.memory;
  var w = 480, h = 270;
  var wallC = memory ? '#626a79' : '#4e4956';
  var wallS = memory ? '#5a6270' : '#46414d';

  var teen = { kind: 'teen', x: 352, y: 118, dir: 'up', sit: true, frame: 0, hidden: !memory };
  var sarah = { kind: 'sarah', x: 224, y: 262, dir: 'up', frame: 0, hidden: !memory };

  var room = {
    w: w, h: h,
    location: { title: 'My Old Room', time: memory ? 'Winter' : '10:02 PM' },
    rain: false, music: memory ? 'warm' : 'night',
    memoryAge: memory ? 16 : null, memoryYear: 'Three years ago',
    playerKind: memory ? 'teen' : 'ethan',
    spawn: memory ? { x: 210, y: 226 } : { x: 224, y: 226 },
    solids: [
      { x: 0, y: 0, w: w, h: 26 },
      { x: 0, y: 254, w: w, h: 16 },
      { x: 0, y: 0, w: 16, h: h },
      { x: 464, y: 0, w: 16, h: h },
      { x: 34, y: 52, w: 104, h: 100 },
      { x: 298, y: 64, w: 100, h: 44 },
      { x: 334, y: 112, w: 28, h: 20 }
    ],
    items: [],
    actors: [],

    draw: function (g) {
      Art.carpet(g, 16, 26, 448, 228, { a: '#444e59', b: '#4e5965' });
      Art.wall(g, 0, 0, w, 26, wallC, wallS);
      Art.wall(g, 0, 254, w, 16, wallC, wallS);
      Art.wall(g, 0, 0, 16, h, wallC, wallS);
      Art.wall(g, w - 16, 0, 16, h, wallC, wallS);

      Art.windowNight(g, 200, 2, 64, 24);
      Art.poster(g, 18, 86, 26, 46);
      Art.photoFrame(g, 132, 4, 24, 18);
      Art.r(g, '#2a2228', 280, 2, 46, 18);
      Art.r(g, '#8fa4c0', 283, 5, 40, 12);
      Art.r(g, '#c96a58', 288, 8, 8, 6);

      Art.bed(g, 38, 146, 96, 92, { frame: '#4a3428', sheet: '#8f948a', quilt: '#4a5a68' });
      Art.desk(g, 298, 66, 100, 40);
      Art.deskChair(g, 348, 116);
      Art.notebookProp(g, 360, 78);
      Art.r(g, '#c9c0a8', 312, 70, 16, 8);
      Art.r(g, '#3a3e44', 344, 58, 18, 10);
      Art.rug(g, 168, 152, 118, 66, { a: '#3b4652', b: '#45505d' });
      Art.doorInside(g, 204, 254, 40, 16);
      Art.floorLamp(g, 430, 200);
      Art.plant(g, 64, 246);
    },

    fore: function (g, t) {
      if (!memory) {
        var gl = 0.5 + Math.sin(t * 1.4) * 0.1;
        g.fillStyle = 'rgba(150,180,225,' + (0.05 * gl) + ')';
        g.fillRect(200, 4, 64, 54);
      }
    },

    update: function () {}
  };

  if (memory) {
    room.actors = [teen, sarah];
    room.onEnter = function (gm) {
      gm.lock = true;
      gm.setObjective('');
      sarah.hidden = false;
      sarah.x = 224; sarah.y = 262;
      gm.moveActor(sarah, 254, 208, 40, function () {
        sarah.dir = 'right';
        teen.dir = 'right';
        Dialogue.play([
          { who: 'Sarah', text: "Dinner's ready." },
          { who: 'Teen Ethan', text: 'Okay.' },
          { who: 'Sarah', text: "You've been in here all afternoon." },
          { who: 'Teen Ethan', text: "I'm doing something." },
          { who: 'Sarah', text: "You haven't eaten anything." },
          { who: 'Teen Ethan', text: 'Mom, please.' },
          { who: 'Sarah', text: "I'm just checking on you." },
          { who: 'Teen Ethan', text: 'Can you just leave me alone?' },
          { wait: 1.4 },
          { who: 'Sarah', text: 'Okay, sweetheart.' },
          { do: function () { gm.moveActor(sarah, 224, 268, 34, function () { sarah.hidden = true; }); } },
          { wait: 1.8 },
          function () {
            flags.argue = true;
            gm.checkpoint = 6;
            gm.go('bedroom', { x: 224, y: 226 }, { fadeTime: 1.2 });
            gm.setObjective('Go downstairs.');
          },
          { wait: 1.3 },
          { who: 'Ethan', text: 'I was such an idiot.' },
          function () { gm.lock = false; }
        ]);
      });
    };
  } else {
    room.items.push({
      x: 360, y: 112, r: 28,
      onInteract: function () {
        if (flags.argue) {
          Dialogue.play([{ who: 'Ethan', text: 'I keep thinking about that night.' }]);
          return;
        }
        game.lock = true;
        Dialogue.play([
          { who: 'Ethan', text: 'My old notebook. Third year of high school.' },
          { wait: 0.6 },
          function () { game.go('argument', null, { fadeTime: 1.3 }); }
        ], function () { game.lock = false; });
      }
    });

    room.items.push({
      x: 86, y: 154, r: 32,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: 'It still has the same dent in the mattress.' }]);
      }
    });

    room.items.push({
      x: 30, y: 138, r: 28,
      onInteract: function () {
        Dialogue.play([{ who: 'Ethan', text: 'She hated this poster. I kept it up for two more years.' }]);
      }
    });

    room.items.push({
      x: 224, y: 250, r: 30,
      onInteract: function () {
        game.go('house', { x: 240, y: 232 });
        game.setObjective('Go downstairs.');
      }
    });
  }

  return room;
}

Rooms.bedroom = function (flags, game) { return buildTeenRoom(flags, game, {}); };
Rooms.argument = function (flags, game) { return buildTeenRoom(flags, game, { memory: true }); };

/* ---------------- SCENE 9: HER BEDROOM ---------------- */
Rooms.sarahroom = function (flags, game) {
  var w = 480, h = 270;
  var room = {
    w: w, h: h,
    location: { title: "Mom's Room", time: '11:48 PM' },
    rain: false, music: 'soft',
    tint: 'rgba(18,22,44,0.26)',
    playerKind: 'ethan',
    spawn: { x: 124, y: 232 },
    solids: [
      { x: 0, y: 0, w: w, h: 26 },
      { x: 0, y: 254, w: w, h: 16 },
      { x: 0, y: 0, w: 16, h: h },
      { x: 464, y: 0, w: 16, h: h },
      { x: 132, y: 52, w: 128, h: 104 },
      { x: 252, y: 58, w: 44, h: 48 },
      { x: 22, y: 66, w: 54, h: 76 },
      { x: 328, y: 58, w: 64, h: 94 },
      { x: 24, y: 158, w: 78, h: 52 }
    ],
    items: [],
    actors: [],

    draw: function (g) {
      Art.carpet(g, 16, 26, 448, 238, { a: '#4d4b5b', b: '#575566' });
      Art.wall(g, 0, 0, w, 26, '#4d4554', '#453d4c');
      Art.wall(g, 0, 254, w, 16, '#4d4554', '#453d4c');
      Art.wall(g, 0, 0, 16, h, '#4d4554', '#453d4c');
      Art.wall(g, w - 16, 0, 16, h, '#4d4554', '#453d4c');

      Art.moonWindow(g, 176, 2, 80, 24);
      Art.photoFrame(g, 92, 4, 24, 18);
      Art.photoFrame(g, 300, 4, 24, 18);

      Art.bed(g, 138, 152, 120, 96, { frame: '#4e3a2c', sheet: '#bcb8ab', quilt: '#7a8a90' });
      Art.nightstand(g, 256, 102, 40, 42);
      Art.floorLamp(g, 264, 60);
      Art.machine(g, 276, 90);
      Art.bookshelf(g, 24, 138, 50, 72);
      Art.wardrobe(g, 330, 150, 60, 92);
      Art.dresser(g, 30, 208, 74, 48);
      Art.plant(g, 434, 226);
      Art.rug(g, 160, 178, 100, 56, { a: '#5c5468', b: '#665d73' });
      Art.doorInside(g, 104, 254, 40, 16);
      Art.notebookProp(g, 66, 172);
      Art.r(g, '#3a2b23', 188, 4, 18, 14);
      Art.r(g, '#d8c8a8', 190, 6, 14, 10);
    },

    fore: function (g, t) {
      var a = 0.55 + Math.sin(t * 2.2) * 0.18;
      Art.r(g, '#7ee0a0', 271, 83, 2, 1);
      g.fillStyle = 'rgba(160,190,235,' + (0.05 * a) + ')';
      g.beginPath();
      g.moveTo(176, 26); g.lineTo(256, 26); g.lineTo(330, 200); g.lineTo(140, 200);
      g.closePath(); g.fill();
    },

    update: function () {}
  };

  room.items.push({
    x: 276, y: 108, r: 28,
    onInteract: function () {
      if (flags.finalvm) {
        Dialogue.play([{ who: 'Ethan', text: 'Nothing else on it. Just her voice.' }]);
        return;
      }
      game.lock = true;
      game.setObjective('');
      Dialogue.play([
        { who: 'Ethan', text: "What's this?" },
        { text: 'The display reads: ONE NEW MESSAGE.', narr: true, wait: 2.6 },
        { do: function () { Sfx.hiss(true); } },
        { wait: 0.8 },
        { who: 'Sarah', text: 'Hi, sweetheart.', rec: true },
        { wait: 1.2 },
        { who: 'Sarah', text: "I don't really know why I'm recording this. I suppose I just wanted to leave you something.", rec: true },
        { who: 'Sarah', text: "I know you're growing up.", rec: true },
        { who: 'Sarah', text: "I know you'll eventually have your own place, your own family, and your own life.", rec: true },
        { wait: 0.8 },
        { who: 'Sarah', text: '(a small laugh)', rec: true, wait: 1.2 },
        { who: 'Sarah', text: 'I hope you find something that makes you happy.', rec: true },
        { who: 'Sarah', text: 'I hope you meet good people.', rec: true },
        { who: 'Sarah', text: 'And I hope you never feel like you have to figure everything out alone.', rec: true },
        { wait: 1.6 },
        { who: 'Sarah', text: 'And Ethan?', rec: true },
        { who: 'Sarah', text: 'I hope you know that being your mom was the best thing that ever happened to me.', rec: true },
        { wait: 2.2 },
        { who: 'Sarah', text: 'I love you. Always.', rec: true },
        { do: function () { Sfx.hiss(false); } },
        { wait: 2.0 },
        { text: 'Ethan stands very still.', narr: true, wait: 2.6 },
        { who: 'Ethan', text: 'I love you too, Mom.' },
        { wait: 2.6 },
        function () {
          flags.finalvm = true;
          game.checkpoint = 8;
          game.go('morning', { x: 140, y: 150 }, { fadeTime: 2.0 });
        }
      ]);
    }
  });

  room.items.push({
    x: 48, y: 144, r: 30,
    onInteract: function () {
      Dialogue.play([{ who: 'Ethan', text: 'Her books. Every one of them has a receipt tucked inside.' }]);
    }
  });

  room.items.push({
    x: 360, y: 158, r: 32,
    onInteract: function () {
      Dialogue.play([{ who: 'Ethan', text: 'Her coat is still hanging in the wardrobe.' }]);
    }
  });

  room.items.push({
    x: 200, y: 42, r: 26,
    onInteract: function () {
      Dialogue.play([{ who: 'Ethan', text: 'She kept every school photo. Even the bad ones.' }]);
    }
  });

  room.items.push({
    x: 66, y: 214, r: 30,
    onInteract: function () {
      Dialogue.play([{ who: 'Ethan', text: 'A notebook. She wrote down everything I ever said.' }]);
    }
  });

  room.items.push({
    x: 124, y: 250, r: 30,
    onInteract: function () {
      game.go('house', { x: 240, y: 232 });
      game.setObjective('Go to bed.');
    }
  });

  return room;
};
