'use strict';

const OPEN_MINUTES = 24 * 60; // регистрация открывается за 24 часа до вылета
const CLOSE_MINUTES = 40; // и закрывается за 40 минут до вылета

/** Бизнес-правила допуска к онлайн-регистрации. */
class CheckInPolicy {
  canCheckIn(booking, flight, now) {
    if (!booking.isConfirmed()) {
      return { ok: false, reason: 'BOOKING_NOT_CONFIRMED' };
    }
    if (flight.isCancelled()) {
      return { ok: false, reason: 'FLIGHT_CANCELLED' };
    }
    const minutes = flight.minutesToDeparture(now);
    if (minutes > OPEN_MINUTES) {
      return { ok: false, reason: 'TOO_EARLY' };
    }
    if (minutes < CLOSE_MINUTES) {
      return { ok: false, reason: 'TOO_LATE' };
    }
    if (booking.checkedIn) {
      return { ok: false, reason: 'ALREADY_CHECKED_IN' };
    }
    return { ok: true, reason: null };
  }
}

module.exports = { CheckInPolicy, OPEN_MINUTES, CLOSE_MINUTES };
