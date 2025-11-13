const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset');

const HUMAN = 'X';
const AI = 'O';
let board = Array(9).fill(null);
let gameOver = false;

function createBoard() {
  boardEl.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.index = i;
    cell.setAttribute('role','button');
    cell.tabIndex = 0;
    cell.addEventListener('click', onCellClick);
    cell.addEventListener('keydown', (e) => { if (e.key === 'Enter') onCellClick(e); });
    boardEl.appendChild(cell);
  }
}

function onCellClick(e) {
  if (gameOver) return;
  const idx = Number(e.currentTarget.dataset.index);
  if (board[idx]) return;
  makeMove(idx, HUMAN);
  if (!gameOver) aiTurn();
}

function makeMove(idx, player) {
  board[idx] = player;
  render();
  const winner = checkWinner(board);
  if (winner) endGame(winner === 'tie' ? null : winner);
}

function aiTurn() {
  const best = bestMove(board);
  if (best !== -1) makeMove(best, AI);
}

function render() {
  const cells = boardEl.querySelectorAll('.cell');
  cells.forEach((cell, i) => {
    cell.textContent = board[i] || '';
  });
}

function checkWinner(b) {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  for (const [a,b1,c] of wins) {
    if (b[a] && b[a] === b[b1] && b[a] === b[c]) return b[a];
  }
  if (b.every(Boolean)) return 'tie';
  return null;
}

function endGame(winner) {
  gameOver = true;
  const cells = boardEl.querySelectorAll('.cell');
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  if (winner) {
    statusEl.textContent = winner === HUMAN ? 'You win! 🎉' : 'AI wins — try again.';
    for (const [a,b1,c] of wins) {
      if (board[a] && board[a] === board[b1] && board[a] === board[c]) {
        [a,b1,c].forEach(i => cells[i].classList.add('highlight'));
        break;
      }
    }
  } else {
    statusEl.textContent = "It's a tie.";
  }
}

function bestMove(b) {
  let bestScore = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i++) {
    if (!b[i]) {
      b[i] = AI;
      const score = minimax(b, 0, false);
      b[i] = null;
      if (score > bestScore) { bestScore = score; move = i; }
    }
  }
  return move;
}

function minimax(b, depth, isMaximizing) {
  const winner = checkWinner(b);
  if (winner === AI) return 10 - depth;
  if (winner === HUMAN) return depth - 10;
  if (winner === 'tie') return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!b[i]) {
        b[i] = AI;
        best = Math.max(best, minimax(b, depth + 1, false));
        b[i] = null;
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!b[i]) {
        b[i] = HUMAN;
        best = Math.min(best, minimax(b, depth + 1, true));
        b[i] = null;
      }
    }
    return best;
  }
}

function reset() {
  board = Array(9).fill(null);
  gameOver = false;
  statusEl.textContent = 'Your move';
  const cells = boardEl.querySelectorAll('.cell');
  cells.forEach(c => c.classList.remove('highlight'));
  render();
}

createBoard();
resetBtn.addEventListener('click', reset);
render();
