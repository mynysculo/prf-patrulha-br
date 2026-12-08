/* =========================================================
   PRF • PATRULHA BR — armamento
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = global.PRF;

  /*
    dmg       dano por projétil
    rpm       cadência de tiro (tiros por minuto)
    spread    dispersão em graus
    pellets   projéteis por disparo
    mag       capacidade do carregador
    reserve   munição reserva inicial
    reload    tempo de recarga (s)
    speed     velocidade do projétil (px/s)
    recoil    empurrão visual da mira
    auto      tiro contínuo segurando o botão
  */
  PRF.WEAPONS = {
    pistola40: {
      id: 'pistola40',
      name: 'PT-840',
      fullName: 'Pistola PT-840',
      caliber: '.40 S&W',
      kind: 'Pistola',
      dmg: 26,
      rpm: 420,
      spread: 2.4,
      pellets: 1,
      mag: 15,
      reserve: 90,
      reload: 1.55,
      speed: 1650,
      recoil: 2.4,
      auto: false,
      sound: 'pistol',
      price: 0,
      body: '#2c3542',
      accent: '#93a7c2',
      desc: 'Armamento de dotação. Equilíbrio entre cadência, controle e precisão.',
      stats: { dano: 42, cadencia: 48, precisao: 72 }
    },

    revolver38: {
      id: 'revolver38',
      name: 'RT-38',
      fullName: 'Revólver Taurus .38',
      caliber: '.38 SPL',
      kind: 'Revólver',
      dmg: 54,
      rpm: 165,
      spread: 1.8,
      pellets: 1,
      mag: 6,
      reserve: 48,
      reload: 2.3,
      speed: 1500,
      recoil: 4.2,
      auto: false,
      sound: 'revolver',
      price: 850,
      body: '#3a3f46',
      accent: '#c9b98f',
      desc: 'Seis tiros de alto impacto. Puniu quem aparece na frente, mas recarrega devagar.',
      stats: { dano: 78, cadencia: 18, precisao: 80 }
    },

    carabina556: {
      id: 'carabina556',
      name: 'C-556',
      fullName: 'Carabina 5.56',
      caliber: '5.56 mm',
      kind: 'Carabina',
      dmg: 19,
      rpm: 760,
      spread: 3.9,
      pellets: 1,
      mag: 30,
      reserve: 180,
      reload: 1.95,
      speed: 1900,
      recoil: 2.1,
      auto: true,
      sound: 'rifle',
      price: 1900,
      body: '#252c33',
      accent: '#7f93ad',
      desc: 'Cadência alta e carregador generoso. Ideal para ondas grandes na rodovia.',
      stats: { dano: 30, cadencia: 92, precisao: 58 }
    },

    espingarda12: {
      id: 'espingarda12',
      name: 'E-12',
      fullName: 'Espingarda Calibre 12',
      caliber: 'Cal. 12',
      kind: 'Espingarda',
      dmg: 14,
      rpm: 72,
      spread: 10,
      pellets: 8,
      mag: 6,
      reserve: 36,
      reload: 2.5,
      speed: 1250,
      recoil: 6.5,
      auto: false,
      sound: 'shotgun',
      price: 2500,
      body: '#3b2b22',
      accent: '#a88b6a',
      desc: 'Oito chumbos por disparo. Devastadora de perto, inútil a longa distância.',
      stats: { dano: 96, cadencia: 14, precisao: 26 }
    },

    fuzil762: {
      id: 'fuzil762',
      name: 'F-762',
      fullName: 'Fuzil 7.62',
      caliber: '7.62 mm',
      kind: 'Fuzil',
      dmg: 44,
      rpm: 500,
      spread: 3.1,
      pellets: 1,
      mag: 20,
      reserve: 120,
      reload: 2.15,
      speed: 2100,
      recoil: 3.6,
      auto: true,
      sound: 'rifleHeavy',
      price: 4200,
      body: '#2a2e33',
      accent: '#6f7f96',
      desc: 'Poder de parada do Exército. A arma definitiva para o chefe do comboio.',
      stats: { dano: 84, cadencia: 62, precisao: 66 }
    }
  };

  PRF.WEAPON_ORDER = ['pistola40', 'revolver38', 'carabina556', 'espingarda12', 'fuzil762'];

  PRF.getWeapon = function (id) {
    return PRF.WEAPONS[id] || PRF.WEAPONS.pistola40;
  };
})(window);
