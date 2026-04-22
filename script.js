// Get the parts of the page we want to work with.
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const restartButton = document.getElementById("restart");
const scoreXText = document.getElementById("score-x");
const scoreOText = document.getElementById("score-o");
const onePlayerButton = document.getElementById("one-player");
const twoPlayerButton = document.getElementById("two-player");

// This array stores the board values.
// Empty strings mean the square has not been used yet.
let board = ["", "", "", "", "", "", "", "", ""];

// The human is X and the computer is O.
let currentPlayer = "X";
let gameActive = true;
let xWins = 0;
let oWins = 0;
let isSinglePlayer = true;
let computerMoveTimeoutId = null;

// These are all the possible winning lines in Tic Tac Toe.
const winningPatterns = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

// Add a click event to every square.
cells.forEach((cell) => {
  cell.addEventListener("click", handleCellClick);
});

// Add a click event to the restart button.
restartButton.addEventListener("click", restartGame);
onePlayerButton.addEventListener("click", () => setGameMode(true));
twoPlayerButton.addEventListener("click", () => setGameMode(false));

// This runs when the player clicks a square.
function handleCellClick(event) {
  const index = Number(event.target.dataset.index);

  // Stop if the game is over or the square is already filled.
  if (!gameActive || board[index] !== "") {
    return;
  }

  playMove(index, currentPlayer);

  if (!gameActive) {
    return;
  }

  if (isSinglePlayer) {
    currentPlayer = "O";
    statusText.textContent = "Computer is thinking...";
    computerMoveTimeoutId = setTimeout(computerMove, 400);
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusText.textContent = `Player ${currentPlayer}'s turn`;
}

// This function places a mark on the board.
function playMove(index, player) {
  board[index] = player;
  cells[index].textContent = player;
  cells[index].classList.add(player.toLowerCase());
  cells[index].disabled = true;

  const winningPattern = getWinningPattern(player);

  if (winningPattern) {
    gameActive = false;
    highlightWinningCells(winningPattern);
    updateScore(player);
    statusText.textContent = getWinMessage(player);
    disableBoard();
    return;
  }

  if (checkDraw()) {
    gameActive = false;
    statusText.textContent = "It's a draw!";
    disableBoard();
  }
}

// The computer tries to win, then block, then choose a random square.
function computerMove() {
  computerMoveTimeoutId = null;

  if (!gameActive) {
    return;
  }

  let move = findWinningMove("O");

  if (move === null) {
    move = findWinningMove("X");
  }

  if (move === null) {
    move = chooseRandomMove();
  }

  playMove(move, "O");

  if (gameActive) {
    currentPlayer = "X";
    statusText.textContent = "Your turn: X";
  }
}

// Look for a move that would create three in a row.
function findWinningMove(player) {
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === "") {
      // Try a move.
      board[i] = player;

      if (getWinningPattern(player)) {
        // Undo the test move before returning the answer.
        board[i] = "";
        return i;
      }

      // Undo the test move because it did not win.
      board[i] = "";
    }
  }

  return null;
}

// Choose a random empty square.
function chooseRandomMove() {
  const emptySquares = [];

  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === "") {
      emptySquares.push(i);
    }
  }

  const randomIndex = Math.floor(Math.random() * emptySquares.length);
  return emptySquares[randomIndex];
}

// Find the winning line for the chosen player, if there is one.
function getWinningPattern(player) {
  return winningPatterns.find((pattern) => {
    return pattern.every((index) => board[index] === player);
  });
}

// A draw happens when there are no empty squares left.
function checkDraw() {
  return board.every((cell) => cell !== "");
}

// Disable all buttons so nobody can keep playing after the result.
function disableBoard() {
  cells.forEach((cell) => {
    cell.disabled = true;
  });
}

// Clear everything and start a fresh game.
function restartGame() {
  clearPendingComputerMove();
  board = ["", "", "", "", "", "", "", "", ""];
  currentPlayer = "X";
  gameActive = true;
  statusText.textContent = getTurnMessage();

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("x", "o", "winning");
    cell.disabled = false;
  });
}

function updateScore(player) {
  if (player === "X") {
    xWins += 1;
    scoreXText.textContent = xWins;
    return;
  }

  oWins += 1;
  scoreOText.textContent = oWins;
}

function highlightWinningCells(pattern) {
  pattern.forEach((index) => {
    cells[index].classList.add("winning");
  });
}

function setGameMode(singlePlayerMode) {
  if (isSinglePlayer === singlePlayerMode) {
    return;
  }

  clearPendingComputerMove();
  isSinglePlayer = singlePlayerMode;
  onePlayerButton.classList.toggle("active", isSinglePlayer);
  twoPlayerButton.classList.toggle("active", !isSinglePlayer);
  restartGame();
}

function getTurnMessage() {
  if (isSinglePlayer) {
    return "Your turn: X";
  }

  return `Player ${currentPlayer}'s turn`;
}

function getWinMessage(player) {
  if (isSinglePlayer) {
    return player === "X" ? "You win!" : "Computer wins!";
  }

  return `Player ${player} wins!`;
}

function clearPendingComputerMove() {
  if (computerMoveTimeoutId === null) {
    return;
  }

  clearTimeout(computerMoveTimeoutId);
  computerMoveTimeoutId = null;
}
