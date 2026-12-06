'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { FlightStatusSubject } = require('../src/notifications/FlightStatusSubject');
const { makeFlight } = require('./helpers');

// Заглушка наблюдателя: запоминает все вызовы
function spy() {
  const calls = [];
  return { calls, update: (flight, change) => calls.push({ flight, change }) };
}

test('TC-N01 подписчик получает уведомление о смене выхода', () => {
  const subject = new FlightStatusSubject();
  const s = spy();
  subject.subscribe(s);
  const flight = makeFlight();
  subject.changeGate(flight, 'B7');
  assert.strictEqual(s.calls.length, 1);
  assert.deepStrictEqual(s.calls[0].change, { type: 'GATE', from: 'A3', to: 'B7' });
});

test('TC-N02 после отписки уведомления не приходят', () => {
  const subject = new FlightStatusSubject();
  const s = spy();
  subject.subscribe(s);
  subject.unsubscribe(s);
  subject.changeGate(makeFlight(), 'B7');
  assert.strictEqual(s.calls.length, 0);
});
