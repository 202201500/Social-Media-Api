const fs   = require('fs');
const path = require('path');
const config = require('./config');

const FILE_PATH = path.resolve(config.DATA_FILE_PATH);

/**
 * Concurrency safety:
 * Node.js is single-threaded, so individual synchronous operations are
 * inherently atomic. However, async read-modify-write cycles can interleave
 * (classic TOCTOU problem). We guard against this with a simple async mutex:
 * all writes are serialised through a promise chain (_writeQueue).
 */
let _writeQueue = Promise.resolve();

function _readRaw() {
  try {
    const raw = fs.readFileSync(FILE_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function _writeRaw(data) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

/** Read all posts synchronously. Safe to call any time. */
function readAll() {
  return _readRaw();
}

/**
 * Serialised write helper.
 * Accepts a transform function: (posts) => updatedPosts
 * Returns a Promise that resolves with the updated posts array.
 */
function atomicUpdate(transformFn) {
  _writeQueue = _writeQueue.then(() => {
    const posts   = _readRaw();
    const updated = transformFn(posts);
    _writeRaw(updated);
    return updated;
  });
  return _writeQueue;
}

module.exports = { readAll, atomicUpdate };
