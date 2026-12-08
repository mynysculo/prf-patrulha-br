/* =========================================================
   PRF • PATRULHA BR — cenário da BR-101
   Mapa gerado por código, com fundo pré-renderizado.
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = global.PRF;
  var U = PRF.U;

  var ROAD = {
    top: 620,
    bottom: 1156,
    medianTop: 876,
    medianBottom: 900
  };

  var WORLD_W = 3000;
  var WORLD_H = 1700;

  /* ---------------------------------------------------------
     Fundo estático (asfalto, faixas, grama, sujeira)
     --------------------------------------------------------- */
  function buildBackground(W) {
    var canvas = document.createElement('canvas');
    canvas.width = WORLD_W;
    canvas.height = WORLD_H;
    var g = canvas.getContext('2d');
    var rng = U.seededRandom(10122026);

    /* ---- grama ---- */
    var grass = g.createLinearGradient(0, 0, 0, WORLD_H);
    grass.addColorStop(0, '#33563a');
    grass.addColorStop(0.5, '#2b4a32');
    grass.addColorStop(1, '#2f5138');
    g.fillStyle = grass;
    g.fillRect(0, 0, WORLD_W, WORLD_H);

    var i, x, y, r;

    for (i = 0; i < 240; i++) {
      x = rng() * WORLD_W;
      y = rng() * WORLD_H;
      r = 30 + rng() * 140;
      g.fillStyle = 'rgba(' + (34 + Math.floor(rng() * 26)) + ',' + (68 + Math.floor(rng() * 30)) + ',' + (42 + Math.floor(rng() * 18)) + ',0.35)';
      g.beginPath();
      g.ellipse(x, y, r, r * (0.4 + rng() * 0.5), rng() * Math.PI, 0, U.TAU);
      g.fill();
    }

    for (i = 0; i < 26000; i++) {
      x = rng() * WORLD_W;
      y = rng() * WORLD_H;
      g.fillStyle = rng() > 0.5 ? 'rgba(150,200,130,0.07)' : 'rgba(10,26,14,0.12)';
      g.fillRect(x, y, 1 + rng() * 1.5, 1 + rng() * 1.5);
    }

    /* manchas de terra batida */
    for (i = 0; i < 90; i++) {
      x = rng() * WORLD_W;
      y = rng() * WORLD_H;
      if (y > ROAD.top - 30 && y < ROAD.bottom + 30) continue;
      g.fillStyle = 'rgba(' + (86 + Math.floor(rng() * 26)) + ',' + (76 + Math.floor(rng() * 20)) + ',' + (54 + Math.floor(rng() * 16)) + ',' + (0.06 + rng() * 0.1) + ')';
      g.beginPath();
      g.ellipse(x, y, 20 + rng() * 70, 10 + rng() * 34, rng() * Math.PI, 0, U.TAU);
      g.fill();
    }

    /* tufos de capim */
    g.lineWidth = 1.4;
    for (i = 0; i < 2600; i++) {
      x = rng() * WORLD_W;
      y = rng() * WORLD_H;
      if (y > ROAD.top - 34 && y < ROAD.bottom + 34) continue;
      var blade = 'rgba(' + (62 + Math.floor(rng() * 55)) + ',' + (118 + Math.floor(rng() * 65)) + ',74,' + (0.14 + rng() * 0.22) + ')';
      g.strokeStyle = blade;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rng() - 0.5) * 6, y - 4 - rng() * 8);
      g.moveTo(x + 2, y);
      g.lineTo(x + 4 + rng() * 3, y - 3 - rng() * 5);
      g.stroke();
    }

    /* luz do sol espalhada no capim */
    for (i = 0; i < 40; i++) {
      x = rng() * WORLD_W;
      y = rng() > 0.5 ? rng() * 540 : 1220 + rng() * 440;
      var sun = g.createRadialGradient(x, y, 0, x, y, 90 + rng() * 130);
      sun.addColorStop(0, 'rgba(255,240,190,0.055)');
      sun.addColorStop(1, 'rgba(255,240,190,0)');
      g.fillStyle = sun;
      g.beginPath();
      g.arc(x, y, 220, 0, U.TAU);
      g.fill();
    }

    /* ---- acostamento de terra ---- */
    var dirtTop = g.createLinearGradient(0, ROAD.top - 46, 0, ROAD.top);
    dirtTop.addColorStop(0, 'rgba(74,66,46,0)');
    dirtTop.addColorStop(1, 'rgba(82,73,50,0.95)');
    g.fillStyle = dirtTop;
    g.fillRect(0, ROAD.top - 46, WORLD_W, 46);

    var dirtBottom = g.createLinearGradient(0, ROAD.bottom, 0, ROAD.bottom + 46);
    dirtBottom.addColorStop(0, 'rgba(82,73,50,0.95)');
    dirtBottom.addColorStop(1, 'rgba(74,66,46,0)');
    g.fillStyle = dirtBottom;
    g.fillRect(0, ROAD.bottom, WORLD_W, 46);

    for (i = 0; i < 9000; i++) {
      var side = rng() > 0.5;
      x = rng() * WORLD_W;
      y = side ? ROAD.top - 44 + rng() * 44 : ROAD.bottom + rng() * 44;
      g.fillStyle = rng() > 0.5 ? 'rgba(150,135,100,0.2)' : 'rgba(40,34,22,0.25)';
      g.fillRect(x, y, 1 + rng() * 2, 1 + rng() * 2);
    }

    /* ---- asfalto ---- */
    var asphalt = g.createLinearGradient(0, ROAD.top, 0, ROAD.bottom);
    asphalt.addColorStop(0, '#43474e');
    asphalt.addColorStop(0.45, '#3b3f46');
    asphalt.addColorStop(1, '#33373d');
    g.fillStyle = asphalt;
    g.fillRect(0, ROAD.top, WORLD_W, ROAD.bottom - ROAD.top);

    /* textura do asfalto */
    for (i = 0; i < 42000; i++) {
      x = rng() * WORLD_W;
      y = ROAD.top + rng() * (ROAD.bottom - ROAD.top);
      g.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)';
      g.fillRect(x, y, 1 + rng() * 2, 1 + rng() * 2);
    }

    /* emendas de pista */
    g.strokeStyle = 'rgba(0,0,0,0.22)';
    g.lineWidth = 2;
    for (i = 0; i < 26; i++) {
      x = rng() * WORLD_W;
      y = ROAD.top + 10 + rng() * (ROAD.bottom - ROAD.top - 20);
      g.beginPath();
      g.moveTo(x, y);
      var px = x;
      var py = y;
      for (var s = 0; s < 6; s++) {
        px += 8 + rng() * 22;
        py += (rng() - 0.5) * 14;
        g.lineTo(px, py);
      }
      g.stroke();
    }

    /* manchas de óleo */
    for (i = 0; i < 34; i++) {
      x = rng() * WORLD_W;
      y = ROAD.top + 20 + rng() * (ROAD.bottom - ROAD.top - 40);
      r = 10 + rng() * 34;
      var oil = g.createRadialGradient(x, y, 0, x, y, r);
      oil.addColorStop(0, 'rgba(6,8,10,0.30)');
      oil.addColorStop(1, 'rgba(6,8,10,0)');
      g.fillStyle = oil;
      g.beginPath();
      g.arc(x, y, r, 0, U.TAU);
      g.fill();
    }

    /* remendos */
    for (i = 0; i < 22; i++) {
      x = rng() * WORLD_W;
      y = ROAD.top + 20 + rng() * (ROAD.bottom - ROAD.top - 60);
      g.save();
      g.translate(x, y);
      g.rotate((rng() - 0.5) * 0.5);
      g.fillStyle = 'rgba(26,28,32,0.4)';
      g.fillRect(0, 0, 40 + rng() * 90, 16 + rng() * 30);
      g.restore();
    }

    /* marcas de derrapagem */
    for (i = 0; i < 14; i++) {
      x = rng() * WORLD_W;
      y = ROAD.top + 40 + rng() * (ROAD.bottom - ROAD.top - 80);
      g.strokeStyle = 'rgba(8,8,8,0.28)';
      g.lineWidth = 6 + rng() * 3;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + 60, y + 10, x + 110, y - 26, x + 190, y - 6);
      g.stroke();
    }

    /* ---- faixas ---- */
    /* bordas brancas */
    g.fillStyle = 'rgba(236,240,245,0.78)';
    g.fillRect(0, ROAD.top + 14, WORLD_W, 5);
    g.fillRect(0, ROAD.bottom - 19, WORLD_W, 5);

    /* linhas amarelas do canteiro */
    g.fillStyle = 'rgba(240,196,72,0.85)';
    g.fillRect(0, ROAD.medianTop - 6, WORLD_W, 4);
    g.fillRect(0, ROAD.medianBottom + 2, WORLD_W, 4);

    /* canteiro central */
    var median = g.createLinearGradient(0, ROAD.medianTop, 0, ROAD.medianBottom);
    median.addColorStop(0, '#4d5158');
    median.addColorStop(0.5, '#43474e');
    median.addColorStop(1, '#363a41');
    g.fillStyle = median;
    g.fillRect(0, ROAD.medianTop, WORLD_W, ROAD.medianBottom - ROAD.medianTop);

    /* tracejado das faixas (2 por sentido) */
    var dashY = [744, 1024];
    for (var d = 0; d < dashY.length; d++) {
      for (x = 0; x < WORLD_W; x += 150) {
        g.fillStyle = 'rgba(238,242,247,0.62)';
        g.fillRect(x, dashY[d], 64, 5);
      }
    }

    /* setas de pista */
    for (i = 0; i < 8; i++) {
      x = 180 + i * 340 + rng() * 60;
      drawArrow(g, x, 686, 1);
      drawArrow(g, x + 120, 812, 1);
      drawArrow(g, x + 60, 964, -1);
      drawArrow(g, x + 220, 1090, -1);
    }

    /* texto BR-101 no asfalto */
    g.save();
    g.fillStyle = 'rgba(255,255,255,0.055)';
    g.font = '900 58px "Segoe UI", Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText('BR-101', 1240, 820);
    g.fillText('BR-101', 2480, 1010);
    g.restore();

    /* ---- guard-rail do canteiro (estático) ---- */
    drawGuardrails(g, W);

    W.bg = canvas;
  }

  function drawArrow(g, x, y, dir) {
    g.save();
    g.translate(x, y);
    g.fillStyle = 'rgba(238,242,247,0.4)';
    g.beginPath();
    g.moveTo(0, -8 * dir);
    g.lineTo(26, 0);
    g.lineTo(0, 8 * dir);
    g.lineTo(0, 3 * dir);
    g.lineTo(-30, 3 * dir);
    g.lineTo(-30, -3 * dir);
    g.lineTo(0, -3 * dir);
    g.closePath();
    g.fill();
    g.restore();
  }

  function drawGuardrails(g, W) {
    var y = 888;
    var gaps = [
      [940, 1090],
      [1980, 2130]
    ];

    function inGap(px) {
      for (var i = 0; i < gaps.length; i++) {
        if (px > gaps[i][0] && px < gaps[i][1]) return true;
      }
      return false;
    }

    for (var x = 0; x < WORLD_W; x += 10) {
      if (inGap(x)) continue;
      g.fillStyle = 'rgba(0,0,0,0.18)';
      g.fillRect(x, y + 6, 10, 5);
      var beam = g.createLinearGradient(0, y, 0, y + 8);
      beam.addColorStop(0, '#c9ced6');
      beam.addColorStop(0.5, '#8e97a3');
      beam.addColorStop(1, '#5e6670');
      g.fillStyle = beam;
      g.fillRect(x, y, 10, 8);
    }

    for (var px = 0; px < WORLD_W; px += 48) {
      if (inGap(px)) continue;
      g.fillStyle = '#4a515b';
      g.fillRect(px, y - 2, 5, 14);
      g.fillStyle = 'rgba(255,255,255,0.25)';
      g.fillRect(px, y - 2, 1, 14);
    }
  }

  /* ---------------------------------------------------------
     Props
     --------------------------------------------------------- */
  function addProp(W, prop, solid) {
    W.props.push(prop);
    if (solid) {
      W.obstacles.push(prop.ob || prop);
    }
    return prop;
  }

  function makeTree(x, y, r, rng) {
    var prop = {
      type: 'tree',
      x: x,
      y: y,
      r: r,
      sortY: y,
      tone: 0.75 + rng() * 0.5,
      sway: rng() * U.TAU,
      solid: true
    };
    prop.ob = { type: 'circle', x: x, y: y + 4, r: r * 0.55 };
    return prop;
  }

  function makeLamp(x, y, dir) {
    return {
      type: 'lamp',
      x: x,
      y: y,
      dir: dir,
      sortY: y,
      solid: true,
      ob: { type: 'circle', x: x, y: y, r: 7 }
    };
  }

  function makeBarrier(x, y, w, h) {
    return {
      type: 'barrier',
      x: x,
      y: y,
      w: w,
      h: h,
      sortY: y + h,
      solid: true,
      ob: { type: 'rect', x: x - w / 2, y: y - h / 2, w: w, h: h }
    };
  }

  function makeCone(x, y) {
    return { type: 'cone', x: x, y: y, sortY: y, solid: false };
  }

  function makeSign(x, y) {
    return {
      type: 'sign',
      x: x,
      y: y,
      sortY: y,
      solid: true,
      ob: { type: 'circle', x: x, y: y, r: 8 }
    };
  }

  function makeKmPost(x, y) {
    return {
      type: 'km',
      x: x,
      y: y,
      sortY: y,
      solid: true,
      ob: { type: 'circle', x: x, y: y, r: 6 }
    };
  }

  function makeBush(x, y, r, rng) {
    return { type: 'bush', x: x, y: y, r: r, sortY: y, solid: false, tone: 0.7 + rng() * 0.5 };
  }

  function createWorld() {
    var rng = U.seededRandom(424242);
    var W = {
      width: WORLD_W,
      height: WORLD_H,
      road: ROAD,
      props: [],
      obstacles: [],
      lights: [],
      spawnPoints: [],
      viatura: null,
      time: 0
    };

    var i, x, y;

    /* árvores */
    for (i = 0; i < 26; i++) {
      x = 60 + rng() * (WORLD_W - 120);
      y = 60 + rng() * 480;
      if (Math.abs(x - 300) < 120) continue;
      addProp(W, makeTree(x, y, 26 + rng() * 18, rng), true);
    }
    for (i = 0; i < 26; i++) {
      x = 60 + rng() * (WORLD_W - 120);
      y = 1240 + rng() * 420;
      if (x > 300 && x < 780) continue;
      addProp(W, makeTree(x, y, 26 + rng() * 18, rng), true);
    }

    /* arbustos */
    for (i = 0; i < 46; i++) {
      x = 40 + rng() * (WORLD_W - 80);
      y = rng() > 0.5 ? 40 + rng() * 520 : 1210 + rng() * 450;
      addProp(W, makeBush(x, y, 10 + rng() * 14, rng), false);
    }

    /* postes de iluminação */
    var lampXs = [210, 640, 1070, 1500, 1930, 2360, 2790];
    for (i = 0; i < lampXs.length; i++) {
      addProp(W, makeLamp(lampXs[i], 574, 1), true);
      W.lights.push({ x: lampXs[i], y: 574, r: 300, color: '#ffd9a0', intensity: 0.85, flicker: rng() * 10 });
    }
    var lampXs2 = [430, 860, 1290, 1720, 2150, 2580, 2920];
    for (i = 0; i < lampXs2.length; i++) {
      addProp(W, makeLamp(lampXs2[i], 1202, -1), true);
      W.lights.push({ x: lampXs2[i], y: 1202, r: 300, color: '#ffd9a0', intensity: 0.85, flicker: rng() * 10 });
    }

    /* obra na pista norte */
    addProp(W, makeBarrier(1560, 700, 96, 34), true);
    addProp(W, makeBarrier(1560, 760, 96, 34), true);
    addProp(W, makeBarrier(1690, 700, 96, 34), true);
    for (i = 0; i < 6; i++) addProp(W, makeCone(1460 + i * 34, 820 - i * 6), false);
    for (i = 0; i < 4; i++) addProp(W, makeCone(1740 + i * 30, 800), false);

    /* placa e marcos */
    addProp(W, makeSign(330, 556), true);
    addProp(W, makeSign(2320, 1218), true);
    addProp(W, makeKmPost(900, 1210), true);
    addProp(W, makeKmPost(2260, 560), true);

    /* viatura PRF */
    var viatura = {
      type: 'viatura',
      x: 470,
      y: 1240,
      w: 172,
      h: 80,
      angle: 0,
      sortY: 1280,
      solid: true,
      ob: { type: 'rect', x: 470 - 86, y: 1240 - 40, w: 172, h: 80 },
      cooldown: 0
    };
    addProp(W, viatura, true);
    W.viatura = viatura;

    /* pontos de spawn nas bordas e na pista */
    var spawnXs = [90, 520, 1000, 1480, 1960, 2440, 2910];
    for (i = 0; i < spawnXs.length; i++) {
      W.spawnPoints.push({ x: spawnXs[i], y: 670 });
      W.spawnPoints.push({ x: spawnXs[i], y: 820 });
      W.spawnPoints.push({ x: spawnXs[i], y: 960 });
      W.spawnPoints.push({ x: spawnXs[i], y: 1110 });
      W.spawnPoints.push({ x: spawnXs[i] + 60, y: 500 });
      W.spawnPoints.push({ x: spawnXs[i] + 60, y: 1300 });
    }

    /* viatura ilumina à noite */
    W.lights.push({ x: 470, y: 1240, r: 260, color: '#8fc0ff', intensity: 0.5, flicker: 0 });

    buildBackground(W);

    W.obstacles = W.props.filter(function (p) { return p.solid; }).map(function (p) { return p.ob; });

    /* guard-rail central: barra o movimento, mas é baixo e não bloqueia tiro/visão */
    var railGaps = [[940, 1090], [1980, 2130]];
    var railSegments = [];
    var railStart = 0;
    for (i = 0; i < railGaps.length; i++) {
      railSegments.push([railStart, railGaps[i][0]]);
      railStart = railGaps[i][1];
    }
    railSegments.push([railStart, WORLD_W]);
    for (i = 0; i < railSegments.length; i++) {
      W.obstacles.push({
        type: 'rect',
        x: railSegments[i][0],
        y: 882,
        w: railSegments[i][1] - railSegments[i][0],
        h: 14,
        rail: true
      });
    }

    W.sightBlockers = W.obstacles.filter(function (o) { return !o.rail; });

    W.findSpawn = function (px, py, minDist, maxDist) {
      var best = null;
      var bestScore = -Infinity;
      for (var attempt = 0; attempt < 40; attempt++) {
        var p = W.spawnPoints[Math.floor(Math.random() * W.spawnPoints.length)];
        var d = U.dist(px, py, p.x, p.y);
        if (d < minDist || d > maxDist) continue;
        if (W.blockedAt(p.x, p.y, 22)) continue;
        var score = Math.random() * 200 + d * 0.2;
        if (score > bestScore) {
          bestScore = score;
          best = p;
        }
      }
      if (best) {
        return {
          x: best.x + (Math.random() - 0.5) * 60,
          y: best.y + (Math.random() - 0.5) * 50
        };
      }
      return null;
    };

    W.blockedAt = function (x, y, radius) {
      if (x < 30 || y < 30 || x > W.width - 30 || y > W.height - 30) return true;
      for (var k = 0; k < W.obstacles.length; k++) {
        var o = W.obstacles[k];
        if (o.type === 'rect') {
          if (U.circleRect(x, y, radius || 0, o.x, o.y, o.w, o.h)) return true;
        } else if (U.dist2(x, y, o.x, o.y) < Math.pow((radius || 0) + o.r, 2)) {
          return true;
        }
      }
      return false;
    };

    W.segmentBlocked = function (x1, y1, x2, y2) {
      var dx = x2 - x1;
      var dy = y2 - y1;
      var len = Math.hypot(dx, dy);
      var steps = Math.max(2, Math.ceil(len / 18));
      var blockers = W.sightBlockers;
      for (var s = 1; s < steps; s++) {
        var t = s / steps;
        var px = x1 + dx * t;
        var py = y1 + dy * t;
        for (var k = 0; k < blockers.length; k++) {
          var o = blockers[k];
          if (o.type === 'rect') {
            if (px > o.x && px < o.x + o.w && py > o.y && py < o.y + o.h) return true;
          } else if (U.dist2(px, py, o.x, o.y) < o.r * o.r) {
            return true;
          }
        }
      }
      return false;
    };

    W.collide = function (ent) {
      var changed = false;
      for (var k = 0; k < W.obstacles.length; k++) {
        var o = W.obstacles[k];
        if (o.type === 'rect') {
          var nx = U.clamp(ent.x, o.x, o.x + o.w);
          var ny = U.clamp(ent.y, o.y, o.y + o.h);
          var dx = ent.x - nx;
          var dy = ent.y - ny;
          var d2 = dx * dx + dy * dy;
          if (d2 < ent.r * ent.r) {
            var d = Math.sqrt(d2) || 0.001;
            var push = ent.r - d;
            if (d2 < 0.0001) {
              /* centro dentro do retângulo: empurra pelo lado mais próximo */
              var left = ent.x - o.x;
              var right = o.x + o.w - ent.x;
              var top = ent.y - o.y;
              var bottom = o.y + o.h - ent.y;
              var min = Math.min(left, right, top, bottom);
              if (min === left) ent.x = o.x - ent.r;
              else if (min === right) ent.x = o.x + o.w + ent.r;
              else if (min === top) ent.y = o.y - ent.r;
              else ent.y = o.y + o.h + ent.r;
            } else {
              ent.x += (dx / d) * push;
              ent.y += (dy / d) * push;
            }
            changed = true;
          }
        } else {
          var ox = ent.x - o.x;
          var oy = ent.y - o.y;
          var od = Math.hypot(ox, oy);
          var minD = ent.r + o.r;
          if (od < minD) {
            var dd = od || 0.001;
            ent.x = o.x + (ox / dd) * minD;
            ent.y = o.y + (oy / dd) * minD;
            changed = true;
          }
        }
      }

      ent.x = U.clamp(ent.x, 26, W.width - 26);
      ent.y = U.clamp(ent.y, 26, W.height - 26);
      return changed;
    };

    return W;
  }

  /* ---------------------------------------------------------
     Desenho dos props (ordenados por profundidade)
     --------------------------------------------------------- */
  function drawShadow(ctx, x, y, rx, ry, alpha) {
    ctx.fillStyle = 'rgba(0,0,0,' + (alpha || 0.25) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, U.TAU);
    ctx.fill();
  }

  function drawTree(ctx, p, time) {
    var sway = Math.sin(time * 1.4 + p.sway) * 1.6;
    drawShadow(ctx, p.x + 6, p.y + 8, p.r * 0.9, p.r * 0.42, 0.28);

    ctx.fillStyle = '#3d2b1c';
    ctx.fillRect(p.x - 4, p.y - 6, 8, 18);

    var base = 0.55 * p.tone;
    ctx.fillStyle = 'rgba(' + Math.floor(30 * base + 20) + ',' + Math.floor(70 * base + 25) + ',' + Math.floor(38 * base + 18) + ',1)';
    ctx.beginPath();
    ctx.arc(p.x + sway, p.y - p.r * 0.35, p.r, 0, U.TAU);
    ctx.fill();

    ctx.fillStyle = 'rgba(' + Math.floor(40 * base + 30) + ',' + Math.floor(92 * base + 35) + ',' + Math.floor(50 * base + 22) + ',1)';
    ctx.beginPath();
    ctx.arc(p.x - p.r * 0.35 + sway, p.y - p.r * 0.5, p.r * 0.62, 0, U.TAU);
    ctx.arc(p.x + p.r * 0.38 + sway, p.y - p.r * 0.42, p.r * 0.55, 0, U.TAU);
    ctx.fill();

    ctx.fillStyle = 'rgba(120,180,110,0.16)';
    ctx.beginPath();
    ctx.arc(p.x - p.r * 0.3 + sway, p.y - p.r * 0.75, p.r * 0.36, 0, U.TAU);
    ctx.fill();
  }

  function drawBush(ctx, p) {
    drawShadow(ctx, p.x + 3, p.y + 4, p.r, p.r * 0.4, 0.2);
    ctx.fillStyle = 'rgba(' + Math.floor(28 * p.tone + 12) + ',' + Math.floor(62 * p.tone + 22) + ',' + Math.floor(34 * p.tone + 16) + ',1)';
    ctx.beginPath();
    ctx.arc(p.x, p.y - 3, p.r, 0, U.TAU);
    ctx.arc(p.x - p.r * 0.7, p.y, p.r * 0.6, 0, U.TAU);
    ctx.arc(p.x + p.r * 0.7, p.y, p.r * 0.6, 0, U.TAU);
    ctx.fill();
  }

  function drawLamp(ctx, p, time, night) {
    drawShadow(ctx, p.x + 4, p.y + 2, 10, 5, 0.3);
    ctx.fillStyle = '#39424d';
    ctx.fillRect(p.x - 3, p.y - 74, 6, 78);
    ctx.fillStyle = '#4a545f';
    ctx.fillRect(p.x - 3, p.y - 74, 2, 78);

    /* braço sobre a pista */
    ctx.strokeStyle = '#39424d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 72);
    ctx.quadraticCurveTo(p.x + p.dir * 20, p.y - 92, p.x + p.dir * 46, p.y - 86);
    ctx.stroke();

    /* luminária */
    ctx.fillStyle = '#2b333c';
    U.roundRect(ctx, p.x + p.dir * 46 - 10, p.y - 90, 20, 9, 3);
    ctx.fill();

    if (night) {
      var glow = ctx.createRadialGradient(p.x + p.dir * 46, p.y - 86, 0, p.x + p.dir * 46, p.y - 86, 120);
      glow.addColorStop(0, 'rgba(255,225,170,0.55)');
      glow.addColorStop(0.35, 'rgba(255,205,130,0.18)');
      glow.addColorStop(1, 'rgba(255,190,110,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.x + p.dir * 46, p.y - 86, 120, 0, U.TAU);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,235,190,0.5)';
      ctx.beginPath();
      ctx.arc(p.x + p.dir * 46, p.y - 86, 5, 0, U.TAU);
      ctx.fill();
    }
  }

  function drawBarrier(ctx, p) {
    drawShadow(ctx, p.x + 4, p.y + p.h * 0.5 + 6, p.w * 0.55, 8, 0.35);

    ctx.fillStyle = '#7a7f86';
    U.roundRect(ctx, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 4);
    ctx.fill();

    ctx.fillStyle = '#8f959c';
    U.roundRect(ctx, p.x - p.w / 2 + 2, p.y - p.h / 2 + 2, p.w - 4, p.h * 0.5, 3);
    ctx.fill();

    /* faixas diagonais amarelas */
    ctx.save();
    ctx.beginPath();
    U.roundRect(ctx, p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 4);
    ctx.clip();
    ctx.strokeStyle = 'rgba(240,190,60,0.85)';
    ctx.lineWidth = 9;
    for (var s = -p.w; s < p.w; s += 26) {
      ctx.beginPath();
      ctx.moveTo(p.x + s, p.y + p.h / 2);
      ctx.lineTo(p.x + s + 24, p.y - p.h / 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCone(ctx, p) {
    drawShadow(ctx, p.x + 2, p.y + 3, 9, 4, 0.28);
    ctx.fillStyle = '#d95a20';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 20);
    ctx.lineTo(p.x + 8, p.y);
    ctx.lineTo(p.x - 8, p.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2f2f2';
    ctx.fillRect(p.x - 5, p.y - 12, 10, 4);
    ctx.fillStyle = '#a8410f';
    ctx.fillRect(p.x - 10, p.y - 3, 20, 4);
  }

  function drawSign(ctx, p) {
    drawShadow(ctx, p.x + 3, p.y + 2, 8, 4, 0.3);
    ctx.fillStyle = '#39424d';
    ctx.fillRect(p.x - 3, p.y - 70, 6, 72);

    ctx.fillStyle = '#123d7a';
    U.roundRect(ctx, p.x - 42, p.y - 96, 84, 40, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    U.roundRect(ctx, p.x - 39, p.y - 93, 78, 34, 3);
    ctx.stroke();

    ctx.fillStyle = '#f5c451';
    ctx.font = '800 15px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PRF', p.x, p.y - 76);
    ctx.textBaseline = 'alphabetic';
  }

  function drawKmPost(ctx, p) {
    drawShadow(ctx, p.x + 2, p.y + 2, 7, 4, 0.28);
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(p.x - 5, p.y - 40, 10, 42);
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(p.x - 5, p.y - 40, 10, 14);
    ctx.fillStyle = '#e8e8e8';
    ctx.font = '700 7px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('101', p.x, p.y - 30);
  }

  function drawViatura(ctx, p, time, night) {
    var w = p.w;
    var h = p.h;
    drawShadow(ctx, p.x + 6, p.y + h * 0.42, w * 0.52, 14, 0.4);

    ctx.save();
    ctx.translate(p.x, p.y);

    /* rodas */
    ctx.fillStyle = '#0a0d11';
    U.roundRect(ctx, -w * 0.3, -h * 0.52, w * 0.17, 10, 3); ctx.fill();
    U.roundRect(ctx, w * 0.14, -h * 0.52, w * 0.17, 10, 3); ctx.fill();
    U.roundRect(ctx, -w * 0.3, h * 0.42, w * 0.17, 10, 3); ctx.fill();
    U.roundRect(ctx, w * 0.14, h * 0.42, w * 0.17, 10, 3); ctx.fill();

    /* carroceria */
    var body = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    body.addColorStop(0, '#1d4a86');
    body.addColorStop(0.5, '#143561');
    body.addColorStop(1, '#0d2444');
    ctx.fillStyle = body;
    U.roundRect(ctx, -w / 2, -h / 2, w, h, 16);
    ctx.fill();

    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    U.roundRect(ctx, -w / 2, -h / 2, w, h, 16);
    ctx.stroke();

    /* faixa amarela lateral */
    ctx.fillStyle = 'rgba(245,196,81,0.92)';
    ctx.fillRect(-w / 2 + 6, -h / 2 + 8, w - 12, 7);
    ctx.fillRect(-w / 2 + 6, h / 2 - 15, w - 12, 7);

    /* vidros */
    ctx.fillStyle = '#08182c';
    U.roundRect(ctx, -w * 0.22, -h / 2 + 9, w * 0.3, h - 18, 6);
    ctx.fill();
    U.roundRect(ctx, w * 0.1, -h / 2 + 9, w * 0.22, h - 18, 6);
    ctx.fill();

    ctx.fillStyle = 'rgba(130,180,255,0.18)';
    U.roundRect(ctx, -w * 0.2, -h / 2 + 11, w * 0.12, h - 22, 4);
    ctx.fill();

    /* teto e inscrição */
    ctx.fillStyle = '#e9eef6';
    ctx.font = '800 12px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PRF', -w * 0.02, 0);
    ctx.fillStyle = 'rgba(245,196,81,0.9)';
    ctx.fillRect(-w * 0.02 - 16, 12, 32, 3);

    /* giroflex */
    var blink = Math.sin(time * 7) > 0;
    var blink2 = Math.sin(time * 7 + Math.PI) > 0;
    ctx.fillStyle = '#1b1f26';
    U.roundRect(ctx, -26, -h / 2 + 2, 52, 9, 3);
    ctx.fill();

    if (blink) {
      ctx.fillStyle = '#ff3b4a';
      ctx.fillRect(-24, -h / 2 + 3, 22, 7);
      var g1 = ctx.createRadialGradient(-13, -h / 2 + 6, 0, -13, -h / 2 + 6, 46);
      g1.addColorStop(0, 'rgba(255,60,74,0.5)');
      g1.addColorStop(1, 'rgba(255,60,74,0)');
      ctx.fillStyle = g1;
      ctx.beginPath(); ctx.arc(-13, -h / 2 + 6, 46, 0, U.TAU); ctx.fill();
    } else {
      ctx.fillStyle = '#5c1a20';
      ctx.fillRect(-24, -h / 2 + 3, 22, 7);
    }

    if (blink2) {
      ctx.fillStyle = '#3f8bff';
      ctx.fillRect(2, -h / 2 + 3, 22, 7);
      var g2 = ctx.createRadialGradient(13, -h / 2 + 6, 0, 13, -h / 2 + 6, 46);
      g2.addColorStop(0, 'rgba(63,139,255,0.5)');
      g2.addColorStop(1, 'rgba(63,139,255,0)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(13, -h / 2 + 6, 46, 0, U.TAU); ctx.fill();
    } else {
      ctx.fillStyle = '#162a4a';
      ctx.fillRect(2, -h / 2 + 3, 22, 7);
    }

    /* faróis */
    ctx.fillStyle = night ? 'rgba(255,240,200,0.95)' : 'rgba(220,235,255,0.55)';
    ctx.fillRect(w / 2 - 6, -h / 2 + 10, 5, 12);
    ctx.fillRect(w / 2 - 6, h / 2 - 22, 5, 12);

    ctx.restore();
  }

  function drawProp(ctx, p, time, night) {
    switch (p.type) {
      case 'tree': drawTree(ctx, p, time); break;
      case 'bush': drawBush(ctx, p); break;
      case 'lamp': drawLamp(ctx, p, time, night); break;
      case 'barrier': drawBarrier(ctx, p); break;
      case 'cone': drawCone(ctx, p); break;
      case 'sign': drawSign(ctx, p); break;
      case 'km': drawKmPost(ctx, p); break;
      case 'viatura': drawViatura(ctx, p, time, night); break;
      default: break;
    }
  }

  PRF.World = {
    create: createWorld,
    drawProp: drawProp,
    drawShadow: drawShadow,
    ROAD: ROAD
  };
})(window);
