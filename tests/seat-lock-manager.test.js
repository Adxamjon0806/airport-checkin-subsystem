'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { SeatLockManager, InMemoryStore, TTL_MS } = require('../src/services/SeatLockManager');
const { FakeClock } = require('./helpers');

// Драйвер: создаёт менеджер с заглушками хранилища (вместо Redis) и часов
function driver() {
  const clock = new FakeClock('2026-12-09T10:00:00Z');
  const store = new InMemoryStore();
  return { clock, store, locks: new SeatLockManager(store, clock) };
}

test('TC-L01 свободное место блокируется', () => {
  const { locks } = driver();
  assert.strictEqual(locks.lock('F1', '12A', 'PNR001'), true);
  assert.strictEqual(locks.ownerOf('F1', '12A'), 'PNR001');
});

test('TC-L02 чужую блокировку занять нельзя', () => {
  const { locks } = driver();
  locks.lock('F1', '12A', 'PNR001');
  assert.strictEqual(locks.lock('F1', '12A', 'PNR002'), false);
});

test('TC-L03 владелец может повторно заблокировать место (продление)', () => {
  const { locks, clock } = driver();
  locks.lock('F1', '12A', 'PNR001');
  clock.advance(5 * 60 * 1000);
  assert.strictEqual(locks.lock('F1', '12A', 'PNR001'), true);
  clock.advance(8 * 60 * 1000); // 13 мин от первой блокировки, но 8 от продления
  assert.strictEqual(locks.ownerOf('F1', '12A'), 'PNR001');
});

test('TC-L04 граница TTL: через 9 мин 59 с место ещё занято', () => {
  const { locks, clock } = driver();
  locks.lock('F1', '12A', 'PNR001');
  clock.advance(TTL_MS - 1000);
  assert.strictEqual(locks.lock('F1', '12A', 'PNR002'), false);
});

test('TC-L05 граница TTL: через 10 мин место свободно', () => {
  const { locks, clock } = driver();
  locks.lock('F1', '12A', 'PNR001');
  clock.advance(TTL_MS);
  assert.strictEqual(locks.ownerOf('F1', '12A'), null);
  assert.strictEqual(locks.lock('F1', '12A', 'PNR002'), true);
});

test('TC-L06 release: не владелец не может снять блокировку', () => {
  const { locks } = driver();
  locks.lock('F1', '12A', 'PNR001');
  assert.strictEqual(locks.release('F1', '12A', 'PNR002'), false);
  assert.strictEqual(locks.ownerOf('F1', '12A'), 'PNR001');
});

test('TC-L07 release: владелец освобождает место для другого', () => {
  const { locks } = driver();
  locks.lock('F1', '12A', 'PNR001');
  assert.strictEqual(locks.release('F1', '12A', 'PNR001'), true);
  assert.strictEqual(locks.lock('F1', '12A', 'PNR002'), true);
});

test('TC-L08 блокировки разных мест и рейсов независимы', () => {
  const { locks } = driver();
  assert.strictEqual(locks.lock('F1', '12A', 'PNR001'), true);
  assert.strictEqual(locks.lock('F1', '12B', 'PNR002'), true);
  assert.strictEqual(locks.lock('F2', '12A', 'PNR003'), true);
});

test('TC-L09 одновременные попытки: из 100 владельцев успешна ровно одна', () => {
  const { locks } = driver();
  let ok = 0;
  for (let i = 0; i < 100; i += 1) {
    if (locks.lock('F1', '12A', `PNR${i}`)) ok += 1;
  }
  assert.strictEqual(ok, 1);
});

test('TC-L10 isOwnedBy: владелец подтверждается, чужой и истёкший — нет', () => {
  const { clock, locks } = driver();
  locks.lock('F1', '12B', 'PNR001');
  assert.strictEqual(locks.isOwnedBy('F1', '12B', 'PNR001'), true);
  assert.strictEqual(locks.isOwnedBy('F1', '12B', 'PNR002'), false);
  clock.advance(TTL_MS + 1);
  assert.strictEqual(locks.isOwnedBy('F1', '12B', 'PNR001'), false);
});
