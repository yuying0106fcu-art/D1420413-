document.addEventListener("DOMContentLoaded", () => {
    const boardSize = 15;
    const boardElement = document.getElementById("board");
    const turnIndicator = document.getElementById("turn-indicator");
    const statusText = document.getElementById("status-text");
    const restartBtn = document.getElementById("restart-btn");
    const modalRestartBtn = document.getElementById("modal-restart-btn");
    const gameOverModal = document.getElementById("game-over-modal");
    const winnerText = document.getElementById("winner-text");
  
    let boardData = []; // 0=空, 1=黑, 2=白
    let currentPlayer = 1; // 1: 黑, 2: 白
    let isGameOver = false;
    let lastMoveElement = null; // 紀錄最後落子以標記紅點
  
    // 初始化遊戲
    function initGame() {
        boardData = Array(boardSize).fill(null).map(() => Array(boardSize).fill(0));
        currentPlayer = 1;
        isGameOver = false;
        lastMoveElement = null;
        gameOverModal.classList.add("hidden");
        
        updateTurnIndicator();
        renderBoard();
    }
  
    // 繪製棋盤
    function renderBoard() {
        boardElement.innerHTML = "";
        
        for (let r = 0; r < boardSize; r++) {
            for (let c = 0; c < boardSize; c++) {
                const cell = document.createElement("div");
                cell.className = "cell";
                cell.dataset.row = r;
                cell.dataset.col = c;
                
                // 處理邊緣格線
                if (r === 0) cell.classList.add("top");
                if (r === boardSize - 1) cell.classList.add("bottom");
                if (c === 0) cell.classList.add("left");
                if (c === boardSize - 1) cell.classList.add("right");
                
                // 加入天元與星位 (五子棋常規星位: 3,3 / 3,11 / 11,3 / 11,11 / 7,7)
                if ([3, 7, 11].includes(r) && [3, 7, 11].includes(c)) {
                    const star = document.createElement("div");
                    star.style.position = "absolute";
                    star.style.width = "6px";
                    star.style.height = "6px";
                    star.style.backgroundColor = "#333";
                    star.style.borderRadius = "50%";
                    star.style.top = "50%";
                    star.style.left = "50%";
                    star.style.transform = "translate(-50%, -50%)";
                    star.style.zIndex = "1";
                    cell.appendChild(star);
                }
                
                cell.addEventListener("click", () => handleCellClick(r, c, cell));
                boardElement.appendChild(cell);
            }
        }
    }
  
    // 處理落子
    function handleCellClick(row, col, cellElement) {
        if (isGameOver || boardData[row][col] !== 0) {
            return;
        }
  
        // 更新狀態
        boardData[row][col] = currentPlayer;
        
        // 渲染棋子
        cellElement.classList.add("has-piece");
        const piece = document.createElement("div");
        piece.className = `piece ${currentPlayer === 1 ? 'black' : 'white'} last-move`;
        
        if (lastMoveElement) {
            lastMoveElement.classList.remove("last-move");
        }
        lastMoveElement = piece;
        
        cellElement.appendChild(piece);
  
        // 檢查勝負
        if (checkWin(row, col, currentPlayer)) {
            isGameOver = true;
            showWinner(currentPlayer);
            return;
        }

        // 檢查平局
        let isDraw = true;
        for (let r = 0; r < boardSize; r++) {
            for (let c = 0; c < boardSize; c++) {
                if (boardData[r][c] === 0) {
                    isDraw = false;
                    break;
                }
            }
            if (!isDraw) break;
        }

        if (isDraw) {
            isGameOver = true;
            winnerText.textContent = "平局！";
            statusText.textContent = "遊戲結束，不分勝負";
            gameOverModal.classList.remove("hidden");
            return;
        }
  
        // 切換玩家
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updateTurnIndicator();
    }
  
    function updateTurnIndicator() {
        if (currentPlayer === 1) {
            turnIndicator.className = "turn-black";
            statusText.textContent = "現在輪到：黑棋";
        } else {
            turnIndicator.className = "turn-white";
            statusText.textContent = "現在輪到：白棋";
        }
    }
  
    // 判斷是否連成五子
    function checkWin(row, col, player) {
        // 定義四個方向 [dx, dy]: 水平、垂直、斜線(\)、反斜線(/)
        const directions = [
            [1, 0],
            [0, 1],
            [1, 1],
            [1, -1]
        ];
  
        for (const [dx, dy] of directions) {
            let count = 1; // 包含剛下的這顆
            
            // 往正方向檢查
            let cRow = row + dy;
            let cCol = col + dx;
            while (cRow >= 0 && cRow < boardSize && cCol >= 0 && cCol < boardSize && boardData[cRow][cCol] === player) {
                count++;
                cRow += dy;
                cCol += dx;
            }
  
            // 往反方向檢查
            cRow = row - dy;
            cCol = col - dx;
            while (cRow >= 0 && cRow < boardSize && cCol >= 0 && cCol < boardSize && boardData[cRow][cCol] === player) {
                count++;
                cRow -= dy;
                cCol -= dx;
            }
  
            if (count >= 5) {
                return true;
            }
        }
  
        return false;
    }
  
    // 顯示勝利畫面
    function showWinner(player) {
        const winnerName = player === 1 ? "黑棋" : "白棋";
        winnerText.textContent = `${winnerName} 獲勝！`;
        statusText.textContent = `遊戲結束，${winnerName}獲勝`;
        gameOverModal.classList.remove("hidden");
    }
  
    // 綁定重新開始按鈕
    restartBtn.addEventListener("click", initGame);
    modalRestartBtn.addEventListener("click", initGame);
  
    // 初始化第一局
    initGame();
});
