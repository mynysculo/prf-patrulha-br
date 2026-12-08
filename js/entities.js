/* =========================================================
   PRF • PATRULHA BR — entidades do jogo
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = global.PRF;
  var U = PRF.U;
  var TAU = U.TAU;

  /* ---------------------------------------------------------
     Tipos de suspeitos
     --------------------------------------------------------- */
  var ENEMY_TYPES = {
    assaltante: {
      name: 'Assaltante', hp: 60, speed: 116, dmg: 8, range: 330, fireRate: 1.55,
      accuracy: 0.15, radius: 14, score: 35, morale: 0.55, color: '#7f3434', trim: '#c46a6a',
      weapon: 'pistol', bullets: 1, blood: '#8f3a3a'
    },
    traficante: {
      name: 'Traficante', hp: 78, speed: 132, dmg: 7, range: 370, fireRate: 0.95,
      accuracy: 0.2, radius: 14, score: 50, morale: 0.45, color: '#5b3a80', trim: '#a480cf',
      weapon: 'smg', bullets: 1, blood: '#7a4b9e'
    },
    atirador: {
      name: 'Atirador', hp: 92, speed: 98, dmg: 16, range: 560, fireRate: 2.0,
      accuracy: 0.07, radius: 15, score: 75, morale: 0.3, color: '#3c6643', trim: '#82b189',
      weapon: 'rifle', bullets: 1, blood: '#4d7a53'
    },
    chefe: {
      name: 'Chefe do comboio', hp: 320, speed: 90, dmg: 11, range: 400, fireRate: 1.3,
      accuracy: 0.13, radius: 22, score: 240, morale: 0.04, color: '#333a44', trim: '#d9b04c',
      weapon: 'shotgun', bullets: 5, boss: true, blood: '#6a5a3a'
    }
  };

  function makeWeaponInstance(def) {
    return {
      def: def,
      mag: def.mag,
      reserve: def.reserve,
      cool: 0,
      reloading: false,
      reloadT: 0
    };
  }

  /* =========================================================
     JOGADOR
     ========================================================= */
  function Player(x, y, loadout) {
    var uniform = PRF.getUniform(loadout.uniform);
    var accessory = PRF.getAccessory(loadout.accessory);
    var primary = PRF.getWeapon(loadout.primary);

    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.r = 16;
    this.angle = 0;
    this.speed = 228 * uniform.speed;
    this.uniform = uniform;
    this.accessory = accessory;

    this.maxHp = 100;
    this.hp = 100;
    this.maxArmor = uniform.armor + accessory.armorBonus;
    this.armor = this.maxArmor;
    this.reduction = uniform.reduction;

    this.staminaMax = 100;
    this.stamina = 100;
    this.staminaDelay = 0;

    this.dashCd = 0;
    this.dashTime = 0;
    this.dashAngle = 0;
    this.invuln = 1.2;

    this.weapons = [makeWeaponInstance(primary), makeWeaponInstance(PRF.getWeapon('pistola40'))];
    if (primary.id === 'pistola40') {
      this.weapons[1] = makeWeaponInstance(PRF.getWeapon('pistola40'));
    }
    this.active = 0;

    this.recoil = 0;
    this.flash = 0;
    this.walk = 0;
    this.hitFlash = 0;
    this.damageFlash = 0;
    this.dead = false;
    this.kills = 0;
    this.shotsFired = 0;
    this.shotsHit = 0;
    this.suppress = 0;
  }

  Player.prototype.currentWeapon = function () {
    return this.weapons[this.active];
  };

  Player.prototype.switchWeapon = function (index) {
    if (index === this.active) return false;
    var w = this.weapons[index];
    if (!w) return false;
    this.weapons[this.active].reloading = false;
    this.weapons[this.active].reloadT = 0;
    this.active = index;
    this.recoil = 0;
    PRF.Audio.play('ui');
    return true;
  };

  Player.prototype.startReload = function () {
    var w = this.currentWeapon();
    if (w.reloading || w.mag >= w.def.mag || w.reserve <= 0) return false;
    w.reloading = true;
    w.reloadT = w.def.reload;
    PRF.Audio.play('reload');
    return true;
  };

  Player.prototype.finishReload = function (w) {
    var need = w.def.mag - w.mag;
    var take = Math.min(need, w.reserve);
    w.mag += take;
    w.reserve -= take;
    w.reloading = false;
    w.reloadT = 0;
  };

  Player.prototype.update = function (dt, game) {
    var input = PRF.Input;

    this.invuln = Math.max(0, this.invuln - dt);
    this.recoil = U.damp(this.recoil, 0, 9, dt);
    this.flash = Math.max(0, this.flash - dt);
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.damageFlash = Math.max(0, this.damageFlash - dt * 2.2);
    this.dashCd = Math.max(0, this.dashCd - dt);

    /* --- mira --- */
    var aimAngle = U.angleTo(this.x, this.y, game.mouseWorld.x, game.mouseWorld.y);
    this.angle = U.lerpAngle(this.angle, aimAngle, Math.min(1, dt * 22));

    /* --- troca de arma --- */
    if (input.wasPressed('KeyQ') || input.mouse.wheel !== 0) {
      this.switchWeapon(this.active === 0 ? 1 : 0);
    }
    if (input.wasPressed('Digit1')) this.switchWeapon(0);
    if (input.wasPressed('Digit2')) this.switchWeapon(1);

    /* --- recarga --- */
    if (input.wasPressed('KeyR')) this.startReload();

    var wpn = this.currentWeapon();
    wpn.cool = Math.max(0, wpn.cool - dt);
    if (wpn.reloading) {
      wpn.reloadT -= dt;
      if (wpn.reloadT <= 0) this.finishReload(wpn);
    }

    /* --- movimento --- */
    var axis = input.axis();
    var moving = axis.x !== 0 || axis.y !== 0;
    var sprinting = input.isDown('ShiftLeft') || input.isDown('ShiftRight');

    if (moving) {
      this.dashAngle = Math.atan2(axis.y, axis.x);
    }

    /* rolamento tático */
    if (input.wasPressed('Space') && this.dashCd <= 0 && this.stamina >= 22) {
      this.dashTime = 0.19;
      this.dashCd = 1.35;
      this.invuln = Math.max(this.invuln, 0.3);
      this.stamina -= 22;
      this.staminaDelay = 0.9;
      game.spawnDust(this.x, this.y, 8);
      game.shake(3);
      PRF.Audio.play('ui');
    }

    var speed = this.speed;

    if (this.dashTime > 0) {
      this.dashTime -= dt;
      speed *= 3.1;
      var dx = Math.cos(this.dashAngle);
      var dy = Math.sin(this.dashAngle);
      this.x += dx * speed * dt;
      this.y += dy * speed * dt;
      if (Math.random() < 0.6) game.spawnDust(this.x, this.y, 1);
    } else {
      if (sprinting && moving && this.stamina > 0) {
        speed *= 1.42;
        this.stamina = Math.max(0, this.stamina - 26 * dt);
        this.staminaDelay = 0.7;
      }
      this.x += axis.x * speed * dt;
      this.y += axis.y * speed * dt;
      if (moving) this.walk += dt * (sprinting ? 15 : 10);
    }

    if (this.staminaDelay > 0) {
      this.staminaDelay -= dt;
    } else {
      this.stamina = Math.min(this.staminaMax, this.stamina + 19 * dt);
    }

    game.world.collide(this);

    /* --- tiro --- */
    if (game.state === 'playing' && !this.dead) {
      var trigger = wpn.def.auto ? input.mouse.down : input.mouse.pressed;
      if (trigger && wpn.cool <= 0 && !wpn.reloading) {
        if (wpn.mag > 0) {
          game.playerShoot();
        } else {
          if (input.mouse.pressed) {
            PRF.Audio.play('empty');
            this.startReload();
          }
        }
      }
      if (wpn.mag === 0 && !wpn.reloading && input.mouse.pressed) this.startReload();
    }
  };

  Player.prototype.takeDamage = function (amount, game, fromX, fromY) {
    if (this.dead || this.invuln > 0) return false;

    amount *= 1 - this.reduction;

    if (this.armor > 0) {
      var absorbed = Math.min(this.armor, amount * 0.66);
      this.armor -= absorbed;
      amount -= absorbed;
    }

    this.hp -= amount;
    this.damageFlash = Math.min(1, this.damageFlash + 0.55);
    this.hitFlash = 0.12;
    game.shake(6);
    PRF.Audio.play('hurt');
    game.spawnBlood(this.x, this.y, fromX, fromY, 5, '#c94a4a');

    if (this.hp <= 0) {
      this.hp = 0;
      this.dead = true;
      game.onPlayerDeath();
    }
    return true;
  };

  Player.prototype.draw = function (ctx, game) {
    var night = game.night > 0.05;

    /* sombra */
    PRF.World.drawShadow(ctx, this.x + 4, this.y + 7, 22, 10, 0.34);

    if (this.invuln > 0 && Math.floor(this.invuln * 14) % 2 === 0) {
      ctx.globalAlpha = 0.7;
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(1.32, 1.32);

    /* pernas */
    var swing = Math.sin(this.walk) * 4;
    ctx.fillStyle = U.shade(this.uniform.body, 0.5);
    U.roundRect(ctx, -11, -9 + swing * 0.4, 13, 7.5, 3.5);
    ctx.fill();
    U.roundRect(ctx, -11, 1.5 - swing * 0.4, 13, 7.5, 3.5);
    ctx.fill();

    ctx.rotate(this.angle);

    /* torso */
    var body = ctx.createLinearGradient(-14, 0, 14, 0);
    body.addColorStop(0, U.shade(this.uniform.body, 0.62));
    body.addColorStop(1, this.uniform.body);
    ctx.fillStyle = body;
    U.roundRect(ctx, -14, -11.5, 26, 23, 9);
    ctx.fill();

    /* colete balístico */
    ctx.fillStyle = this.uniform.vest;
    U.roundRect(ctx, -7, -9.5, 17, 19, 5);
    ctx.fill();

    /* porta-carregadores */
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.fillRect(-4, -8, 5, 6);
    ctx.fillRect(-4, 2, 5, 6);

    /* faixa dourada nas costas */
    ctx.fillStyle = this.uniform.trim;
    ctx.fillRect(-1, -11, 2.6, 22);

    /* ombros */
    ctx.fillStyle = U.shade(this.uniform.body, 0.82);
    ctx.beginPath();
    ctx.arc(1, -10.5, 5.6, 0, TAU);
    ctx.arc(1, 10.5, 5.6, 0, TAU);
    ctx.fill();

    /* braços */
    ctx.fillStyle = U.shade(this.uniform.body, 0.92);
    U.roundRect(ctx, 4, -10.5, 12, 5.5, 2.7);
    ctx.fill();
    U.roundRect(ctx, 4, 5, 12, 5.5, 2.7);
    ctx.fill();

    /* arma */
    drawWeapon(ctx, this.currentWeapon().def, this.flash, 12, 0);

    /* capacete */
    ctx.fillStyle = U.shade(this.uniform.body, 0.7);
    ctx.beginPath();
    ctx.arc(4.5, 0, 6.6, 0, TAU);
    ctx.fill();

    /* faixa do capacete */
    ctx.strokeStyle = this.uniform.trim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(4.5, 0, 6.7, Math.PI * 0.58, Math.PI * 1.42);
    ctx.stroke();

    /* rosto à frente */
    ctx.fillStyle = '#d8a87e';
    ctx.beginPath();
    ctx.arc(8.2, 0, 3.6, -1.05, 1.05);
    ctx.fill();

    ctx.restore();

    /* lanterna no escuro */
    if (night) {
      var fx = this.x + Math.cos(this.angle) * 26;
      var fy = this.y + Math.sin(this.angle) * 26;
      var glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 30);
      glow.addColorStop(0, 'rgba(255,244,210,0.30)');
      glow.addColorStop(1, 'rgba(255,244,210,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, 30, 0, TAU);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  };

  /* =========================================================
     INIMIGO
     ========================================================= */
  function Enemy(typeId, x, y, wave, game) {
    var def = ENEMY_TYPES[typeId] || ENEMY_TYPES.assaltante;
    var diff = game.shift ? game.shift.diff : 1;

    this.typeId = typeId;
    this.def = def;
    this.x = x;
    this.y = y;
    this.r = def.radius;
    this.maxHp = def.hp * (1 + 0.075 * (wave - 1)) * diff;
    this.hp = this.maxHp;
    this.speed = def.speed * (0.95 + Math.random() * 0.1);
    this.angle = U.angleTo(x, y, game.player.x, game.player.y);
    this.state = 'active';
    this.cool = U.rand(0.6, 1.8);
    this.windup = 0;
    this.hasLos = false;
    this.losTimer = 0;
    this.strafeDir = U.chance(0.5) ? 1 : -1;
    this.strafeTimer = U.rand(1, 2.4);
    this.flash = 0;
    this.spawnT = 0.55;
    this.surrendered = false;
    this.surrenderT = 0;
    this.dead = false;
    this.removed = false;
    this.walk = U.rand(0, 6);
    this.bob = U.rand(0, TAU);
    this.aggro = 0;
    this.shots = 0;
  }

  Enemy.prototype.update = function (dt, game) {
    if (this.dead) return;

    this.flash = Math.max(0, this.flash - dt);
    this.spawnT -= dt;
    if (this.spawnT > 0) return;

    var player = game.player;
    var dist = U.dist(this.x, this.y, player.x, player.y);

    if (this.surrendered) {
      this.surrenderT += dt;
      this.angle = U.lerpAngle(this.angle, U.angleTo(this.x, this.y, player.x, player.y), Math.min(1, dt * 4));
      return;
    }

    /* linha de visão */
    this.losTimer -= dt;
    if (this.losTimer <= 0) {
      this.losTimer = 0.16 + Math.random() * 0.08;
      this.hasLos = !game.world.segmentBlocked(this.x, this.y, player.x, player.y);
    }

    this.angle = U.lerpAngle(this.angle, U.angleTo(this.x, this.y, player.x, player.y), Math.min(1, dt * 6));

    /* --- movimentação tática --- */
    var toPlayer = U.angleTo(this.x, this.y, player.x, player.y);
    var preferred = this.def.range * 0.55;
    var mx = 0;
    var my = 0;

    if (!this.hasLos || dist > preferred + 80) {
      mx = Math.cos(toPlayer);
      my = Math.sin(toPlayer);
    } else if (dist < preferred - 100) {
      mx = -Math.cos(toPlayer);
      my = -Math.sin(toPlayer);
    } else {
      this.strafeTimer -= dt;
      if (this.strafeTimer <= 0) {
        this.strafeTimer = U.rand(1.1, 2.6);
        this.strafeDir *= -1;
      }
      mx = Math.cos(toPlayer + Math.PI / 2) * this.strafeDir;
      my = Math.sin(toPlayer + Math.PI / 2) * this.strafeDir;
    }

    /* separação entre inimigos */
    for (var i = 0; i < game.enemies.length; i++) {
      var other = game.enemies[i];
      if (other === this || other.dead) continue;
      var od = U.dist(this.x, this.y, other.x, other.y);
      if (od < this.r + other.r + 12 && od > 0.01) {
        mx += ((this.x - other.x) / od) * 0.75;
        my += ((this.y - other.y) / od) * 0.75;
      }
    }

    var mag = Math.hypot(mx, my);
    if (mag > 0.001) {
      mx /= mag;
      my /= mag;
    }

    /* desvio simples de obstáculos */
    var moveSpeed = this.speed * (this.windup > 0 ? 0.45 : 1) * (this.hasLos ? 0.9 : 1.1);
    var nx = this.x + mx * moveSpeed * dt;
    var ny = this.y + my * moveSpeed * dt;

    if (game.world.blockedAt(nx, ny, this.r * 0.85)) {
      var alt = Math.atan2(my, mx) + (this.strafeDir > 0 ? 1 : -1) * 1.1;
      nx = this.x + Math.cos(alt) * moveSpeed * dt;
      ny = this.y + Math.sin(alt) * moveSpeed * dt;
      if (game.world.blockedAt(nx, ny, this.r * 0.85)) {
        nx = this.x;
        ny = this.y;
      }
    }

    this.x = nx;
    this.y = ny;
    game.world.collide(this);

    if (mx !== 0 || my !== 0) this.walk += dt * 8;

    /* --- tiro com aviso --- */
    this.cool -= dt;

    if (this.windup > 0) {
      this.windup -= dt;
      if (this.windup <= 0) {
        this.fire(game);
      }
    } else if (this.hasLos && dist < this.def.range && this.cool <= 0) {
      this.windup = this.def.boss ? 0.55 : 0.42;
    }
  };

  Enemy.prototype.fire = function (game) {
    var player = game.player;
    var count = this.def.bullets || 1;
    var base = U.angleTo(this.x, this.y, player.x, player.y);
    var accuracy = this.def.accuracy;

    for (var i = 0; i < count; i++) {
      var offset = count > 1 ? (i - (count - 1) / 2) * 0.13 : 0;
      var jitter = (Math.random() - 0.5) * 2 * accuracy;
      game.spawnEnemyBullet(this, base + offset + jitter);
    }

    this.shots++;
    this.cool = this.def.fireRate * U.rand(0.85, 1.2);
    this.windup = 0;
    PRF.Audio.play('enemyShot');
    game.spawnMuzzle(this.x + Math.cos(base) * 24, this.y + Math.sin(base) * 24, base, 0.7);
  };

  Enemy.prototype.takeDamage = function (amount, game, fromX, fromY) {
    if (this.dead) return;

    this.hp -= amount;
    this.flash = 0.12;
    this.aggro = 1;

    game.spawnBlood(this.x, this.y, fromX, fromY, 6, this.def.blood);
    game.floatingText(this.x, this.y - 24, '-' + Math.round(amount), '#ffe7a8', 12);

    if (this.surrendered) {
      game.onSurrenderedHit(this);
    }

    if (this.hp <= 0) {
      this.die(game);
    } else {
      PRF.Audio.play('hit');
    }
  };

  Enemy.prototype.die = function (game) {
    if (this.dead) return;
    this.dead = true;
    this.hp = 0;
    game.onEnemyKilled(this);
  };

  Enemy.prototype.draw = function (ctx, game) {
    var alpha = 1;
    if (this.spawnT > 0) alpha = U.clamp(1 - this.spawnT / 0.55, 0.15, 1);

    PRF.World.drawShadow(ctx, this.x + 4, this.y + 7, this.r * 1.4, this.r * 0.62, 0.32);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(this.x, this.y);
    ctx.scale(1.22, 1.22);

    var swing = Math.sin(this.walk) * 3.5;

    /* pernas */
    ctx.fillStyle = '#20242c';
    U.roundRect(ctx, -10, -8 + swing * 0.4, 12, 7, 3);
    ctx.fill();
    U.roundRect(ctx, -10, 1 - swing * 0.4, 12, 7, 3);
    ctx.fill();

    ctx.rotate(this.angle);

    if (this.surrendered) {
      /* mãos para cima */
      ctx.fillStyle = U.shade(this.def.color, 0.8);
      U.roundRect(ctx, 0, -15, 12, 5, 2.5);
      ctx.fill();
      U.roundRect(ctx, 0, 10, 12, 5, 2.5);
      ctx.fill();

      ctx.fillStyle = '#d8a87e';
      ctx.beginPath();
      ctx.arc(12, -13, 3, 0, TAU);
      ctx.arc(12, 13, 3, 0, TAU);
      ctx.fill();
    } else {
      /* braços apontando a arma */
      ctx.fillStyle = U.shade(this.def.color, 0.82);
      U.roundRect(ctx, 3, -10, 12, 5.5, 2.7);
      ctx.fill();
      U.roundRect(ctx, 3, 4.5, 12, 5.5, 2.7);
      ctx.fill();
    }

    /* torso */
    var body = ctx.createLinearGradient(-13, 0, 13, 0);
    body.addColorStop(0, U.shade(this.def.color, 0.62));
    body.addColorStop(1, this.def.color);
    ctx.fillStyle = body;
    U.roundRect(ctx, -13, -11, 24, 22, 8.5);
    ctx.fill();

    /* colete improvisado */
    ctx.fillStyle = U.shade(this.def.color, 0.5);
    U.roundRect(ctx, -6, -9, 15, 18, 4.5);
    ctx.fill();

    /* detalhe lateral */
    ctx.fillStyle = this.def.trim;
    ctx.fillRect(-2, -11, 2.2, 22);

    /* ombros */
    ctx.fillStyle = U.shade(this.def.color, 0.78);
    ctx.beginPath();
    ctx.arc(1, -10, 5.2, 0, TAU);
    ctx.arc(1, 10, 5.2, 0, TAU);
    ctx.fill();

    /* arma */
    if (!this.surrendered) {
      var weaponId = this.def.weapon === 'rifle' ? 'carabina556' : this.def.weapon === 'shotgun' ? 'espingarda12' : 'pistola40';
      drawWeapon(ctx, PRF.getWeapon(weaponId), this.flash * 0.8, 11, 0);
    }

    /* cabeça */
    ctx.fillStyle = U.shade(this.def.color, 0.42);
    ctx.beginPath();
    ctx.arc(4, 0, 6, 0, TAU);
    ctx.fill();

    /* bandana */
    ctx.fillStyle = this.def.trim;
    ctx.beginPath();
    ctx.arc(4, 0, 6.2, Math.PI * 0.55, Math.PI * 1.45);
    ctx.fill();

    /* rosto */
    ctx.fillStyle = '#d8a87e';
    ctx.beginPath();
    ctx.arc(7.4, 0, 3.2, -1, 1);
    ctx.fill();

    ctx.restore();

    /* flash de dano */
    if (this.flash > 0) {
      ctx.save();
      ctx.globalAlpha = this.flash * 4;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r + 4, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    /* barra de vida */
    if (!this.surrendered && this.hp < this.maxHp && this.spawnT <= 0) {
      var w = this.def.boss ? 64 : 36;
      var y = this.y - this.r - 16;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(this.x - w / 2, y, w, 4);
      ctx.fillStyle = this.hp / this.maxHp > 0.4 ? '#ff6b6b' : '#ffb347';
      ctx.fillRect(this.x - w / 2, y, w * (this.hp / this.maxHp), 4);
    }

    /* aviso de rendição */
    if (this.surrendered) {
      var pulse = 0.6 + Math.sin(game.time * 5) * 0.4;
      ctx.strokeStyle = 'rgba(120,220,255,' + pulse + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r + 10 + Math.sin(game.time * 5) * 2, 0, TAU);
      ctx.stroke();

      ctx.fillStyle = 'rgba(190,240,255,' + pulse + ')';
      ctx.font = '700 9px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RENDIDO', this.x, this.y - this.r - 12);
    }

    /* chefe: marca */
    if (this.def.boss && !this.dead) {
      ctx.fillStyle = 'rgba(245,196,81,0.9)';
      ctx.font = '800 8px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CHEFE', this.x, this.y - this.r - 24);
    }

    ctx.globalAlpha = 1;
  };

  /* =========================================================
     CIVIL
     ========================================================= */
  function Civilian(x, y) {
    this.x = x;
    this.y = y;
    this.r = 12;
    this.angle = U.rand(0, TAU);
    this.target = { x: x, y: y };
    this.timer = 0;
    this.speed = 62;
    this.flee = 0;
    this.dead = false;
    this.injured = false;
    this.walk = 0;
    this.shirt = U.choice(['#c9b27a', '#7fa3c9', '#b9b9b9', '#c98f8f', '#8fc9a8']);
  }

  Civilian.prototype.update = function (dt, game) {
    if (this.dead) return;

    this.timer -= dt;
    this.flee = Math.max(0, this.flee - dt);

    if (this.flee > 0) {
      var away = U.angleTo(game.player.x, game.player.y, this.x, this.y);
      this.target = { x: this.x + Math.cos(away) * 200, y: this.y + Math.sin(away) * 200 };
      this.speed = 150;
    } else {
      this.speed = 62;
      if (this.timer <= 0) {
        this.timer = U.rand(2, 5);
        this.target = {
          x: U.clamp(this.x + U.rand(-160, 160), 60, game.world.width - 60),
          y: U.clamp(this.y + U.rand(-110, 110), 60, game.world.height - 60)
        };
      }
    }

    var d = U.dist(this.x, this.y, this.target.x, this.target.y);
    if (d > 12) {
      this.angle = U.lerpAngle(this.angle, U.angleTo(this.x, this.y, this.target.x, this.target.y), Math.min(1, dt * 5));
      this.x += Math.cos(this.angle) * this.speed * dt;
      this.y += Math.sin(this.angle) * this.speed * dt;
      this.walk += dt * 9;
      game.world.collide(this);
    }
  };

  Civilian.prototype.takeDamage = function (amount, game) {
    if (this.dead || this.injured) return;
    this.injured = true;
    this.flee = 4;
    game.onCivilianHit(this);
  };

  Civilian.prototype.draw = function (ctx) {
    if (this.dead) return;
    PRF.World.drawShadow(ctx, this.x + 2, this.y + 6, 14, 7, 0.25);

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(1.12, 1.12);
    ctx.rotate(this.angle);

    var swing = Math.sin(this.walk) * 3;
    ctx.fillStyle = '#3a3f4a';
    U.roundRect(ctx, -7, -6 + swing * 0.3, 10, 5, 2.5);
    ctx.fill();
    U.roundRect(ctx, -7, 1 - swing * 0.3, 10, 5, 2.5);
    ctx.fill();

    ctx.fillStyle = this.shirt;
    U.roundRect(ctx, -10, -9, 20, 18, 7);
    ctx.fill();

    ctx.fillStyle = '#d8a87e';
    ctx.beginPath();
    ctx.arc(2, 0, 6, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#4a3524';
    ctx.beginPath();
    ctx.arc(1, 0, 6.3, Math.PI * 0.62, Math.PI * 1.38);
    ctx.fill();

    ctx.restore();

    if (this.injured) {
      ctx.fillStyle = 'rgba(255,90,90,0.9)';
      ctx.font = '700 9px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FERIDO', this.x, this.y - 20);
    }
  };

  /* =========================================================
     PROJÉTIL
     ========================================================= */
  function Bullet(x, y, angle, speed, dmg, owner, opts) {
    opts = opts || {};
    this.x = x;
    this.y = y;
    this.px = x;
    this.py = y;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.dmg = dmg;
    this.owner = owner;
    this.life = opts.life || 1.1;
    this.dead = false;
    this.color = owner === 'player' ? '#ffdf9a' : '#ff7d7d';
    this.width = opts.width || (owner === 'player' ? 2.4 : 2);
    this.hit = false;
  }

  Bullet.prototype.update = function (dt) {
    this.px = this.x;
    this.py = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    if (this.life <= 0) this.dead = true;
  };

  /* =========================================================
     PARTÍCULA
     ========================================================= */
  function Particle(x, y, opts) {
    this.x = x;
    this.y = y;
    this.vx = opts.vx || 0;
    this.vy = opts.vy || 0;
    this.life = opts.life || 0.6;
    this.maxLife = this.life;
    this.size = opts.size || 2;
    this.color = opts.color || '#fff';
    this.type = opts.type || 'spark';
    this.drag = opts.drag === undefined ? 3 : opts.drag;
    this.gravity = opts.gravity || 0;
    this.rot = opts.rot || 0;
    this.vrot = opts.vrot || 0;
    this.dead = false;
    this.grow = opts.grow || 0;
  }

  Particle.prototype.update = function (dt) {
    this.life -= dt;
    if (this.life <= 0) {
      this.dead = true;
      return;
    }
    var drag = Math.exp(-this.drag * dt);
    this.vx *= drag;
    this.vy *= drag;
    this.vy += this.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rot += this.vrot * dt;
    this.size += this.grow * dt;
  };

  Particle.prototype.draw = function (ctx) {
    var t = U.clamp(this.life / this.maxLife, 0, 1);
    ctx.globalAlpha = this.type === 'smoke' ? t * 0.45 : t;
    ctx.fillStyle = this.color;

    if (this.type === 'spark') {
      ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
    } else if (this.type === 'smoke') {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, TAU);
      ctx.fill();
    } else if (this.type === 'casing') {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rot);
      ctx.fillRect(-2, -1, 4, 2);
      ctx.restore();
    } else if (this.type === 'streak') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.size;
      ctx.beginPath();
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x - this.vx * 0.03, this.y - this.vy * 0.03);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };

  /* =========================================================
     ITEM DE COLETA
     ========================================================= */
  var PICKUP_DEFS = {
    ammo: { color: '#e0b64a', ring: 'rgba(224,182,74,0.35)', label: 'MUNIÇÃO' },
    health: { color: '#4ad07a', ring: 'rgba(74,208,122,0.35)', label: 'KIT MÉDICO' },
    armor: { color: '#5aa8ff', ring: 'rgba(90,168,255,0.35)', label: 'COLETE' },
    credits: { color: '#f5c451', ring: 'rgba(245,196,81,0.35)', label: 'VALORES' }
  };

  function Pickup(x, y, type, value) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.value = value || 0;
    this.life = 30;
    this.bob = U.rand(0, TAU);
    this.dead = false;
    this.def = PICKUP_DEFS[type] || PICKUP_DEFS.ammo;
  }

  Pickup.prototype.update = function (dt, game) {
    this.life -= dt;
    this.bob += dt * 3;
    if (this.life <= 0) {
      this.dead = true;
      return;
    }

    var p = game.player;
    var d = U.dist(this.x, this.y, p.x, p.y);
    if (d < 110) {
      var a = U.angleTo(this.x, this.y, p.x, p.y);
      var pull = (1 - d / 110) * 260;
      this.x += Math.cos(a) * pull * dt;
      this.y += Math.sin(a) * pull * dt;
    }

    if (d < 26 && !p.dead) {
      this.dead = true;
      game.collectPickup(this);
    }
  };

  Pickup.prototype.draw = function (ctx) {
    var y = this.y + Math.sin(this.bob) * 2.5;
    var blink = this.life < 6 ? (Math.floor(this.life * 6) % 2 === 0 ? 0.35 : 1) : 1;

    ctx.globalAlpha = blink;

    var glow = ctx.createRadialGradient(this.x, y, 0, this.x, y, 26);
    glow.addColorStop(0, this.def.ring);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, y, 26, 0, TAU);
    ctx.fill();

    ctx.fillStyle = '#0d1a2b';
    U.roundRect(ctx, this.x - 9, y - 8, 18, 16, 3);
    ctx.fill();

    ctx.strokeStyle = this.def.color;
    ctx.lineWidth = 1.6;
    U.roundRect(ctx, this.x - 9, y - 8, 18, 16, 3);
    ctx.stroke();

    ctx.fillStyle = this.def.color;
    if (this.type === 'health') {
      ctx.fillRect(this.x - 1.6, y - 5, 3.2, 10);
      ctx.fillRect(this.x - 5, y - 1.6, 10, 3.2);
    } else if (this.type === 'ammo') {
      ctx.fillRect(this.x - 4, y - 4, 2.5, 8);
      ctx.fillRect(this.x - 0.5, y - 4, 2.5, 8);
      ctx.fillRect(this.x + 3, y - 4, 2.5, 8);
    } else if (this.type === 'armor') {
      ctx.beginPath();
      ctx.moveTo(this.x, y - 5.5);
      ctx.lineTo(this.x + 4.5, y - 3);
      ctx.lineTo(this.x + 4.5, y + 1);
      ctx.lineTo(this.x, y + 5.5);
      ctx.lineTo(this.x - 4.5, y + 1);
      ctx.lineTo(this.x - 4.5, y - 3);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.font = '800 11px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$', this.x, y + 0.5);
      ctx.textBaseline = 'alphabetic';
    }

    ctx.globalAlpha = 1;
  };

  /* =========================================================
     DESENHO DE ARMA (coordenadas locais, apontando para +x)
     ========================================================= */
  function drawWeapon(ctx, def, flash, ox, oy) {
    ctx.save();
    ctx.translate(ox, oy);

    var bodyColor = def.body;
    var accent = def.accent;

    if (def.id === 'pistola40' || def.id === 'revolver38') {
      ctx.fillStyle = '#1b1f26';
      U.roundRect(ctx, 0, -2.5, 8, 5, 1.5);
      ctx.fill();
      ctx.fillStyle = bodyColor;
      U.roundRect(ctx, 6, -2.2, 15, 4.4, 1.5);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(17, -1.4, 4, 2.8);
      if (def.id === 'revolver38') {
        ctx.fillStyle = '#565c66';
        ctx.beginPath();
        ctx.arc(10, 0, 3.4, 0, TAU);
        ctx.fill();
      }
    } else if (def.id === 'espingarda12') {
      ctx.fillStyle = '#2a1e17';
      U.roundRect(ctx, -2, -3.5, 12, 7, 2);
      ctx.fill();
      ctx.fillStyle = bodyColor;
      U.roundRect(ctx, 8, -3, 34, 6, 2);
      ctx.fill();
      ctx.fillStyle = accent;
      U.roundRect(ctx, 14, -4.5, 8, 9, 2);
      ctx.fill();
      ctx.fillStyle = '#1b1f26';
      ctx.fillRect(40, -1.6, 6, 3.2);
    } else {
      /* carabina / fuzil */
      ctx.fillStyle = '#20262e';
      U.roundRect(ctx, -4, -3.2, 14, 6.4, 2);
      ctx.fill();
      ctx.fillStyle = bodyColor;
      U.roundRect(ctx, 8, -2.8, 34, 5.6, 1.5);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillRect(20, -2, 10, 4);
      ctx.fillStyle = '#161a20';
      U.roundRect(ctx, 14, 2, 6, 7, 1.5);
      ctx.fill();
      ctx.fillStyle = '#1b1f26';
      ctx.fillRect(40, -1.4, 8, 2.8);
    }

    if (flash > 0) {
      var tip = def.id === 'pistola40' || def.id === 'revolver38' ? 22 : def.id === 'espingarda12' ? 46 : 48;
      var a = flash * 2.2;
      var g = ctx.createRadialGradient(tip, 0, 0, tip, 0, 30);
      g.addColorStop(0, 'rgba(255,240,190,' + Math.min(1, a) + ')');
      g.addColorStop(0.4, 'rgba(255,190,90,' + Math.min(0.8, a * 0.7) + ')');
      g.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(tip, 0, 30, 0, TAU);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,245,210,' + Math.min(1, a) + ')';
      ctx.beginPath();
      ctx.moveTo(tip, -5);
      ctx.lineTo(tip + 16, 0);
      ctx.lineTo(tip, 5);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  PRF.Player = Player;
  PRF.Enemy = Enemy;
  PRF.Civilian = Civilian;
  PRF.Bullet = Bullet;
  PRF.Particle = Particle;
  PRF.Pickup = Pickup;
  PRF.ENEMY_TYPES = ENEMY_TYPES;
  PRF.drawWeapon = drawWeapon;
})(window);
