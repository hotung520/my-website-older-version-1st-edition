let board = [];
        let solution = [];
        let isInitial = [];
        let selectedCell = null;
        let timerInterval = null;
        let timeElapsed = 0;
        let timerStarted = false;

        function generateSudoku() {
            // 生成完整的數獨解答
            solution = Array.from({length: 9}, () => Array(9).fill(0));
            fillDiagonal();
            solveSudoku(solution);
            // 根據難度移除數字
            board = solution.map(row => row.slice());
            removeNumbers();
            // 記錄初始固定格子
            isInitial = board.map(row => row.map(cell => cell !== 0));
        }

        function fillDiagonal() {
            for (let i = 0; i < 9; i += 3) {
                fillBox(i, i);
            }
        }

        function fillBox(row, col) {
            let num;
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    do {
                        num = Math.floor(Math.random() * 9) + 1;
                    } while (!isSafe(solution, row + i, col + j, num));
                    solution[row + i][col + j] = num;
                }
            }
        }

        function solveSudoku(grid) {
            let empty = findEmpty(grid);
            if (!empty) return true;
            let [row, col] = empty;
            for (let num = 1; num <= 9; num++) {
                if (isSafe(grid, row, col, num)) {
                    grid[row][col] = num;
                    if (solveSudoku(grid)) return true;
                    grid[row][col] = 0;
                }
            }
            return false;
        }

        function findEmpty(grid) {
            for (let i = 0; i < 9; i++) {
                for (let j = 0; j < 9; j++) {
                    if (grid[i][j] === 0) return [i, j];
                }
            }
            return null;
        }

        function isSafe(grid, row, col, num) {
            for (let x = 0; x < 9; x++) {
                if (grid[row][x] === num || grid[x][col] === num) return false;
            }
            let startRow = Math.floor(row / 3) * 3;
            let startCol = Math.floor(col / 3) * 3;
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    if (grid[startRow + i][startCol + j] === num) return false;
                }
            }
            return true;
        }

        function removeNumbers() {
            let difficulty = document.getElementById('difficulty').value;
            let attempts = difficulty === 'easy' ? 20 : difficulty === 'medium' ? 40 : 60;
            while (attempts > 0) {
                let row = Math.floor(Math.random() * 9);
                let col = Math.floor(Math.random() * 9);
                if (board[row][col] !== 0) {
                    board[row][col] = 0;
                    attempts--;
                }
            }
        }

        function renderBoard(solved = false) {
            let table = document.getElementById('sudoku-board');
            table.innerHTML = '';
            for (let i = 0; i < 9; i++) {
                let tr = document.createElement('tr');
                for (let j = 0; j < 9; j++) {
                    let td = document.createElement('td');
                    td.textContent = board[i][j] || '';
                    if (isInitial[i][j]) {
                        td.classList.add('fixed');
                    } else if (solved) {
                        td.classList.add('solved');
                    } else if (board[i][j] !== 0) {
                        td.classList.add('editable');
                    }
                    if (j % 3 === 2 && j !== 8) td.classList.add('bold-border-right');
                    if (i % 3 === 2 && i !== 8) td.classList.add('bold-border-bottom');
                    td.onclick = () => selectCell(td, i, j);
                    tr.appendChild(td);
                }
                table.appendChild(tr);
            }
        }

        function renderNumberButtons() {
            let container = document.getElementById('number-buttons');
            container.innerHTML = '';
            for (let i = 1; i <= 9; i++) {
                let btn = document.createElement('button');
                btn.textContent = i;
                btn.onclick = () => fillNumber(i);
                container.appendChild(btn);
            }
        }

        function selectCell(cell, row, col) {
            if (selectedCell) selectedCell.classList.remove('selected');
            if (!isInitial[row][col]) { // 只允許選可編輯格子
                cell.classList.add('selected');
                selectedCell = cell;
                if (!timerStarted) {
                    startTimer();
                    timerStarted = true;
                }
            }
        }

        function fillNumber(num) {
            if (!selectedCell) return;
            let row = Array.from(document.getElementById('sudoku-board').rows).indexOf(selectedCell.parentNode);
            let col = Array.from(selectedCell.parentNode.cells).indexOf(selectedCell);
            board[row][col] = num;
            selectedCell.textContent = num || '';
            selectedCell.classList.remove('error');
            if (num !== 0) {
                if (num !== solution[row][col]) {
                    selectedCell.classList.add('error');
                    showMessage('錯誤！這個數字不正確。');
                } else {
                    showMessage('');
                    selectedCell.classList.add('editable');
                }
            }
            checkCompletion();
        }

        function checkCompletion() {
            let complete = true;
            for (let i = 0; i < 9; i++) {
                for (let j = 0; j < 9; j++) {
                    if (board[i][j] !== solution[i][j]) {
                        complete = false;
                        break;
                    }
                }
                if (!complete) break;
            }
            if (complete) {
                stopTimer();
                showMessage('恭喜！您完成了數獨！');
            }
        }

        function hint() {
            let empties = [];
            for (let i = 0; i < 9; i++) {
                for (let j = 0; j < 9; j++) {
                    if (board[i][j] === 0) {
                        empties.push([i, j]);
                    }
                }
            }
            if (empties.length === 0) {
                showMessage('沒有需要提示的格子。');
                return;
            }
            let randomIndex = Math.floor(Math.random() * empties.length);
            let [row, col] = empties[randomIndex];
            board[row][col] = solution[row][col];
            let cell = document.getElementById('sudoku-board').rows[row].cells[col];
            cell.textContent = solution[row][col];
            cell.classList.add('editable');
            checkCompletion();
        }

        function solve() {
            for (let i = 0; i < 9; i++) {
                for (let j = 0; j < 9; j++) {
                    board[i][j] = solution[i][j];
                }
            }
            renderBoard(true); // 傳遞 true 以標記 solved
            stopTimer();
            showMessage('已顯示解答。');
        }

        function showMessage(msg) {
            document.getElementById('message').textContent = msg;
        }

        function startTimer() {
            timerInterval = setInterval(() => {
                timeElapsed++;
                let minutes = Math.floor(timeElapsed / 60);
                let seconds = timeElapsed % 60;
                document.getElementById('timer').textContent = `時間: ${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            }, 1000);
        }

        function stopTimer() {
            if (timerInterval) clearInterval(timerInterval);
        }

        function startGame() {
            generateSudoku();
            renderBoard();
            renderNumberButtons();
            showMessage('');
            timeElapsed = 0;
            document.getElementById('timer').textContent = '時間: 00:00';
            stopTimer();
            timerStarted = false;
            selectedCell = null;
        }

        // 頁面加載時自動開始遊戲
        window.onload = startGame;