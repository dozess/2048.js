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

  // Initialize the board
  addRandomTile();
  addRandomTile();
  renderBoard();
  updateScore();

  // Create game over modal
  const gameOverModal = document.createElement("div");
  gameOverModal.id = "game-over-modal";
  gameOverModal.style.display = "none";
  gameOverModal.style.position = "fixed";
  gameOverModal.style.top = "0";
  gameOverModal.style.left = "0";
  gameOverModal.style.width = "100%";
  gameOverModal.style.height = "100%";
  gameOverModal.style.backgroundColor = "rgba(0,0,0,0.5)";
  gameOverModal.style.zIndex = "1000";
  gameOverModal.style.justifyContent = "center";
  gameOverModal.style.alignItems = "center";

  const modalContent = document.createElement("div");
  modalContent.style.backgroundColor = "#fff";
  modalContent.style.padding = "20px";
  modalContent.style.borderRadius = "8px";
  modalContent.style.textAlign = "center";
  modalContent.style.maxWidth = "300px";

  const gameOverText = document.createElement("h2");
  gameOverText.textContent = "Game Over.";
  gameOverText.style.marginTop = "0";

  const scoreStats = document.createElement("p");
  scoreStats.id = "final-score";

  const restartButton = document.createElement("button");
  restartButton.textContent = "Restart Game";
  restartButton.style.padding = "10px 20px";
  restartButton.style.marginTop = "15px";
  restartButton.style.cursor = "pointer";
  restartButton.onclick = restartGame;

  modalContent.appendChild(gameOverText);
  modalContent.appendChild(scoreStats);
  modalContent.appendChild(restartButton);
  gameOverModal.appendChild(modalContent);
  document.body.appendChild(gameOverModal);

  // Event listener for key presses
  document.addEventListener("keydown", (e) => {
    const originalBoard = JSON.parse(JSON.stringify(board));
    switch (e.key) {
      case "ArrowLeft":
        move("left");
        break;
      case "ArrowRight":
        move("right");
        break;
      case "ArrowUp":
        move("up");
        break;
      case "ArrowDown":
        move("down");
        break;
      default:
        return;
    }
    
    // Only add a new tile if the board actually changed
    if (JSON.stringify(board) !== JSON.stringify(originalBoard)) {
      addRandomTile();
    }
    
    renderBoard();
    updateScore();
    
    // Check for game over after rendering
    if (isGameOver()) {
      showGameOverModal();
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
    const tiles = Array.from(gameBoard.children);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const index = row * 4 + col;
        const tile = tiles[index];
        const value = board[row][col];

        tile.className = "tile";
        tile.textContent = "";

        if (value !== 0) {
          tile.classList.add(`tile-${value}`);
          tile.textContent = value;
        }
      }
    }
  }

  // Generic move function
  function move(direction) {
    let rotatedBoard = board;
    let rotations = 0;

    // Rotate board based on direction
    switch (direction) {
      case "right":
        rotatedBoard = rotateBoard(board, 2); // 180 degrees
        rotations = 2;
        break;
      case "up":
        rotatedBoard = rotateBoard(board, 3); // 270 degrees (or -90)
        rotations = 1; // To undo the 270 rotation, we need to rotate 90 clockwise
        break;
      case "down":
        rotatedBoard = rotateBoard(board, 1); // 90 degrees
        rotations = 3; // To undo the 90 rotation, we need to rotate 270 clockwise
        break;
      default:
        // No rotation for left
        break;
    }

    // Perform move on rotated board (treat as left move)
    const movedBoard = moveLeft(rotatedBoard);

    // Rotate back to original orientation
    for (let i = 0; i < rotations; i++) {
      movedBoard.board = rotateBoard(movedBoard.board, 1);
    }

    // Update the board
    board = movedBoard.board;
    score = movedBoard.score;
  }

  // Move left (generic function for all directions after rotation)
  function moveLeft(currentBoard = board) {
    let newBoard = currentBoard.map(row => [...row]);
    let newScore = score;

    for (let row = 0; row < 4; row++) {
      // Step 1: Remove zeros and collect non-zero elements
      let nonZeroElements = [];
      for (let col = 0; col < 4; col++) {
        if (newBoard[row][col] !== 0) {
          nonZeroElements.push(newBoard[row][col]);
        }
      }

      // Step 2: Merge adjacent equal elements from left to right
      let mergedElements = [];
      let i = 0;
      while (i < nonZeroElements.length) {
        if (i < nonZeroElements.length - 1 && nonZeroElements[i] === nonZeroElements[i + 1]) {
          // Merge the two elements
          const mergedValue = nonZeroElements[i] * 2;
          mergedElements.push(mergedValue);
          newScore += mergedValue;
          i += 2; // Skip both elements since they're merged
        } else {
          mergedElements.push(nonZeroElements[i]);
          i++;
        }
      }

      // Step 3: Pad with zeros to make it 4 elements
      while (mergedElements.length < 4) {
        mergedElements.push(0);
      }

      // Update the row
      for (let col = 0; col < 4; col++) {
        newBoard[row][col] = mergedElements[col];
      }
    }

    return { board: newBoard, score: newScore };
  }

  // Rotate the board 90 degrees clockwise
  function rotateBoard(boardToRotate, times = 1) {
    let rotated = [...boardToRotate];
    for (let i = 0; i < times; i++) {
      rotated = rotate90(rotated);
    }
    return rotated;
  }

  // Helper function to rotate board 90 degrees clockwise
  function rotate90(matrix) {
    const size = 4;
    const rotated = Array.from({ length: size }, (_, i) => {
      return Array.from({ length: size }, (_, j) => {
        return matrix[size - j - 1][i];
      });
    });
    return rotated;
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

  // Show game over modal
  function showGameOverModal() {
    const finalScoreElement = document.getElementById("final-score");
    finalScoreElement.textContent = `Final Score: ${score}`;
    gameOverModal.style.display = "flex";
  }

  // Restart the game
  function restartGame() {
    // Reset board and score
    board = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];
    score = 0;
    
    // Clear the modal
    gameOverModal.style.display = "none";
    
    // Add initial tiles
    addRandomTile();
    addRandomTile();
    
    // Render and update score
    renderBoard();
    updateScore();
  }
});
