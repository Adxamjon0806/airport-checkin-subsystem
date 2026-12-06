'use strict';

/** Бронирование пассажира (PNR). */
class Booking {
  constructor({ pnr, firstName, surname, flightId, status = 'CONFIRMED', ticketClass = 'ECONOMY' }) {
    this.pnr = pnr;
    this.firstName = firstName;
    this.surname = surname;
    this.flightId = flightId;
    this.status = status;
    this.ticketClass = ticketClass;
    this.seat = null;
    this.checkedIn = false;
  }

  isConfirmed() {
    return this.status === 'CONFIRMED';
  }

  assignSeat(seat) {
    this.seat = seat;
  }

  markCheckedIn() {
    this.checkedIn = true;
  }
}

module.exports = { Booking };
