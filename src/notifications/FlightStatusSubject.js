'use strict';

/** Базовый наблюдатель за статусом рейса. */
class FlightObserver {
  update() {
    throw new Error('Не реализовано');
  }
}

/** Издатель: хранит подписчиков и оповещает их об изменении рейса (паттерн «Наблюдатель»). */
class FlightStatusSubject {
  constructor() {
    this.observers = new Set();
  }

  subscribe(observer) {
    this.observers.add(observer);
  }

  unsubscribe(observer) {
    this.observers.delete(observer);
  }

  publish(flight, change) {
    const errors = [];
    for (const observer of this.observers) {
      try {
        observer.update(flight, change);
      } catch (err) {
        // сбой одного канала (SMS, Push) не должен останавливать остальные (риск R09)
        errors.push(err);
      }
    }
    return errors;
  }

  changeGate(flight, gate) {
    const old = flight.gate;
    flight.changeGate(gate);
    this.publish(flight, { type: 'GATE', from: old, to: gate });
  }

  changeStatus(flight, status) {
    const old = flight.status;
    flight.changeStatus(status);
    this.publish(flight, { type: 'STATUS', from: old, to: status });
  }
}

class BoardDisplayObserver extends FlightObserver {
  constructor() {
    super();
    this.rows = new Map();
  }

  update(flight) {
    this.rows.set(flight.number, `${flight.number} ${flight.destination} гейт ${flight.gate} ${flight.status}`);
  }
}

class SmsObserver extends FlightObserver {
  constructor(gateway) {
    super();
    this.gateway = gateway;
  }

  update(flight, change) {
    this.gateway.send(`Рейс ${flight.number}: ${describe(change)}`);
  }
}

class PushObserver extends FlightObserver {
  constructor(sender) {
    super();
    this.sender = sender;
  }

  update(flight, change) {
    this.sender.push({ title: `Рейс ${flight.number}`, body: describe(change) });
  }
}

function describe(change) {
  return change.type === 'GATE' ? `новый гейт ${change.to} (был ${change.from})` : `статус ${change.to}`;
}

module.exports = { FlightStatusSubject, FlightObserver, BoardDisplayObserver, SmsObserver, PushObserver };
