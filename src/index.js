'use strict';

module.exports = {
  ...require('./domain/Flight'),
  ...require('./domain/Booking'),
  ...require('./domain/BoardingPass'),
  ...require('./services/CheckInPolicy'),
  ...require('./services/SeatLockManager'),
  ...require('./services/BaggageFeeCalculator'),
  ...require('./services/BoardingPassService'),
  ...require('./services/CheckInService'),
  ...require('./adapters/GdsAdapter'),
  ...require('./notifications/FlightStatusSubject'),
};
