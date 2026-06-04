// entity.js — all game entity classes
(function () {
  const K = window.K;
  const T = K.TILE;

  // ── Base Entity ───────────────────────────────────────────────────────────
  class Entity {
    constructor(wx, wy) {
      this.x = wx; this.y = wy;
      this.vx = 0; this.vy = 0;
      this.w = 12; this.h = 12; // collision box size
      this.bx = 2; this.by = 4; // collision box offset from sprite top-left
      this.alive = true;
      this.hp = 1; this.maxHp = 1;
    }
    get box() { return { x:this.x+this.bx, y:this.y+this.by, w:this.w, h:this.h }; }
    overlaps(other) {
      const a = this.box, b = other.box;
      return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
    }
    moveX(map, dx) {
      this.x += dx;
      if (K.isSolid(map, this.x+this.bx, this.y+this.by, this.w, this.h)) {
        this.x -= dx; this.vx = 0;
      }
    }
    moveY(map, dy) {
      this.y += dy;
      if (K.isSolid(map, this.x+this.bx, this.y+this.by, this.w, this.h)) {
        this.y -= dy; this.vy = 0;
      }
    }
  }

  // ── Player ────────────────────────────────────────────────────────────────
  class Player extends Entity {
    constructor(wx, wy) {
      super(wx, wy);
      this.hp = 10; this.maxHp = 10;
      this.facing = "s";
      this.walkFrame = 0; this.walkTimer = 0;
      this.attackCD = 0;
      this.hurtTimer = 0;
      this.stepTimer = 0;
      this.interactCD = 0;
      this.drainTimer = 0;
    }
    update(input, map, entities, game) {
      if (this.hurtTimer > 0)  this.hurtTimer--;
      if (this.attackCD > 0)   this.attackCD--;
      if (this.interactCD > 0) this.interactCD--;

      // Movement
      let dx = 0, dy = 0;
      if (input.left)  { dx = -1.5; this.facing = "w"; }
      if (input.right) { dx =  1.5; this.facing = "e"; }
      if (input.up)    { dy = -1.5; this.facing = "n"; }
      if (input.down)  { dy =  1.5; this.facing = "s"; }
      if (dx && dy) { dx *= 0.707; dy *= 0.707; }

      // Ice tile momentum
      const tx = ((this.x + 8) / T) | 0;
      const ty = ((this.y + 12) / T) | 0;
      const tile = K.mapTile(map, tx, ty);
      if (K.ICY_TILES.has(tile)) {
        this.vx = this.vx * 0.9 + dx * 0.1;
        this.vy = this.vy * 0.9 + dy * 0.1;
      } else {
        this.vx = dx; this.vy = dy;
      }

      const moving = Math.abs(this.vx) > 0.1 || Math.abs(this.vy) > 0.1;
      if (moving) {
        this.moveX(map, this.vx);
        this.moveY(map, this.vy);
        this.stepTimer++;
        if (this.stepTimer >= 22) { this.stepTimer = 0; K.audio.sfx.step(); }
        this.walkTimer++;
        if (this.walkTimer >= 15) { this.walkTimer = 0; this.walkFrame ^= 1; }
      } else {
        this.walkFrame = 0;
      }

      // Cold-tile warmth drain
      if (K.COLD_TILES.has(tile)) {
        this.drainTimer++;
        if (this.drainTimer >= 90) {
          this.drainTimer = 0;
          this.hp = Math.max(0, this.hp - 1);
          if (this.hp <= 3) K.audio.sfx.warmLow();
        }
      } else {
        this.drainTimer = Math.max(0, this.drainTimer - 2);
      }

      // Attack: throw ember
      if (input.attack && this.attackCD === 0) {
        this.attackCD = 30;
        K.audio.sfx.ember();
        const dirs = { n:[0,-3], s:[0,3], e:[3,0], w:[-3,0] };
        const [evx, evy] = dirs[this.facing];
        game.projectiles.push(new Ember(this.x + 4, this.y + 4, evx, evy));
      }

      // Interact with adjacent NPCs
      if (input.interact && this.interactCD === 0) {
        const reach = 24;
        for (const e of entities) {
          if (e instanceof NPC && e.alive && this._near(e, reach)) {
            this.interactCD = 20;
            game.startDialogue(e.dialogueId, e.dialogueKey, map);
            break;
          }
        }
      }

      // Clamp to map
      this.x = K.clamp(this.x, 0, map.pw - 16);
      this.y = K.clamp(this.y, 0, map.ph - 16);
    }
    _near(other, extra) {
      const a = { x:this.x+this.bx-extra, y:this.y+this.by-extra, w:this.w+extra*2, h:this.h+extra*2 };
      const b = other.box;
      return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
    }
    hurt(dmg) {
      if (this.hurtTimer > 0) return;
      this.hp = Math.max(0, this.hp - dmg);
      this.hurtTimer = 50;
      K.audio.sfx.hurt();
    }
    render(ctx, cx, cy, tick) {
      if (this.hurtTimer > 0 && ((this.hurtTimer >> 2) & 1)) return;
      K.draw.player(ctx, this.x - cx, this.y - cy + K.PLAY_Y, this.facing, this.walkFrame);
    }
  }

  // ── NPC ───────────────────────────────────────────────────────────────────
  class NPC extends Entity {
    constructor(wx, wy, drawFn, dialogueId, dialogueKey) {
      super(wx, wy);
      this.hp = 99; this.maxHp = 99;
      this.drawFn = drawFn;
      this.dialogueId = dialogueId;
      this.dialogueKey = dialogueKey;
    }
    update() {}
    render(ctx, cx, cy, tick) {
      K.draw[this.drawFn](ctx, this.x - cx, this.y - cy + K.PLAY_Y);
    }
  }

  // ── Base Enemy ────────────────────────────────────────────────────────────
  class Enemy extends Entity {
    constructor(wx, wy, hp) {
      super(wx, wy);
      this.hp = hp; this.maxHp = hp;
      this.hurtTimer = 0;
      this.animFrame = 0; this.animTimer = 0;
      this.aggroRange = 80;
    }
    _aggro(player) {
      const dx = player.x - this.x, dy = player.y - this.y;
      return dx*dx + dy*dy < this.aggroRange * this.aggroRange;
    }
    _toward(map, px, py, spd) {
      const dx = px - this.x, dy = py - this.y;
      const d = Math.sqrt(dx*dx + dy*dy) || 1;
      this.moveX(map, (dx/d)*spd);
      this.moveY(map, (dy/d)*spd);
    }
    _anim(rate) {
      if (++this.animTimer >= rate) { this.animTimer = 0; this.animFrame ^= 1; }
    }
    hurt(dmg) {
      if (this.hurtTimer > 0) return false;
      this.hp -= dmg;
      this.hurtTimer = 18;
      K.audio.sfx.hit();
      if (this.hp <= 0) this.alive = false;
      return true;
    }
  }

  // ── Yech (cap-stealing imp, fast zigzag) ──────────────────────────────────
  class Yech extends Enemy {
    constructor(wx, wy) {
      super(wx, wy, 3);
      this.dashTimer = 0;
      this.dx = 0; this.dy = 0;
    }
    update(input, map, entities, game) {
      if (this.hurtTimer > 0) this.hurtTimer--;
      this._anim(12);
      const p = game.player;
      if (!this._aggro(p)) return;
      this.dashTimer--;
      if (this.dashTimer <= 0) {
        this.dashTimer = 35 + (Math.random() * 30 | 0);
        const a = Math.atan2(p.y - this.y, p.x - this.x) + (Math.random() - 0.5) * 1.4;
        this.dx = Math.cos(a); this.dy = Math.sin(a);
      }
      this.moveX(map, this.dx * 1.3);
      this.moveY(map, this.dy * 1.3);
      if (this.overlaps(p)) p.hurt(1);
    }
    render(ctx, cx, cy, tick) {
      if (this.hurtTimer > 0 && ((this.hurtTimer >> 1) & 1)) return;
      K.draw.yech(ctx, this.x - cx, this.y - cy + K.PLAY_Y, this.animFrame);
    }
  }

  // ── Wuder (wind-wraith, phases through walls) ─────────────────────────────
  class Wuder extends Enemy {
    constructor(wx, wy) {
      super(wx, wy, 2);
      this.phase = Math.random() * Math.PI * 2;
      this.tick = 0;
    }
    moveX(map, dx) { this.x += dx; } // ignores solid tiles
    moveY(map, dy) { this.y += dy; }
    update(input, map, entities, game) {
      if (this.hurtTimer > 0) this.hurtTimer--;
      this._anim(18);
      this.tick++;
      const p = game.player;
      if (!this._aggro(p)) return;
      const dx = p.x - this.x, dy = p.y - this.y;
      const d = Math.sqrt(dx*dx + dy*dy) || 1;
      const perp = [-dy/d, dx/d];
      const sway = Math.sin(this.tick * 0.06 + this.phase) * 0.6;
      this.x = K.clamp(this.x + dx/d * 0.75 + perp[0] * sway, 0, map.pw - 16);
      this.y = K.clamp(this.y + dy/d * 0.75 + perp[1] * sway, 0, map.ph - 16);
      if (this.overlaps(p)) p.hurt(1);
    }
    render(ctx, cx, cy, tick) {
      if (this.hurtTimer > 0 && ((this.hurtTimer >> 1) & 1)) return;
      K.draw.wuder(ctx, this.x - cx, this.y - cy + K.PLAY_Y, this.animFrame, tick);
    }
  }

  // ── Braeri-maej (cat-witch mini-boss, teleports) ──────────────────────────
  class BraeriMaej extends Enemy {
    constructor(wx, wy) {
      super(wx, wy, 8);
      this.aggroRange = 200;
      this.teleTimer = 100;
    }
    update(input, map, entities, game) {
      if (this.hurtTimer > 0) this.hurtTimer--;
      this._anim(14);
      const p = game.player;
      this._toward(map, p.x, p.y, 1.0);
      this.teleTimer--;
      if (this.teleTimer <= 0) {
        this.teleTimer = 100 + (Math.random() * 80 | 0);
        const angle = Math.random() * Math.PI * 2;
        const dist = (3 + Math.random() * 3) * T;
        const nx = K.clamp(p.x + Math.cos(angle) * dist, 16, map.pw - 32);
        const ny = K.clamp(p.y + Math.sin(angle) * dist, 16, map.ph - 32);
        if (!K.isSolid(map, nx + 2, ny + 4, 12, 12)) { this.x = nx; this.y = ny; }
      }
      if (this.overlaps(p)) p.hurt(2);
    }
    render(ctx, cx, cy, tick) {
      if (this.hurtTimer > 0 && ((this.hurtTimer >> 1) & 1)) return;
      K.draw.braeri(ctx, this.x - cx, this.y - cy + K.PLAY_Y, this.animFrame);
    }
  }

  // ── Rantas (final boss, 24×24, two phases) ────────────────────────────────
  class Rantas extends Enemy {
    constructor(wx, wy) {
      super(wx, wy, 14); // reduced from 20
      this.w = 20; this.h = 20; this.bx = 2; this.by = 2;
      this.aggroRange = 9999;
      this.phase = 1;
      // Charge state machine: idle → windingUp → charging → idle
      this.chargeTimer = 100;
      this.windingUp = false; this.windupTimer = 0;
      this.charging = false;  this.chargeDur = 0;
      this.cDir = [0, 0];
      this.summonTimer = 240;
      this.tick = 0;
      this.phaseDropped = false; // coal drop on phase transition
    }
    update(input, map, entities, game) {
      if (this.hurtTimer > 0) this.hurtTimer--;
      this._anim(10);
      this.tick++;
      const p = game.player;

      // Phase transition at half health
      if (this.phase === 1 && this.hp <= this.maxHp / 2) {
        this.phase = 2;
        K.audio.sfx.bossRoar();
        // Reward the player: drop coal where the boss is standing
        if (!this.phaseDropped) {
          this.phaseDropped = true;
          entities.push(new CoalItem(this.x + 20, this.y + 8));
        }
      }

      const spd = this.phase === 1 ? 0.65 : 1.0;

      if (this.windingUp) {
        // Frozen in place, flashing — charge is coming
        this.windupTimer--;
        if (this.windupTimer <= 0) {
          const dx = p.x - this.x, dy = p.y - this.y;
          const d = Math.sqrt(dx*dx + dy*dy) || 1;
          this.cDir = [dx/d, dy/d];
          this.windingUp = false;
          this.charging = true;
          this.chargeDur = 24;
        }
      } else if (this.charging) {
        this.moveX(map, this.cDir[0] * 3.5); // reduced from 4.5
        this.moveY(map, this.cDir[1] * 3.5);
        if (--this.chargeDur <= 0) this.charging = false;
      } else {
        this._toward(map, p.x, p.y, spd);
        this.chargeTimer--;
        if (this.chargeTimer <= 0) {
          // Enter windup — boss stops and flashes red before charging
          this.chargeTimer = this.phase === 1 ? 150 : 100;
          this.windingUp = true;
          this.windupTimer = this.phase === 1 ? 45 : 30; // longer warning in p1
          K.audio.sfx.bossRoar();
        }
      }

      // Phase 2: summon one Yech at a time (down from two)
      if (this.phase === 2) {
        this.summonTimer--;
        if (this.summonTimer <= 0) {
          this.summonTimer = 250;
          const a = Math.random() * Math.PI * 2;
          const ex = K.clamp(this.x + Math.cos(a) * 56, 16, map.pw - 32);
          const ey = K.clamp(this.y + Math.sin(a) * 56, 16, map.ph - 32);
          entities.push(new Yech(ex, ey));
        }
        // Cold aura — only within 36px
        if (this.tick % 60 === 0) {
          const dx = p.x - this.x, dy = p.y - this.y;
          if (dx*dx + dy*dy < 36*36) p.hurt(1);
        }
      }

      if (this.overlaps(p)) p.hurt(2); // reduced from 3
    }
    render(ctx, cx, cy, tick) {
      // Windup telegraph: boss flashes bright red, frozen in place
      if (this.windingUp) {
        if (!((tick >> 2) & 1)) {
          ctx.save();
          ctx.globalAlpha = 0.5;
          ctx.fillStyle = "#ff2020";
          ctx.fillRect(this.x - cx - 20, this.y - cy + K.PLAY_Y - 20, 64, 64);
          ctx.restore();
        }
        K.draw.rantas(ctx, this.x - cx - 4, this.y - cy + K.PLAY_Y - 4, this.animFrame, tick);
        return;
      }
      if (this.hurtTimer > 0 && ((this.hurtTimer >> 1) & 1)) return;
      // Phase 2: visual cold-aura halo (damage logic is in update)
      if (this.phase === 2) {
        ctx.save();
        ctx.globalAlpha = 0.14 + Math.sin(tick * 0.1) * 0.06;
        ctx.fillStyle = "#9fe0f0";
        ctx.fillRect(this.x - cx - 20, this.y - cy + K.PLAY_Y - 20, 60, 60);
        ctx.restore();
      }
      K.draw.rantas(ctx, this.x - cx - 4, this.y - cy + K.PLAY_Y - 4, this.animFrame, tick);
    }
    renderHPBar(ctx, cx, cy) {
      const bw = 80, bh = 6;
      const sx = (this.x - cx + 12 - bw/2) | 0;
      const sy = (this.y - cy + K.PLAY_Y - 14) | 0;
      ctx.fillStyle = "#0d0d12";
      ctx.fillRect(sx - 1, sy - 1, bw + 2, bh + 2);
      ctx.fillStyle = this.windingUp ? "#ff2020" : "#c1121f";
      ctx.fillRect(sx, sy, (bw * this.hp / this.maxHp) | 0, bh);
    }
  }

  // ── Ember (player projectile) ─────────────────────────────────────────────
  class Ember {
    constructor(wx, wy, vx, vy) {
      this.x = wx; this.y = wy;
      this.vx = vx; this.vy = vy;
      this.w = 8; this.h = 8;
      this.alive = true; this.life = 55;
    }
    get box() { return { x:this.x, y:this.y, w:this.w, h:this.h }; }
    overlaps(e) {
      const a = this.box, b = e.box;
      return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
    }
    update(map, entities) {
      this.x += this.vx; this.y += this.vy;
      if (--this.life <= 0 || K.isSolid(map, this.x, this.y, this.w, this.h)) {
        this.alive = false; return;
      }
      for (const e of entities) {
        if (e instanceof Enemy && e.alive && this.overlaps(e)) {
          e.hurt(1); this.alive = false; return;
        }
      }
    }
    render(ctx, cx, cy, tick) {
      K.draw.ember(ctx, this.x - cx, this.y - cy + K.PLAY_Y, tick);
    }
  }

  // ── Coal pickup ───────────────────────────────────────────────────────────
  class CoalItem {
    constructor(wx, wy) {
      this.x = wx; this.y = wy;
      this.bx = 2; this.by = 2; this.w = 12; this.h = 12;
      this.alive = true;
    }
    get box() { return { x:this.x+this.bx, y:this.y+this.by, w:this.w, h:this.h }; }
    overlaps(e) {
      const a = this.box, b = e.box;
      return a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
    }
    update(inp, map, entities, game) {
      const player = game.player;
      if (this.overlaps(player)) {
        player.hp = Math.min(player.maxHp, player.hp + 2);
        this.alive = false;
        K.audio.sfx.coal();
      }
    }
    render(ctx, cx, cy, tick) {
      K.draw.coal(ctx, this.x - cx, this.y - cy + K.PLAY_Y, tick);
    }
  }

  // ── Entity factory ────────────────────────────────────────────────────────
  K.spawnEntity = function (sp, mapData) {
    const wx = sp.tx * T, wy = sp.ty * T;
    switch (sp.type) {
      case "npc":
        if (sp.id === "elder")  return new NPC(wx, wy, "elder",  sp.id, sp.id);
        if (sp.id === "hunter") return new NPC(wx, wy, "hunter", sp.id, sp.id);
        if (sp.id === "sister") return new NPC(wx, wy, "sister", sp.id, sp.id);
        break;
      case "enemy":
        if (sp.id === "yech")   return new Yech(wx, wy);
        if (sp.id === "wuder")  return new Wuder(wx, wy);
        if (sp.id === "braeri") return new BraeriMaej(wx, wy);
        if (sp.id === "rantas") return new Rantas(wx, wy);
        break;
      case "item":
        if (sp.id === "coal")   return new CoalItem(wx, wy);
        break;
    }
    return null;
  };

  K.entities = { Player, NPC, Enemy, Yech, Wuder, BraeriMaej, Rantas, Ember, CoalItem };
})();
