/* =========================================================
   PRF • PATRULHA BR — progresso salvo no navegador
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = global.PRF;
  var KEY = 'prf-patrulha-br-v1';

  var DEFAULTS = {
    credits: 0,
    ownedWeapons: ['pistola40'],
    ownedUniforms: ['operacional'],
    ownedAccessories: ['nenhum'],
    primary: 'pistola40',
    uniform: 'operacional',
    accessory: 'nenhum',
    bestWave: 0,
    kills: 0,
    arrests: 0,
    shifts: 0,
    bestCredits: 0,
    muted: false
  };

  var data = null;

  function cloneDefaults() {
    return {
      credits: DEFAULTS.credits,
      ownedWeapons: DEFAULTS.ownedWeapons.slice(),
      ownedUniforms: DEFAULTS.ownedUniforms.slice(),
      ownedAccessories: DEFAULTS.ownedAccessories.slice(),
      primary: DEFAULTS.primary,
      uniform: DEFAULTS.uniform,
      accessory: DEFAULTS.accessory,
      bestWave: DEFAULTS.bestWave,
      kills: DEFAULTS.kills,
      arrests: DEFAULTS.arrests,
      shifts: DEFAULTS.shifts,
      bestCredits: DEFAULTS.bestCredits,
      muted: DEFAULTS.muted
    };
  }

  function load() {
    var raw = null;
    try {
      raw = global.localStorage.getItem(KEY);
    } catch (e) {
      raw = null;
    }

    var base = cloneDefaults();
    if (!raw) {
      data = base;
      return data;
    }

    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') throw new Error('save inválido');

      data = base;
      data.credits = Math.max(0, Number(parsed.credits) || 0);
      data.bestWave = Math.max(0, Number(parsed.bestWave) || 0);
      data.kills = Math.max(0, Number(parsed.kills) || 0);
      data.arrests = Math.max(0, Number(parsed.arrests) || 0);
      data.shifts = Math.max(0, Number(parsed.shifts) || 0);
      data.bestCredits = Math.max(0, Number(parsed.bestCredits) || 0);
      data.muted = !!parsed.muted;

      if (Array.isArray(parsed.ownedWeapons)) {
        data.ownedWeapons = parsed.ownedWeapons.filter(function (id) {
          return !!PRF.WEAPONS[id];
        });
        if (data.ownedWeapons.indexOf('pistola40') === -1) data.ownedWeapons.unshift('pistola40');
      }
      if (Array.isArray(parsed.ownedUniforms)) {
        data.ownedUniforms = parsed.ownedUniforms.filter(function (id) {
          return !!PRF.UNIFORMS[id];
        });
        if (data.ownedUniforms.indexOf('operacional') === -1) data.ownedUniforms.unshift('operacional');
      }
      if (Array.isArray(parsed.ownedAccessories)) {
        data.ownedAccessories = parsed.ownedAccessories.filter(function (id) {
          return !!PRF.ACCESSORIES[id];
        });
        if (data.ownedAccessories.indexOf('nenhum') === -1) data.ownedAccessories.unshift('nenhum');
      }

      if (PRF.WEAPONS[parsed.primary] && data.ownedWeapons.indexOf(parsed.primary) !== -1) {
        data.primary = parsed.primary;
      }
      if (PRF.UNIFORMS[parsed.uniform] && data.ownedUniforms.indexOf(parsed.uniform) !== -1) {
        data.uniform = parsed.uniform;
      }
      if (PRF.ACCESSORIES[parsed.accessory] && data.ownedAccessories.indexOf(parsed.accessory) !== -1) {
        data.accessory = parsed.accessory;
      }
    } catch (e) {
      data = base;
    }

    return data;
  }

  function get() {
    if (!data) load();
    return data;
  }

  function save() {
    try {
      global.localStorage.setItem(KEY, JSON.stringify(get()));
    } catch (e) {
      /* modo privado ou quota cheia: o jogo continua sem persistir */
    }
  }

  function set(patch) {
    var d = get();
    Object.keys(patch || {}).forEach(function (k) {
      d[k] = patch[k];
    });
    save();
    return d;
  }

  function addCredits(amount) {
    var d = get();
    d.credits = Math.max(0, Math.round(d.credits + amount));
    save();
    return d.credits;
  }

  function reset() {
    data = cloneDefaults();
    save();
    return data;
  }

  PRF.Save = {
    load: load,
    get: get,
    set: set,
    save: save,
    addCredits: addCredits,
    reset: reset,
    defaults: DEFAULTS
  };
})(window);
