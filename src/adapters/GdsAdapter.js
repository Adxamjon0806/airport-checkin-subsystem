'use strict';

const { Booking } = require('../domain/Booking');

/** Целевой интерфейс провайдера бронирований. */
class BookingProvider {
  findBooking() {
    throw new Error('Не реализовано');
  }
}

/** Внешний клиент GDS со «своим» форматом данных (адаптируемый класс, заглушка). */
class AmadeusClient {
  constructor(records) {
    this.records = records;
  }

  retrievePnr({ recordLocator, lastName }) {
    const r = this.records[recordLocator];
    if (!r || r.pax.last.toUpperCase() !== lastName.toUpperCase()) {
      return null;
    }
    return r;
  }
}

/** Адаптер: приводит ответ GDS к доменной модели Booking (паттерн «Адаптер»). */
class GdsAdapter extends BookingProvider {
  constructor(client) {
    super();
    this.client = client;
  }

  findBooking(pnr, surname) {
    const raw = this.client.retrievePnr({ recordLocator: pnr, lastName: surname });
    if (!raw) {
      return null;
    }
    return new Booking({
      pnr,
      firstName: raw.pax.first,
      surname: raw.pax.last,
      flightId: raw.segment.flightId,
      status: raw.state === 'HK' ? 'CONFIRMED' : 'CANCELLED',
      ticketClass: raw.cabin === 'J' ? 'BUSINESS' : 'ECONOMY',
    });
  }
}

/** Провайдер для тестов и локальной разработки. */
class InMemoryBookingProvider extends BookingProvider {
  constructor(bookings = []) {
    super();
    this.bookings = new Map(bookings.map((b) => [b.pnr, b]));
  }

  findBooking(pnr, surname) {
    const b = this.bookings.get(pnr);
    return b && b.surname.toUpperCase() === surname.toUpperCase() ? b : null;
  }
}

module.exports = { BookingProvider, AmadeusClient, GdsAdapter, InMemoryBookingProvider };
