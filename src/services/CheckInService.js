'use strict';

const PNR_RE = /^[A-Z0-9]{6}$/;

/** Сценарий онлайн-регистрации: поиск брони, выбор места, подтверждение, талон. */
class CheckInService {
  constructor({ provider, flights, policy, locks, passes, clock }) {
    this.provider = provider;
    this.flights = flights; // Map flightId -> Flight
    this.policy = policy;
    this.locks = locks;
    this.passes = passes;
    this.clock = clock;
  }

  findBooking(pnr, surname) {
    if (!PNR_RE.test(pnr) || !surname || !surname.trim()) {
      throw new Error('Неверный формат PNR или фамилии');
    }
    const booking = this.provider.findBooking(pnr, surname.trim());
    if (!booking) {
      throw new Error('Бронирование не найдено');
    }
    return booking;
  }

  selectSeat(pnr, surname, seat) {
    const booking = this.findBooking(pnr, surname);
    const flight = this.flights.get(booking.flightId);
    const verdict = this.policy.canCheckIn(booking, flight, this.clock.now());
    if (!verdict.ok) {
      throw new Error(`Регистрация недоступна: ${verdict.reason}`);
    }
    if (!this.locks.lock(flight.id, seat, pnr)) {
      throw new Error('Место уже занято другим пассажиром');
    }
    booking.assignSeat(seat);
    return booking;
  }

  confirm(pnr, surname) {
    const booking = this.findBooking(pnr, surname);
    const flight = this.flights.get(booking.flightId);
    if (!booking.seat) {
      throw new Error('Сначала выберите место');
    }
    if (!this.locks.isOwnedBy(flight.id, booking.seat, pnr)) {
      throw new Error('Блокировка места истекла');
    }
    booking.markCheckedIn();
    return this.passes.issue(booking, flight);
  }
}

module.exports = { CheckInService };
