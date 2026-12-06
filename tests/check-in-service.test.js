'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { CheckInService } = require('../src/services/CheckInService');
const { CheckInPolicy } = require('../src/services/CheckInPolicy');
const { SeatLockManager, InMemoryStore } = require('../src/services/SeatLockManager');
const { BoardingPassService } = require('../src/services/BoardingPassService');
const { InMemoryBookingProvider } = require('../src/adapters/GdsAdapter');
const { FakeClock, makeFlight, makeBooking, minutesBefore } = require('./helpers');

// Драйвер: собирает сервис с заглушками GDS (провайдер в памяти), Redis и часов
function driver(bookings = [makeBooking()], minutes = 120) {
  const clock = new FakeClock(minutesBefore(minutes).toISOString());
  const flight = makeFlight();
  const service = new CheckInService({
    provider: new InMemoryBookingProvider(bookings),
    flights: new Map([[flight.id, flight]]),
    policy: new CheckInPolicy(),
    locks: new SeatLockManager(new InMemoryStore(), clock),
    passes: new BoardingPassService(),
    clock,
  });
  return { service, clock };
}

test('TC-S01 основной сценарий: поиск, выбор места, талон с QR', () => {
  const { service } = driver();
  service.selectSeat('ABC123', 'Inogamjonov', '12A');
  const pass = service.confirm('ABC123', 'Inogamjonov');
  assert.match(pass.toQrPayload(), /^M1INOGAMJONOV\/ADHAM/);
  assert.ok(pass.toQrPayload().endsWith('12A'));
});

test('TC-S02 неверный формат PNR отклоняется до обращения к GDS', () => {
  const { service } = driver();
  assert.throws(() => service.findBooking('ab', 'Inogamjonov'), /формат/);
});

test('TC-S03 несуществующее бронирование — ошибка', () => {
  const { service } = driver();
  assert.throws(() => service.findBooking('ZZZ999', 'Inogamjonov'), /не найдено/);
});

test('TC-S04 занятое место нельзя выбрать другому пассажиру', () => {
  const second = makeBooking({ pnr: 'DEF456', surname: 'Tajibaev' });
  const { service } = driver([makeBooking(), second]);
  service.selectSeat('ABC123', 'Inogamjonov', '12A');
  assert.throws(() => service.selectSeat('DEF456', 'Tajibaev', '12A'), /занято/);
});

test('TC-S05 регистрация за 30 мин до вылета недоступна', () => {
  const { service } = driver([makeBooking()], 30);
  assert.throws(() => service.selectSeat('ABC123', 'Inogamjonov', '12A'), /TOO_LATE/);
});

test('TC-S06 подтверждение после истечения блокировки отклоняется', () => {
  const { service, clock } = driver();
  service.selectSeat('ABC123', 'Inogamjonov', '12A');
  clock.advance(11 * 60 * 1000);
  assert.throws(() => service.confirm('ABC123', 'Inogamjonov'), /истекла/);
});
