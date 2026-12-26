function makeForgedDevotionalClock(durations = [180, 180, 240], now = () => Date.now()) {
  if (!Array.isArray(durations) || durations.length !== 3 ||
      !durations.every(seconds => Number.isFinite(seconds) && seconds > 0) ||
      typeof now !== 'function') {
    throw new TypeError('Expected three positive phase lengths in seconds and a clock function.');
  }
  const ends = [];
  for (const seconds of durations) ends.push((ends.at(-1) ?? 0) + seconds * 1000);
  const total = ends[2];
  if (!Number.isFinite(total) || ends[1] <= ends[0] || total <= ends[1]) {
    throw new RangeError('Timer phase lengths must have distinct finite boundaries.');
  }
  let elapsed = 0;
  let sampled = 0;
  let running = false;

  function stamp() {
    const value = now();
    if (!Number.isFinite(value)) throw new RangeError('Clock time must be finite.');
    return value;
  }

  function sync() {
    if (!running) return;
    // Do not count the same interval twice if an adjustable wall clock runs backward.
    const time = Math.max(sampled, stamp());
    elapsed = Math.min(total, elapsed + (time - sampled));
    sampled = time;
    if (elapsed === total) running = false;
  }

  function snapshot() {
    const phase = elapsed < ends[0] ? 0 : elapsed < ends[1] ? 1 : 2;
    return {
      phase,
      remainingSeconds: Math.ceil((ends[phase] - elapsed) / 1000),
      running,
      done: elapsed === total
    };
  }

  return {
    start() {
      sync();
      if (!running && elapsed < total) {
        sampled = stamp();
        running = true;
      }
      return snapshot();
    },
    pause() {
      sync();
      running = false;
      return snapshot();
    },
    next() {
      sync();
      elapsed = ends[snapshot().phase];
      if (elapsed === total) running = false;
      return snapshot();
    },
    reset() {
      elapsed = 0;
      running = false;
      return snapshot();
    },
    read() {
      sync();
      return snapshot();
    }
  };
}