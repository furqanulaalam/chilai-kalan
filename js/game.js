// game.js — main game loop, scenes, HUD, camera
(function () {
  const K = window.K;

  // ── Pixel font (5×7 bitmap, A-Z 0-9 : / ! . , ' space) ──────────────────
  const GLYPHS = {
    " ":[[0,0,0,0]], A:[[0,1,1,0],[1,0,0,1],[1,1,1,1],[1,0,0,1],[1,0,0,1]],
    B:[[1,1,1,0],[1,0,0,1],[1,1,1,0],[1,0,0,1],[1,1,1,0]],
    C:[[0,1,1,1],[1,0,0,0],[1,0,0,0],[1,0,0,0],[0,1,1,1]],
    D:[[1,1,1,0],[1,0,0,1],[1,0,0,1],[1,0,0,1],[1,1,1,0]],
    E:[[1,1,1,1],[1,0,0,0],[1,1,1,0],[1,0,0,0],[1,1,1,1]],
    F:[[1,1,1,1],[1,0,0,0],[1,1,1,0],[1,0,0,0],[1,0,0,0]],
    G:[[0,1,1,1],[1,0,0,0],[1,0,1,1],[1,0,0,1],[0,1,1,0]],
    H:[[1,0,0,1],[1,0,0,1],[1,1,1,1],[1,0,0,1],[1,0,0,1]],
    I:[[1,1,1],[0,1,0],[0,1,0],[0,1,0],[1,1,1]],
    J:[[0,0,1],[0,0,1],[0,0,1],[1,0,1],[0,1,0]],
    K:[[1,0,0,1],[1,0,1,0],[1,1,0,0],[1,0,1,0],[1,0,0,1]],
    L:[[1,0,0],[1,0,0],[1,0,0],[1,0,0],[1,1,1]],
    M:[[1,0,0,0,1],[1,1,0,1,1],[1,0,1,0,1],[1,0,0,0,1],[1,0,0,0,1]],
    N:[[1,0,0,1],[1,1,0,1],[1,0,1,1],[1,0,0,1],[1,0,0,1]],
    O:[[0,1,1,0],[1,0,0,1],[1,0,0,1],[1,0,0,1],[0,1,1,0]],
    P:[[1,1,1,0],[1,0,0,1],[1,1,1,0],[1,0,0,0],[1,0,0,0]],
    Q:[[0,1,1,0],[1,0,0,1],[1,0,1,1],[1,0,0,1],[0,1,1,1]],
    R:[[1,1,1,0],[1,0,0,1],[1,1,1,0],[1,0,1,0],[1,0,0,1]],
    S:[[0,1,1,1],[1,0,0,0],[0,1,1,0],[0,0,0,1],[1,1,1,0]],
    T:[[1,1,1],[0,1,0],[0,1,0],[0,1,0],[0,1,0]],
    U:[[1,0,0,1],[1,0,0,1],[1,0,0,1],[1,0,0,1],[0,1,1,0]],
    V:[[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,1,0,1,0],[0,0,1,0,0]],
    W:[[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,1,0,1,1],[1,0,0,0,1]],
    X:[[1,0,0,1],[0,1,1,0],[0,1,1,0],[1,0,0,1],[1,0,0,1]],
    Y:[[1,0,0,1],[1,0,0,1],[0,1,1,0],[0,1,0,0],[0,1,0,0]],
    Z:[[1,1,1,1],[0,0,1,0],[0,1,0,0],[1,0,0,0],[1,1,1,1]],
    "0":[[0,1,1,0],[1,0,0,1],[1,0,1,1],[1,1,0,1],[0,1,1,0]],
    "1":[[0,1,0],[1,1,0],[0,1,0],[0,1,0],[1,1,1]],
    "2":[[1,1,1,0],[0,0,0,1],[0,1,1,0],[1,0,0,0],[1,1,1,1]],
    "3":[[1,1,1,0],[0,0,0,1],[0,1,1,0],[0,0,0,1],[1,1,1,0]],
    "4":[[1,0,0,1],[1,0,0,1],[1,1,1,1],[0,0,0,1],[0,0,0,1]],
    "5":[[1,1,1,1],[1,0,0,0],[1,1,1,0],[0,0,0,1],[1,1,1,0]],
    "6":[[0,1,1,0],[1,0,0,0],[1,1,1,0],[1,0,0,1],[0,1,1,0]],
    "7":[[1,1,1,1],[0,0,0,1],[0,0,1,0],[0,1,0,0],[0,1,0,0]],
    "8":[[0,1,1,0],[1,0,0,1],[0,1,1,0],[1,0,0,1],[0,1,1,0]],
    "9":[[0,1,1,0],[1,0,0,1],[0,1,1,1],[0,0,0,1],[0,1,1,0]],
    ":":[[0],[1],[0],[1],[0]], "!":[[1],[1],[1],[0],[1]],
    ".":[[0],[0],[0],[0],[1]], ",":[[0],[0],[0],[1],[1]],
    "'":[[1],[1],[0],[0],[0]], "-":[[0],[0],[1,1,1],[0],[0]],
    "?":[[1,1,0],[0,0,1],[0,1,0],[0,0,0],[0,1,0]],
  };

  function drawText(ctx, text, x, y, col, scale) {
    scale = scale || 1;
    ctx.fillStyle = col || "#f4f4f8";
    let cx = x;
    for (const ch of text.toUpperCase()) {
      const g = GLYPHS[ch] || GLYPHS["?"];
      for (let row = 0; row < g.length; row++) {
        for (let col2 = 0; col2 < g[row].length; col2++) {
          if (g[row][col2]) ctx.fillRect(cx + col2 * scale, y + row * scale, scale, scale);
        }
      }
      cx += ((g[0] ? g[0].length : 3) + 1) * scale;
    }
  }

  function textWidth(text, scale) {
    scale = scale || 1;
    let w = 0;
    for (const ch of text.toUpperCase()) {
      const g = GLYPHS[ch] || GLYPHS["?"];
      w += ((g[0] ? g[0].length : 3) + 1) * scale;
    }
    return w;
  }

  // ── Snowflake particle system ──────────────────────────────────────────────
  class Snow {
    constructor() {
      this.flakes = [];
      for (let i = 0; i < 40; i++) this.flakes.push(this._make(true));
    }
    _make(randomY) {
      return {
        x: Math.random() * K.VIEW_W,
        y: randomY ? Math.random() * K.VIEW_H : -4,
        spd: 0.3 + Math.random() * 0.5,
        drift: (Math.random() - 0.5) * 0.3,
        size: Math.random() < 0.3 ? 2 : 1,
      };
    }
    update() {
      for (const f of this.flakes) {
        f.y += f.spd; f.x += f.drift;
        if (f.y > K.VIEW_H) Object.assign(f, this._make(false));
      }
    }
    render(ctx) {
      ctx.fillStyle = "#e8f4ff";
      for (const f of this.flakes) ctx.fillRect(f.x | 0, f.y | 0, f.size, f.size);
    }
  }

  // ── Main Game class ───────────────────────────────────────────────────────
  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;

      this.scene = "title"; // title | play | dialogue | win | gameover
      this.tick = 0;
      this.night = 1; // current night of Chilai Kalan (1-40)
      this.nightTimer = 0;

      this.mapName = "village";
      this.map = null;
      this.entities = [];
      this.projectiles = [];
      this.player = null;
      this.cam = { x: 0, y: 0 };
      this.snow = new Snow();

      this.dlgLines = [];
      this.dlgIdx = 0;
      this.dlgChar = 0;
      this.dlgTimer = 0;
      this.dlgNpcId = null;
      this.bossDefeated = false;
      this.sisterTalked = false;
      this.killedSpawns = {}; // { mapName: Set<spawnIndex> } — persists killed enemies/items across zone transitions

      this.input = {
        left:false, right:false, up:false, down:false,
        attack:false, interact:false,
        _interactPrev:false,
      };

      this._bindKeys();
    }

    _bindKeys() {
      const down = (e) => {
        if (e.key === "ArrowLeft"  || e.key === "a") this.input.left    = true;
        if (e.key === "ArrowRight" || e.key === "d") this.input.right   = true;
        if (e.key === "ArrowUp"    || e.key === "w") this.input.up      = true;
        if (e.key === "ArrowDown"  || e.key === "s") this.input.down    = true;
        if (e.key === "z" || e.key === "Z")          this.input.attack   = true;
        if (e.key === "x" || e.key === "X" || e.key === "Enter" || e.key === " ")
          this.input.interact = true;
        K.audio.unlock();
        e.preventDefault();
      };
      const up = (e) => {
        if (e.key === "ArrowLeft"  || e.key === "a") this.input.left    = false;
        if (e.key === "ArrowRight" || e.key === "d") this.input.right   = false;
        if (e.key === "ArrowUp"    || e.key === "w") this.input.up      = false;
        if (e.key === "ArrowDown"  || e.key === "s") this.input.down    = false;
        if (e.key === "z" || e.key === "Z")          this.input.attack   = false;
        if (e.key === "x" || e.key === "X" || e.key === "Enter" || e.key === " ")
          this.input.interact = false;
      };
      window.addEventListener("keydown", down);
      window.addEventListener("keyup",   up);

      // Touch controls for mobile
      const btn = (id, key) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener("touchstart",  (e) => { e.preventDefault(); down({key, preventDefault:()=>{}}); });
        el.addEventListener("touchend",    (e) => { e.preventDefault(); up({key}); });
        el.addEventListener("touchcancel", (e) => { e.preventDefault(); up({key}); });
        el.addEventListener("mousedown",   () => down({key, preventDefault:()=>{}}));
        el.addEventListener("mouseup",     () => up({key}));
        el.addEventListener("mouseleave",  () => up({key}));
      };
      btn("btn-left","ArrowLeft"); btn("btn-right","ArrowRight");
      btn("btn-up","ArrowUp");     btn("btn-down","ArrowDown");
      btn("btn-attack","z");       btn("btn-interact","x");
    }

    // ── Zone loading ──────────────────────────────────────────────────────
    loadMap(name, startTX, startTY) {
      this.mapName = name;
      this.map = K.MAPS[name];
      this.entities = [];
      this.projectiles = [];

      // Spawn entities from map descriptor, skipping ones already killed/collected
      const killed = this.killedSpawns[name] || new Set();
      for (let i = 0; i < this.map.spawnPoints.length; i++) {
        if (killed.has(i)) continue;
        const sp = this.map.spawnPoints[i];
        if (sp.id === "rantas" && this.bossDefeated) continue;
        const e = K.spawnEntity(sp, this.map);
        if (e) { e.spawnIdx = i; this.entities.push(e); }
      }

      // Place player
      const tx = startTX !== undefined ? startTX : this.map.startTX;
      const ty = startTY !== undefined ? startTY : this.map.startTY;
      if (!this.player) {
        this.player = new K.entities.Player(tx * K.TILE, ty * K.TILE);
      } else {
        this.player.x = tx * K.TILE;
        this.player.y = ty * K.TILE;
      }

      this._updateCamera();
      K.audio.music.play(this.map.music);
    }

    // ── Dialogue system ───────────────────────────────────────────────────
    startDialogue(npcId, dialogueKey, map) {
      const dlgMap = (map || this.map).dialogue || {};
      const lines = dlgMap[dialogueKey] || ["..."];
      this.dlgLines = lines;
      this.dlgIdx = 0;
      this.dlgChar = 0;
      this.dlgTimer = 0;
      this.dlgNpcId = npcId;
      this.scene = "dialogue";
    }
    _advanceDialogue() {
      if (this.dlgChar < this.dlgLines[this.dlgIdx].length) {
        // Skip to end of current line
        this.dlgChar = this.dlgLines[this.dlgIdx].length;
        return;
      }
      this.dlgIdx++;
      if (this.dlgIdx >= this.dlgLines.length) {
        this.scene = "play";
        // After Rantas dialogue, boss fight starts (rantas already in world)
        if (this.dlgNpcId === "sister" && !this.sisterTalked) {
          this.sisterTalked = true;
        }
      } else {
        this.dlgChar = 0;
        this.dlgTimer = 0;
      }
    }

    // ── Update ────────────────────────────────────────────────────────────
    update() {
      this.tick++;
      this.snow.update();

      const inp = this.input;
      const interactPressed = inp.interact && !inp._interactPrev;
      inp._interactPrev = inp.interact;

      if (this.scene === "title") {
        if (interactPressed || inp.attack) {
          this.scene = "play";
          this.loadMap("village"); // loadMap calls music.play internally
        }
        return;
      }

      if (this.scene === "gameover" || this.scene === "win") {
        if (interactPressed || inp.attack) {
          // Restart
          this.player = null;
          this.bossDefeated = false;
          this.sisterTalked = false;
          this.killedSpawns = {};
          this.night = 1;
          this.nightTimer = 0;
          this.scene = "title";
          K.audio.music.stop();
        }
        return;
      }

      if (this.scene === "dialogue") {
        // Type out text
        this.dlgTimer++;
        if (this.dlgTimer >= 2) {
          this.dlgTimer = 0;
          if (this.dlgChar < this.dlgLines[this.dlgIdx].length) {
            this.dlgChar++;
            if (this.dlgChar % 3 === 0) K.audio.sfx.dialogue();
          }
        }
        if (interactPressed) this._advanceDialogue();
        return;
      }

      // ── PLAY ─────────────────────────────────────────────────────────────
      const map = this.map;
      this.player.update(inp, map, this.entities, this);

      // Night timer (purely cosmetic / flavour)
      this.nightTimer++;
      if (this.nightTimer >= 60 * 60) { // advance one night every 60 seconds
        this.nightTimer = 0;
        this.night = Math.min(40, this.night + 1);
      }

      // Entities
      for (const e of this.entities) {
        if (e.alive) e.update(inp, map, this.entities, this);
      }
      // Persist kills/collections from spawn points across zone transitions
      for (const e of this.entities) {
        if (!e.alive && e.spawnIdx !== undefined) {
          if (!this.killedSpawns[this.mapName]) this.killedSpawns[this.mapName] = new Set();
          this.killedSpawns[this.mapName].add(e.spawnIdx);
        }
      }
      this.entities = this.entities.filter(e => e.alive);

      // Projectiles
      for (const p of this.projectiles) {
        if (p.alive) p.update(map, this.entities);
      }
      this.projectiles = this.projectiles.filter(p => p.alive);

      // Zone exits
      if (this.scene === "play") this._checkExits();

      // Boss defeated → win sequence
      // Check .alive so defeat is detected the same frame the last ember lands
      if (this.mapName === "lair") {
        const rantasAlive = this.entities.some(e => e instanceof K.entities.Rantas && e.alive);
        if (!rantasAlive && !this.bossDefeated) {
          this.bossDefeated = true;
          K.audio.sfx.victory();
          K.audio.music.stop();
        }
        if (this.bossDefeated && !this.sisterTalked) {
          const sister = this.entities.find(e => e instanceof K.entities.NPC && e.dialogueId === "sister");
          if (sister && this.player._near(sister, 30)) {
            this.startDialogue("sister", "sister", this.map);
            // sisterTalked is set by _advanceDialogue when the dialogue completes
          }
        }
        // Win triggers only after sister dialogue fully finishes (scene returns to "play")
        if (this.bossDefeated && this.sisterTalked && this.scene === "play") {
          this.scene = "win";
        }
      }

      // Game over — skip if boss was just defeated on this frame (victory takes priority)
      if (this.player.hp <= 0 && !this.bossDefeated) {
        K.audio.sfx.gameOver();
        K.audio.music.stop();
        this.scene = "gameover";
      }

      this._updateCamera();
    }

    _checkExits() {
      // Seal the lair while Rantas is alive — prevents HP-reset exploit of leaving/returning
      if (this.mapName === "lair" && !this.bossDefeated) {
        if (this.entities.some(e => e instanceof K.entities.Rantas && e.alive)) return;
      }
      const px = (this.player.x + 8) / K.TILE | 0;
      const py = (this.player.y + 8) / K.TILE | 0;
      for (const ex of this.map.exits) {
        if (px === ex.tx && py === ex.ty) {
          K.audio.sfx.door();
          this.loadMap(ex.target, ex.targetTX, ex.targetTY);
          this.scene = "play";
          break;
        }
      }
    }

    _updateCamera() {
      if (!this.map) return;
      const PLAY_H = K.ROWS * K.TILE;
      this.cam.x = K.clamp((this.player.x + 8 - K.VIEW_W / 2) | 0, 0, Math.max(0, this.map.pw - K.VIEW_W));
      this.cam.y = K.clamp((this.player.y + 8 - PLAY_H / 2) | 0, 0, Math.max(0, this.map.ph - PLAY_H));
    }

    // ── Render ────────────────────────────────────────────────────────────
    render() {
      const ctx = this.ctx;
      ctx.fillStyle = "#0d0d12";
      ctx.fillRect(0, 0, K.VIEW_W, K.VIEW_H);

      if (this.scene === "title") { this._drawTitle(ctx); return; }

      this._drawMap(ctx);
      this._drawEntities(ctx);
      this._drawProjectiles(ctx);
      this.snow.render(ctx);
      this._drawHUD(ctx);

      if (this.scene === "dialogue") this._drawDialogue(ctx);
      if (this.scene === "gameover") this._drawGameOver(ctx);
      if (this.scene === "win")      this._drawWin(ctx);
    }

    _drawMap(ctx) {
      const cx = this.cam.x, cy = this.cam.y;
      const T = K.TILE;
      const startTX = (cx / T) | 0;
      const startTY = (cy / T) | 0;
      const endTX = Math.min(this.map.width,  startTX + K.COLS + 2);
      const endTY = Math.min(this.map.height, startTY + K.ROWS + 2);

      for (let ty = startTY; ty < endTY; ty++) {
        for (let tx = startTX; tx < endTX; tx++) {
          const ch = K.mapTile(this.map, tx, ty);
          const fn = K.draw.tile[ch] || K.draw.tile["?"];
          fn(ctx, tx * T - cx, ty * T - cy + K.PLAY_Y, this.tick);
        }
      }

      // Darken exit tiles to hint player
      for (const ex of this.map.exits) {
        const sx = ex.tx * T - cx, sy = ex.ty * T - cy + K.PLAY_Y;
        ctx.fillStyle = "rgba(150,210,255,0.25)";
        ctx.fillRect(sx, sy, T, T);
      }
    }

    _drawEntities(ctx) {
      // Sort by Y for painter's algorithm
      const all = [this.player, ...this.entities].filter(Boolean);
      all.sort((a, b) => (a.y + a.h) - (b.y + b.h));
      for (const e of all) {
        if (e.alive !== false) e.render(ctx, this.cam.x, this.cam.y, this.tick);
        // Boss HP bar
        if (e instanceof K.entities.Rantas && e.alive) {
          e.renderHPBar(ctx, this.cam.x, this.cam.y);
        }
      }
    }

    _drawProjectiles(ctx) {
      for (const p of this.projectiles) {
        if (p.alive) p.render(ctx, this.cam.x, this.cam.y, this.tick);
      }
    }

    _drawHUD(ctx) {
      // HUD background
      ctx.fillStyle = "#0a0a14";
      ctx.fillRect(0, 0, K.VIEW_W, K.PLAY_Y);
      ctx.fillStyle = "#18324a";
      ctx.fillRect(0, K.PLAY_Y - 2, K.VIEW_W, 2);

      // Warmth icons (fire pots)
      for (let i = 0; i < this.player.maxHp; i++) {
        K.draw.warmthIcon(ctx, 4 + i * 9, 4, i < this.player.hp);
      }

      // Zone name
      const zoneNames = { village:"WANPORU VILLAGE", forest:"CHINAR FOREST", dal:"FROZEN DAL", lair:"RANTAS LAIR" };
      drawText(ctx, zoneNames[this.mapName] || this.mapName, 4, K.PLAY_Y - 10, "#6b8aaa", 1);

      // Night counter (right side)
      const nightStr = "CHILAI KALAN  NIGHT " + this.night + "/40";
      const nw = textWidth(nightStr, 1);
      drawText(ctx, nightStr, K.VIEW_W - nw - 4, 4, "#aaaacc", 1);

      // Controls reminder (very small, bottom)
      const hint = "ARROWS:MOVE  Z:THROW EMBER  X:TALK";
      drawText(ctx, hint, 2, K.VIEW_H - 7, "#44446a", 1);
    }

    _drawDialogue(ctx) {
      const boxY = K.VIEW_H - 58;
      const boxH = 54;
      // Box
      ctx.fillStyle = "#0a0a14";
      ctx.fillRect(4, boxY, K.VIEW_W - 8, boxH);
      ctx.fillStyle = "#9fe0f0";
      ctx.fillRect(4, boxY, K.VIEW_W - 8, 1);
      ctx.fillRect(4, boxY + boxH - 1, K.VIEW_W - 8, 1);
      ctx.fillRect(4, boxY, 1, boxH);
      ctx.fillRect(K.VIEW_W - 5, boxY, 1, boxH);

      // NPC name
      const npcNames = { elder:"VILLAGE ELDER", hunter:"FOREST HUNTER", sister:"YOUR SISTER", rantas:"RANTAS" };
      const name = npcNames[this.dlgNpcId] || this.dlgNpcId?.toUpperCase() || "";
      drawText(ctx, name, 10, boxY + 5, "#ffd23f", 1);

      // Text (typed out, supports \n)
      const full = this.dlgLines[this.dlgIdx] || "";
      const shown = full.slice(0, this.dlgChar);
      const lines = shown.split("\n");
      lines.forEach((ln, i) => drawText(ctx, ln, 10, boxY + 16 + i * 10, "#f4f4f8", 1));

      // Blinking continue arrow
      if (this.dlgChar >= full.length && ((this.tick >> 3) & 1)) {
        drawText(ctx, ">", K.VIEW_W - 14, boxY + boxH - 10, "#ffd23f", 1);
      }
    }

    _drawTitle(ctx) {
      // Night sky
      ctx.fillStyle = "#0a0a1e";
      ctx.fillRect(0, 0, K.VIEW_W, K.VIEW_H);
      this.snow.render(ctx);

      // Stars
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 30; i++) {
        const sx = ((i * 73 + 17) % K.VIEW_W);
        const sy = ((i * 41 + 9) % 80);
        if ((this.tick + i * 7) % 60 < 50) ctx.fillRect(sx, sy, 1, 1);
      }

      // Silhouette mountains
      ctx.fillStyle = "#1a1a2e";
      ctx.fillRect(0, 120, K.VIEW_W, K.VIEW_H - 120);
      for (let x = 0; x < K.VIEW_W; x++) {
        const h = 30 + Math.sin(x * 0.04) * 15 + Math.sin(x * 0.1) * 8;
        ctx.fillRect(x, 120 - h | 0, 1, h);
      }

      // Title text
      const title = "CHILAI KALAN";
      const tw = textWidth(title, 2);
      drawText(ctx, title, (K.VIEW_W - tw) / 2 | 0, 30, "#9fe0f0", 2);

      const sub = "A KASHMIRI WINTER TALE";
      const sw = textWidth(sub, 1);
      drawText(ctx, sub, (K.VIEW_W - sw) / 2 | 0, 50, "#c8d8e8", 1);

      // Story blurb
      const blurb = [
        "THE RANTAS HAS TAKEN YOUR SISTER",
        "INTO THE FROZEN DAL.",
        "KEEP YOUR KANGRI LIT.",
        "SURVIVE CHILAI KALAN.",
      ];
      blurb.forEach((ln, i) => {
        const lw = textWidth(ln, 1);
        drawText(ctx, ln, (K.VIEW_W - lw) / 2 | 0, 80 + i * 11, "#a0b0c0", 1);
      });

      // Blink start prompt
      if ((this.tick >> 4) & 1) {
        const press = "PRESS ENTER TO BEGIN";
        const pw = textWidth(press, 1);
        drawText(ctx, press, (K.VIEW_W - pw) / 2 | 0, 150, "#ffd23f", 1);
      }

      // Controls
      const ctrls = ["ARROWS / WASD : MOVE", "Z : THROW EMBER", "X / ENTER : TALK"];
      ctrls.forEach((ln, i) => {
        const lw = textWidth(ln, 1);
        drawText(ctx, ln, (K.VIEW_W - lw) / 2 | 0, 170 + i * 10, "#6080a0", 1);
      });

      // Folklore credits at bottom
      const folk = "YECH  WUDER  BRAERI-MAEJ  RANTAS";
      const fw = textWidth(folk, 1);
      drawText(ctx, folk, (K.VIEW_W - fw) / 2 | 0, K.VIEW_H - 16, "#4a2270", 1);
    }

    _drawGameOver(ctx) {
      ctx.fillStyle = "rgba(10,10,20,0.75)";
      ctx.fillRect(0, 0, K.VIEW_W, K.VIEW_H);

      const msg = "YOUR WARMTH HAS FADED";
      const mw = textWidth(msg, 2);
      drawText(ctx, msg, (K.VIEW_W - mw) / 2 | 0, 80, "#c1121f", 2);

      const sub = "THE COLD OF CHILAI KALAN CLAIMED YOU";
      const sw = textWidth(sub, 1);
      drawText(ctx, sub, (K.VIEW_W - sw) / 2 | 0, 100, "#8a1a1a", 1);

      const retry = "PRESS ENTER TO TRY AGAIN";
      const rw = textWidth(retry, 1);
      if ((this.tick >> 4) & 1)
        drawText(ctx, retry, (K.VIEW_W - rw) / 2 | 0, 130, "#ffd23f", 1);
    }

    _drawWin(ctx) {
      ctx.fillStyle = "rgba(10,10,30,0.85)";
      ctx.fillRect(0, 0, K.VIEW_W, K.VIEW_H);
      this.snow.render(ctx);

      const msg = "CHILAI KALAN ENDS";
      const mw = textWidth(msg, 2);
      drawText(ctx, msg, (K.VIEW_W - mw) / 2 | 0, 40, "#ffd23f", 2);

      const lines = [
        "THE RANTAS IS DEFEATED.",
        "YOUR SISTER IS FREE.",
        "THE SACRED HEARTH EMBER",
        "IS RETURNED TO WANPORU.",
        "",
        "THE 40 NIGHTS OF CHILAI KALAN",
        "PASS AS THEY ALWAYS HAVE.",
        "BUT NOW THERE IS WARMTH.",
      ];
      lines.forEach((ln, i) => {
        const lw = textWidth(ln, 1);
        drawText(ctx, ln, (K.VIEW_W - lw) / 2 | 0, 75 + i * 11, "#c8e0f0", 1);
      });

      const retry = "PRESS ENTER TO PLAY AGAIN";
      const rw = textWidth(retry, 1);
      if ((this.tick >> 4) & 1)
        drawText(ctx, retry, (K.VIEW_W - rw) / 2 | 0, 180, "#9fe0f0", 1);
    }
  }

  // ── Boot ─────────────────────────────────────────────────────────────────
  window.addEventListener("load", () => {
    const canvas = document.getElementById("c");
    K.audio.init();
    const game = window._game = new Game(canvas);

    let last = performance.now();
    function loop(now) {
      const dt = now - last;
      last = now;
      if (dt < 100) { // skip huge dt (tab was hidden)
        game.update();
        game.render();
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  });
})();
