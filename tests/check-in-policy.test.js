'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { CheckInPolicy } = require('../src/services/CheckInPolicy');
const { makeFlight, makeBooking, minutesBefore } = require('./helpers');

const policy = new CheckInPolicy();
const check = (booking, flight, minutes) => policy.canCheckIn(booking, flight, minutesBefore(minutes));

// ---- белый ящик: базисные пути, V(G) = 6
test('TC-W1 путь 1: регистрация разрешена', () => {
  assert.deepStrictEqual(check(makeBooking(), makeFlight(), 120), { ok: true, reason: null });
});

test('TC-W2 путь 2: бронирование не подтверждено', () => {
  const r = check(makeBooking({ status: 'CANCELLED' }), makeFlight(), 120);
  assert.strictEqual(r.reason, 'BOOKING_NOT_CONFIRMED');
});

test('TC-W3 путь 3: рейс отменён', () => {
  const r = check(makeBooking(), makeFlight({ status: 'CANCELLED' }), 120);
  assert.strictEqual(r.reason, 'FLIGHT_CANCELLED');
});

test('TC-W4 путь 4: слишком рано (25 ч до вылета)', () => {
  assert.strictEqual(check(makeBooking(), makeFlight(), 25 * 60).reason, 'TOO_EARLY');
});

test('TC-W5 путь 5: слишком поздно (30 мин до вылета)', () => {
  assert.strictEqual(check(makeBooking(), makeFlight(), 30).reason, 'TOO_LATE');
});

test('TC-W6 путь 6: уже зарегистрирован', () => {
  const b = makeBooking();
  b.markCheckedIn();
  assert.strictEqual(check(b, makeFlight(), 120).reason, 'ALREADY_CHECKED_IN');
});

// ---- чёрный ящик: границы окна регистрации
test('TC-BV1 граница: ровно за 24 ч (1440 мин) — разрешено', () => {
  assert.strictEqual(check(makeBooking(), makeFlight(), 1440).ok, true);
});

test('TC-BV2 граница: за 1441 мин — слишком рано', () => {
  assert.strictEqual(check(makeBooking(), makeFlight(), 1441).reason, 'TOO_EARLY');
});

test('TC-BV3 граница: ровно за 40 мин — разрешено', () => {
  assert.strictEqual(check(makeBooking(), makeFlight(), 40).ok, true);
});

test('TC-BV4 граница: за 39 мин — слишком поздно', () => {
  assert.strictEqual(check(makeBooking(), makeFlight(), 39).reason, 'TOO_LATE');
});
