'use strict';

/** Электронный посадочный талон. */
class BoardingPass {
  constructor({ booking, flight }) {
    this.booking = booking;
    this.flight = flight;
  }

  /** Упрощённая строка для QR-кода в стиле IATA BCBP (прототип). */
  toQrPayload() {
    const name = `${this.booking.surname}/${this.booking.firstName}`.toUpperCase().padEnd(20).slice(0, 20);
    const pnr = this.booking.pnr.padEnd(7);
    const route = `${this.flight.origin}${this.flight.destination}`;
    return `M1${name}E${pnr}${route}${this.flight.number.padStart(5, '0')}${this.booking.seat}`;
  }
}

module.exports = { BoardingPass };
