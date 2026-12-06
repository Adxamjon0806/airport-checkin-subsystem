'use strict';

const TTL_MS = 10 * 60 * 1000; // блокировка места на 10 минут

/** Временная блокировка места; хранилище (Redis) и часы внедряются снаружи. */
class SeatLockManager {
  constructor(store, clock, ttlMs = TTL_MS) {
    this.store = store;
    this.clock = clock;
    this.ttlMs = ttlMs;
  }

  key(flightId, seat) {
    return `lock:${flightId}:${seat}`;
  }

  /** Блокировка действует, если она существует и не истекла. */
  isActive(entry, now) {
    return Boolean(entry) && entry.expiresAt > now;
  }

  lock(flightId, seat, owner) {
    const key = this.key(flightId, seat);
    const current = this.store.get(key);
    const now = this.clock.now().getTime();
    if (this.isActive(current, now) && current.owner !== owner) {
      return false;
    }
    this.store.set(key, { owner, expiresAt: now + this.ttlMs });
    return true;
  }

  release(flightId, seat, owner) {
    const key = this.key(flightId, seat);
    const current = this.store.get(key);
    if (current && current.owner === owner) {
      this.store.delete(key);
      return true;
    }
    return false;
  }

  ownerOf(flightId, seat) {
    const current = this.store.get(this.key(flightId, seat));
    return this.isActive(current, this.clock.now().getTime()) ? current.owner : null;
  }

  /** Принадлежит ли действующая блокировка месту указанному владельцу. */
  isOwnedBy(flightId, seat, owner) {
    return this.ownerOf(flightId, seat) === owner;
  }
}

/** Простое хранилище «ключ — значение» (заменяет Redis в прототипе). */
class InMemoryStore {
  constructor() {
    this.data = new Map();
  }

  get(key) {
    return this.data.get(key);
  }

  set(key, value) {
    this.data.set(key, value);
  }

  delete(key) {
    this.data.delete(key);
  }
}

module.exports = { SeatLockManager, InMemoryStore, TTL_MS };
