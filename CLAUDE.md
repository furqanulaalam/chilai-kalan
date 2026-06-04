# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the game

Open `index.html` directly in a browser — no build step, no server required. Everything runs from `file://`.

If you need a local server (e.g. for security restrictions on some browsers):
```
python3 -m http.server 8080
# then open http://localhost:8080
```

## Architecture

Plain JavaScript, no bundler, no framework. Script load order in `index.html` mirrors the dependency graph:

```
core.js   → defines window.K (palette, constants, helpers)
audio.js  → K.audio (chiptune engine, SFX, music sequencer)
sprites.js→ K.draw  (canvas 2D drawing functions for all sprites + tiles)
maps.js   → K.MAPS  (zone data: tiles, spawn points, exits, dialogue)
entity.js → K.entities (Player, Yech, Wuder, BraeriMaej, Rantas, CoalItem, Ember, NPC)
game.js   → Game class, pixel font, snow system, main requestAnimationFrame loop
```

## Key constants (core.js)

- `K.TILE = 16` — pixels per tile
- `K.COLS = 16, K.ROWS = 13` — viewport in tiles
- `K.VIEW_W = 256, K.VIEW_H = 240` — canvas resolution (NES-ish); CSS scales 3× to 768×720
- `K.PLAY_Y = 32` — y offset below the HUD strip
- `K.PAL` — master palette (single-letter keys → hex colour strings)

## Game structure

- **Scene states:** `title` → `play` ↔ `dialogue` → `win` / `gameover`
- **Zones:** `village` → `forest` → `dal` → `lair` (each a map in `K.MAPS`)
- **Warmth meter:** player HP. Drains on ice/water tiles and from enemy hits. Restored by coal pickups.
- **Combat:** Z key throws an ember projectile; cooldown 30 frames.
- **Controls:** Arrow keys / WASD move, Z attacks, X / Enter interacts.

## Adding a new zone

1. Add an entry to `K.MAPS` in `maps.js` with `tiles`, `spawnPoints`, `exits`, `dialogue`.
2. Add exit entries in the neighbouring zone's `exits` array.
3. Add the zone's music key to `K.audio.music.play(...)` call if a new track is needed.

## Adding a new enemy

1. Write a `class MyEnemy extends Enemy` in `entity.js` with `update()` and `render()`.
2. Add a drawing function to `K.draw` in `sprites.js`.
3. Register the `id` string in `K.spawnEntity` factory at the bottom of `entity.js`.
4. Add spawn points to the desired map in `maps.js`.

## Audio

`K.audio.sfx.*` — one-shot sound effects (called directly).
`K.audio.music.play(name)` — starts a looping chiptune track; tracks defined in `TRACKS` in `audio.js`.
Always call `K.audio.unlock()` first (happens automatically on any keypress).
