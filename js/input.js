/* =========================================================
   PRF • PATRULHA BR — entrada (teclado + mouse)
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = global.PRF;

  var keys = Object.create(null);
  var pressed = Object.create(null);
  var mouse = {
    x: 0,
    y: 0,
    worldX: 0,
    worldY: 0,
    down: false,
    pressed: false,
    wheel: 0,
    inside: false
  };

  var canvas = null;
  var blockedCodes = {
    Space: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1,
    Tab: 1, KeyW: 0, KeyA: 0, KeyS: 0, KeyD: 0
  };

  function isTypingTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function attach(cv) {
    canvas = cv;

    global.addEventListener('keydown', function (e) {
      if (isTypingTarget(e.target)) return;
      if (blockedCodes[e.code]) e.preventDefault();
      if (!keys[e.code]) pressed[e.code] = true;
      keys[e.code] = true;
    }, { passive: false });

    global.addEventListener('keyup', function (e) {
      keys[e.code] = false;
    });

    global.addEventListener('blur', function () {
      clearAll();
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) clearAll();
    });

    global.addEventListener('mousemove', function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.inside = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= rect.width && mouse.y <= rect.height;
    });

    canvas.addEventListener('mousedown', function (e) {
      if (e.button === 0) {
        mouse.down = true;
        mouse.pressed = true;
      }
      e.preventDefault();
    });

    global.addEventListener('mouseup', function (e) {
      if (e.button === 0) mouse.down = false;
    });

    canvas.addEventListener('contextmenu', function (e) {
      e.preventDefault();
    });

    canvas.addEventListener('wheel', function (e) {
      mouse.wheel += e.deltaY > 0 ? 1 : e.deltaY < 0 ? -1 : 0;
      e.preventDefault();
    }, { passive: false });

    canvas.addEventListener('mouseleave', function () {
      mouse.down = false;
    });
  }

  function clearAll() {
    for (var k in keys) keys[k] = false;
    for (var p in pressed) delete pressed[p];
    mouse.down = false;
    mouse.pressed = false;
    mouse.wheel = 0;
  }

  function isDown(code) {
    return !!keys[code];
  }

  function wasPressed(code) {
    return !!pressed[code];
  }

  function axis() {
    var x = 0;
    var y = 0;
    if (keys.KeyA || keys.ArrowLeft) x -= 1;
    if (keys.KeyD || keys.ArrowRight) x += 1;
    if (keys.KeyW || keys.ArrowUp) y -= 1;
    if (keys.KeyS || keys.ArrowDown) y += 1;
    if (x !== 0 && y !== 0) {
      var inv = 1 / Math.SQRT2;
      x *= inv;
      y *= inv;
    }
    return { x: x, y: y };
  }

  function endFrame() {
    for (var k in pressed) delete pressed[k];
    mouse.pressed = false;
    mouse.wheel = 0;
  }

  PRF.Input = {
    attach: attach,
    keys: keys,
    mouse: mouse,
    isDown: isDown,
    wasPressed: wasPressed,
    axis: axis,
    endFrame: endFrame,
    clearAll: clearAll
  };
})(window);
