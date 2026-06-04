// core.js — shared namespace, config, palette and small helpers.
// All modules attach to the global `K` object so load-order is the only
// dependency (plain <script> tags, no bundler — runs straight from file://).
(function () {
  const K = (window.K = window.K || {});

  // Internal (logical) resolution — NES-ish. Everything is drawn at this size
  // and the canvas is integer-scaled up by CSS for crisp pixels.
  K.TILE = 16;
  K.COLS = 16; // play-field width  in tiles
  K.ROWS = 13; // play-field height in tiles
  K.HUD_H = 32; // top HUD strip in pixels (2 tiles)
  K.VIEW_W = K.COLS * K.TILE; // 256
  K.VIEW_H = K.HUD_H + K.ROWS * K.TILE; // 32 + 208 = 240
  K.PLAY_Y = K.HUD_H; // y offset where the play-field begins

  // Master palette. Single letters keep the sprite arrays compact/readable.
  K.PAL = {
    ".": null, // transparent
    k: "#0d0d12", // near-black outline
    w: "#f4f4f8", // snow white
    g: "#c2ccd6", // light gray
    s: "#e6b486", // skin
    p: "#2f6b4f", // pheran (cloak) green
    P: "#1f4a37", // pheran shade
    b: "#6b4a2a", // brown / hair / wood
    B: "#43301c", // dark brown
    o: "#ff7a18", // fire orange
    y: "#ffd23f", // fire yellow
    r: "#c1121f", // red
    d: "#7a0a12", // dark red
    c: "#7a3fb0", // supernatural purple
    C: "#4a2270", // dark purple
    i: "#9fe0f0", // ice cyan
    e: "#6b6b7a", // stone gray
    E: "#45454f", // dark stone
    n: "#18324a", // night blue
    a: "#2f7d3a", // pine green
    A: "#1d5226", // dark pine
    f: "#cfe8f5", // pale ice / wraith
    m: "#b08050", // light wood / fur
  };

  // Clamp helper used all over.
  K.clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  // Axis-aligned bounding-box overlap test.
  K.aabb = (a, b) =>
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
})();
