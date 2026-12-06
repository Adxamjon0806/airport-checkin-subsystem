'use strict';

const STATUSES = ['SCHEDULED', 'DELAYED', 'BOARDING', 'DEPARTED', 'CANCELLED'];

/** Рейс аэропорта. */
class Flight {
  constructor({ id, number, origin, destination, departure, gate, status = 'SCHEDULED' }) {
    this.id = id;
    this.number = number;
    this.origin = origin;
    this.destination = destination;
    this.departure = departure; // Date
    this.gate = gate;
    this.status = status;
  }

  isCancelled() {
    return this.status === 'CANCELLED';
  }

  minutesToDeparture(now) {
    return (this.departure.getTime() - now.getTime()) / 60000;
  }

  changeGate(gate) {
    this.gate = gate;
  }

  changeStatus(status) {
    if (!STATUSES.includes(status)) {
      throw new Error(`Неизвестный статус рейса: ${status}`);
    }
    this.status = status;
  }
}

module.exports = { Flight, STATUSES };
