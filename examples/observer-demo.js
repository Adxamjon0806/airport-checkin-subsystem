'use strict';

const { Flight, FlightStatusSubject, BoardDisplayObserver, SmsObserver, PushObserver } = require('../src');

// Заглушки внешних сервисов: вместо реальной отправки пишем в консоль
const smsGateway = { send: (text) => console.log(`[SMS ] ${text}`) };
const pushSender = { push: (m) => console.log(`[PUSH] ${m.title}: ${m.body}`) };

const flight = new Flight({
  id: 'F1', number: 'HY601', origin: 'TAS', destination: 'IST',
  departure: new Date('2026-12-10T09:30:00Z'), gate: 'A3',
});

const subject = new FlightStatusSubject();
const board = new BoardDisplayObserver();
const sms = new SmsObserver(smsGateway);
subject.subscribe(board);
subject.subscribe(sms);
subject.subscribe(new PushObserver(pushSender));

console.log('--- Диспетчер меняет гейт A3 -> B7 ---');
subject.changeGate(flight, 'B7');
console.log('--- Рейс задержан; SMS-канал отключён ---');
subject.unsubscribe(sms);
subject.changeStatus(flight, 'DELAYED');
console.log('--- Табло ---');
console.log([...board.rows.values()].join('\n'));
