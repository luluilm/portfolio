// ==========================================================
// Playground — Tic-Tac-Toe & Sudoku (vanilla JS, no deps)
// ==========================================================
(function () {
  const playground = document.getElementById('playground');
  if (!playground) return;

  // ---------- Game tabs ----------
  const tabs = playground.querySelectorAll('.game-tab');
  const panels = playground.querySelectorAll('.game-panel');
  tabs.forEach((tab) =>
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      panels.forEach((p) => (p.hidden = p.id !== tab.getAttribute('aria-controls')));
    })
  );

  // ======================================================
  // TIC-TAC-TOE
  // ======================================================
  const LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];

  const tttBoard = document.getElementById('ttt-board');
  const tttStatus = document.getElementById('ttt-status');
  const tttMode = document.getElementById('ttt-mode');
  const tttScore = { X: 0, O: 0, draw: 0 };
  let board, turn, over, aiTimer;

  const tttCells = [];
  for (let i = 0; i < 9; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ttt-cell';
    b.setAttribute('aria-label', `Cell ${Math.floor(i / 3) + 1}-${(i % 3) + 1}, empty`);
    b.addEventListener('click', () => humanMove(i));
    tttBoard.appendChild(b);
    tttCells.push(b);
  }

  function winner(b) {
    for (const [a, c, d] of LINES) {
      if (b[a] && b[a] === b[c] && b[a] === b[d]) return { player: b[a], line: [a, c, d] };
    }
    return b.every(Boolean) ? { player: null, line: [] } : null;
  }

  // Minimax with depth so the AI prefers quicker wins / slower losses.
  function minimax(b, player, depth) {
    const w = winner(b);
    if (w) return { score: w.player === 'O' ? 10 - depth : w.player === 'X' ? depth - 10 : 0 };
    let best = { score: player === 'O' ? -Infinity : Infinity, move: -1 };
    for (let i = 0; i < 9; i++) {
      if (b[i]) continue;
      b[i] = player;
      const { score } = minimax(b, player === 'O' ? 'X' : 'O', depth + 1);
      b[i] = null;
      if (player === 'O' ? score > best.score : score < best.score) best = { score, move: i };
    }
    return best;
  }

  function aiMove() {
    const empty = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    const mode = tttMode.value;
    // "easy" plays randomly 60% of the time; "hard" never loses.
    const random = mode === 'easy' && Math.random() < 0.6;
    const move = random ? empty[Math.floor(Math.random() * empty.length)] : minimax(board.slice(), 'O', 0).move;
    place(move);
  }

  function place(i) {
    board[i] = turn;
    const cell = tttCells[i];
    cell.textContent = turn;
    cell.classList.add(turn === 'X' ? 'is-x' : 'is-o');
    cell.disabled = true;
    cell.setAttribute('aria-label', `Cell ${Math.floor(i / 3) + 1}-${(i % 3) + 1}, ${turn}`);

    const w = winner(board);
    if (w) return finish(w);
    turn = turn === 'X' ? 'O' : 'X';
    updateTttStatus();
  }

  function humanMove(i) {
    if (over || board[i]) return;
    if (tttMode.value !== 'pvp' && turn === 'O') return;
    place(i);
    if (!over && tttMode.value !== 'pvp' && turn === 'O') {
      tttBoard.classList.add('is-thinking');
      aiTimer = setTimeout(() => {
        tttBoard.classList.remove('is-thinking');
        aiMove();
      }, 380);
    }
  }

  function finish(w) {
    over = true;
    tttCells.forEach((c) => (c.disabled = true));
    if (w.player) {
      w.line.forEach((i) => tttCells[i].classList.add('is-win'));
      tttScore[w.player]++;
      const vsAi = tttMode.value !== 'pvp';
      tttStatus.textContent = vsAi ? (w.player === 'X' ? 'You win! 🎉' : 'Computer wins 🤖') : `Player ${w.player} wins! 🎉`;
    } else {
      tttScore.draw++;
      tttStatus.textContent = "It's a draw 🤝";
    }
    renderScore();
  }

  function updateTttStatus() {
    if (tttMode.value === 'pvp') tttStatus.textContent = `Player ${turn}'s turn`;
    else tttStatus.textContent = turn === 'X' ? 'Your turn (X)' : 'Computer is thinking…';
  }

  function renderScore() {
    const vsAi = tttMode.value !== 'pvp';
    document.getElementById('ttt-label-x').textContent = vsAi ? 'You (X)' : 'Player X';
    document.getElementById('ttt-label-o').textContent = vsAi ? 'CPU (O)' : 'Player O';
    document.getElementById('ttt-score-x').textContent = tttScore.X;
    document.getElementById('ttt-score-o').textContent = tttScore.O;
    document.getElementById('ttt-score-draw').textContent = tttScore.draw;
  }

  function resetTtt() {
    clearTimeout(aiTimer);
    tttBoard.classList.remove('is-thinking');
    board = Array(9).fill(null);
    turn = 'X';
    over = false;
    tttCells.forEach((c, i) => {
      c.textContent = '';
      c.className = 'ttt-cell';
      c.disabled = false;
      c.setAttribute('aria-label', `Cell ${Math.floor(i / 3) + 1}-${(i % 3) + 1}, empty`);
    });
    updateTttStatus();
  }

  document.getElementById('ttt-reset').addEventListener('click', resetTtt);
  tttMode.addEventListener('change', () => {
    tttScore.X = tttScore.O = tttScore.draw = 0;
    renderScore();
    resetTtt();
  });
  renderScore();
  resetTtt();

  // ======================================================
  // SUDOKU
  // ======================================================
  const CLUES = { easy: 40, medium: 32, hard: 26 };
  const sdkGrid = document.getElementById('sdk-grid');
  const sdkStatus = document.getElementById('sdk-status');
  const sdkTimer = document.getElementById('sdk-timer');
  const sdkDiff = document.getElementById('sdk-difficulty');

  let solution, given, values, selected = -1, solved = false;
  let seconds = 0, timerId = null;

  const rowOf = (i) => Math.floor(i / 9);
  const colOf = (i) => i % 9;
  const boxOf = (i) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);
  const peers = (i, j) => i !== j && (rowOf(i) === rowOf(j) || colOf(i) === colOf(j) || boxOf(i) === boxOf(j));

  function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function canPlace(g, i, n) {
    const r = rowOf(i), c = colOf(i);
    const br = r - (r % 3), bc = c - (c % 3);
    for (let k = 0; k < 9; k++) {
      if (g[r * 9 + k] === n || g[k * 9 + c] === n) return false;
      if (g[(br + Math.floor(k / 3)) * 9 + bc + (k % 3)] === n) return false;
    }
    return true;
  }

  // Fill a grid completely with random valid digits.
  function fill(g) {
    const i = g.indexOf(0);
    if (i === -1) return true;
    for (const n of shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
      if (canPlace(g, i, n)) {
        g[i] = n;
        if (fill(g)) return true;
        g[i] = 0;
      }
    }
    return false;
  }

  // Count solutions, stopping early at `limit`.
  function countSolutions(g, limit) {
    // Choose the empty cell with the fewest candidates (fast pruning).
    let best = -1, bestCands = null;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const cands = [];
      for (let n = 1; n <= 9; n++) if (canPlace(g, i, n)) cands.push(n);
      if (!cands.length) return 0;
      if (!bestCands || cands.length < bestCands.length) {
        best = i;
        bestCands = cands;
        if (cands.length === 1) break;
      }
    }
    if (best === -1) return 1;
    let count = 0;
    for (const n of bestCands) {
      g[best] = n;
      count += countSolutions(g, limit - count);
      g[best] = 0;
      if (count >= limit) break;
    }
    return count;
  }

  function generate(clues) {
    const full = Array(81).fill(0);
    fill(full);
    const puzzle = full.slice();
    let filled = 81;
    for (const i of shuffled([...Array(81).keys()])) {
      if (filled <= clues) break;
      const keep = puzzle[i];
      puzzle[i] = 0;
      if (countSolutions(puzzle.slice(), 2) !== 1) puzzle[i] = keep; // keep the puzzle uniquely solvable
      else filled--;
    }
    return { puzzle, full };
  }

  // Build the 81 cells once.
  const sdkCells = [];
  for (let i = 0; i < 81; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sdk-cell';
    if (colOf(i) % 3 === 2 && colOf(i) !== 8) b.classList.add('b-right');
    if (rowOf(i) % 3 === 2 && rowOf(i) !== 8) b.classList.add('b-bottom');
    b.addEventListener('click', () => select(i));
    sdkGrid.appendChild(b);
    sdkCells.push(b);
  }

  function select(i) {
    selected = i;
    renderSudoku();
  }

  function setValue(n) {
    if (solved || selected < 0 || given[selected]) return;
    values[selected] = n;
    renderSudoku();
    if (values.every((v, i) => v === solution[i])) win();
  }

  function renderSudoku() {
    const selVal = selected >= 0 ? values[selected] : 0;
    sdkCells.forEach((cell, i) => {
      const v = values[i];
      cell.textContent = v || '';
      const conflict = v && values.some((w, j) => w === v && peers(i, j));
      cell.classList.toggle('is-given', !!given[i]);
      cell.classList.toggle('is-selected', i === selected);
      cell.classList.toggle('is-peer', selected >= 0 && peers(i, selected));
      cell.classList.toggle('is-same', !!selVal && v === selVal && i !== selected);
      cell.classList.toggle('is-conflict', !!conflict && !given[i]);
      cell.setAttribute(
        'aria-label',
        `Row ${rowOf(i) + 1}, column ${colOf(i) + 1}: ${v || 'empty'}${given[i] ? ' (given)' : ''}`
      );
    });
    const left = values.filter((v) => !v).length;
    if (!solved) sdkStatus.textContent = `${left} cells left`;
  }

  function formatTime(s) {
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function startTimer() {
    clearInterval(timerId);
    seconds = 0;
    sdkTimer.textContent = '00:00';
    timerId = setInterval(() => {
      // Pause while the tab is hidden or the Sudoku panel is not shown.
      if (document.hidden || document.getElementById('panel-sudoku').hidden) return;
      seconds++;
      sdkTimer.textContent = formatTime(seconds);
    }, 1000);
  }

  function win() {
    solved = true;
    clearInterval(timerId);
    selected = -1;
    renderSudoku();
    sdkGrid.classList.add('is-solved');
    sdkStatus.textContent = `Solved in ${formatTime(seconds)}! 🎉`;
  }

  function newSudoku() {
    sdkStatus.textContent = 'Generating…';
    // Let the status paint before the (short) generation work.
    setTimeout(() => {
      const { puzzle, full } = generate(CLUES[sdkDiff.value]);
      solution = full;
      given = puzzle.map(Boolean);
      values = puzzle.slice();
      selected = -1;
      solved = false;
      sdkGrid.classList.remove('is-solved');
      renderSudoku();
      startTimer();
    }, 20);
  }

  // Number pad
  const pad = document.getElementById('sdk-pad');
  for (let n = 1; n <= 9; n++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = n;
    b.setAttribute('aria-label', `Enter ${n}`);
    b.addEventListener('click', () => setValue(n));
    pad.appendChild(b);
  }
  const erase = document.createElement('button');
  erase.type = 'button';
  erase.innerHTML = '<i class="fas fa-eraser" aria-hidden="true"></i>';
  erase.setAttribute('aria-label', 'Erase');
  erase.addEventListener('click', () => setValue(0));
  pad.appendChild(erase);

  // Keyboard: digits, erase, arrow keys
  sdkGrid.addEventListener('keydown', (e) => {
    if (selected < 0) return;
    if (/^[1-9]$/.test(e.key)) setValue(Number(e.key));
    else if (['Backspace', 'Delete', '0'].includes(e.key)) setValue(0);
    else {
      const move = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (move === undefined) return;
      const next = selected + move;
      const sameRow = Math.abs(move) === 9 || rowOf(next) === rowOf(selected);
      if (next >= 0 && next < 81 && sameRow) {
        select(next);
        sdkCells[next].focus();
      }
    }
    e.preventDefault();
  });

  document.getElementById('sdk-new').addEventListener('click', newSudoku);
  sdkDiff.addEventListener('change', newSudoku);

  document.getElementById('sdk-check').addEventListener('click', () => {
    if (solved) return;
    let wrong = 0;
    values.forEach((v, i) => {
      if (v && !given[i] && v !== solution[i]) {
        wrong++;
        sdkCells[i].classList.add('is-wrong');
        setTimeout(() => sdkCells[i].classList.remove('is-wrong'), 1200);
      }
    });
    sdkStatus.textContent = wrong ? `${wrong} incorrect cell${wrong > 1 ? 's' : ''}` : 'Looking good so far ✅';
  });

  document.getElementById('sdk-hint').addEventListener('click', () => {
    if (solved) return;
    let i = selected >= 0 && !given[selected] && values[selected] !== solution[selected] ? selected : -1;
    if (i < 0) {
      const open = values.map((v, k) => (v !== solution[k] ? k : -1)).filter((k) => k >= 0);
      if (!open.length) return;
      i = open[Math.floor(Math.random() * open.length)];
    }
    selected = i;
    setValue(solution[i]);
  });

  newSudoku();

  // ======================================================
  // MEMORY MATCH (cards = skills from the portfolio)
  // ======================================================
  const SKILLS = [
    ['fab fa-html5', 'HTML5'],
    ['fab fa-css3-alt', 'CSS3'],
    ['fab fa-js', 'JavaScript'],
    ['fab fa-java', 'Java'],
    ['fab fa-python', 'Python'],
    ['fab fa-php', 'PHP'],
    ['fab fa-laravel', 'Laravel'],
    ['fab fa-bootstrap', 'Bootstrap'],
    ['fab fa-figma', 'Figma'],
    ['fab fa-git-alt', 'Git'],
    ['fab fa-github', 'GitHub'],
    ['fas fa-database', 'MySQL'],
    ['fas fa-microchip', 'ESP8266'],
    ['fas fa-brain', 'Deep Learning'],
  ];

  const memGrid = document.getElementById('mem-grid');
  const memSize = document.getElementById('mem-size');
  const memStatus = document.getElementById('mem-status');
  const memTimerEl = document.getElementById('mem-timer');
  const memFound = document.getElementById('mem-found');

  let memCards = [], open = [], locked = false, moves = 0, pairsFound = 0, pairsTotal = 0;
  let memSeconds = 0, memTimerId = null, memStarted = false;

  const bestKey = () => `memory-best-${pairsTotal}`;

  function memRenderStats() {
    document.getElementById('mem-moves').textContent = moves;
    document.getElementById('mem-pairs').textContent = `${pairsFound}/${pairsTotal}`;
    const best = localStorage.getItem(bestKey());
    document.getElementById('mem-best').textContent = best ? `${best}` : '–';
  }

  function memStartTimer() {
    memStarted = true;
    memTimerId = setInterval(() => {
      if (document.hidden || document.getElementById('panel-memory').hidden) return;
      memSeconds++;
      memTimerEl.textContent = formatTime(memSeconds);
    }, 1000);
  }

  function newMemory() {
    clearInterval(memTimerId);
    memSeconds = 0;
    memStarted = false;
    memTimerEl.textContent = '00:00';
    moves = 0;
    pairsFound = 0;
    pairsTotal = Number(memSize.value);
    open = [];
    locked = false;
    memFound.innerHTML = '';
    memGrid.dataset.size = pairsTotal;
    memGrid.classList.remove('is-solved');

    const picks = shuffled(SKILLS).slice(0, pairsTotal);
    const deck = shuffled([...picks, ...picks]);
    memGrid.innerHTML = '';
    memCards = deck.map(([icon, name], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mem-card';
      b.dataset.name = name;
      b.setAttribute('aria-label', `Card ${i + 1}, face down`);
      b.innerHTML =
        '<span class="mem-inner">' +
        '<span class="mem-face mem-front" aria-hidden="true"><i class="fas fa-code"></i></span>' +
        `<span class="mem-face mem-back" aria-hidden="true"><i class="${icon}"></i><small>${name}</small></span>` +
        '</span>';
      b.addEventListener('click', () => flip(b, i));
      memGrid.appendChild(b);
      return b;
    });
    memStatus.textContent = 'Find all the pairs!';
    memRenderStats();
  }

  function flip(card, i) {
    if (locked || card.classList.contains('is-flipped') || card.classList.contains('is-matched')) return;
    if (!memStarted) memStartTimer();
    card.classList.add('is-flipped');
    card.setAttribute('aria-label', `Card ${i + 1}, ${card.dataset.name}`);
    open.push(card);
    if (open.length < 2) return;

    moves++;
    const [a, b] = open;
    open = [];
    if (a.dataset.name === b.dataset.name) {
      a.classList.add('is-matched');
      b.classList.add('is-matched');
      a.disabled = b.disabled = true;
      pairsFound++;
      const li = document.createElement('li');
      li.innerHTML = a.querySelector('.mem-back').innerHTML;
      memFound.appendChild(li);
      memStatus.textContent = `Nice — ${a.dataset.name}! ✨`;
      if (pairsFound === pairsTotal) memWin();
    } else {
      locked = true;
      memStatus.textContent = 'Not a match, try again';
      setTimeout(() => {
        [a, b].forEach((c) => {
          c.classList.remove('is-flipped');
          c.setAttribute('aria-label', `Card ${memCards.indexOf(c) + 1}, face down`);
        });
        locked = false;
      }, 850);
    }
    memRenderStats();
  }

  function memWin() {
    clearInterval(memTimerId);
    memGrid.classList.add('is-solved');
    const best = Number(localStorage.getItem(bestKey())) || Infinity;
    const record = moves < best;
    if (record) localStorage.setItem(bestKey(), moves);
    memStatus.textContent = `All pairs found in ${moves} moves · ${formatTime(memSeconds)}${record ? ' — new best! 🏆' : ' 🎉'}`;
  }

  document.getElementById('mem-new').addEventListener('click', newMemory);
  memSize.addEventListener('change', newMemory);
  newMemory();
})();
