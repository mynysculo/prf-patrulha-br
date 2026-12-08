/* =========================================================
   PRF • PATRULHA BR — áudio procedural (WebAudio)
   Nenhum arquivo externo: todos os sons são sintetizados.
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = global.PRF;

  var ctx = null;
  var master = null;
  var noiseBuffer = null;
  var muted = false;
  var ready = false;

  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }

    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return;

    try {
      ctx = new AC();
    } catch (e) {
      ctx = null;
      return;
    }

    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);

    var len = Math.floor(ctx.sampleRate * 1.5);
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = noiseBuffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    try {
      muted = !!PRF.Save.get().muted;
    } catch (e) {
      muted = false;
    }

    ready = true;
  }

  function tone(opts) {
    if (!ready || muted) return;
    var t0 = ctx.currentTime + (opts.delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freq, t0);
    if (opts.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), t0 + opts.dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, opts.gain || 0.2), t0 + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + opts.dur + 0.02);
  }

  function noise(opts) {
    if (!ready || muted) return;
    var t0 = ctx.currentTime + (opts.delay || 0);
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    var filter = ctx.createBiquadFilter();
    filter.type = opts.filter || 'bandpass';
    filter.frequency.setValueAtTime(opts.freq || 1800, t0);
    if (opts.freqEnd) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), t0 + opts.dur);
    }
    filter.Q.value = opts.q === undefined ? 1 : opts.q;

    var gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, opts.gain || 0.3), t0 + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + opts.dur + 0.02);
  }

  function shot(kind, distFactor) {
    var v = distFactor === undefined ? 1 : distFactor;

    switch (kind) {
      case 'revolver':
        noise({ dur: 0.2, gain: 0.55 * v, filter: 'lowpass', freq: 3200, freqEnd: 500, q: 0.6 });
        tone({ freq: 130, endFreq: 48, dur: 0.22, type: 'sine', gain: 0.4 * v });
        break;

      case 'shotgun':
        noise({ dur: 0.32, gain: 0.75 * v, filter: 'lowpass', freq: 2400, freqEnd: 180, q: 0.5 });
        tone({ freq: 95, endFreq: 32, dur: 0.3, type: 'sine', gain: 0.55 * v });
        break;

      case 'rifle':
        noise({ dur: 0.1, gain: 0.42 * v, filter: 'bandpass', freq: 3000, q: 0.9 });
        tone({ freq: 190, endFreq: 85, dur: 0.09, type: 'square', gain: 0.12 * v });
        break;

      case 'rifleHeavy':
        noise({ dur: 0.16, gain: 0.55 * v, filter: 'lowpass', freq: 2600, freqEnd: 300, q: 0.7 });
        tone({ freq: 140, endFreq: 55, dur: 0.18, type: 'sine', gain: 0.4 * v });
        break;

      case 'enemy':
        noise({ dur: 0.12, gain: 0.22 * v, filter: 'lowpass', freq: 1600, freqEnd: 300, q: 0.8 });
        tone({ freq: 150, endFreq: 70, dur: 0.1, type: 'sine', gain: 0.14 * v });
        break;

      default: /* pistola */
        noise({ dur: 0.11, gain: 0.45 * v, filter: 'bandpass', freq: 2300, q: 1.1 });
        tone({ freq: 165, endFreq: 70, dur: 0.11, type: 'triangle', gain: 0.28 * v });
        break;
    }
  }

  var SOUNDS = {
    pistol: function () { shot('pistol'); },
    revolver: function () { shot('revolver'); },
    rifle: function () { shot('rifle'); },
    rifleHeavy: function () { shot('rifleHeavy'); },
    shotgun: function () { shot('shotgun'); },
    enemyShot: function () { shot('enemy', 0.9); },

    empty: function () {
      tone({ freq: 1400, endFreq: 900, dur: 0.05, type: 'square', gain: 0.06 });
    },

    reload: function () {
      noise({ dur: 0.05, gain: 0.16, filter: 'highpass', freq: 2500 });
      noise({ dur: 0.06, gain: 0.18, filter: 'highpass', freq: 1800, delay: 0.45 });
      noise({ dur: 0.05, gain: 0.2, filter: 'bandpass', freq: 3200, delay: 0.95 });
    },

    hit: function () {
      tone({ freq: 950, endFreq: 620, dur: 0.06, type: 'square', gain: 0.05 });
      noise({ dur: 0.05, gain: 0.1, filter: 'highpass', freq: 3000 });
    },

    kill: function () {
      tone({ freq: 300, endFreq: 120, dur: 0.18, type: 'sawtooth', gain: 0.08 });
    },

    hurt: function () {
      tone({ freq: 110, endFreq: 55, dur: 0.22, type: 'sine', gain: 0.35 });
      noise({ dur: 0.15, gain: 0.2, filter: 'lowpass', freq: 700 });
    },

    pickup: function () {
      tone({ freq: 660, dur: 0.08, type: 'triangle', gain: 0.12 });
      tone({ freq: 990, dur: 0.1, type: 'triangle', gain: 0.1, delay: 0.07 });
    },

    arrest: function () {
      tone({ freq: 520, dur: 0.09, type: 'square', gain: 0.07 });
      tone({ freq: 780, dur: 0.12, type: 'square', gain: 0.07, delay: 0.1 });
    },

    shout: function () {
      tone({ freq: 240, endFreq: 180, dur: 0.16, type: 'sawtooth', gain: 0.06 });
    },

    wave: function () {
      tone({ freq: 440, dur: 0.16, type: 'sine', gain: 0.12 });
      tone({ freq: 660, dur: 0.2, type: 'sine', gain: 0.12, delay: 0.18 });
      tone({ freq: 880, dur: 0.26, type: 'sine', gain: 0.1, delay: 0.38 });
    },

    warning: function () {
      tone({ freq: 320, dur: 0.22, type: 'square', gain: 0.06 });
      tone({ freq: 250, dur: 0.26, type: 'square', gain: 0.06, delay: 0.26 });
    },

    death: function () {
      tone({ freq: 220, endFreq: 55, dur: 0.9, type: 'sawtooth', gain: 0.14 });
      noise({ dur: 0.8, gain: 0.18, filter: 'lowpass', freq: 800, freqEnd: 120 });
    },

    thunder: function () {
      noise({ dur: 1.4, gain: 0.28, filter: 'lowpass', freq: 600, freqEnd: 80, q: 0.4 });
      tone({ freq: 60, endFreq: 35, dur: 1.2, type: 'sine', gain: 0.18 });
    },

    ui: function () {
      tone({ freq: 720, dur: 0.045, type: 'triangle', gain: 0.05 });
    },

    deny: function () {
      tone({ freq: 200, endFreq: 140, dur: 0.12, type: 'square', gain: 0.05 });
    },

    buy: function () {
      tone({ freq: 560, dur: 0.07, type: 'triangle', gain: 0.1 });
      tone({ freq: 840, dur: 0.09, type: 'triangle', gain: 0.09, delay: 0.06 });
      tone({ freq: 1120, dur: 0.12, type: 'triangle', gain: 0.07, delay: 0.13 });
    }
  };

  function play(name) {
    if (!ready || muted) return;
    var fn = SOUNDS[name];
    if (fn) {
      try {
        fn();
      } catch (e) {
        /* ignora falhas de áudio */
      }
    }
  }

  function setMuted(value) {
    muted = !!value;
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0 : 0.55, ctx.currentTime, 0.05);
    }
  }

  function toggleMute() {
    setMuted(!muted);
    try {
      PRF.Save.set({ muted: muted });
    } catch (e) { /* sem persistência */ }
    return muted;
  }

  PRF.Audio = {
    init: init,
    play: play,
    setMuted: setMuted,
    toggleMute: toggleMute,
    isMuted: function () { return muted; }
  };
})(window);
