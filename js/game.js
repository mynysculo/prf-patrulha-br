/* =========================================================
   PRF • PATRULHA BR — motor do jogo
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = global.PRF;
  var U = PRF.U;
  var TAU = U.TAU;

  var SPAWN_MIN = 640;
  var SPAWN_MAX = 1500;

  function Game(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });

    this.dpr = 1;
    this.w = 0;
    this.h = 0;
    this.scale = 1;

    this.state = 'menu';
    this.time = 0;
    this.lastFrame = 0;

    this.world = PRF.World.create();

    this.player = null;
    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    this.pickups = [];
    this.civilians = [];
    this.texts = [];
    this.bodies = [];
    this.flashes = [];

    this.camera = { x: 1200, y: 900, shake: 0, shakeX: 0, shakeY: 0 };
    this.mouseWorld = { x: 0, y: 0 };

    this.shift = null;
    this.loadout = null;
    this.night = 0;
    this.rain = false;

    this.wave = 0;
    this.waveActive = false;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.intermission = 0;
    this.intermissionMax = 0;

    this.shiftCredits = 0;
    this.stats = null;
    this.deathT = 0;
    this.ended = false;

    this.hold = null;
    this.shoutCd = 0;
    this.interaction = null;

    this.radarTimer = 0;
    this.radarCanvas = document.getElementById('radar');

    this.lightCanvas = document.createElement('canvas');
    this.lightCtx = this.lightCanvas.getContext('2d');
    this.vignette = document.createElement('canvas');
    this.damageLayer = document.createElement('canvas');
    this.menuShade = document.createElement('canvas');

    this.rainDrops = [];
    this.lightning = 0;
    this.lightningTimer = 9;

    this.menuCivilians = [];
    this.hitMarker = 0;

    this.resize();
    this.buildMenuScene();
  }

  /* =========================================================
     INFRAESTRUTURA
     ========================================================= */
  Game.prototype.resize = function () {
    this.dpr = Math.min(global.devicePixelRatio || 1, 2);
    this.w = Math.max(1, this.canvas.clientWidth || global.innerWidth);
    this.h = Math.max(1, this.canvas.clientHeight || global.innerHeight);

    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);

    this.scale = U.clamp(Math.min(this.w / 1200, this.h / 750), 0.55, 1.9);

    this.lightCanvas.width = Math.max(1, Math.round(this.w / 3));
    this.lightCanvas.height = Math.max(1, Math.round(this.h / 3));

    this.buildOverlays();

    this.buildRain();
  };

  /* vinheta, camada de dano e sombra do menu ficam em cache (custo por frame menor) */
  Game.prototype.buildOverlays = function () {
    var w = Math.max(1, Math.round(this.w));
    var h = Math.max(1, Math.round(this.h));
    var g;

    this.vignette.width = w;
    this.vignette.height = h;
    g = this.vignette.getContext('2d');
    var vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.42)');
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);

    this.damageLayer.width = w;
    this.damageLayer.height = h;
    g = this.damageLayer.getContext('2d');
    var dg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.26, w / 2, h / 2, Math.max(w, h) * 0.7);
    dg.addColorStop(0, 'rgba(150,0,10,0)');
    dg.addColorStop(1, 'rgba(180,12,24,0.85)');
    g.fillStyle = dg;
    g.fillRect(0, 0, w, h);

    this.menuShade.width = w;
    this.menuShade.height = h;
    g = this.menuShade.getContext('2d');
    var mg = g.createLinearGradient(0, 0, 0, h);
    mg.addColorStop(0, 'rgba(4,9,17,0.14)');
    mg.addColorStop(1, 'rgba(4,9,17,0.56)');
    g.fillStyle = mg;
    g.fillRect(0, 0, w, h);
  };

  Game.prototype.screenToWorld = function (sx, sy) {
    var cam = this.camera;
    return {
      x: cam.x + (sx - this.w / 2) / this.scale,
      y: cam.y + (sy - this.h / 2) / this.scale
    };
  };

  Game.prototype.worldToScreen = function (wx, wy) {
    var cam = this.camera;
    return {
      x: (wx - cam.x) * this.scale + this.w / 2 + cam.shakeX,
      y: (wy - cam.y) * this.scale + this.h / 2 + cam.shakeY
    };
  };

  Game.prototype.buildRain = function () {
    this.rainDrops = [];
    var count = Math.round((this.w * this.h) / 9000);
    count = U.clamp(count, 90, 320);
    for (var i = 0; i < count; i++) {
      this.rainDrops.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        len: 8 + Math.random() * 16,
        speed: 900 + Math.random() * 700,
        alpha: 0.1 + Math.random() * 0.28
      });
    }
  };

  Game.prototype.shake = function (amount) {
    this.camera.shake = Math.min(26, this.camera.shake + amount);
  };

  /* =========================================================
     CENA DE MENU
     ========================================================= */
  Game.prototype.buildMenuScene = function () {
    this.menuCivilians = [
      new PRF.Civilian(980, 1130),
      new PRF.Civilian(1180, 1310)
    ];
  };

  Game.prototype.updateMenu = function (dt) {
    this.time += dt;
    this.night = U.damp(this.night, 0.2, 1.5, dt);

    var t = this.time;
    this.camera.x = 780 + Math.sin(t * 0.055) * 260;
    this.camera.y = 1040 + Math.sin(t * 0.09) * 40;

    for (var i = 0; i < this.menuCivilians.length; i++) {
      var c = this.menuCivilians[i];
      c.timer -= dt;
      if (c.timer <= 0) {
        c.timer = U.rand(3, 6);
        c.target = {
          x: U.clamp(c.x + U.rand(-260, 260), 100, this.world.width - 100),
          y: U.clamp(c.y + U.rand(-120, 120), 1230, this.world.height - 80)
        };
      }
      var d = U.dist(c.x, c.y, c.target.x, c.target.y);
      if (d > 14) {
        c.angle = U.lerpAngle(c.angle, U.angleTo(c.x, c.y, c.target.x, c.target.y), Math.min(1, dt * 3));
        c.x += Math.cos(c.angle) * 48 * dt;
        c.y += Math.sin(c.angle) * 48 * dt;
        c.walk += dt * 7;
      }
    }

    this.updateRain(dt);
  };

  /* =========================================================
     TURNO
     ========================================================= */
  Game.prototype.startShift = function (shiftId, loadout) {
    this.shift = PRF.getShift(shiftId);
    this.loadout = loadout || { uniform: 'operacional', accessory: 'nenhum', primary: 'pistola40' };

    this.world.viatura.cooldown = 0;
    this.player = new PRF.Player(700, 1195, this.loadout);

    this.enemies = [];
    this.bullets = [];
    this.particles = [];
    this.pickups = [];
    this.civilians = [];
    this.texts = [];
    this.bodies = [];
    this.flashes = [];

    this.wave = 0;
    this.waveActive = false;
    this.spawnQueue = [];
    this.spawnTimer = 0;
    this.intermission = 0;
    this.intermissionMax = 0;
    this.shiftCredits = 0;
    this.ended = false;
    this.deathT = 0;
    this.hold = null;
    this.shoutCd = 0;
    this.interaction = null;

    this.stats = {
      kills: 0,
      arrests: 0,
      shots: 0,
      hits: 0,
      waves: 0,
      damage: 0,
      civils: 0,
      penalties: 0,
      supplies: 0
    };

    this.night = this.shift.dark;
    this.rain = !!this.shift.rain;
    this.lightningTimer = U.rand(6, 12);
    this.lightning = 0;

    this.camera.x = this.player.x;
    this.camera.y = this.player.y;
    this.camera.shake = 0;

    this.state = 'playing';

    this.spawnCivilians();
    this.startWave(1);

    if (PRF.UI) {
      PRF.UI.onShiftStart(this);
    }
  };

  Game.prototype.spawnCivilians = function () {
    var count = 2 + (this.shift.id === 'diurno' ? 1 : 0);
    for (var i = 0; i < count; i++) {
      var spot = this.world.spawnPoints[U.randInt(0, this.world.spawnPoints.length - 1)];
      var c = new PRF.Civilian(spot.x + U.rand(-60, 60), spot.y + U.rand(-40, 40));
      c.flee = 0;
      this.civilians.push(c);
    }
  };

  Game.prototype.buildWave = function (n) {
    var list = [];
    var count = Math.min(16, 3 + n * 2);
    var unlocked = ['assaltante'];
    if (n >= 2) unlocked.push('traficante');
    if (n >= 3) unlocked.push('atirador');

    var isBossWave = n % 4 === 0 || n === this.shift.waves;
    if (isBossWave) count = Math.max(4, count - 2);

    for (var i = 0; i < count; i++) list.push(U.choice(unlocked));
    if (isBossWave) list.push('chefe');

    return U.shuffle(list);
  };

  Game.prototype.startWave = function (n) {
    this.wave = n;
    this.waveActive = true;
    this.spawnQueue = this.buildWave(n);
    this.spawnTimer = 0.65;
    this.intermission = 0;

    PRF.Audio.play('wave');
    if (PRF.UI) {
      PRF.UI.toast('Onda ' + n + ' de ' + this.shift.waves + ' — ' + this.spawnQueue.length + ' suspeitos na rodovia', 'gold');
      PRF.UI.setObjective('Neutralize a ocorrência na BR-101');
    }
  };

  Game.prototype.aliveEnemies = function () {
    var n = 0;
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      /* rendidos não contam como ameaça ativa: a onda limpa e eles são conduzidos */
      if (!e.dead && !e.surrendered) n++;
    }
    return n;
  };

  Game.prototype.onWaveCleared = function () {
    this.waveActive = false;
    this.stats.waves = this.wave;

    /* suspeitos rendidos são conduzidos à delegacia ao fim da onda */
    var escorted = 0;
    var escortPay = 0;
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (!e.dead && e.surrendered) {
        e.dead = true;
        escorted++;
        escortPay += Math.round(e.def.score * 0.8 * this.shift.pay);
        this.stats.arrests++;
      }
    }
    if (escorted > 0) {
      this.shiftCredits += escortPay;
      if (PRF.UI) {
        PRF.UI.toast(escorted + ' suspeito(s) rendido(s) conduzido(s) à delegacia • +' + U.format(escortPay) + ' créditos', 'good');
      }
    }

    var bonus = Math.round(140 * this.wave * this.shift.pay);
    this.shiftCredits += bonus;

    this.floatingText(this.player.x, this.player.y - 46, '+' + U.format(bonus), '#7cf0b2', 15, 1.6);
    PRF.Audio.play('wave');
    this.shake(4);

    if (this.wave >= this.shift.waves) {
      this.endShift('complete');
      return;
    }

    this.intermission = 8;
    this.intermissionMax = 8;

    if (PRF.UI) {
      PRF.UI.toast('Onda ' + this.wave + ' neutralizada • +' + U.format(bonus) + ' créditos', 'good');
      PRF.UI.setObjective('Intervalo — reabasteça na viatura');
    }
  };

  /* =========================================================
     LOOP PRINCIPAL
     ========================================================= */
  Game.prototype.update = function (dt) {
    if (this.state === 'dying') {
      this.time += dt;
      this.updateDeath(dt);
      this.updateCamera(dt);
      this.updateParticles(dt);
      this.updateRain(dt);
      this.camera.shake = Math.max(0, this.camera.shake - dt * 30);
      return;
    }

    if (this.state !== 'playing') {
      this.updateMenu(dt);
      return;
    }

    this.time += dt;
    var p = this.player;
    if (!p) return;

    /* mira em coordenadas do mundo */
    this.mouseWorld = this.screenToWorld(PRF.Input.mouse.x, PRF.Input.mouse.y);

    p.update(dt, this);

    this.updateInteraction(dt);
    this.updateEnemies(dt);
    this.updateCivilians(dt);
    this.updateBullets(dt);
    this.updatePickups(dt);
    this.updateParticles(dt);
    this.updateTexts(dt);
    this.updateWaves(dt);
    this.updateCamera(dt);
    this.updateRain(dt);
    this.updateEnvironment(dt);

    this.enemies = this.enemies.filter(function (e) { return !e.dead; });
    this.bullets = this.bullets.filter(function (b) { return !b.dead; });
    this.pickups = this.pickups.filter(function (k) { return !k.dead; });

    this.camera.shake = Math.max(0, this.camera.shake - dt * 26);
    this.hitMarker = Math.max(0, this.hitMarker - dt * 4);
    this.shoutCd = Math.max(0, this.shoutCd - dt);
    this.world.viatura.cooldown = Math.max(0, this.world.viatura.cooldown - dt);
  };

  Game.prototype.updateDeath = function (dt) {
    this.deathT -= dt;
    this.updateEnemies(dt * 0.35);
    this.updateBullets(dt * 0.35);

    if (this.deathT <= 0) {
      this.endShift('down');
    }
  };

  Game.prototype.updateEnvironment = function (dt) {
    if (!this.rain) {
      this.lightning = Math.max(0, this.lightning - dt * 3);
      return;
    }

    this.lightningTimer -= dt;
    if (this.lightningTimer <= 0) {
      this.lightningTimer = U.rand(7, 15);
      this.lightning = 1;
      PRF.Audio.play('thunder');
      this.shake(2);
    }
    this.lightning = Math.max(0, this.lightning - dt * 2.6);
  };

  Game.prototype.updateRain = function (dt) {
    if (!this.rain) return;
    for (var i = 0; i < this.rainDrops.length; i++) {
      var d = this.rainDrops[i];
      d.x -= 120 * dt;
      d.y += d.speed * dt;
      if (d.y > this.h + 30) {
        d.y = -30;
        d.x = Math.random() * (this.w + 200);
      }
      if (d.x < -30) d.x = this.w + 30;
    }
  };

  Game.prototype.updateCamera = function (dt) {
    var p = this.player;
    var tx = p.x;
    var ty = p.y;

    if (this.state === 'playing') {
      tx = p.x + (this.mouseWorld.x - p.x) * 0.14;
      ty = p.y + (this.mouseWorld.y - p.y) * 0.14;
    }

    this.camera.x = U.damp(this.camera.x, tx, 7, dt);
    this.camera.y = U.damp(this.camera.y, ty, 7, dt);

    var halfW = this.w / (2 * this.scale);
    var halfH = this.h / (2 * this.scale);

    if (this.world.width > halfW * 2) {
      this.camera.x = U.clamp(this.camera.x, halfW, this.world.width - halfW);
    } else {
      this.camera.x = this.world.width / 2;
    }
    if (this.world.height > halfH * 2) {
      this.camera.y = U.clamp(this.camera.y, halfH, this.world.height - halfH);
    } else {
      this.camera.y = this.world.height / 2;
    }

    var s = this.camera.shake;
    this.camera.shakeX = (Math.random() - 0.5) * s;
    this.camera.shakeY = (Math.random() - 0.5) * s;
  };

  /* =========================================================
     ENEMIGOS
     ========================================================= */
  Game.prototype.updateEnemies = function (dt) {
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (e.dead) continue;
      e.update(dt, this);
    }
  };

  Game.prototype.updateWaves = function (dt) {
    if (this.waveActive) {
      if (this.spawnQueue.length > 0) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          this.spawnTimer = U.rand(0.32, 0.78);
          this.spawnEnemy(this.spawnQueue.shift());
        }
      } else if (this.aliveEnemies() === 0) {
        this.onWaveCleared();
      }
    } else if (this.intermission > 0) {
      this.intermission -= dt;
      var remain = Math.max(0, Math.ceil(this.intermission));
      if (PRF.UI) PRF.UI.setObjective('Próxima onda em ' + remain + 's — reabasteça na viatura');

      if (this.intermission <= 0) {
        this.startWave(this.wave + 1);
      }
    }
  };

  Game.prototype.spawnEnemy = function (typeId) {
    var p = this.player;
    var spot = this.world.findSpawn(p.x, p.y, SPAWN_MIN, SPAWN_MAX);

    if (!spot) {
      spot = {
        x: U.clamp(p.x + (Math.random() < 0.5 ? -1 : 1) * 900, 80, this.world.width - 80),
        y: 700 + Math.random() * 300
      };
    }

    var enemy = new PRF.Enemy(typeId, spot.x, spot.y, this.wave, this);
    this.enemies.push(enemy);

    this.spawnDust(spot.x, spot.y, 6);
  };

  Game.prototype.onEnemyKilled = function (enemy) {
    var pay = Math.round(enemy.def.score * this.shift.pay);
    this.shiftCredits += pay;
    this.stats.kills++;

    this.floatingText(enemy.x, enemy.y - 34, '+' + U.format(pay), '#ffd97a', 14, 1.1);
    this.spawnBlood(enemy.x, enemy.y, enemy.x - 30, enemy.y, 14, enemy.def.blood);
    this.spawnParticles(enemy.x, enemy.y, 8, {
      color: 'rgba(20,20,24,0.6)',
      type: 'smoke',
      speed: 40,
      size: 5,
      life: 0.9,
      grow: 14
    });

    this.bodies.push({
      x: enemy.x,
      y: enemy.y,
      angle: enemy.angle,
      color: enemy.def.color,
      life: 22,
      maxLife: 22
    });

    PRF.Audio.play('kill');
    this.shake(3);
    this.hitMarker = 1;

    this.dropLoot(enemy);

    if (enemy.def.boss) {
      this.shake(16);
      if (PRF.UI) PRF.UI.toast('Chefe do comboio neutralizado', 'good');
      for (var i = 0; i < 3; i++) {
        this.pickups.push(new PRF.Pickup(enemy.x + U.rand(-40, 40), enemy.y + U.rand(-40, 40), U.choice(['ammo', 'health', 'credits']), 60));
      }
    }
  };

  Game.prototype.dropLoot = function (enemy) {
    var roll = Math.random();
    var type = null;
    var value = 0;

    if (roll < 0.34) {
      type = 'ammo';
      value = enemy.def.boss ? 60 : 24;
    } else if (roll < 0.44) {
      type = 'health';
      value = 25;
    } else if (roll < 0.51) {
      type = 'armor';
      value = 20;
    } else if (roll < 0.72) {
      type = 'credits';
      value = Math.round(U.rand(15, 45) * this.shift.pay);
    }

    if (type) {
      this.pickups.push(new PRF.Pickup(enemy.x + U.rand(-14, 14), enemy.y + U.rand(-14, 14), type, value));
    }
  };

  Game.prototype.onSurrenderedHit = function (enemy) {
    var fine = 120;
    this.shiftCredits = Math.max(0, this.shiftCredits - fine);
    this.stats.penalties += fine;
    this.floatingText(enemy.x, enemy.y - 44, 'EXCESSO -' + fine, '#ff6b6b', 13, 1.4);
    if (PRF.UI) PRF.UI.toast('Uso excessivo da força — ' + U.format(fine) + ' créditos descontados', 'bad');
  };

  Game.prototype.onCivilianHit = function (civilian) {
    var fine = 200;
    this.shiftCredits = Math.max(0, this.shiftCredits - fine);
    this.stats.penalties += fine;
    this.stats.civils++;
    this.floatingText(civilian.x, civilian.y - 30, 'CIVIL -' + fine, '#ff6b6b', 13, 1.6);
    PRF.Audio.play('deny');
    if (PRF.UI) PRF.UI.toast('Civil atingido — ocorrência grave, ' + U.format(fine) + ' créditos descontados', 'bad');
  };

  /* =========================================================
     CIVIS
     ========================================================= */
  Game.prototype.updateCivilians = function (dt) {
    for (var i = 0; i < this.civilians.length; i++) {
      this.civilians[i].update(dt, this);
    }
  };

  Game.prototype.notifyGunfire = function (x, y) {
    for (var i = 0; i < this.civilians.length; i++) {
      var c = this.civilians[i];
      if (!c.dead && !c.injured && U.dist(x, y, c.x, c.y) < 520) {
        c.flee = Math.max(c.flee, 2.5);
      }
    }
  };

  /* =========================================================
     TIRO
     ========================================================= */
  Game.prototype.playerShoot = function () {
    var p = this.player;
    var w = p.currentWeapon();
    var def = w.def;

    if (w.mag <= 0) return;

    w.mag--;
    w.cool = 60 / def.rpm;
    p.flash = 0.07;
    p.recoil = Math.min(7, p.recoil + def.recoil * 0.55);

    var offset = def.id === 'pistola40' || def.id === 'revolver38' ? 34 : 54;
    var mx = p.x + Math.cos(p.angle) * offset;
    var my = p.y + Math.sin(p.angle) * offset;

    var spreadRad = (def.spread * Math.PI) / 180;
    var count = def.pellets || 1;

    for (var i = 0; i < count; i++) {
      var a = p.angle + (Math.random() - 0.5) * 2 * spreadRad;
      var speed = def.speed * U.rand(0.94, 1.06);
      this.bullets.push(new PRF.Bullet(mx, my, a, speed, def.dmg, 'player', { life: 0.9 }));
      this.stats.shots++;
    }

    this.spawnMuzzle(mx, my, p.angle, def.id === 'espingarda12' ? 1.4 : 1);
    this.spawnCasing(p.x, p.y, p.angle);

    this.shake(def.id === 'espingarda12' ? 6.5 : def.id === 'fuzil762' ? 3.8 : 2.2);
    this.notifyGunfire(p.x, p.y);
    PRF.Audio.play(def.sound);

    if (w.mag === 0 && w.reserve > 0) {
      p.startReload();
    }
  };

  Game.prototype.spawnEnemyBullet = function (enemy, angle) {
    var speed = 820 + (enemy.def.boss ? -40 : 0);
    var dmg = enemy.def.dmg * (this.shift ? this.shift.diff : 1);
    this.bullets.push(new PRF.Bullet(
      enemy.x + Math.cos(angle) * 32,
      enemy.y + Math.sin(angle) * 32,
      angle,
      speed,
      dmg,
      'enemy',
      { life: 1.3, width: 2.2 }
    ));
  };

  Game.prototype.updateBullets = function (dt) {
    var p = this.player;
    var i, j, b;

    for (i = 0; i < this.bullets.length; i++) {
      b = this.bullets[i];
      if (b.dead) continue;

      b.update(dt);

      if (b.life <= 0) {
        b.dead = true;
        continue;
      }

      /* obstáculos */
      if (this.world.segmentBlocked(b.px, b.py, b.x, b.y)) {
        this.impact(b.x, b.y, Math.atan2(-b.vy, -b.vx));
        b.dead = true;
        continue;
      }

      if (b.owner === 'player') {
        var hitSomething = false;

        for (j = 0; j < this.enemies.length; j++) {
          var e = this.enemies[j];
          if (e.dead || e.spawnT > 0) continue;
          if (U.segCircle(b.px, b.py, b.x, b.y, e.x, e.y, e.r + 2)) {
            e.takeDamage(b.dmg, this, b.px, b.py);
            this.stats.hits++;
            this.hitMarker = 1;
            b.dead = true;
            hitSomething = true;
            break;
          }
        }

        if (!hitSomething) {
          for (j = 0; j < this.civilians.length; j++) {
            var c = this.civilians[j];
            if (c.dead || c.injured) continue;
            if (U.segCircle(b.px, b.py, b.x, b.y, c.x, c.y, c.r + 2)) {
              c.takeDamage(b.dmg, this);
              b.dead = true;
              break;
            }
          }
        }
      } else {
        if (p && !p.dead && U.segCircle(b.px, b.py, b.x, b.y, p.x, p.y, p.r + 2)) {
          if (p.takeDamage(b.dmg, this, b.px, b.py)) {
            this.stats.damage += b.dmg;
            this.hitMarker = 1;
          }
          b.dead = true;
        }
      }
    }
  };

  /* =========================================================
     INTERAÇÃO (E)
     ========================================================= */
  Game.prototype.findInteraction = function () {
    var p = this.player;
    var best = null;
    var bestD = Infinity;
    var i, e, d;

    /* suspeitos rendidos */
    for (i = 0; i < this.enemies.length; i++) {
      e = this.enemies[i];
      if (e.dead || !e.surrendered) continue;
      d = U.dist(p.x, p.y, e.x, e.y);
      if (d < 95 && d < bestD) {
        best = { type: 'arrest', target: e, label: 'Algemar suspeito' };
        bestD = d;
      }
    }

    if (best) return best;

    /* voz de prisão */
    var target = null;
    var td = 270;
    for (i = 0; i < this.enemies.length; i++) {
      e = this.enemies[i];
      if (e.dead || e.surrendered || e.spawnT > 0) continue;
      d = U.dist(p.x, p.y, e.x, e.y);
      if (d < td && !this.world.segmentBlocked(p.x, p.y, e.x, e.y)) {
        target = e;
        td = d;
      }
    }

    if (target && this.shoutCd <= 0) {
      return { type: 'shout', target: target, label: 'Voz de prisão' };
    }

    /* viatura */
    var v = this.world.viatura;
    var dv = U.dist(p.x, p.y, v.x, v.y);
    var needsSupply = p.hp < p.maxHp || p.armor < p.maxArmor || this.needsAmmo();
    if (dv < 165 && v.cooldown <= 0 && needsSupply) {
      return { type: 'supply', target: v, label: 'Reabastecer viatura' };
    }

    return null;
  };

  Game.prototype.needsAmmo = function () {
    var p = this.player;
    for (var i = 0; i < p.weapons.length; i++) {
      var w = p.weapons[i];
      if (w.reserve < w.def.reserve * 0.75) return true;
    }
    return false;
  };

  Game.prototype.updateInteraction = function (dt) {
    var p = this.player;
    this.interaction = this.findInteraction();

    if (!this.interaction) {
      this.hold = null;
      if (PRF.UI) PRF.UI.setPrompt('');
      return;
    }

    var label = this.interaction.label;

    if (this.interaction.type === 'shout') {
      if (PRF.UI) PRF.UI.setPrompt('<kbd>E</kbd> ' + label);
      if (PRF.Input.wasPressed('KeyE')) {
        this.shout(this.interaction.target);
      }
      this.hold = null;
      return;
    }

    /* ações com barra de progresso */
    var duration = this.interaction.type === 'arrest' ? 1.1 : 1.4;
    var holding = PRF.Input.isDown('KeyE');

    if (!this.hold || this.hold.type !== this.interaction.type || this.hold.target !== this.interaction.target) {
      this.hold = { type: this.interaction.type, target: this.interaction.target, t: 0 };
    }

    if (holding) {
      this.hold.t += dt;
      if (this.hold.t >= duration) {
        if (this.interaction.type === 'arrest') this.arrest(this.interaction.target);
        else this.resupply();
        this.hold = null;
        this.interaction = null;
        if (PRF.UI) PRF.UI.setPrompt('');
        return;
      }
    } else {
      this.hold.t = Math.max(0, this.hold.t - dt * 2);
    }

    var pct = Math.round((this.hold.t / duration) * 100);
    if (PRF.UI) {
      PRF.UI.setPrompt('<kbd>E</kbd> ' + label + ' <span class="hold">' + pct + '%</span>');
    }
  };

  Game.prototype.shout = function (enemy) {
    var p = this.player;
    this.shoutCd = 1.4;
    PRF.Audio.play('shout');
    this.floatingText(p.x, p.y - 36, 'MÃOS NA CABEÇA!', '#9dd7ff', 12, 1.2);

    var hpRatio = U.clamp(enemy.hp / enemy.maxHp, 0, 1);
    var chance = U.clamp(0.24 + (1 - hpRatio) * 0.72 - enemy.def.morale * 0.38, 0.05, 0.92);

    if (!enemy.def.boss && Math.random() < chance) {
      enemy.surrendered = true;
      enemy.windup = 0;
      enemy.cool = 3;
      enemy.hasLos = false;
      this.shoutCd = 2.1;
      this.floatingText(enemy.x, enemy.y - 40, 'RENDIDO', '#7cf0b2', 12, 1.6);
      PRF.Audio.play('arrest');
      if (PRF.UI) PRF.UI.toast('Suspeito se rendeu — aproxime-se e algeme', 'good');
    } else {
      enemy.aggro = 1;
      enemy.cool = Math.min(enemy.cool, 0.25);
      if (PRF.UI) PRF.UI.toast('Suspeito resistiu à ordem de prisão', 'bad');
    }
  };

  Game.prototype.arrest = function (enemy) {
    if (enemy.dead) return;

    var pay = Math.round(enemy.def.score * 1.5 * this.shift.pay);
    this.shiftCredits += pay;
    this.stats.arrests++;

    enemy.dead = true;
    enemy.arrested = true;

    this.floatingText(enemy.x, enemy.y - 34, 'PRISÃO +' + U.format(pay), '#7cf0b2', 14, 1.5);
    this.spawnParticles(enemy.x, enemy.y, 6, {
      color: 'rgba(140,220,255,0.8)',
      type: 'spark',
      speed: 60,
      size: 3,
      life: 0.6
    });
    PRF.Audio.play('arrest');
    if (PRF.UI) PRF.UI.toast('Suspeito algemado • +' + U.format(pay) + ' créditos', 'good');
  };

  Game.prototype.resupply = function () {
    var p = this.player;
    var v = this.world.viatura;

    p.hp = Math.min(p.maxHp, p.hp + 40);
    p.armor = Math.min(p.maxArmor, p.armor + 30);
    p.stamina = p.staminaMax;

    for (var i = 0; i < p.weapons.length; i++) {
      var w = p.weapons[i];
      w.reserve = Math.min(w.def.reserve, w.reserve + Math.ceil(w.def.reserve * 0.5));
      if (w.mag < w.def.mag) {
        var need = w.def.mag - w.mag;
        var take = Math.min(need, w.reserve);
        w.mag += take;
        w.reserve -= take;
      }
    }

    v.cooldown = 45;
    this.stats.supplies++;
    this.spawnParticles(v.x, v.y, 10, {
      color: 'rgba(120,200,255,0.9)',
      type: 'spark',
      speed: 90,
      size: 3,
      life: 0.8
    });
    PRF.Audio.play('pickup');
    if (PRF.UI) PRF.UI.toast('Reabastecido na viatura', 'good');
  };

  /* =========================================================
     COLETA
     ========================================================= */
  Game.prototype.collectPickup = function (pickup) {
    var p = this.player;

    if (pickup.type === 'ammo') {
      for (var i = 0; i < p.weapons.length; i++) {
        var w = p.weapons[i];
        w.reserve = Math.min(w.def.reserve, w.reserve + pickup.value);
      }
      this.floatingText(pickup.x, pickup.y - 16, 'MUNIÇÃO', '#ffd97a', 10, 0.9);
    } else if (pickup.type === 'health') {
      p.hp = Math.min(p.maxHp, p.hp + pickup.value);
      this.floatingText(pickup.x, pickup.y - 16, '+' + pickup.value + ' VIDA', '#7cf0b2', 10, 0.9);
    } else if (pickup.type === 'armor') {
      if (p.maxArmor <= 0) {
        p.maxArmor = 40;
        p.maxHp = p.maxHp;
      }
      p.armor = Math.min(p.maxArmor, p.armor + pickup.value);
      this.floatingText(pickup.x, pickup.y - 16, '+' + pickup.value + ' COLETE', '#9dd7ff', 10, 0.9);
    } else if (pickup.type === 'credits') {
      this.shiftCredits += pickup.value;
      this.floatingText(pickup.x, pickup.y - 16, '+' + U.format(pickup.value), '#ffd97a', 11, 0.9);
    }

    PRF.Audio.play('pickup');
  };

  /* =========================================================
     PARTÍCULAS / TEXTOS
     ========================================================= */
  Game.prototype.spawnParticles = function (x, y, count, opts) {
    if (this.particles.length > 700) return;
    for (var i = 0; i < count; i++) {
      var a = U.rand(0, TAU);
      var sp = (opts.speed || 80) * U.rand(0.3, 1);
      this.particles.push(new PRF.Particle(x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: (opts.life || 0.6) * U.rand(0.6, 1.2),
        size: (opts.size || 2) * U.rand(0.7, 1.3),
        color: opts.color || '#fff',
        type: opts.type || 'spark',
        drag: opts.drag === undefined ? 4 : opts.drag,
        gravity: opts.gravity || 0,
        grow: opts.grow || 0
      }));
    }
  };

  Game.prototype.spawnMuzzle = function (x, y, angle, scale) {
    this.flashes.push({ x: x, y: y, r: 130 * scale, life: 0.07, max: 0.07 });

    for (var i = 0; i < 5; i++) {
      var a = angle + U.rand(-0.4, 0.4);
      var sp = U.rand(120, 320) * scale;
      this.particles.push(new PRF.Particle(x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: U.rand(0.06, 0.16),
        size: U.rand(1.5, 3.5),
        color: '#ffd98a',
        type: 'streak',
        drag: 6
      }));
    }

    this.spawnParticles(x, y, 2, {
      color: 'rgba(190,190,200,0.35)',
      type: 'smoke',
      speed: 30,
      size: 4,
      life: 0.8,
      grow: 16,
      drag: 2
    });
  };

  Game.prototype.spawnCasing = function (x, y, angle) {
    var side = angle + Math.PI / 2;
    this.particles.push(new PRF.Particle(x, y, {
      vx: Math.cos(side) * U.rand(40, 110),
      vy: Math.sin(side) * U.rand(40, 110),
      life: 0.9,
      size: 1,
      color: '#c9a95e',
      type: 'casing',
      rot: U.rand(0, TAU),
      vrot: U.rand(-12, 12),
      drag: 3
    }));
  };

  Game.prototype.spawnDust = function (x, y, count) {
    for (var i = 0; i < count; i++) {
      var a = U.rand(0, TAU);
      this.particles.push(new PRF.Particle(x + U.rand(-8, 8), y + U.rand(-6, 6), {
        vx: Math.cos(a) * U.rand(10, 50),
        vy: Math.sin(a) * U.rand(10, 50),
        life: U.rand(0.4, 0.9),
        size: U.rand(3, 7),
        color: 'rgba(150,140,115,0.5)',
        type: 'smoke',
        drag: 3,
        grow: 8
      }));
    }
  };

  Game.prototype.spawnBlood = function (x, y, fromX, fromY, count, color) {
    var base = U.angleTo(fromX, fromY, x, y);
    for (var i = 0; i < count; i++) {
      var a = base + U.rand(-0.8, 0.8);
      var sp = U.rand(40, 200);
      this.particles.push(new PRF.Particle(x, y, {
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: U.rand(0.2, 0.5),
        size: U.rand(1.5, 3.5),
        color: color || '#a83a3a',
        type: 'spark',
        drag: 5
      }));
    }
  };

  Game.prototype.impact = function (x, y, angle) {
    for (var i = 0; i < 4; i++) {
      var a = angle + Math.PI + U.rand(-1, 1);
      this.particles.push(new PRF.Particle(x, y, {
        vx: Math.cos(a) * U.rand(30, 140),
        vy: Math.sin(a) * U.rand(30, 140),
        life: U.rand(0.15, 0.35),
        size: U.rand(1, 2.5),
        color: '#ffe2a0',
        type: 'streak',
        drag: 5
      }));
    }
    this.spawnParticles(x, y, 2, {
      color: 'rgba(160,160,165,0.4)',
      type: 'smoke',
      speed: 20,
      size: 3,
      life: 0.6,
      grow: 10
    });
  };

  Game.prototype.floatingText = function (x, y, text, color, size, life) {
    this.texts.push({
      x: x,
      y: y,
      text: text,
      color: color || '#fff',
      size: size || 12,
      life: life || 1,
      maxLife: life || 1
    });
    if (this.texts.length > 40) this.texts.shift();
  };

  Game.prototype.updateParticles = function (dt) {
    var i;
    for (i = 0; i < this.particles.length; i++) this.particles[i].update(dt);
    this.particles = this.particles.filter(function (p) { return !p.dead; });

    for (i = 0; i < this.bodies.length; i++) this.bodies[i].life -= dt;
    this.bodies = this.bodies.filter(function (b) { return b.life > 0; });

    for (i = 0; i < this.flashes.length; i++) this.flashes[i].life -= dt;
    this.flashes = this.flashes.filter(function (f) { return f.life > 0; });
  };

  Game.prototype.updateTexts = function (dt) {
    for (var i = 0; i < this.texts.length; i++) {
      var t = this.texts[i];
      t.life -= dt;
      t.y -= 26 * dt;
    }
    this.texts = this.texts.filter(function (t) { return t.life > 0; });
  };

  Game.prototype.updatePickups = function (dt) {
    for (var i = 0; i < this.pickups.length; i++) this.pickups[i].update(dt, this);
  };

  /* =========================================================
     MORTE / FIM DE TURNO
     ========================================================= */
  Game.prototype.onPlayerDeath = function () {
    if (this.state !== 'playing') return;
    this.state = 'dying';
    this.deathT = 1.9;
    this.shake(20);
    PRF.Audio.play('death');

    if (PRF.UI) {
      PRF.UI.toast('Oficial abatido — viatura de apoio acionada', 'bad');
    }
  };

  Game.prototype.endShift = function (reason) {
    if (this.ended) return;
    this.ended = true;

    var stats = this.stats || { kills: 0, arrests: 0, shots: 0, hits: 0, waves: 0, penalties: 0, civils: 0 };
    var gross = Math.max(0, Math.round(this.shiftCredits));
    var penalty = reason === 'down' ? Math.round(gross * 0.6) : 0;
    var net = gross - penalty;

    var save = PRF.Save.get();
    save.credits += net;
    save.kills += stats.kills;
    save.arrests += stats.arrests;
    save.shifts += 1;
    save.bestWave = Math.max(save.bestWave, stats.waves);
    save.bestCredits = Math.max(save.bestCredits, net);
    PRF.Save.save();

    this.state = 'results';

    if (PRF.UI) {
      PRF.UI.showResults({
        reason: reason,
        shift: this.shift,
        stats: stats,
        gross: gross,
        penalty: penalty,
        net: net,
        wave: stats.waves,
        totalWaves: this.shift.waves,
        credits: save.credits,
        accuracy: stats.shots > 0 ? Math.round((stats.hits / stats.shots) * 100) : 0
      });
    }
  };

  /* =========================================================
     DESENHO
     ========================================================= */
  Game.prototype.render = function () {
    var ctx = this.ctx;
    var dpr = this.dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#070c14';
    ctx.fillRect(0, 0, this.w, this.h);

    var isMenu = this.state === 'menu' || this.state === 'briefing' ||
      this.state === 'armory' || this.state === 'help';

    if (isMenu) {
      this.renderWorld(ctx);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.drawImage(this.menuShade, 0, 0, this.w, this.h);
      this.renderVignette(ctx);
      return;
    }

    if (!this.player) {
      this.renderWorld(ctx);
      return;
    }

    this.renderWorld(ctx);
    this.renderLighting(ctx);
    this.renderRain(ctx);
    this.renderVignette(ctx);
    this.renderDamage(ctx);
    this.renderCrosshair(ctx);

    this.radarTimer -= 1 / 60;
    if (this.radarTimer <= 0) {
      this.radarTimer = 0.09;
      this.renderRadar();
    }
  };

  Game.prototype.renderWorld = function (ctx) {
    var cam = this.camera;
    var scale = this.scale;

    ctx.save();
    ctx.translate(this.w / 2 + cam.shakeX, this.h / 2 + cam.shakeY);
    ctx.scale(scale, scale);
    ctx.translate(-cam.x, -cam.y);

    var halfW = this.w / (2 * scale) + 120;
    var halfH = this.h / (2 * scale) + 120;
    var left = cam.x - halfW;
    var right = cam.x + halfW;
    var top = cam.y - halfH;
    var bottom = cam.y + halfH;

    /* desenha apenas o recorte visível do fundo (economia de fill rate) */
    var bgX = U.clamp(Math.floor(left), 0, this.world.width);
    var bgY = U.clamp(Math.floor(top), 0, this.world.height);
    var bgW = U.clamp(Math.ceil(right - bgX), 0, this.world.width - bgX);
    var bgH = U.clamp(Math.ceil(bottom - bgY), 0, this.world.height - bgY);
    if (bgW > 0 && bgH > 0) {
      ctx.drawImage(this.world.bg, bgX, bgY, bgW, bgH, bgX, bgY, bgW, bgH);
    }

    var i;

    /* corpos */
    for (i = 0; i < this.bodies.length; i++) {
      var b = this.bodies[i];
      if (b.x < left || b.x > right || b.y < top || b.y > bottom) continue;
      var fade = U.clamp(b.life / 4, 0, 1);
      ctx.globalAlpha = fade * 0.75;
      ctx.fillStyle = '#1a0f12';
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + 2, 18, 9, b.angle, 0, TAU);
      ctx.fill();
      ctx.fillStyle = U.shade(b.color, 0.45);
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, 11, 7, b.angle, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    /* itens */
    for (i = 0; i < this.pickups.length; i++) {
      var pk = this.pickups[i];
      if (pk.x < left || pk.x > right || pk.y < top || pk.y > bottom) continue;
      pk.draw(ctx);
    }

    /* lista ordenada por profundidade */
    var list = [];
    var night = this.night > 0.12;

    for (i = 0; i < this.world.props.length; i++) {
      var prop = this.world.props[i];
      if (prop.x < left - 100 || prop.x > right + 100 || prop.y < top - 120 || prop.y > bottom + 100) continue;
      list.push({ y: prop.sortY, kind: 'prop', ref: prop });
    }

    for (i = 0; i < this.civilians.length; i++) {
      var c = this.civilians[i];
      if (c.x < left || c.x > right || c.y < top || c.y > bottom) continue;
      list.push({ y: c.y, kind: 'civil', ref: c });
    }

    for (i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (e.dead || e.x < left || e.x > right || e.y < top || e.y > bottom) continue;
      list.push({ y: e.y, kind: 'enemy', ref: e });
    }

    if (this.player && !this.player.dead) {
      list.push({ y: this.player.y, kind: 'player', ref: this.player });
    }

    list.sort(function (a, b) { return a.y - b.y; });

    for (i = 0; i < list.length; i++) {
      var item = list[i];
      if (item.kind === 'prop') {
        PRF.World.drawProp(ctx, item.ref, this.time, night);
      } else if (item.kind === 'civil') {
        item.ref.draw(ctx);
      } else if (item.kind === 'enemy') {
        item.ref.draw(ctx, this);
      } else if (item.kind === 'player') {
        item.ref.draw(ctx, this);
      }
    }

    /* avisos de spawn e linha de mira inimiga */
    for (i = 0; i < this.enemies.length; i++) {
      var en = this.enemies[i];
      if (en.dead) continue;

      if (en.spawnT > 0) {
        var prog = 1 - en.spawnT / 0.55;
        ctx.strokeStyle = 'rgba(255,80,90,' + (0.3 + prog * 0.5) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(en.x, en.y, 26 - prog * 16, 0, TAU);
        ctx.stroke();
      }

      if (en.windup > 0 && !en.surrendered && this.player) {
        var alpha = U.clamp(1 - en.windup / (en.def.boss ? 0.55 : 0.42), 0, 1);
        ctx.strokeStyle = 'rgba(255,70,80,' + (0.15 + alpha * 0.35) + ')';
        ctx.lineWidth = 1;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(en.x, en.y);
        ctx.lineTo(this.player.x, this.player.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    /* projéteis */
    for (i = 0; i < this.bullets.length; i++) {
      var bu = this.bullets[i];
      var tailX = bu.x - bu.vx * 0.016;
      var tailY = bu.y - bu.vy * 0.016;
      ctx.strokeStyle = bu.color;
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = bu.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(bu.x, bu.y);
      ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.globalAlpha = 1;
    }

    /* partículas */
    for (i = 0; i < this.particles.length; i++) {
      this.particles[i].draw(ctx);
    }

    /* textos flutuantes */
    for (i = 0; i < this.texts.length; i++) {
      var t = this.texts[i];
      var a = U.clamp(t.life / (t.maxLife * 0.6), 0, 1);
      ctx.globalAlpha = a;
      ctx.font = '800 ' + t.size + 'px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  };

  Game.prototype.renderLighting = function (ctx) {
    if (this.night <= 0.02 && !this.rain) return;

    var lc = this.lightCtx;
    var lw = this.lightCanvas.width;
    var lh = this.lightCanvas.height;
    var sx = lw / this.w;
    var sy = lh / this.h;

    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalCompositeOperation = 'source-over';
    lc.clearRect(0, 0, lw, lh);

    var dark = this.night;
    if (this.lightning > 0) dark *= 0.45;

    lc.fillStyle = 'rgba(3,7,16,' + dark + ')';
    lc.fillRect(0, 0, lw, lh);

    if (dark <= 0.02) {
      ctx.drawImage(this.lightCanvas, 0, 0, this.w, this.h);
      return;
    }

    lc.globalCompositeOperation = 'destination-out';
    lc.save();
    lc.scale(sx, sy);

    var cam = this.camera;
    var scale = this.scale;
    var self = this;

    function screenPos(wx, wy) {
      return {
        x: (wx - cam.x) * scale + self.w / 2 + cam.shakeX,
        y: (wy - cam.y) * scale + self.h / 2 + cam.shakeY
      };
    }

    function hole(x, y, radius, strength) {
      if (radius <= 0) return;
      var g = lc.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, 'rgba(0,0,0,' + strength + ')');
      g.addColorStop(0.55, 'rgba(0,0,0,' + strength * 0.55 + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      lc.fillStyle = g;
      lc.beginPath();
      lc.arc(x, y, radius, 0, TAU);
      lc.fill();
    }

    var p = this.player;
    if (p && !p.dead) {
      var ps = screenPos(p.x, p.y);
      hole(ps.x, ps.y, 190, 0.95);

      /* lanterna em cone */
      var vision = p.accessory ? p.accessory.vision : 1;
      var len = 560 * vision;
      var half = 0.34;
      var ex = ps.x + Math.cos(p.angle) * len;
      var ey = ps.y + Math.sin(p.angle) * len;

      lc.save();
      lc.beginPath();
      lc.moveTo(ps.x, ps.y);
      lc.arc(ps.x, ps.y, len, p.angle - half, p.angle + half);
      lc.closePath();
      lc.clip();

      var cone = lc.createRadialGradient(ps.x, ps.y, 20, ps.x, ps.y, len);
      cone.addColorStop(0, 'rgba(0,0,0,0.85)');
      cone.addColorStop(0.55, 'rgba(0,0,0,0.55)');
      cone.addColorStop(1, 'rgba(0,0,0,0)');
      lc.fillStyle = cone;
      lc.beginPath();
      lc.arc(ps.x, ps.y, len, 0, TAU);
      lc.fill();
      lc.restore();

      /* pequeno halo na ponta */
      hole(ex, ey, 90, 0.25);
    }

    /* presença dos suspeitos próximos (silhuetas visíveis no escuro) */
    for (var en = 0; en < this.enemies.length; en++) {
      var enemy = this.enemies[en];
      if (enemy.dead || enemy.spawnT > 0) continue;
      if (p && U.dist(enemy.x, enemy.y, p.x, p.y) > 780) continue;
      var ep = screenPos(enemy.x, enemy.y);
      hole(ep.x, ep.y, 66 * scale, 0.55);
    }

    /* postes */
    for (var i = 0; i < this.world.lights.length; i++) {
      var light = this.world.lights[i];
      var ls = screenPos(light.x, light.y);
      if (ls.x < -400 || ls.x > this.w + 400 || ls.y < -400 || ls.y > this.h + 400) continue;
      var flicker = 1;
      if (light.flicker > 0) {
        flicker = 0.92 + Math.sin(this.time * 8 + light.flicker) * 0.08;
      }
      hole(ls.x, ls.y, light.r * scale, 0.7 * light.intensity * flicker);
    }

    /* clarões de disparo */
    for (var f = 0; f < this.flashes.length; f++) {
      var fl = this.flashes[f];
      var fs = screenPos(fl.x, fl.y);
      var lifePct = fl.life / fl.max;
      hole(fs.x, fs.y, fl.r * scale * lifePct, 0.9 * lifePct);
    }

    /* relâmpago */
    if (this.lightning > 0) {
      lc.globalCompositeOperation = 'source-over';
      lc.fillStyle = 'rgba(200,220,255,' + (this.lightning * 0.18) + ')';
      lc.fillRect(0, 0, this.w, this.h);
    }

    lc.restore();

    ctx.drawImage(this.lightCanvas, 0, 0, this.w, this.h);
  };

  Game.prototype.renderRain = function (ctx) {
    if (!this.rain) return;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.strokeStyle = 'rgba(175,200,235,0.5)';
    ctx.lineWidth = 1;

    for (var i = 0; i < this.rainDrops.length; i++) {
      var d = this.rainDrops[i];
      ctx.globalAlpha = d.alpha;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 5, d.y + d.len);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.restore();
  };

  Game.prototype.renderVignette = function (ctx) {
    ctx.drawImage(this.vignette, 0, 0, this.w, this.h);
  };

  Game.prototype.renderDamage = function (ctx) {
    var p = this.player;
    if (!p) return;

    var flash = p.damageFlash;
    var low = p.hp / p.maxHp < 0.3 ? (0.12 + Math.sin(this.time * 5) * 0.05) : 0;
    var alpha = Math.min(0.55, flash * 0.5 + low);

    if (alpha <= 0.01) return;

    ctx.globalAlpha = alpha;
    ctx.drawImage(this.damageLayer, 0, 0, this.w, this.h);
    ctx.globalAlpha = 1;
  };

  Game.prototype.renderCrosshair = function (ctx) {
    if (this.state !== 'playing' && this.state !== 'dying') return;

    var mx = PRF.Input.mouse.x;
    var my = PRF.Input.mouse.y;
    var p = this.player;
    var spread = 8 + (p ? p.recoil * 2.2 : 0);

    /* alvo sob a mira */
    var overEnemy = false;
    if (p) {
      var wx = this.mouseWorld.x;
      var wy = this.mouseWorld.y;
      for (var i = 0; i < this.enemies.length; i++) {
        var e = this.enemies[i];
        if (!e.dead && U.dist(wx, wy, e.x, e.y) < e.r + 14) {
          overEnemy = true;
          break;
        }
      }
    }

    var color = overEnemy ? 'rgba(255,90,100,0.95)' : 'rgba(245,220,160,0.9)';

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(mx, my, spread, 0, TAU);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(mx, my, 1.5, 0, TAU);
    ctx.fill();

    var tick = 7;
    ctx.beginPath();
    ctx.moveTo(mx - spread - tick, my); ctx.lineTo(mx - spread, my);
    ctx.moveTo(mx + spread, my); ctx.lineTo(mx + spread + tick, my);
    ctx.moveTo(mx, my - spread - tick); ctx.lineTo(mx, my - spread);
    ctx.moveTo(mx, my + spread); ctx.lineTo(mx, my + spread + tick);
    ctx.stroke();

    if (this.hitMarker > 0) {
      ctx.globalAlpha = this.hitMarker;
      ctx.strokeStyle = '#ff5a64';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mx - 11, my - 11); ctx.lineTo(mx - 5, my - 5);
      ctx.moveTo(mx + 11, my - 11); ctx.lineTo(mx + 5, my - 5);
      ctx.moveTo(mx - 11, my + 11); ctx.lineTo(mx - 5, my + 5);
      ctx.moveTo(mx + 11, my + 11); ctx.lineTo(mx + 5, my + 5);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  };

  Game.prototype.renderRadar = function () {
    var cv = this.radarCanvas;
    if (!cv) return;
    if (cv.offsetParent === null) return;
    var r = cv.getContext('2d');
    var w = cv.width;
    var h = cv.height;

    r.clearRect(0, 0, w, h);
    r.fillStyle = 'rgba(4,12,22,0.92)';
    r.fillRect(0, 0, w, h);

    var s = Math.min(w / this.world.width, h / this.world.height);
    var ox = (w - this.world.width * s) / 2;
    var oy = (h - this.world.height * s) / 2;

    /* rodovia */
    r.fillStyle = 'rgba(70,90,115,0.45)';
    r.fillRect(ox, oy + this.world.road.top * s, this.world.width * s, (this.world.road.bottom - this.world.road.top) * s);

    r.strokeStyle = 'rgba(120,160,210,0.14)';
    r.lineWidth = 1;
    r.strokeRect(ox + 0.5, oy + 0.5, this.world.width * s - 1, h - 1);

    /* varredura */
    var sweep = (this.time * 0.9) % 1;
    var grad = r.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(Math.max(0, sweep - 0.15), 'rgba(90,200,255,0)');
    grad.addColorStop(sweep, 'rgba(90,200,255,0.18)');
    grad.addColorStop(Math.min(1, sweep + 0.15), 'rgba(90,200,255,0)');
    r.fillStyle = grad;
    r.fillRect(0, 0, w, h);

    function dot(x, y, color, size) {
      r.fillStyle = color;
      r.beginPath();
      r.arc(ox + x * s, oy + y * s, size || 2, 0, TAU);
      r.fill();
    }

    /* viatura */
    dot(this.world.viatura.x, this.world.viatura.y, '#5aa8ff', 3);

    /* inimigos */
    for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (e.dead) continue;
      dot(e.x, e.y, e.surrendered ? '#7cf0b2' : e.def.boss ? '#ffd97a' : '#ff5a64', e.def.boss ? 3 : 2);
    }

    /* civis */
    for (var c = 0; c < this.civilians.length; c++) {
      var civ = this.civilians[c];
      if (civ.dead) continue;
      dot(civ.x, civ.y, 'rgba(230,230,230,0.6)', 1.5);
    }

    /* jogador */
    var p = this.player;
    if (p) {
      dot(p.x, p.y, '#3ddc84', 3);
      r.strokeStyle = 'rgba(61,220,132,0.6)';
      r.beginPath();
      r.arc(ox + p.x * s, oy + p.y * s, 6 + Math.sin(this.time * 4) * 1.5, 0, TAU);
      r.stroke();
    }

    /* moldura */
    r.strokeStyle = 'rgba(90,140,200,0.25)';
    r.strokeRect(0.5, 0.5, w - 1, h - 1);
  };

  PRF.Game = Game;
})(window);
