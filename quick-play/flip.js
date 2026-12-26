(() => {
  const track = document.querySelector('.track');
  const runner = document.querySelector('.runner');
  const start = document.querySelector('#start');
  const flip = document.querySelector('#flip');
  const step = document.querySelector('#advance');
  const practice = document.querySelector('#practice');
  const status = document.querySelector('#status');
  const result = document.querySelector('#result');
  const resultCopy = document.querySelector('#result-copy');
  const gates = [
    [1500, 'low'], [2800, 'high'], [3900, 'high'], [5040, 'low'],
    [6020, 'high'], [6940, 'low'], [7840, 'high'], [8710, 'low'],
  ];
  const sprites = gates.map(([, lane]) => {
    const node = document.createElement('span');
    node.className = 'gate ' + lane;
    node.hidden = true;
    track.append(node);
    return node;
  });
  let next, lane, running = false, stepping = false, frame, beginning;
  const text = name => name === 'low' ? 'floor' : 'ceiling';
  const setStatus = message => { status.textContent = message; };

  function showGates(time) {
    sprites.forEach((sprite, index) => {
      const offset = gates[index][0] - time;
      const shown = index >= next && offset > -180 && offset < 1650;
      sprite.style.left = (14 + 84 * offset / 1650) + '%';
      sprite.hidden = !shown;
    });
  }

  function finish(won) {
    running = false;
    cancelAnimationFrame(frame);
    flip.disabled = true;
    step.hidden = true;
    result.hidden = false;
    resultCopy.textContent = won
      ? 'All eight gates cleared. You made it through the signal tunnel.'
      : 'You cleared ' + next + ' of 8 gates. Gate ' + (next + 1) + ' blocked the ' + text(gates[next][1]) + '. Flip away from the blocked rail before you get there.';
    setStatus(won ? 'Run complete.' : 'The signal gate stopped the run.');
    start.textContent = 'Run again';
    resultCopy.focus();
  }

  function crossGate() {
    if (gates[next][1] === lane) {
      finish(false);
      return;
    }
    next++;
    if (next === gates.length) finish(true);
    else setStatus(next + ' of ' + gates.length + ' gates passed. Next gate blocks the ' + text(gates[next][1]) + '.');
  }

  function tick(now) {
    if (!running) return;
    const elapsed = now - beginning;
    while (running && next < gates.length && elapsed >= gates[next][0]) crossGate();
    if (!running) return;
    showGates(elapsed);
    frame = requestAnimationFrame(tick);
  }

  function begin(stepMode) {
    cancelAnimationFrame(frame);
    next = 0;
    lane = 'low';
    runner.classList.remove('high');
    stepping = stepMode;
    running = true;
    flip.disabled = false;
    step.hidden = !stepping;
    result.hidden = true;
    start.textContent = 'Restart timed run';
    setStatus('First gate blocks the floor. Flip to the ceiling.');
    if (stepping) showGates(gates[next][0] - 420);
    else {
      beginning = performance.now();
      frame = requestAnimationFrame(tick);
    }
    flip.focus();
  }

  function changeLane() {
    if (!running) return;
    lane = lane === 'low' ? 'high' : 'low';
    runner.classList.toggle('high', lane === 'high');
  }

  start.addEventListener('click', () => begin(false));
  practice.addEventListener('click', () => begin(true));
  flip.addEventListener('click', changeLane);
  track.addEventListener('click', changeLane);
  step.addEventListener('click', () => {
    if (!running || !stepping) return;
    crossGate();
    if (running) showGates(gates[next][0] - 420);
  });
  window.addEventListener('keydown', event => {
    if (!running || event.code !== 'Space' || event.repeat || event.target.closest?.('a, input, textarea, button:not(#flip)')) return;
    event.preventDefault();
    changeLane();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !running || stepping) return;
    running = false;
    cancelAnimationFrame(frame);
    flip.disabled = true;
    setStatus('Timed run paused when you left the page. Start a new run or practice one gate at a time.');
  });
})();
