/* =========================================================
   PRF • PATRULHA BR — inicialização
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = global.PRF;

  function boot() {
    var canvas = document.getElementById('game');
    if (!canvas || !canvas.getContext) return;

    var game = new PRF.Game(canvas);
    PRF.game = game;

    PRF.UI.init(game);
    PRF.Input.attach(canvas);

    /* ---------- resize ---------- */
    var resizeQueued = false;
    function onResize() {
      if (resizeQueued) return;
      resizeQueued = true;
      global.requestAnimationFrame(function () {
        resizeQueued = false;
        game.resize();
      });
    }

    global.addEventListener('resize', onResize);
    global.addEventListener('orientationchange', onResize);

    if (typeof ResizeObserver !== 'undefined') {
      try {
        new ResizeObserver(onResize).observe(canvas);
      } catch (e) { /* navegador antigo */ }
    }

    /* ---------- áudio (precisa de gesto do usuário) ---------- */
    function unlockAudio() {
      PRF.Audio.init();
      global.removeEventListener('pointerdown', unlockAudio);
      global.removeEventListener('keydown', unlockAudio);
    }
    global.addEventListener('pointerdown', unlockAudio);
    global.addEventListener('keydown', unlockAudio);

    /* ---------- atalhos globais ---------- */
    global.addEventListener('keydown', function (e) {
      if (e.code === 'Escape') {
        if (game.state === 'playing' || game.state === 'paused') {
          e.preventDefault();
          PRF.UI.togglePause();
        } else if (PRF.UI.getScreen() && PRF.UI.getScreen() !== 'title') {
          e.preventDefault();
          if (game.state === 'menu') {
            PRF.UI.showScreen('title');
            PRF.UI.refreshTitle();
          }
        }
      } else if (e.code === 'KeyM') {
        PRF.Audio.toggleMute();
        if (PRF.UI.syncSound) PRF.UI.syncSound();
      }
    });

    /* pausa automática ao trocar de aba */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && game.state === 'playing') {
        PRF.UI.togglePause();
      }
    });

    /* ---------- loop ---------- */
    var last = performance.now();

    function frame(now) {
      var dt = (now - last) / 1000;
      last = now;

      if (!isFinite(dt) || dt < 0) dt = 0;
      dt = Math.min(dt, 0.033);

      if (!document.hidden) {
        if (game.state === 'playing' || game.state === 'dying') {
          game.update(dt);
          PRF.UI.updateHUD(game);
        } else if (game.state === 'menu' || game.state === 'briefing' ||
          game.state === 'armory' || game.state === 'help') {
          game.update(dt);
        }
      }

      game.render();
      PRF.Input.endFrame();

      global.requestAnimationFrame(frame);
    }

    global.requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
