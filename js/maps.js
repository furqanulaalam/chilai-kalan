// maps.js — zone map data and tile metadata
(function () {
  const K = window.K;

  // Which tiles block movement
  K.SOLID_TILES = new Set(["#", "T", "H", "~", "I"]);
  // Which tiles slow the player (ice)
  K.ICY_TILES = new Set(["W"]);
  // Which tiles drain warmth while standing on them
  K.COLD_TILES = new Set(["W", "~"]);

  // ── Zone 1: Village of Wanporu ───────────────────────────────────────────
  // 32 wide × 22 tall. Player starts at (2,11). Exit east at (31,11) → forest.
  K.MAPS = {};

  K.MAPS.village = {
    music: "village",
    startTX: 5, startTY: 13,
    width: 32, height: 22,
    exits: [
      { tx: 31, ty: 10, target: "forest", targetTX: 1, targetTY: 10 },
      { tx: 31, ty: 11, target: "forest", targetTX: 1, targetTY: 11 },
    ],
    spawnPoints: [
      { type: "npc",   id: "elder",  tx: 8,  ty: 11 },
      { type: "enemy", id: "yech",   tx: 23, ty: 5  },
      { type: "enemy", id: "yech",   tx: 24, ty: 16 },
      { type: "enemy", id: "wuder",  tx: 28, ty: 8  },
      { type: "item",  id: "coal",   tx: 14, ty: 14 },
      { type: "item",  id: "coal",   tx: 5,  ty: 6  },
    ],
    dialogue: {
      elder: [
        "Child, the Rantas has taken your sister\ndeep into the frozen Dal.",
        "She walks with reversed feet - her tracks\nlead the wrong way. Do not be fooled.",
        "Keep your Kangri lit. Its warmth and light\nare your only weapons in this darkness.",
        "Follow the chinar forest eastward, then\ncross the frozen Dal to her lair.",
        "Survive Chilai Kalan. Bring your sister\nhome.",
      ],
    },
    tiles: [
      "################################",
      "#..............................#",
      "#.HH.....HH......TTTTT.........#",
      "#.HH.....HH......T...T.........#",
      "#.HH.....HH......T...T.........#",
      "#.RR.....RR......TTTTT.........#",
      "#.....B....................T...#",
      "#..........TTTTT...........T...#",
      "#..........T...T......HH...T...#",
      "#..........T...T......HH...T...#",
      "#.HH.......T...T......RR...T..DD",
      "#.HH.......TTTTT...........T..DD",
      "#.RR...........................#",
      "#..............................#",
      "#..........B..........T........#",
      "#...T..........HH.....T........#",
      "#...T..........HH.....T........#",
      "#...T..........RR.....T........#",
      "#...TTTTT..............T.......#",
      "#...T...T..............T.......#",
      "#...TTTTT......................#",
      "################################",
    ],
  };

  // ── Zone 2: Chinar Forest ─────────────────────────────────────────────────
  K.MAPS.forest = {
    music: "forest",
    startTX: 1, startTY: 10,
    width: 32, height: 22,
    exits: [
      { tx: 0, ty: 10, target: "village", targetTX: 30, targetTY: 10 },
      { tx: 0, ty: 11, target: "village", targetTX: 30, targetTY: 11 },
      { tx: 31, ty: 10, target: "dal",    targetTX: 1,  targetTY: 10 },
      { tx: 31, ty: 11, target: "dal",    targetTX: 1,  targetTY: 11 },
    ],
    spawnPoints: [
      { type: "npc",   id: "hunter", tx: 10, ty: 5  },
      { type: "enemy", id: "yech",   tx: 6,  ty: 15 },
      { type: "enemy", id: "yech",   tx: 18, ty: 8  },
      { type: "enemy", id: "yech",   tx: 25, ty: 14 },
      { type: "enemy", id: "wuder",  tx: 14, ty: 4  },
      { type: "enemy", id: "wuder",  tx: 22, ty: 17 },
      { type: "item",  id: "coal",   tx: 8,  ty: 10 },
      { type: "item",  id: "coal",   tx: 20, ty: 12 },
    ],
    dialogue: {
      hunter: [
        "Careful, friend. The Yech swarm thick\nin this forest during Chilai Kalan.",
        "They steal warmth as well as caps -\nstay lit, stay moving.",
        "I saw the Braeri-maej near the shore.\nShe commands the ice winds of the Dal.",
        "Her weakness: direct fire. Do not let\nher transform - catch her while human.",
      ],
    },
    tiles: [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TT..F..FFF..F..T.T..F..T..FF..TT",
      "T..FFF..F..FFF..FFF..FFF..F..F.T",
      "TF..F.T.F..F..TT..F..FF..FFF..FT",
      "T.FFF..FFF.FFF..FFF..T..F..F..FT",
      "TF..F..F....F..F..FFF.FFF..FFF.T",
      "T.FFF.FFF..FFF.FFF..T.F..F..F..T",
      "TFF..F..F..F..FF..FFF.FFF..FFF.T",
      "T.F.FFF.FFF.F.FFF..F..F..FF..F.T",
      "TFF..T..F..FFF..FFF.FFF..F.FFF.T",
      "D.FFFFFFF.FFFFF.FFFFF.FFFFFFFF.D",
      "D.FFFFFFF.FFFFF.FFFFF.FFFFFFFF.D",
      "T.FFF..F..F..F..FFF..FFF..F..FFT",
      "TF..FFF.FFF.FFF..F..FF..FFF..F.T",
      "T.F..F..F..FF..FFF.F..F..FF..FFT",
      "TFF.FFF.FFF.F..F..FFF.FFF..F..FT",
      "T.F..F..F..FFF.FFF..F..F..FFF..T",
      "TFF.FFF.FFF..F..F..FFF.FFF.F..FT",
      "T.FFF..F..F.FFF.FFF..F..F..FFFFT",
      "TT..F..FFF..F..T.T..F..T..FF..TT",
      "T..FFF..F..FFF..FFF..FFF..F..F.T",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT",
    ],
  };

  // ── Zone 3: Frozen Dal Lake ───────────────────────────────────────────────
  K.MAPS.dal = {
    music: "forest",
    startTX: 1, startTY: 10,
    width: 32, height: 22,
    exits: [
      { tx: 0, ty: 10, target: "forest", targetTX: 30, targetTY: 10 },
      { tx: 0, ty: 11, target: "forest", targetTX: 30, targetTY: 11 },
      { tx: 31, ty: 10, target: "lair",  targetTX: 2,  targetTY: 8 },
      { tx: 31, ty: 11, target: "lair",  targetTX: 2,  targetTY: 9 },
    ],
    spawnPoints: [
      { type: "enemy", id: "yech",   tx: 8,  ty: 4  },
      { type: "enemy", id: "wuder",  tx: 16, ty: 12 },
      { type: "enemy", id: "wuder",  tx: 24, ty: 7  },
      { type: "enemy", id: "braeri", tx: 16, ty: 11 }, // mini-boss
      { type: "item",  id: "coal",   tx: 6,  ty: 16 },
      { type: "item",  id: "coal",   tx: 28, ty: 5  },
    ],
    dialogue: {},
    tiles: [
      "####WWWWWWWWWWWWWWWWWWWWWWWW####",
      "##WWWWWWWWWWWWWWWWWWWWWWWWWWWW##",
      "#WWWWWWW.WWWWWWWWWWWWWWWWWWWWWW#",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWII.WWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWW.W.WWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "DWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWD",
      "DWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWD",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
      "#WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW#",
      "##WWWWWWWWWWWWWWWWWWWWWWWWWWWW##",
      "####WWWWWWWWWWWWWWWWWWWWWWWW####",
    ],
  };

  // ── Zone 4: Rantas Lair ───────────────────────────────────────────────────
  K.MAPS.lair = {
    music: "boss",
    startTX: 2, startTY: 8,
    width: 24, height: 18,
    exits: [
      { tx: 0, ty: 7,  target: "dal", targetTX: 30, targetTY: 10 },
      { tx: 0, ty: 8,  target: "dal", targetTX: 30, targetTY: 10 },
      { tx: 0, ty: 9,  target: "dal", targetTX: 30, targetTY: 11 },
    ],
    spawnPoints: [
      // Boss spawns at centre-right (ty=8, the open row with no pillars)
      { type: "enemy", id: "rantas", tx: 16, ty: 8  },
      { type: "npc",   id: "sister", tx: 16, ty: 15 },
      // Coal: four corners + one near entrance for desperation
      { type: "item",  id: "coal",   tx: 2,  ty: 3  },
      { type: "item",  id: "coal",   tx: 20, ty: 3  },
      { type: "item",  id: "coal",   tx: 2,  ty: 14 },
      { type: "item",  id: "coal",   tx: 20, ty: 14 },
      { type: "item",  id: "coal",   tx: 4,  ty: 8  },
      { type: "item",  id: "coal",   tx: 11, ty: 8  },
    ],
    dialogue: {
      rantas: [
        "You followed reversed footprints here,\nlittle ember-bearer?",
        "This is Chilai Kalan - MY season.\nYour sister's warmth feeds me well.",
        "Now yours will too!",
      ],
      sister: [
        "You came! I knew your Kangri\nwould light the way.",
        "Let's go home. Chilai Kalan\ncannot hold us any longer.",
      ],
    },
    // Pillars at tx=7 and tx=16; rows 4-5 and 12-13 give the player cover.
    // Interior uses dark stone (X) for lair atmosphere.
    tiles: [
      "########################",
      "########################",
      "#XXXXXXXXXXXXXXXXXXXXXX#",
      "#XXXXXXXXXXXXXXXXXXXXXX#",
      "#XXXXXX#XXXXXXXX#XXXXXX#",
      "#XXXXXX#XXXXXXXX#XXXXXX#",
      "#XXXXXXXXXXXXXXXXXXXXXX#",
      "DXXXXXXXXXXXXXXXXXXXXXX#",
      "DXXXXXXXXXXXXXXXXXXXXXX#",
      "DXXXXXXXXXXXXXXXXXXXXXX#",
      "#XXXXXXXXXXXXXXXXXXXXXX#",
      "#XXXXXXXXXXXXXXXXXXXXXX#",
      "#XXXXXX#XXXXXXXX#XXXXXX#",
      "#XXXXXX#XXXXXXXX#XXXXXX#",
      "#XXXXXXXXXXXXXXXXXXXXXX#",
      "#XXXXXXXXXXXXXXXXXXXXXX#",
      "########################",
      "########################",
    ],
  };

  // ── Tile bounds for maps shorter than their declared height ───────────────
  // Ensure every row string has exactly `width` chars (pad / trim as needed).
  for (const name in K.MAPS) {
    const m = K.MAPS[name];
    m.tiles = m.tiles.map((row) => {
      if (row.length < m.width) return row.padEnd(m.width, ".");
      return row.slice(0, m.width);
    });
    while (m.tiles.length < m.height) m.tiles.push(".".repeat(m.width));
    // Pixel dimensions
    m.pw = m.width * K.TILE;
    m.ph = m.height * K.TILE;
  }

  // Helper: get tile char at (tx, ty) in a map
  K.mapTile = function (map, tx, ty) {
    if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return "#";
    return map.tiles[ty][tx] || ".";
  };

  // Helper: is world pixel rect blocked by solid tiles?
  // Uses 4-corner sampling of the given rect.
  K.isSolid = function (map, wx, wy, w, h) {
    const T = K.TILE;
    const corners = [
      [wx,     wy    ],
      [wx+w-1, wy    ],
      [wx,     wy+h-1],
      [wx+w-1, wy+h-1],
    ];
    for (const [cx, cy] of corners) {
      const t = K.mapTile(map, (cx / T) | 0, (cy / T) | 0);
      if (K.SOLID_TILES.has(t)) return true;
    }
    return false;
  };
})();
