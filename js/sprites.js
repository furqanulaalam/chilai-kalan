// sprites.js — all sprite and tile drawing via canvas 2D functions
(function () {
  const K = window.K;
  K.draw = {};

  // shorthand: filled rect at pixel coords
  function px(ctx, col, x, y, w, h) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  }

  // ── Tile drawing ──────────────────────────────────────────────────────────
  // Each tile fn receives (ctx, screenX, screenY, tick) where tick is a
  // monotonically increasing counter for simple animation.

  K.draw.tile = {
    ".": function (ctx, x, y, tick) { // snow
      px(ctx, "#dde8f0", x, y, 16, 16);
      px(ctx, "#c8d8e8", x + 3, y + 3, 2, 2);
      px(ctx, "#c8d8e8", x + 10, y + 7, 2, 2);
      px(ctx, "#c8d8e8", x + 6, y + 12, 2, 2);
    },
    "#": function (ctx, x, y) { // stone wall
      px(ctx, "#45454f", x, y, 16, 16);
      px(ctx, "#5a5a6a", x + 1, y + 1, 7, 3);
      px(ctx, "#5a5a6a", x + 9, y + 5, 6, 3);
      px(ctx, "#5a5a6a", x + 1, y + 9, 5, 3);
      px(ctx, "#5a5a6a", x + 8, y + 13, 7, 2);
      px(ctx, "#2f2f38", x, y, 1, 16);
      px(ctx, "#2f2f38", x, y, 16, 1);
    },
    "T": function (ctx, x, y, tick) { // pine tree
      px(ctx, "#1d5226", x + 4, y, 8, 7);
      px(ctx, "#2f7d3a", x + 3, y + 1, 10, 5);
      px(ctx, "#1d5226", x + 2, y + 5, 12, 7);
      px(ctx, "#2f7d3a", x + 1, y + 6, 14, 5);
      px(ctx, "#1d5226", x, y + 10, 16, 5);
      px(ctx, "#2f7d3a", x + 1, y + 11, 14, 3);
      px(ctx, "#43301c", x + 6, y + 14, 4, 2); // trunk
    },
    "H": function (ctx, x, y) { // house wall
      px(ctx, "#6b4a2a", x, y, 16, 16);
      px(ctx, "#8a6040", x + 1, y + 1, 6, 6);
      px(ctx, "#8a6040", x + 9, y + 1, 6, 6);
      px(ctx, "#8a6040", x + 1, y + 9, 14, 6);
      px(ctx, "#2a1c0e", x + 3, y + 3, 3, 3); // window
      px(ctx, "#7ab8d0", x + 4, y + 4, 2, 2);
      px(ctx, "#2a1c0e", x + 10, y + 3, 3, 3);
      px(ctx, "#7ab8d0", x + 11, y + 4, 2, 2);
    },
    "W": function (ctx, x, y, tick) { // frozen water/ice
      const phase = (tick >> 4) & 1;
      px(ctx, "#6dbbd8", x, y, 16, 16);
      px(ctx, "#9fe0f0", x + 1, y + 2, 14, 2);
      px(ctx, "#9fe0f0", x + 3, y + 9, 10, 2);
      px(ctx, "#c8f0ff", x + 2 + phase * 2, y + 4, 3, 1);
      px(ctx, "#c8f0ff", x + 10 - phase * 2, y + 12, 4, 1);
      px(ctx, "#4a9aac", x, y, 16, 1);
      px(ctx, "#4a9aac", x, y + 15, 16, 1);
    },
    "B": function (ctx, x, y, tick) { // bonfire
      px(ctx, "#dde8f0", x, y, 16, 16); // snow base
      px(ctx, "#43301c", x + 5, y + 10, 6, 4); // logs
      px(ctx, "#6b4a2a", x + 6, y + 9, 4, 2);
      // flame (animated)
      const f = (tick >> 2) & 3;
      px(ctx, "#c1121f", x + 6, y + 6 - f / 2, 4, 5);
      px(ctx, "#ff7a18", x + 7, y + 5 - f / 2, 2, 4);
      px(ctx, "#ffd23f", x + 7 + (f & 1), y + 5, 2, 2);
    },
    "~": function (ctx, x, y) { // deep water (impassable)
      px(ctx, "#18324a", x, y, 16, 16);
      px(ctx, "#1f4a5a", x + 1, y + 4, 14, 2);
      px(ctx, "#1f4a5a", x + 2, y + 11, 12, 2);
    },
    "=": function (ctx, x, y) { // wooden bridge
      px(ctx, "#8a6040", x, y, 16, 16);
      px(ctx, "#6b4a2a", x, y + 4, 16, 2);
      px(ctx, "#6b4a2a", x, y + 10, 16, 2);
      px(ctx, "#43301c", x, y, 1, 16);
      px(ctx, "#43301c", x + 15, y, 1, 16);
    },
    "D": function (ctx, x, y) { // exit door / cave
      px(ctx, "#45454f", x, y, 16, 16);
      px(ctx, "#0d0d12", x + 4, y + 3, 8, 12);
      px(ctx, "#9fe0f0", x + 5, y + 4, 6, 10); // glow
      px(ctx, "#c8f0ff", x + 6, y + 5, 4, 8);
    },
    "I": function (ctx, x, y) { // ice shard/rock (blocking)
      px(ctx, "#6dbbd8", x, y, 16, 16);
      px(ctx, "#9fe0f0", x + 4, y + 2, 3, 3);
      px(ctx, "#c8f0ff", x + 5, y + 3, 2, 2);
      px(ctx, "#6dbbd8", x + 9, y + 5, 4, 5);
      px(ctx, "#45454f", x, y + 14, 16, 2);
    },
    "R": function (ctx, x, y) { // house roof tile (decorative, passable)
      px(ctx, "#8a2020", x, y, 16, 16);
      px(ctx, "#a83030", x + 1, y, 14, 7);
      px(ctx, "#2f2f38", x, y, 16, 1);
    },
    "F": function (ctx, x, y, tick) { // foggy forest floor
      px(ctx, "#c8d8c0", x, y, 16, 16);
      px(ctx, "#b0c8a8", x + 1, y + 1, 7, 5);
      px(ctx, "#b0c8a8", x + 8, y + 8, 6, 5);
    },
    "X": function (ctx, x, y, tick) { // lair stone floor
      px(ctx, "#2f2f38", x, y, 16, 16);
      px(ctx, "#3a3a48", x + 1, y + 1, 6, 6);
      px(ctx, "#3a3a48", x + 9, y + 9, 6, 6);
    },
  };

  // Fallback tile
  K.draw.tile["?"] = function (ctx, x, y) {
    px(ctx, "#ff00ff", x, y, 16, 16);
  };

  // ── Player sprites ────────────────────────────────────────────────────────
  function drawBody(ctx, x, y, faceDir) {
    const p = K.PAL;
    // Pheran (cloak) shadow
    px(ctx, p.P, x + 3, y + 7, 10, 7);
    // Pheran body
    px(ctx, p.p, x + 4, y + 6, 8, 7);
    // Kangri ember glow (warm orange under cloak)
    px(ctx, p.o, x + 5, y + 8, 5, 3);
    px(ctx, p.y, x + 6, y + 9, 3, 1);
  }

  function drawHead(ctx, x, y, faceDir) {
    const p = K.PAL;
    if (faceDir === "n") {
      // Back of head (hair/topi)
      px(ctx, p.b, x + 5, y + 2, 6, 5);
      px(ctx, p.B, x + 5, y + 2, 6, 2);
      px(ctx, p.k, x + 4, y + 2, 1, 5);
      px(ctx, p.k, x + 11, y + 2, 1, 5);
    } else {
      // Face
      px(ctx, p.s, x + 5, y + 3, 6, 4);
      // Topi (cap)
      px(ctx, p.b, x + 5, y + 2, 6, 2);
      px(ctx, p.B, x + 5, y + 2, 6, 1);
      // Eyes (canvas is already flipped for east-facing, so coords are the same)
      px(ctx, p.k, x + 6, y + 5, 1, 1);
      px(ctx, p.k, x + 9, y + 5, 1, 1);
      // Outline
      px(ctx, p.k, x + 5, y + 2, 1, 5);
      px(ctx, p.k, x + 10, y + 2, 1, 5);
    }
  }

  function drawFeet(ctx, x, y, walkFrame) {
    const p = K.PAL;
    if (walkFrame === 0) {
      px(ctx, p.B, x + 5, y + 13, 2, 2);
      px(ctx, p.B, x + 9, y + 13, 2, 2);
    } else {
      px(ctx, p.B, x + 4, y + 13, 2, 2);
      px(ctx, p.B, x + 10, y + 13, 2, 2);
    }
  }

  K.draw.player = function (ctx, x, y, dir, walkFrame) {
    const flip = (dir === "e");
    if (flip) {
      ctx.save();
      ctx.scale(-1, 1);
      x = -(x + 16);
    }
    drawBody(ctx, x, y, dir);
    drawHead(ctx, x, y, dir);
    drawFeet(ctx, x, y, walkFrame);
    if (flip) ctx.restore();
  };

  // ── NPC: Village Elder ────────────────────────────────────────────────────
  K.draw.elder = function (ctx, x, y) {
    const p = K.PAL;
    px(ctx, p.P, x + 3, y + 7, 10, 7); // robe shadow
    px(ctx, "#4a6a4a", x + 4, y + 6, 8, 7); // dark green robe
    px(ctx, p.s, x + 5, y + 3, 6, 4); // face
    px(ctx, p.B, x + 5, y + 2, 6, 2); // topi
    px(ctx, "#e8e8e8", x + 4, y + 7, 3, 2); // white beard
    px(ctx, "#d0d0d0", x + 7, y + 8, 4, 3); // beard body
    px(ctx, p.k, x + 6, y + 5, 1, 1); // eye
    px(ctx, p.k, x + 9, y + 5, 1, 1);
    px(ctx, p.B, x + 5, y + 13, 2, 2); // feet
    px(ctx, p.B, x + 9, y + 13, 2, 2);
  };

  // NPC: Sister (the rescued one)
  K.draw.sister = function (ctx, x, y) {
    const p = K.PAL;
    px(ctx, "#a040a0", x + 4, y + 6, 8, 7); // purple cloak
    px(ctx, p.s, x + 5, y + 3, 6, 4);
    px(ctx, p.b, x + 5, y + 2, 6, 3); // dark hair
    px(ctx, p.k, x + 6, y + 5, 1, 1);
    px(ctx, p.k, x + 9, y + 5, 1, 1);
    px(ctx, p.B, x + 5, y + 13, 2, 2);
    px(ctx, p.B, x + 9, y + 13, 2, 2);
  };

  // NPC: Forest hunter
  K.draw.hunter = function (ctx, x, y) {
    const p = K.PAL;
    px(ctx, "#704020", x + 4, y + 6, 8, 7); // brown coat
    px(ctx, p.s, x + 5, y + 3, 6, 4);
    px(ctx, "#3a1800", x + 5, y + 2, 6, 2); // fur hat
    px(ctx, p.m, x + 4, y + 2, 1, 2);
    px(ctx, p.m, x + 11, y + 2, 1, 2);
    px(ctx, p.k, x + 7, y + 5, 1, 1);
    px(ctx, p.k, x + 10, y + 5, 1, 1);
    px(ctx, p.B, x + 5, y + 13, 2, 2);
    px(ctx, p.B, x + 9, y + 13, 2, 2);
  };

  // ── Enemy: Yech (cap-stealing imp) ───────────────────────────────────────
  K.draw.yech = function (ctx, x, y, frame) {
    const p = K.PAL;
    // Compact body — smaller than player
    // Distinctive cap
    px(ctx, p.r, x + 4, y + 1, 8, 3);
    px(ctx, p.d, x + 3, y + 3, 10, 1);
    // Head
    px(ctx, "#e8c090", x + 4, y + 3, 8, 5);
    px(ctx, p.k, x + 5, y + 5, 1, 1);
    px(ctx, p.k, x + 10, y + 5, 1, 1);
    // Mouth (sneer)
    px(ctx, p.k, x + 6, y + 7, 4, 1);
    px(ctx, "#ff8080", x + 7, y + 8, 2, 1);
    // Body
    px(ctx, p.C, x + 4, y + 8, 8, 5);
    px(ctx, p.c, x + 5, y + 8, 6, 4);
    // Arms (animated — reaching)
    if (frame === 0) {
      px(ctx, "#e8c090", x + 2, y + 9, 2, 3);
      px(ctx, "#e8c090", x + 12, y + 9, 2, 3);
    } else {
      px(ctx, "#e8c090", x + 1, y + 8, 2, 3);
      px(ctx, "#e8c090", x + 13, y + 8, 2, 3);
    }
    // Legs
    px(ctx, p.k, x + 5, y + 13, 2, 3);
    px(ctx, p.k, x + 9, y + 13, 2, 3);
  };

  // ── Enemy: Wuder (wind-wraith) ────────────────────────────────────────────
  K.draw.wuder = function (ctx, x, y, frame, tick) {
    const p = K.PAL;
    const bob = Math.sin(tick * 0.08) * 1 | 0;
    // Wispy form
    px(ctx, "#8090d0", x + 4, y + 2 + bob, 8, 10);
    px(ctx, "#a0b0e0", x + 5, y + 3 + bob, 6, 8);
    px(ctx, "#c8d8f8", x + 6, y + 4 + bob, 4, 6);
    // Eye sockets (hollow)
    px(ctx, "#0d0d12", x + 6, y + 5 + bob, 2, 2);
    px(ctx, "#0d0d12", x + 10, y + 5 + bob, 2, 2);
    px(ctx, "#3040c0", x + 7, y + 5 + bob, 1, 1); // glow
    px(ctx, "#3040c0", x + 11, y + 5 + bob, 1, 1);
    // Trailing wisps
    if (frame === 0) {
      px(ctx, "#8090d0", x + 5, y + 11 + bob, 3, 2);
      px(ctx, "#8090d0", x + 10, y + 12 + bob, 3, 2);
    } else {
      px(ctx, "#8090d0", x + 4, y + 12 + bob, 4, 2);
      px(ctx, "#8090d0", x + 9, y + 11 + bob, 4, 2);
    }
  };

  // ── Enemy: Braeri-maej (cat-witch) ────────────────────────────────────────
  K.draw.braeri = function (ctx, x, y, frame) {
    const p = K.PAL;
    // Cat ears
    px(ctx, "#2a0a2a", x + 3, y + 0, 3, 3);
    px(ctx, "#2a0a2a", x + 10, y + 0, 3, 3);
    px(ctx, "#8a308a", x + 4, y + 1, 2, 2);
    px(ctx, "#8a308a", x + 11, y + 1, 2, 2);
    // Head
    px(ctx, "#1a0a1a", x + 3, y + 2, 10, 6);
    px(ctx, "#3a1a3a", x + 4, y + 3, 8, 4);
    // Cat eyes (glowing green)
    px(ctx, "#00ff60", x + 5, y + 4, 2, 2);
    px(ctx, "#00ff60", x + 9, y + 4, 2, 2);
    px(ctx, "#00cc40", x + 5, y + 5, 2, 1);
    px(ctx, "#00cc40", x + 9, y + 5, 2, 1);
    // Whiskers
    px(ctx, "#c0c0c0", x + 1, y + 6, 3, 1);
    px(ctx, "#c0c0c0", x + 12, y + 6, 3, 1);
    // Body (dark robes)
    px(ctx, "#1a0030", x + 3, y + 8, 10, 7);
    px(ctx, "#2a0050", x + 4, y + 8, 8, 6);
    // Arm with claws
    if (frame === 0) {
      px(ctx, "#3a1a3a", x + 1, y + 9, 3, 4);
      px(ctx, "#c0c0c0", x + 1, y + 13, 1, 1);
      px(ctx, "#c0c0c0", x + 2, y + 13, 1, 1);
      px(ctx, "#c0c0c0", x + 3, y + 13, 1, 1);
    } else {
      px(ctx, "#3a1a3a", x + 12, y + 9, 3, 4);
      px(ctx, "#c0c0c0", x + 12, y + 13, 1, 1);
      px(ctx, "#c0c0c0", x + 13, y + 13, 1, 1);
      px(ctx, "#c0c0c0", x + 14, y + 13, 1, 1);
    }
    // Tail
    px(ctx, "#1a0a1a", x + 13 - frame * 2, y + 10, 3, 2);
  };

  // ── Boss: Rantas (reversed-feet demon, 24×24) ─────────────────────────────
  K.draw.rantas = function (ctx, x, y, frame, tick) {
    const p = K.PAL;
    // Drawn at 24×24 pixels
    const f = (tick >> 3) & 1;
    // Hair (long, wild)
    px(ctx, "#1a0000", x + 4, y + 0, 16, 8);
    px(ctx, "#300000", x + 2, y + 2, 20, 6);
    px(ctx, "#1a0000", x + 0, y + 4, 4, 10);
    px(ctx, "#1a0000", x + 20, y + 4, 4, 10);
    // Face (pale, gaunt)
    px(ctx, "#d0a090", x + 6, y + 4, 12, 8);
    // Hollow eyes (one red, one void)
    px(ctx, "#ff0000", x + 8, y + 6, 3, 3);
    px(ctx, "#800000", x + 9, y + 7, 1, 1);
    px(ctx, "#0d0d12", x + 14, y + 6, 3, 3);
    px(ctx, "#200020", x + 15, y + 7, 1, 1);
    // Mouth (jagged teeth)
    px(ctx, "#0d0d12", x + 8, y + 10, 8, 2);
    px(ctx, "#f0f0f0", x + 9, y + 10, 1, 2);
    px(ctx, "#f0f0f0", x + 11, y + 10, 1, 2);
    px(ctx, "#f0f0f0", x + 13, y + 10, 1, 2);
    // Body (tattered robe)
    px(ctx, "#180018", x + 4, y + 12, 16, 12);
    px(ctx, "#280028", x + 5, y + 12, 14, 10);
    px(ctx, p.c, x + 9, y + 13, 6, 3); // supernatural glow
    // Arms
    px(ctx, "#d0a090", x + 1, y + 12, 4, 6 + f);
    px(ctx, "#d0a090", x + 19, y + 12, 4, 6 + f);
    // REVERSED FEET (pointing backward — the Rantas's tell)
    if (frame === 0) {
      px(ctx, "#d0a090", x + 6, y + 22, 5, 2); // right foot pointing left (backward)
      px(ctx, "#d0a090", x + 13, y + 22, 5, 2); // left foot pointing right (backward)
    } else {
      px(ctx, "#d0a090", x + 5, y + 22, 5, 2);
      px(ctx, "#d0a090", x + 14, y + 22, 5, 2);
    }
    // Cold aura in phase 2 (handled externally via opacity)
  };

  // ── Projectile: ember ─────────────────────────────────────────────────────
  K.draw.ember = function (ctx, x, y, tick) {
    const p = K.PAL;
    const s = (tick >> 2) & 1;
    px(ctx, p.o, x + 2 + s, y + 2 + s, 4 - s * 2, 4 - s * 2);
    px(ctx, p.y, x + 3, y + 3, 2, 2);
  };

  // ── Item: coal chunk ──────────────────────────────────────────────────────
  K.draw.coal = function (ctx, x, y, tick) {
    const bob = Math.sin(tick * 0.05) * 1 | 0;
    px(ctx, "#222228", x + 4, y + 5 + bob, 8, 6);
    px(ctx, "#38383f", x + 5, y + 4 + bob, 7, 5);
    px(ctx, "#ff7a18", x + 6, y + 6 + bob, 3, 2); // glowing ember inside
    px(ctx, "#ffd23f", x + 7, y + 7 + bob, 1, 1);
  };

  // ── HUD icons ─────────────────────────────────────────────────────────────
  K.draw.warmthIcon = function (ctx, x, y, lit) {
    px(ctx, lit ? "#ff7a18" : "#2f2f38", x, y, 7, 7);
    px(ctx, lit ? "#ffd23f" : "#3a3a48", x + 2, y + 1, 3, 3);
    px(ctx, lit ? "#ff7a18" : "#2f2f38", x + 1, y + 4, 5, 3);
    if (lit) px(ctx, "#ffffff", x + 3, y + 2, 1, 1);
  };
})();
