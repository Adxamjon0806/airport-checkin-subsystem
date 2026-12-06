'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { BaggageFeeCalculator } = require('../src/services/BaggageFeeCalculator');

const calc = new BaggageFeeCalculator();
const total = (weights, cls = 'ECONOMY') => calc.calculate(weights, cls).total;

// ---- допустимые классы эквивалентности
test('TC-B01 V1,V3,V4: одно место 20 кг, эконом — бесплатно', () => assert.strictEqual(total([20]), 0));
test('TC-B02 V2: одно место 30 кг, эконом — 7 кг сверх нормы', () => assert.strictEqual(total([30]), 7 * 30000));
test('TC-B03 V3: два места по 20 кг, эконом — второе место платное', () => assert.strictEqual(total([20, 20]), 150000));
test('TC-B04 V5: два места, бизнес — два бесплатных, 2 кг сверх нормы', () => assert.strictEqual(total([20, 25], 'BUSINESS'), 2 * 30000));

// ---- недопустимые классы эквивалентности
test('TC-B05 I1: вес 0 — ошибка', () => assert.throws(() => total([0]), RangeError));
test('TC-B06 I1: отрицательный вес — ошибка', () => assert.throws(() => total([-5]), RangeError));
test('TC-B07 I2: вес 33 кг — ошибка', () => assert.throws(() => total([33]), RangeError));
test('TC-B08 I3: вес не число — ошибка', () => assert.throws(() => total(['abc']), RangeError));
test('TC-B09 I4: пустой список мест — ошибка', () => assert.throws(() => total([]), RangeError));
test('TC-B10 I5: четыре места — ошибка', () => assert.throws(() => total([10, 10, 10, 10]), RangeError));
test('TC-B11 I7: неизвестный класс обслуживания — ошибка', () => assert.throws(() => total([10], 'FIRST'), RangeError));

// ---- граничные значения веса и числа мест
test('TC-B12 граница 0,1 кг — допустимо', () => assert.strictEqual(total([0.1]), 0));
test('TC-B13 граница 23 кг — бесплатно', () => assert.strictEqual(total([23]), 0));
test('TC-B14 граница 23,1 кг — один начатый кг сверх нормы', () => assert.strictEqual(total([23.1]), 30000));
test('TC-B15 граница 32 кг — допустимо', () => assert.strictEqual(total([32]), 9 * 30000));
test('TC-B16 граница 32,1 кг — ошибка', () => assert.throws(() => total([32.1]), RangeError));
test('TC-B17 граница 3 места — допустимо', () => assert.strictEqual(total([10, 10, 10]), 2 * 150000));
