'use strict';

const { Flight } = require('../src/domain/Flight');
const { Booking } = require('../src/domain/Booking');

/** Заглушка часов: время задаётся вручную. */
class FakeClock {
  constructor(iso) {
    this.t = new Date(iso).getTime();
  }

  now() {
    return new Date(this.t);
  }

  advance(ms) {
    this.t += ms;
  }
}

const DEPARTURE = new Date('2026-12-10T12:00:00Z');

function makeFlight(over = {}) {
  return new Flight({ id: 'F1', number: 'HY601', origin: 'TAS', destination: 'IST', departure: DEPARTURE, gate: 'A3', ...over });
}

function makeBooking(over = {}) {
  return new Booking({ pnr: 'ABC123', firstName: 'Adham', surname: 'Inogamjonov', flightId: 'F1', ...over });
}

/** Момент времени за n минут до вылета. */
function minutesBefore(n) {
  return new Date(DEPARTURE.getTime() - n * 60000);
}

module.exports = { FakeClock, makeFlight, makeBooking, minutesBefore, DEPARTURE };
