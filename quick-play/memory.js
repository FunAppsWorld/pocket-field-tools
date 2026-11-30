(() => {
  const tiles = [...document.querySelectorAll('.tile')];
  const status = document.querySelector('#status');
  const start = document.querySelector('#start');
  const replay = document.querySelector('#replay');
  const result = document.querySelector('#result');
  const resultCopy = document.querySelector('#result-copy');
  const today = new Date().toISOString().slice(0, 10);
  let sequence, round, position, timer = 0, playing = false;
  const setStatus = message => { status.textContent = message; };

  function dailyOrder() {
    let seed = Number(today.replaceAll('-', ''));
    const choices = tiles.map((_, index) => index);
    for (let i = choices.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const swap = seed % (i + 1);
      [choices[i], choices[swap]] = [choices[swap], choices[i]];
    }
    return choices.slice(0, round + 2);
  }

  function lock(value) {
    for (const tile of tiles) tile.disabled = value;
  }

  function resetMarks() {
    for (const tile of tiles) {
      tile.classList.remove('locked');
      tile.setAttribute('aria-pressed', 'false');
    }
  }

  function showPattern() {
    clearTimeout(timer);
    sequence = dailyOrder();
    position = 0;
    playing = false;
    resetMarks();
    lock(true);
    replay.disabled = true;
    let step = 0;
    const pause = () => {
      for (const tile of tiles) tile.setAttribute('aria-pressed', 'false');
      if (step === sequence.length) {
        playing = true;
        lock(false);
        replay.disabled = false;
        setStatus('Round ' + round + ' of 3. Tap the ' + sequence.length + ' tiles in order.');
        tiles[0].focus();
        return;
      }
      const current = tiles[sequence[step]];
      current.setAttribute('aria-pressed', 'true');
      setStatus('Round ' + round + ' of 3. Signal ' + (++step) + ' of ' + sequence.length + ' is ' + current.textContent + '.');
      timer = setTimeout(() => {
        current.setAttribute('aria-pressed', 'false');
        timer = setTimeout(pause, 240);
      }, 640);
    };
    setStatus('Get ready to watch the grid.');
    timer = setTimeout(pause, 450);
  }

  function finish(won) {
    playing = false;
    lock(true);
    result.hidden = false;
    const order = sequence.map(index => tiles[index].textContent).join(' → ');
    resultCopy.textContent = won
      ? 'You remembered all three sequences. Come back tomorrow for a different grid.'
      : 'Round ' + round + ' used ' + order + '. You can replay the same pattern and see how far you get.';
    setStatus(won ? 'You cleared today’s grid.' : 'That tile was out of order.');
    start.textContent = 'Restart today’s game';
    replay.disabled = false;
    resultCopy.focus();
  }

  start.addEventListener('click', () => {
    round = 1;
    result.hidden = true;
    start.textContent = 'Restart today’s game';
    showPattern();
  });
  replay.addEventListener('click', () => {
    result.hidden = true;
    showPattern();
  });
  tiles.forEach((tile, index) => tile.addEventListener('click', () => {
    if (!playing) return;
    if (sequence[position] !== index) {
      finish(false);
      return;
    }
    tile.classList.add('locked');
    position++;
    if (position < sequence.length) {
      setStatus(position + ' of ' + sequence.length + ' in order. Which tile came next?');
      return;
    }
    if (round === 3) {
      finish(true);
      return;
    }
    playing = false;
    lock(true);
    replay.disabled = true;
    setStatus('Round ' + round + ' cleared. The next grid adds a tile.');
    round++;
    timer = setTimeout(showPattern, 780);
  }));
})();
