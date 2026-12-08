/* =========================================================
   PRF • PATRULHA BR — interface
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = global.PRF;
  var U = PRF.U;

  var game = null;
  var els = {};
  var currentScreen = 'title';

  var selected = {
    shift: 'diurno',
    uniform: 'operacional',
    accessory: 'nenhum',
    primary: 'pistola40'
  };

  var hudCache = {};
  var promptCache = null;
  var toastQueue = [];
  var toastTimer = null;

  var TIPS = [
    'Dica: ao apontar a arma para um suspeito ferido, use <kbd>E</kbd> para ordenar a rendição — a prisão paga mais que o abate.',
    'Dica: o rolamento (<kbd>Espaço</kbd>) dá invulnerabilidade breve. Use para cruzar a pista sob fogo.',
    'Dica: a viatura reabastece vida, colete e munição. O tempo de recarga é de 45 segundos.',
    'Dica: no turno noturno a lanterna tática aumenta o alcance da luz. Vale cada crédito.',
    'Dica: atirar em civil custa 200 créditos e mancha o relatório do turno.',
    'Dica: a espingarda calibre 12 é letal a curta distância, mas abre o leque demais a longa distância.',
    'Dica: encerrar o turno pela pausa garante 100% dos créditos acumulados. Cair em serviço, só 40%.'
  ];

  function byId(id) {
    return document.getElementById(id);
  }

  function esc(str) {
    return String(str).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* =========================================================
     INICIALIZAÇÃO
     ========================================================= */
  function init(g) {
    game = g;

    els.overlay = byId('overlay');
    els.hud = byId('hud');
    els.toast = byId('toast');
    els.prompt = byId('promptText');
    els.waveLabel = byId('waveLabel');
    els.wavePill = byId('wavePill');
    els.objective = byId('objectiveText');
    els.shiftCredits = byId('shiftCredits');
    els.payMult = byId('payMult');
    els.weaponName = byId('weaponName');
    els.ammoMag = byId('ammoMag');
    els.ammoRes = byId('ammoRes');
    els.barHp = byId('barHp');
    els.valHp = byId('valHp');
    els.barArmor = byId('barArmor');
    els.valArmor = byId('valArmor');
    els.barStam = byId('barStam');
    els.valStam = byId('valStam');

    els.statCredits = byId('statCredits');
    els.statBest = byId('statBest');
    els.statKills = byId('statKills');
    els.statArrests = byId('statArrests');
    els.titleTip = byId('titleTip');

    els.briefingCredits = byId('briefingCredits');
    els.armoryCredits = byId('armoryCredits');
    els.shiftCards = byId('shiftCards');
    els.uniformCards = byId('uniformCards');
    els.accessoryCards = byId('accessoryCards');
    els.weaponCards = byId('weaponCards');
    els.sumPay = byId('sumPay');
    els.sumWaves = byId('sumWaves');
    els.sumRisk = byId('sumRisk');
    els.sumArmor = byId('sumArmor');
    els.startShiftSub = byId('startShiftSub');

    els.armoryWeapons = byId('armoryWeapons');
    els.armoryGear = byId('armoryGear');
    els.panelWeapons = byId('panelWeapons');
    els.panelGear = byId('panelGear');
    els.tabWeapons = byId('tabWeapons');
    els.tabGear = byId('tabGear');
    els.soundLabel = byId('soundLabel');

    els.resultsEyebrow = byId('resultsEyebrow');
    els.resultsTitle = byId('resultsTitle');
    els.resultsSubtitle = byId('resultsSubtitle');
    els.resultsStats = byId('resultsStats');
    els.resultsBreakdown = byId('resultsBreakdown');
    els.resultsTotal = byId('resultsTotal');

    els.overlay.addEventListener('click', onOverlayClick);

    refreshTitle();
    buildBriefing();
    buildArmory();
    updateSoundLabel();
    showScreen('title');
  }

  function onOverlayClick(e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');
    var id = target.getAttribute('data-id');

    switch (action) {
      case 'briefing': openBriefing(); break;
      case 'armory': openArmory(); break;
      case 'help': showScreen('help'); break;
      case 'back-title': showScreen('title'); refreshTitle(); break;
      case 'start-shift': startShift(); break;
      case 'tab-weapons': switchTab('weapons'); break;
      case 'tab-gear': switchTab('gear'); break;
      case 'select-shift': selectShift(id); break;
      case 'select-uniform': selectUniform(id); break;
      case 'select-accessory': selectAccessory(id); break;
      case 'select-primary': selectPrimary(id); break;
      case 'buy-weapon': buyWeapon(id); break;
      case 'buy-uniform': buyUniform(id); break;
      case 'buy-accessory': buyAccessory(id); break;
      case 'resume': resume(); break;
      case 'restart': restart(); break;
      case 'end-shift': endShift(); break;
      case 'to-menu': toMenu(); break;
      case 'toggle-sound': toggleSound(); break;
      default: break;
    }

    PRF.Audio.play('ui');
  }

  /* =========================================================
     NAVEGAÇÃO
     ========================================================= */
  function showScreen(name) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.remove('is-active');

    if (!name) {
      els.overlay.style.display = 'none';
      currentScreen = null;
      return;
    }

    els.overlay.style.display = 'flex';
    var el = byId('screen-' + name);
    if (el) {
      el.classList.add('is-active');
      el.scrollTop = 0;
    }
    currentScreen = name;

    if (name === 'title') {
      els.hud.classList.add('is-hidden');
    }
  }

  function openBriefing() {
    buildBriefing();
    showScreen('briefing');
  }

  function openArmory() {
    buildArmory();
    showScreen('armory');
  }

  function switchTab(tab) {
    var weapons = tab === 'weapons';
    els.tabWeapons.classList.toggle('is-active', weapons);
    els.tabGear.classList.toggle('is-active', !weapons);
    els.panelWeapons.classList.toggle('is-hidden', !weapons);
    els.panelGear.classList.toggle('is-hidden', weapons);
  }

  /* =========================================================
     TÍTULO
     ========================================================= */
  function refreshTitle() {
    var save = PRF.Save.get();
    els.statCredits.textContent = U.format(save.credits);
    els.statBest.textContent = save.bestWave || 0;
    els.statKills.textContent = U.format(save.kills);
    els.statArrests.textContent = U.format(save.arrests);

    if (els.titleTip) {
      els.titleTip.innerHTML = TIPS[Math.floor(Math.random() * TIPS.length)];
    }
  }

  /* =========================================================
     BRIEFING
     ========================================================= */
  function buildBriefing() {
    var save = PRF.Save.get();

    selected.uniform = save.uniform;
    selected.accessory = save.accessory;
    selected.primary = save.primary;

    els.briefingCredits.textContent = U.format(save.credits);
    renderShiftCards();
    renderUniformCards();
    renderAccessoryCards();
    renderWeaponCards();
    updateSummary();
  }

  function renderShiftCards() {
    var html = '';

    PRF.SHIFT_ORDER.forEach(function (id) {
      var s = PRF.SHIFTS[id];
      html += '<button type="button" class="card ' + (selected.shift === id ? 'is-selected' : '') + '" data-action="select-shift" data-id="' + id + '">' +
        '<div class="card-top">' +
        '<span class="card-tag ' + s.tagClass + '">' + s.tag + '</span>' +
        '<span class="card-check"></span>' +
        '</div>' +
        '<h4>' + esc(s.name) + '</h4>' +
        '<p class="card-sub">' + s.hours + '</p>' +
        '<p class="card-desc">' + esc(s.desc) + '</p>' +
        '<div class="card-meta">' +
        '<span class="gold">x' + s.pay.toFixed(2) + '</span>' +
        '<span>' + s.waves + ' ondas</span>' +
        '<span class="' + (s.risk === 'Moderado' ? '' : 'red') + '">Risco ' + s.risk + '</span>' +
        '</div>' +
        '</button>';
    });

    els.shiftCards.innerHTML = html;
  }

  function renderUniformCards() {
    var save = PRF.Save.get();
    var html = '';

    PRF.UNIFORM_ORDER.forEach(function (id) {
      var u = PRF.UNIFORMS[id];
      var owned = save.ownedUniforms.indexOf(id) !== -1;
      var selectedClass = selected.uniform === id ? 'is-selected' : '';

      html += '<button type="button" class="card ' + selectedClass + (owned ? '' : ' is-locked') + '" data-action="select-uniform" data-id="' + id + '">' +
        '<div class="card-top">' +
        (owned ? '<span class="card-tag is-green">DISPONÍVEL</span>' : '<span class="card-tag">BLOQUEADO</span>') +
        '<span class="card-check"></span>' +
        '</div>' +
        '<h4>' + esc(u.name) + '</h4>' +
        '<div class="card-meta">' +
        '<span>' + (u.armor > 0 ? '+' + u.armor + ' colete' : 'sem colete') + '</span>' +
        '<span>Vel. ' + Math.round(u.speed * 100) + '%</span>' +
        (owned ? '' : '<span class="gold">' + U.format(u.price) + ' cr</span>') +
        '</div>' +
        '</button>';
    });

    els.uniformCards.innerHTML = html;
  }

  function renderAccessoryCards() {
    var save = PRF.Save.get();
    var html = '';

    PRF.ACCESSORY_ORDER.forEach(function (id) {
      var a = PRF.ACCESSORIES[id];
      var owned = save.ownedAccessories.indexOf(id) !== -1;

      html += '<button type="button" class="card ' + (selected.accessory === id ? 'is-selected' : '') + '" data-action="select-accessory" data-id="' + id + '">' +
        '<div class="card-top">' +
        '<span class="card-tag">' + (a.armorBonus > 0 ? '+' + a.armorBonus + ' COLETE' : a.vision > 1 ? '+LUZ' : 'PADRÃO') + '</span>' +
        '<span class="card-check"></span>' +
        '</div>' +
        '<h4>' + esc(a.name) + '</h4>' +
        (owned ? '' : '<div class="card-meta"><span class="gold">' + U.format(a.price) + ' cr</span></div>') +
        '</button>';
    });

    els.accessoryCards.innerHTML = html;
  }

  function renderWeaponCards() {
    var save = PRF.Save.get();
    var html = '';

    PRF.WEAPON_ORDER.forEach(function (id) {
      var w = PRF.WEAPONS[id];
      var owned = save.ownedWeapons.indexOf(id) !== -1;

      html += '<button type="button" class="card ' + (selected.primary === id ? 'is-selected' : '') + '" data-action="select-primary" data-id="' + id + '">' +
        '<div class="card-top">' +
        '<span class="card-tag">' + esc(w.kind) + '</span>' +
        '<span class="card-check"></span>' +
        '</div>' +
        '<h4>' + esc(w.fullName) + '</h4>' +
        '<p class="card-sub">' + esc(w.caliber) + '</p>' +
        '<div class="card-meta">' +
        '<span>Dano ' + w.stats.dano + '</span>' +
        '<span>Cad. ' + w.stats.cadencia + '</span>' +
        '<span>Prec. ' + w.stats.precisao + '</span>' +
        (owned ? '' : '<span class="gold">' + U.format(w.price) + ' cr</span>') +
        '</div>' +
        '</button>';
    });

    els.weaponCards.innerHTML = html;
  }

  function selectShift(id) {
    selected.shift = id;
    renderShiftCards();
    updateSummary();
  }

  function selectUniform(id) {
    var save = PRF.Save.get();
    if (save.ownedUniforms.indexOf(id) === -1) {
      toast('Fardamento bloqueado — compre no arsenal', 'bad');
      openArmory();
      return;
    }
    selected.uniform = id;
    renderUniformCards();
    updateSummary();
  }

  function selectAccessory(id) {
    var save = PRF.Save.get();
    if (save.ownedAccessories.indexOf(id) === -1) {
      toast('Acessório bloqueado — compre no arsenal', 'bad');
      openArmory();
      return;
    }
    selected.accessory = id;
    renderAccessoryCards();
    updateSummary();
  }

  function selectPrimary(id) {
    var save = PRF.Save.get();
    if (save.ownedWeapons.indexOf(id) === -1) {
      toast('Arma bloqueada — compre no arsenal', 'bad');
      openArmory();
      return;
    }
    selected.primary = id;
    renderWeaponCards();
    updateSummary();
  }

  function updateSummary() {
    var shift = PRF.getShift(selected.shift);
    var uniform = PRF.getUniform(selected.uniform);
    var acc = PRF.getAccessory(selected.accessory);

    els.sumPay.textContent = 'x' + shift.pay.toFixed(2);
    els.sumPay.classList.add('is-gold');
    els.sumWaves.textContent = shift.waves;
    els.sumRisk.textContent = shift.risk;
    els.sumArmor.textContent = (100 + uniform.armor + acc.armorBonus) + ' pts';

    els.startShiftSub.textContent = shift.name + ' • ' + uniform.name + ' • ' + PRF.getWeapon(selected.primary).name;
  }

  function startShift() {
    PRF.Save.set({
      uniform: selected.uniform,
      accessory: selected.accessory,
      primary: selected.primary
    });

    showScreen(null);
    els.hud.classList.remove('is-hidden');
    resetHudCache();

    game.startShift(selected.shift, {
      uniform: selected.uniform,
      accessory: selected.accessory,
      primary: selected.primary
    });
  }

  /* =========================================================
     ARSENAL
     ========================================================= */
  function buildArmory() {
    var save = PRF.Save.get();
    els.armoryCredits.textContent = U.format(save.credits);
    renderArmoryWeapons(save);
    renderArmoryGear(save);
  }

  function statBar(label, value) {
    return '<div class="mini-stat"><span>' + label + '</span><div class="mini-bar"><i style="width:' + value + '%"></i></div><b>' + value + '</b></div>';
  }

  function renderArmoryWeapons(save) {
    var html = '';

    PRF.WEAPON_ORDER.forEach(function (id) {
      var w = PRF.WEAPONS[id];
      var owned = save.ownedWeapons.indexOf(id) !== -1;
      var equipped = save.primary === id;

      html += '<article class="armory-card ' + (equipped ? 'is-equipped' : '') + '">' +
        '<div class="ac-head"><div><h4>' + esc(w.fullName) + '</h4><p class="ac-sub">' + esc(w.kind) + ' • ' + esc(w.caliber) + '</p></div></div>' +
        '<p class="ac-desc">' + esc(w.desc) + '</p>' +
        '<div class="mini-stats">' +
        statBar('Dano', w.stats.dano) +
        statBar('Cadência', w.stats.cadencia) +
        statBar('Precisão', w.stats.precisao) +
        '</div>' +
        '<div class="ac-foot">' +
        (owned ? '<span class="ac-price is-owned">ADQUIRIDA</span>' : '<span class="ac-price">' + U.format(w.price) + ' cr</span>') +
        (owned
          ? '<button type="button" class="ac-btn ' + (equipped ? 'is-equipped' : 'is-equip') + '" data-action="buy-weapon" data-id="' + id + '" ' + (equipped ? 'disabled' : '') + '>' + (equipped ? 'Equipada' : 'Equipar') + '</button>'
          : '<button type="button" class="ac-btn" data-action="buy-weapon" data-id="' + id + '" ' + (save.credits < w.price ? 'disabled' : '') + '>Comprar</button>') +
        '</div>' +
        '</article>';
    });

    els.armoryWeapons.innerHTML = html;
  }

  function renderArmoryGear(save) {
    var html = '';

    PRF.UNIFORM_ORDER.forEach(function (id) {
      var u = PRF.UNIFORMS[id];
      var owned = save.ownedUniforms.indexOf(id) !== -1;
      var equipped = save.uniform === id;

      html += '<article class="armory-card ' + (equipped ? 'is-equipped' : '') + '">' +
        '<div class="ac-head"><div><h4>Fardamento ' + esc(u.name) + '</h4><p class="ac-sub">Uniforme operacional</p></div></div>' +
        '<p class="ac-desc">' + esc(u.desc) + '</p>' +
        '<div class="mini-stats">' +
        statBar('Mobilidade', u.stats.mobilidade) +
        statBar('Proteção', u.stats.protecao) +
        '</div>' +
        '<div class="ac-foot">' +
        (owned ? '<span class="ac-price is-owned">ADQUIRIDO</span>' : '<span class="ac-price">' + U.format(u.price) + ' cr</span>') +
        (owned
          ? '<button type="button" class="ac-btn ' + (equipped ? 'is-equipped' : 'is-equip') + '" data-action="buy-uniform" data-id="' + id + '" ' + (equipped ? 'disabled' : '') + '>' + (equipped ? 'Em uso' : 'Equipar') + '</button>'
          : '<button type="button" class="ac-btn" data-action="buy-uniform" data-id="' + id + '" ' + (save.credits < u.price ? 'disabled' : '') + '>Comprar</button>') +
        '</div>' +
        '</article>';
    });

    PRF.ACCESSORY_ORDER.forEach(function (id) {
      if (id === 'nenhum') return;
      var a = PRF.ACCESSORIES[id];
      var owned = save.ownedAccessories.indexOf(id) !== -1;
      var equipped = save.accessory === id;

      html += '<article class="armory-card ' + (equipped ? 'is-equipped' : '') + '">' +
        '<div class="ac-head"><div><h4>' + esc(a.name) + '</h4><p class="ac-sub">Acessório</p></div></div>' +
        '<p class="ac-desc">' + esc(a.desc) + '</p>' +
        '<div class="mini-stats">' +
        statBar('Proteção', a.armorBonus > 0 ? Math.round((a.armorBonus / 65) * 100) : 0) +
        statBar('Visão', Math.round((a.vision - 1) * 100)) +
        '</div>' +
        '<div class="ac-foot">' +
        (owned ? '<span class="ac-price is-owned">ADQUIRIDO</span>' : '<span class="ac-price">' + U.format(a.price) + ' cr</span>') +
        (owned
          ? '<button type="button" class="ac-btn ' + (equipped ? 'is-equipped' : 'is-equip') + '" data-action="buy-accessory" data-id="' + id + '" ' + (equipped ? 'disabled' : '') + '>' + (equipped ? 'Em uso' : 'Equipar') + '</button>'
          : '<button type="button" class="ac-btn" data-action="buy-accessory" data-id="' + id + '" ' + (save.credits < a.price ? 'disabled' : '') + '>Comprar</button>') +
        '</div>' +
        '</article>';
    });

    els.armoryGear.innerHTML = html;
  }

  function buyWeapon(id) {
    var w = PRF.WEAPONS[id];
    var save = PRF.Save.get();

    if (!w) return;

    if (save.ownedWeapons.indexOf(id) !== -1) {
      save.primary = id;
      PRF.Save.save();
      PRF.Audio.play('ui');
      toast('Arma equipada: ' + w.fullName, 'good');
      buildArmory();
      return;
    }

    if (save.credits < w.price) {
      PRF.Audio.play('deny');
      toast('Créditos insuficientes para ' + w.fullName, 'bad');
      return;
    }

    save.credits -= w.price;
    save.ownedWeapons.push(id);
    save.primary = id;
    PRF.Save.save();

    PRF.Audio.play('buy');
    toast(w.fullName + ' adquirida e equipada', 'good');
    buildArmory();
  }

  function buyUniform(id) {
    var u = PRF.UNIFORMS[id];
    var save = PRF.Save.get();

    if (!u) return;

    if (save.ownedUniforms.indexOf(id) !== -1) {
      save.uniform = id;
      PRF.Save.save();
      PRF.Audio.play('ui');
      toast('Fardamento equipado: ' + u.name, 'good');
      buildArmory();
      return;
    }

    if (save.credits < u.price) {
      PRF.Audio.play('deny');
      toast('Créditos insuficientes para o fardamento ' + u.name, 'bad');
      return;
    }

    save.credits -= u.price;
    save.ownedUniforms.push(id);
    save.uniform = id;
    PRF.Save.save();

    PRF.Audio.play('buy');
    toast('Fardamento ' + u.name + ' adquirido', 'good');
    buildArmory();
  }

  function buyAccessory(id) {
    var a = PRF.ACCESSORIES[id];
    var save = PRF.Save.get();

    if (!a) return;

    if (save.ownedAccessories.indexOf(id) !== -1) {
      save.accessory = id;
      PRF.Save.save();
      PRF.Audio.play('ui');
      toast('Acessório equipado: ' + a.name, 'good');
      buildArmory();
      return;
    }

    if (save.credits < a.price) {
      PRF.Audio.play('deny');
      toast('Créditos insuficientes para ' + a.name, 'bad');
      return;
    }

    save.credits -= a.price;
    save.ownedAccessories.push(id);
    save.accessory = id;
    PRF.Save.save();

    PRF.Audio.play('buy');
    toast(a.name + ' adquirido', 'good');
    buildArmory();
  }

  /* =========================================================
     HUD
     ========================================================= */
  function resetHudCache() {
    hudCache = {};
    promptCache = null;
    els.objective.textContent = 'Responda à ocorrência';
    els.waveLabel.textContent = 'ONDA 1 / 5';
    els.shiftCredits.textContent = '0';
    els.payMult.textContent = 'x1.00';
    els.toast.classList.remove('is-visible');
    toastQueue.length = 0;
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  function updateHUD(g) {
    var p = g.player;
    if (!p) return;

    var hpPct = Math.max(0, (p.hp / p.maxHp) * 100);
    var armorPct = p.maxArmor > 0 ? Math.max(0, (p.armor / p.maxArmor) * 100) : 0;
    var stamPct = Math.max(0, (p.stamina / p.staminaMax) * 100);

    if (hudCache.hp !== hpPct) {
      hudCache.hp = hpPct;
      els.barHp.style.width = hpPct + '%';
      els.valHp.textContent = Math.ceil(p.hp);
    }
    if (hudCache.armor !== armorPct) {
      hudCache.armor = armorPct;
      els.barArmor.style.width = armorPct + '%';
      els.valArmor.textContent = Math.ceil(p.armor);
    }
    if (hudCache.stam !== stamPct) {
      hudCache.stam = stamPct;
      els.barStam.style.width = stamPct + '%';
      els.valStam.textContent = Math.ceil(p.stamina);
    }

    var waveText = 'ONDA ' + Math.max(1, g.wave) + ' / ' + g.shift.waves;
    if (hudCache.wave !== waveText) {
      hudCache.wave = waveText;
      els.waveLabel.textContent = waveText;
      els.wavePill.classList.toggle('is-danger', g.wave === g.shift.waves);
    }

    var creditsText = U.format(g.shiftCredits);
    if (hudCache.credits !== creditsText) {
      hudCache.credits = creditsText;
      els.shiftCredits.textContent = creditsText;
    }

    var multText = 'x' + g.shift.pay.toFixed(2);
    if (hudCache.mult !== multText) {
      hudCache.mult = multText;
      els.payMult.textContent = multText;
    }

    var w = p.currentWeapon();
    if (hudCache.weapon !== w.def.id) {
      hudCache.weapon = w.def.id;
      els.weaponName.textContent = w.def.name;
    }

    var ammoKey = w.mag + '/' + w.reserve + (w.reloading ? 'r' : '');
    if (hudCache.ammo !== ammoKey) {
      hudCache.ammo = ammoKey;
      els.ammoMag.textContent = w.reloading ? '··' : w.mag;
      els.ammoMag.classList.toggle('is-empty', !w.reloading && w.mag === 0);
      els.ammoRes.textContent = w.reserve;
    }
  }

  function setObjective(text) {
    if (els.objective.textContent !== text) els.objective.textContent = text;
  }

  function setPrompt(html) {
    if (promptCache === html) return;
    promptCache = html;
    if (!html) {
      els.prompt.classList.remove('is-visible');
      els.prompt.innerHTML = '';
    } else {
      els.prompt.innerHTML = html;
      els.prompt.classList.add('is-visible');
    }
  }

  function toast(text, kind) {
    toastQueue.push({ text: text, kind: kind || '' });
    if (!toastTimer) nextToast();
  }

  function nextToast() {
    if (!toastQueue.length) {
      els.toast.classList.remove('is-visible');
      toastTimer = null;
      return;
    }

    var item = toastQueue.shift();
    els.toast.textContent = item.text;
    els.toast.className = 'toast is-visible' + (item.kind ? ' is-' + item.kind : '');

    toastTimer = setTimeout(nextToast, 2500);
  }

  /* =========================================================
     PAUSA / FIM DE TURNO
     ========================================================= */
  function togglePause() {
    if (game.state === 'playing') {
      game.state = 'paused';
      showScreen('pause');
    } else if (game.state === 'paused') {
      resume();
    }
  }

  function resume() {
    if (game.state !== 'paused') return;
    game.state = 'playing';
    showScreen(null);
    PRF.Input.clearAll();
    toast('Patrulha retomada', 'gold');
  }

  function restart() {
    var shiftId = selected.shift;
    var loadout = {
      uniform: selected.uniform,
      accessory: selected.accessory,
      primary: selected.primary
    };
    showScreen(null);
    els.hud.classList.remove('is-hidden');
    resetHudCache();
    game.startShift(shiftId, loadout);
    toast('Turno reiniciado', 'gold');
  }

  function endShift() {
    if (game.state === 'playing' || game.state === 'paused') {
      game.endShift('retreat');
    }
  }

  function toMenu() {
    game.state = 'menu';
    game.player = null;
    game.enemies = [];
    game.bullets = [];
    game.pickups = [];
    game.civilians = [];
    game.particles = [];
    game.texts = [];
    game.bodies = [];
    game.waveActive = false;
    game.intermission = 0;
    els.hud.classList.add('is-hidden');
    setPrompt('');
    buildMenuScene();
    showScreen('title');
    refreshTitle();
  }

  function buildMenuScene() {
    game.buildMenuScene();
  }

  function toggleSound() {
    var muted = PRF.Audio.toggleMute();
    updateSoundLabel();
    toast(muted ? 'Som desativado' : 'Som ativado', 'gold');
  }

  function updateSoundLabel() {
    if (!els.soundLabel) return;
    els.soundLabel.textContent = 'Som: ' + (PRF.Audio.isMuted() ? 'desligado' : 'ligado');
  }

  /* =========================================================
     RESULTADOS
     ========================================================= */
  function showResults(data) {
    var down = data.reason === 'down';

    els.resultsEyebrow.textContent = down ? 'Ocorrência crítica' : 'Relatório de ocorrência';
    els.resultsTitle.textContent = down ? 'Oficial abatido' : 'Turno concluído';
    els.resultsSubtitle.textContent = down
      ? 'Você caiu em serviço na BR-101. A viatura de apoio chegou tarde e 60% dos créditos do turno foram retidos.'
      : 'BR-101 liberada. Relatório aprovado pela supervisão da unidade.';

    var stats = data.stats;

    els.resultsStats.innerHTML =
      '<div class="result-stat"><span>ABATES</span><b>' + stats.kills + '</b></div>' +
      '<div class="result-stat"><span>PRISÕES</span><b>' + stats.arrests + '</b></div>' +
      '<div class="result-stat"><span>PRECISÃO</span><b>' + data.accuracy + '%</b></div>' +
      '<div class="result-stat"><span>ONDAS</span><b>' + data.wave + '/' + data.totalWaves + '</b></div>';

    var rows = '';
    rows += '<div><span>Turno</span><b>' + esc(data.shift.name) + ' (x' + data.shift.pay.toFixed(2) + ')</b></div>';
    rows += '<div><span>Abates</span><b>' + stats.kills + '</b></div>';
    rows += '<div><span>Prisões</span><b>' + stats.arrests + '</b></div>';

    if (stats.civils > 0) {
      rows += '<div class="neg"><span>Civis atingidos</span><b>' + stats.civils + '</b></div>';
    }

    rows += '<div class="pos"><span>Total bruto do turno</span><b>' + U.format(data.gross) + ' cr</b></div>';

    if (data.penalty > 0) {
      rows += '<div class="neg"><span>Retenção por queda em serviço</span><b>-' + U.format(data.penalty) + ' cr</b></div>';
    }

    els.resultsBreakdown.innerHTML = rows;
    els.resultsTotal.textContent = '+' + U.format(data.net);
    els.resultsTotal.style.color = data.net > 0 ? '' : '#ff9aa5';

    els.hud.classList.add('is-hidden');
    setPrompt('');
    showScreen('results');
    refreshTitle();
  }

  function onShiftStart(g) {
    els.hud.classList.remove('is-hidden');
    resetHudCache();
    setObjective('Neutralize a ocorrência na BR-101');
    toast(g.shift.name + ' iniciado • ' + g.shift.waves + ' ondas', 'gold');
  }

  PRF.UI = {
    init: init,
    updateHUD: updateHUD,
    setObjective: setObjective,
    setPrompt: setPrompt,
    toast: toast,
    showResults: showResults,
    onShiftStart: onShiftStart,
    togglePause: togglePause,
    syncSound: updateSoundLabel,
    showScreen: showScreen,
    refreshTitle: refreshTitle,
    getScreen: function () { return currentScreen; },
    getSelection: function () { return selected; }
  };
})(window);
