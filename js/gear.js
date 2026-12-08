/* =========================================================
   PRF • PATRULHA BR — turnos, fardamento e acessórios
   ========================================================= */
(function (global) {
  'use strict';

  var PRF = global.PRF;

  PRF.UNIFORMS = {
    operacional: {
      id: 'operacional',
      name: 'Operacional',
      short: 'OP',
      speed: 1.0,
      armor: 0,
      reduction: 0,
      price: 0,
      desc: 'Farda azul-marinho de rotina. Máxima mobilidade, sem proteção extra.',
      body: '#1d3a63',
      trim: '#f5c451',
      vest: '#142b4a',
      stats: { mobilidade: 100, protecao: 10 }
    },

    tatico: {
      id: 'tatico',
      name: 'Tático',
      short: 'TAT',
      speed: 0.93,
      armor: 45,
      reduction: 0.06,
      price: 1400,
      desc: 'Farda de combate com joelheiras e porta-carregadores. Equilíbrio entre proteção e mobilidade.',
      body: '#1b2c3f',
      trim: '#e8b53c',
      vest: '#0f1e30',
      stats: { mobilidade: 78, protecao: 52 }
    },

    choque: {
      id: 'choque',
      name: 'Choque',
      short: 'CHO',
      speed: 0.82,
      armor: 85,
      reduction: 0.14,
      price: 3000,
      desc: 'Fardamento pesado de tropa de choque. Lento, mas aguenta um cerco inteiro.',
      body: '#232b36',
      trim: '#d9a72c',
      vest: '#151b24',
      stats: { mobilidade: 52, protecao: 92 }
    }
  };

  PRF.UNIFORM_ORDER = ['operacional', 'tatico', 'choque'];

  PRF.ACCESSORIES = {
    nenhum: {
      id: 'nenhum',
      name: 'Sem acessório',
      short: '—',
      armorBonus: 0,
      vision: 1,
      price: 0,
      desc: 'Nenhum equipamento adicional.'
    },
    colete2: {
      id: 'colete2',
      name: 'Colete Nível II',
      short: 'C-II',
      armorBonus: 35,
      vision: 1,
      price: 700,
      desc: 'Proteção balística nível II. Absorve os primeiros tiros de pistola.'
    },
    colete3: {
      id: 'colete3',
      name: 'Colete Nível III',
      short: 'C-III',
      armorBonus: 65,
      vision: 1,
      price: 1600,
      desc: 'Placas rígidas nível III. Suporta fuzil e escopeta à queima-roupa.'
    },
    lanterna: {
      id: 'lanterna',
      name: 'Lanterna Tática',
      short: 'LT',
      armorBonus: 0,
      vision: 1.45,
      price: 550,
      desc: 'Feixe de luz mais largo e longo. Essencial no turno noturno.'
    }
  };

  PRF.ACCESSORY_ORDER = ['nenhum', 'colete2', 'colete3', 'lanterna'];

  /*
    waves: quantidade de ondas do turno
    pay: multiplicador de pagamento
    diff: multiplicador de dificuldade (vida/dano dos inimigos)
    dark: opacidade da escuridão (0 = dia)
    rain: chuva + relâmpagos
  */
  PRF.SHIFTS = {
    diurno: {
      id: 'diurno',
      name: 'Turno Diurno',
      hours: '06:00 — 18:00',
      tag: 'RECOMENDADO',
      tagClass: 'is-green',
      pay: 1.0,
      diff: 1.0,
      waves: 5,
      dark: 0,
      rain: false,
      desc: 'Sol a pino na BR-101, tráfego pesado e visibilidade total. Ocorrências moderadas.',
      risk: 'Moderado'
    },

    noturno: {
      id: 'noturno',
      name: 'Turno Noturno',
      hours: '18:00 — 06:00',
      tag: '+40% PAGAMENTO',
      tagClass: 'is-gold',
      pay: 1.4,
      diff: 1.18,
      waves: 5,
      dark: 0.66,
      rain: false,
      desc: 'Escuridão, faróis e lanternas. Suspeitos mais agressivos e emboscadas na pista.',
      risk: 'Alto'
    },

    blitz: {
      id: 'blitz',
      name: 'Operação Blitz',
      hours: '00:00 — 04:00',
      tag: 'ALTO RISCO',
      tagClass: 'is-red',
      pay: 1.75,
      diff: 1.35,
      waves: 6,
      dark: 0.46,
      rain: true,
      desc: 'Chuva forte, relâmpagos e comboio armado na rodovia. Uma onda extra e pagamento máximo.',
      risk: 'Extremo'
    }
  };

  PRF.SHIFT_ORDER = ['diurno', 'noturno', 'blitz'];

  PRF.getUniform = function (id) {
    return PRF.UNIFORMS[id] || PRF.UNIFORMS.operacional;
  };

  PRF.getAccessory = function (id) {
    return PRF.ACCESSORIES[id] || PRF.ACCESSORIES.nenhum;
  };

  PRF.getShift = function (id) {
    return PRF.SHIFTS[id] || PRF.SHIFTS.diurno;
  };
})(window);
