const config = require('../utils/config');

/**
 * Simple in-memory cache backed by a plain JS Map.
 * Supports TTL (time-to-live) per key – no external dependencies.
 *
 * Key design decisions:
 *  - Each entry stores { value, expiresAt }
 *  - Expired entries are lazily evicted on get()
 *  - A periodic sweep handles entries that are never re-read
 *  - maxKeys cap prevents unbounded memory growth
 */
class MemoryCache {
  constructor({ ttlSeconds = 60, maxKeys = 500 } = {}) {
    this.ttlMs  = ttlSeconds * 1000;
    this.maxKeys = maxKeys;
    this.store  = new Map();

    // Sweep expired keys every (ttl / 2) milliseconds
    this._sweepInterval = setInterval(() => this._sweep(), this.ttlMs / 2);
    // Do not block process exit
    this._sweepInterval.unref();
  }

  /** Store a value. Optional per-key ttlMs override. */
  set(key, value, ttlMs = this.ttlMs) {
    if (this.store.size >= this.maxKeys && !this.store.has(key)) {
      // Evict the oldest entry to stay within cap
      const oldest = this.store.keys().next().value;
      this.store.delete(oldest);
    }
    this.store.set(key, { value, expiresAt: Date.now() + ttlMs });
  }

  /** Retrieve a value. Returns undefined if missing or expired. */
  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  /** Check existence without touching expiry. */
  has(key) {
    return this.get(key) !== undefined;
  }

  /** Manually invalidate a single key. */
  del(key) {
    this.store.delete(key);
  }

  /** Invalidate all keys that start with a given prefix. */
  delByPrefix(prefix) {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) this.store.delete(key);
    }
  }

  /** Wipe everything. */
  flush() {
    this.store.clear();
  }

  /** Remove expired entries (called on schedule). */
  _sweep() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) this.store.delete(key);
    }
  }
}

// Export a singleton so the same cache is shared across all modules
const cache = new MemoryCache({
  ttlSeconds: config.CACHE_TTL_SECONDS,
  maxKeys:    config.CACHE_MAX_KEYS,
});

module.exports = cache;
