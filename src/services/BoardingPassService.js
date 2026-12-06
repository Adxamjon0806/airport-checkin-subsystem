'use strict';

const { BoardingPass } = require('../domain/BoardingPass');

/** Выпуск посадочного талона. */
class BoardingPassService {
  issue(booking, flight) {
    if (!booking.checkedIn) {
      throw new Error('Талон выдаётся только после регистрации');
    }
    if (!booking.seat) {
      throw new Error('Для талона не выбрано место');
    }
    return new BoardingPass({ booking, flight });
  }
}

module.exports = { BoardingPassService };
