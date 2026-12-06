'use strict';

const FREE_WEIGHT_KG = 23; // бесплатный вес одного места
const MAX_WEIGHT_KG = 32; // максимальный вес одного места
const MAX_PIECES = 3;
const EXCESS_PER_KG = 30000; // сум за каждый начатый кг сверх нормы
const EXTRA_PIECE_FEE = 150000; // сум за место сверх бесплатных

/** Базовая стратегия тарифа (паттерн «Стратегия»). */
class Tariff {
  freePieces() {
    throw new Error('Не реализовано');
  }

  feeFor(index, weight) {
    const excess = Math.max(0, Math.ceil(weight - FREE_WEIGHT_KG)) * EXCESS_PER_KG;
    const extra = index >= this.freePieces() ? EXTRA_PIECE_FEE : 0;
    return excess + extra;
  }
}

class EconomyTariff extends Tariff {
  freePieces() {
    return 1;
  }
}

class BusinessTariff extends Tariff {
  freePieces() {
    return 2;
  }
}

/** Расчёт платы за багаж по весу мест и классу обслуживания. */
class BaggageFeeCalculator {
  constructor(tariffs = { ECONOMY: new EconomyTariff(), BUSINESS: new BusinessTariff() }) {
    this.tariffs = tariffs;
  }

  calculate(weights, ticketClass) {
    const tariff = this.tariffs[ticketClass];
    if (!tariff) {
      throw new RangeError(`Неизвестный класс обслуживания: ${ticketClass}`);
    }
    if (!Array.isArray(weights) || weights.length < 1 || weights.length > MAX_PIECES) {
      throw new RangeError('Число мест должно быть от 1 до 3');
    }
    const items = weights.map((w, i) => {
      if (typeof w !== 'number' || Number.isNaN(w) || w <= 0 || w > MAX_WEIGHT_KG) {
        throw new RangeError(`Недопустимый вес места ${i + 1}: ${w}`);
      }
      return { index: i + 1, weight: w, fee: tariff.feeFor(i, w) };
    });
    return { items, total: items.reduce((s, it) => s + it.fee, 0) };
  }
}

module.exports = { BaggageFeeCalculator, Tariff, EconomyTariff, BusinessTariff, MAX_WEIGHT_KG, FREE_WEIGHT_KG };
