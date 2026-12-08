/* =========================================================
   PRF • PATRULHA BR — utilitários
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = (global.PRF = global.PRF || {});

  var TAU = Math.PI * 2;

  var U = {
    TAU: TAU,

    clamp: function (v, min, max) {
      return v < min ? min : v > max ? max : v;
    },

    lerp: function (a, b, t) {
      return a + (b - a) * t;
    },

    /* Suavização independente de framerate. */
    damp: function (a, b, lambda, dt) {
      return U.lerp(a, b, 1 - Math.exp(-lambda * dt));
    },

    rand: function (min, max) {
      if (min === undefined) { min = 0; max = 1; }
      else if (max === undefined) { max = min; min = 0; }
      return min + Math.random() * (max - min);
    },

    randInt: function (min, max) {
      return Math.floor(U.rand(min, max + 1));
    },

    chance: function (p) {
      return Math.random() < p;
    },

    choice: function (arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    },

    shuffle: function (arr) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    },

    dist: function (ax, ay, bx, by) {
      return Math.hypot(bx - ax, by - ay);
    },

    dist2: function (ax, ay, bx, by) {
      var dx = bx - ax;
      var dy = by - ay;
      return dx * dx + dy * dy;
    },

    angleTo: function (ax, ay, bx, by) {
      return Math.atan2(by - ay, bx - ax);
    },

    normAngle: function (a) {
      a = a % TAU;
      if (a > Math.PI) a -= TAU;
      if (a < -Math.PI) a += TAU;
      return a;
    },

    lerpAngle: function (a, b, t) {
      return a + U.normAngle(b - a) * t;
    },

    easeOutCubic: function (t) {
      return 1 - Math.pow(1 - t, 3);
    },

    easeInOutQuad: function (t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    },

    /* Distância de um ponto a um segmento de reta. */
    pointSegDist: function (px, py, x1, y1, x2, y2) {
      var dx = x2 - x1;
      var dy = y2 - y1;
      var lenSq = dx * dx + dy * dy;
      var t = lenSq > 0 ? ((px - x1) * dx + (py - y1) * dy) / lenSq : 0;
      t = U.clamp(t, 0, 1);
      var cx = x1 + dx * t;
      var cy = y1 + dy * t;
      return Math.hypot(px - cx, py - cy);
    },

    segCircle: function (x1, y1, x2, y2, cx, cy, r) {
      return U.pointSegDist(cx, cy, x1, y1, x2, y2) <= r;
    },

    circleRect: function (cx, cy, r, rx, ry, rw, rh) {
      var nx = U.clamp(cx, rx, rx + rw);
      var ny = U.clamp(cy, ry, ry + rh);
      return U.dist2(cx, cy, nx, ny) <= r * r;
    },

    pointInRect: function (px, py, rx, ry, rw, rh) {
      return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
    },

    /* Número no formato brasileiro. */
    format: function (n) {
      try {
        return Math.round(n).toLocaleString('pt-BR');
      } catch (e) {
        return String(Math.round(n));
      }
    },

    roundRect: function (ctx, x, y, w, h, r) {
      if (w < 0) { x += w; w = -w; }
      if (h < 0) { y += h; h = -h; }
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    },

    /* Multiplica um hex por um fator de luminosidade. */
    shade: function (hex, factor) {
      var h = hex.replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var num = parseInt(h, 16);
      var r = U.clamp(Math.round(((num >> 16) & 255) * factor), 0, 255);
      var g = U.clamp(Math.round(((num >> 8) & 255) * factor), 0, 255);
      var b = U.clamp(Math.round((num & 255) * factor), 0, 255);
      return 'rgb(' + r + ',' + g + ',' + b + ')';
    },

    rgba: function (hex, alpha) {
      var h = hex.replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var num = parseInt(h, 16);
      return 'rgba(' + ((num >> 16) & 255) + ',' + ((num >> 8) & 255) + ',' + (num & 255) + ',' + alpha + ')';
    },

    /* Gerador determinístico para o cenário (mesma rodovia sempre). */
    seededRandom: function (seed) {
      var s = seed >>> 0;
      return function () {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    },

    now: function () {
      return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    }
  };

  PRF.U = U;
})(window);
