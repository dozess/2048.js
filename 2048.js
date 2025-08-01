document.addEventListener("DOMContentLoaded", () => {
  const gameBoard = document.getElementById("game-board");
  const scoreDisplay = document.getElementById("score");

  let board = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  let score = 0;
  let previousBoard = JSON.parse(JSON.stringify(board));
  // Initialize the board
  addRandomTile();
  addRandomTile();
  renderBoard();
  updateScore();

  // Event listener for key presses
  document.addEventListener("keydown", (e) => {
    const originalBoard = JSON.parse(JSON.stringify(board));
    switch (e.key) {
      case "ArrowLeft":
        moveLeft();
        break;
      case "ArrowRight":
        moveRight();
        break;
      case "ArrowUp":
        moveUp();
        break;
      case "ArrowDown":
        moveDown();
        break;
      default:
        return;
    }
    if (JSON.stringify(board) !== JSON.stringify(originalBoard)) {
      addRandomTile();
    }
    renderBoard();
    updateScore();
    if (isGameOver()) {
      alert("Game Over!");
    }
  });

  // Add a new random tile
  function addRandomTile() {
    const emptyCells = [];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (board[row][col] === 0) {
          emptyCells.push({ row, col });
        }
      }
    }
    if (emptyCells.length === 0) return;
    const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    board[row][col] = Math.random() < 0.9 ? 2 : 4;
  }

  // Render the board
function renderBoard() {
  // Clear the board if it has more than 16 tiles
  if (gameBoard.children.length !== 16) {
    gameBoard.innerHTML = "";
    for (let i = 0; i < 16; i++) {
      const tile = document.createElement("div");
      tile.classList.add("tile");
      gameBoard.appendChild(tile);
    }
  }

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const index = row * 4 + col;
      const tile = gameBoard.children[index];
      const value = board[row][col];

      if (value !== 0) {
        tile.className = "tile tile-" + value;
        tile.textContent = value;
      } else {
        tile.className = "tile";
        tile.textContent = "";
      }
    }
  }
}


  // Move Left
function moveLeft() {
  for (let row = 0; row < 4; row++) {
    let newRow = [0, 0, 0, 0];
    let index = 0;

    // Step 1: Shift non-zero tiles to the left
    for (let col = 0; col < 4; col++) {
      if (board[row][col] !== 0) {
        newRow[index++] = board[row][col];
      }
    }

    // Step 2: Merge adjacent tiles
    for (let i = 0; i < 3; i++) {
      if (newRow[i] !== 0 && newRow[i] === newRow[i + 1]) {
        newRow[i] *= 2;
        score += newRow[i];
        newRow[i + 1] = 0; // Clear the second tile
      }
    }

    // Step 3: Shift again to fill the zeros
    index = 0;
    for (let i = 0; i < 4; i++) {
      if (newRow[i] !== 0) {
        newRow[index++] = newRow[i];
      }
    }

    // Update the board
    for (let col = 0; col < 4; col++) {
      board[row][col] = newRow[col];
    }
  }
}

  // Move Right
function moveRight() {
  for (let row = 0; row < 4; row++) {
    let newRow = [0, 0, 0, 0];
    let index = 3;

    // Step 1: Shift non-zero tiles to the right
    for (let col = 3; col >= 0; col--) {
      if (board[row][col] !== 0) {
        newRow[index--] = board[row][col];
      }
    }

    // Step 2: Merge adjacent tiles
    for (let i = 3; i > 0; i--) {
      if (newRow[i] !== 0 && newRow[i] === newRow[i - 1]) {
        newRow[i] *= 2;
        score += newRow[i];
        newRow[i - 1] = 0;
      }
    }

    // Step 3: Shift again to fill zeros
    index = 3;
    for (let i = 3; i >= 0; i--) {
      if (newRow[i] !== 0) {
        newRow[index--] = newRow[i];
      }
    }

    // Update the board
    for (let col = 0; col < 4; col++) {
      board[row][col] = newRow[col];
    }
  }
}

  // Move Up
function moveUp() {
  for (let col = 0; col < 4; col++) {
    let newCol = [0, 0, 0, 0];
    let index = 0;

    // Step 1: Shift non-zero tiles to the top
    for (let row = 0; row < 4; row++) {
      if (board[row][col] !== 0) {
        newCol[index++] = board[row][col];
      }
    }

    // Step 2: Merge adjacent tiles
    for (let i = 0; i < 3; i++) {
      if (newCol[i] !== 0 && newCol[i] === newCol[i + 1]) {
        newCol[i] *= 2;
        score += newCol[i];
        newCol[i + 1] = 0;
      }
    }

    // Step 3: Shift again to fill zeros
    index = 0;
    for (let i = 0; i < 4; i++) {
      if (newCol[i] !== 0) {
        newCol[index++] = newCol[i];
      }
    }

    // Update the board
    for (let row = 0; row < 4; row++) {
      board[row][col] = newCol[row];
    }
  }
}

  // Move Down
function moveDown() {
  for (let col = 0; col < 4; col++) {
    let newCol = [0, 0, 0, 0];
    let index = 3;

    // Step 1: Shift non-zero tiles to the bottom
    for (let row = 3; row >= 0; row--) {
      if (board[row][col] !== 0) {
        newCol[index--] = board[row][col];
      }
    }

    // Step 2: Merge adjacent tiles
    for (let i = 3; i > 0; i--) {
      if (newCol[i] !== 0 && newCol[i] === newCol[i - 1]) {
        newCol[i] *= 2;
        score += newCol[i];
        newCol[i - 1] = 0;
      }
    }

    // Step 3: Shift again to fill zeros
    index = 3;
    for (let i = 3; i >= 0; i--) {
      if (newCol[i] !== 0) {
        newCol[index--] = newCol[i];
      }
    }

    // Update the board
    for (let row = 0; row < 4; row++) {
      board[row][col] = newCol[row];
    }
  }
}


  // Check if the game is over
  function isGameOver() {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        if (board[row][col] === 0) return false;
        if (row < 3 && board[row][col] === board[row + 1][col]) return false;
        if (col < 3 && board[row][col] === board[row][col + 1]) return false;
      }
    }
    return true;
  }

  // Update the score display
  function updateScore() {
    scoreDisplay.textContent = "Score: " + score;
  }
});
