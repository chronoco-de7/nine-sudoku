class SudokuGame {
    constructor() {
        this.initialBoard = Array(9).fill().map(() => Array(9).fill(0));
        this.solution = Array(9).fill().map(() => Array(9).fill(0));
        this.userBoard = Array(9).fill().map(() => Array(9).fill(0));
        this.selectedCell = null;
        this.currentDifficulty = 'easy';
        this.startTime = null;
        this.timerInterval = null;

        this.difficultySettings = {
            easy: 40,
            medium: 28,
            hard: 16
        };

        this.init();
    }

    init() {
        this.createBoard();
        this.attachEventListeners();
        this.generateNewGame();
    }

    createBoard() {
        const boardElement = document.getElementById('game-board');
        boardElement.innerHTML = '';

        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = Math.floor(i / 9);
            cell.dataset.col = i % 9;
            cell.addEventListener('click', () => this.selectCell(i));
            boardElement.appendChild(cell);
        }
    }

    attachEventListeners() {
        // Difficulty buttons
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const newDifficulty = e.target.dataset.difficulty;
                // Only start new game if difficulty changed
                if (newDifficulty !== this.currentDifficulty) {
                    document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
                    e.target.classList.add('active');
                    this.currentDifficulty = newDifficulty;
                    this.generateNewGame();
                }
            });
        });

        // Modal number buttons
        document.querySelectorAll('.modal-number-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const number = parseInt(e.target.dataset.number);
                if (this.selectedCell !== null) {
                    this.setCellValue(number);
                    this.hideNumberModal();
                }
            });
        });

        // Modal clear button
        document.querySelector('.modal-clear-btn').addEventListener('click', () => {
            if (this.selectedCell !== null) {
                this.setCellValue(0);
                this.hideNumberModal();
            }
        });

        // Close modal when clicking outside
        document.getElementById('number-modal').addEventListener('click', (e) => {
            if (e.target.id === 'number-modal') {
                this.hideNumberModal();
            }
        });

        // New game button
        document.getElementById('new-game-btn').addEventListener('click', () => {
            this.generateNewGame();
            this.hideNumberModal();
            this.hideCongratsModal();
        });

        // New game button in congrats modal
        document.getElementById('new-game-congrats-btn').addEventListener('click', () => {
            this.generateNewGame();
            this.hideCongratsModal();
        });

        // Close congrats modal button
        document.getElementById('close-congrats-btn').addEventListener('click', () => {
            this.hideCongratsModal();
        });

        // Close congrats modal when clicking outside
        document.getElementById('congrats-modal').addEventListener('click', (e) => {
            if (e.target.id === 'congrats-modal') {
                this.hideCongratsModal();
            }
        });

        // Keyboard input
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideNumberModal();
            } else if (e.key >= '1' && e.key <= '9') {
                this.setCellValue(parseInt(e.key));
                this.hideNumberModal();
            } else if (e.key === 'Delete' || e.key === 'Backspace') {
                this.setCellValue(0);
                this.hideNumberModal();
            } else if (e.key.startsWith('Arrow')) {
                this.handleArrowKey(e.key);
            }
        });
    }

    generateNewGame() {
        this.generateCompleteBoard();
        this.removeCells();
        this.updateDisplay();
        this.selectedCell = null;
        this.stopTimer();
        this.startTime = null;
        document.getElementById('timer').textContent = '00:00';
    }

    generateCompleteBoard() {
        const tempBoard = Array(9).fill().map(() => Array(9).fill(0));
        
        this.fillBox(tempBoard, 0, 0);
        this.fillBox(tempBoard, 3, 3);
        this.fillBox(tempBoard, 6, 6);

        this.solve(tempBoard);

        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                this.solution[i][j] = tempBoard[i][j];
            }
        }
    }

    fillBox(board, row, col) {
        const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        this.shuffle(nums);

        let index = 0;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                board[row + i][col + j] = nums[index++];
            }
        }
    }

    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    solve(board) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (board[row][col] === 0) {
                    for (let num = 1; num <= 9; num++) {
                        if (this.isValid(board, row, col, num)) {
                            board[row][col] = num;
                            if (this.solve(board)) {
                                return true;
                            }
                            board[row][col] = 0;
                        }
                    }
                    return false;
                }
            }
        }
        return true;
    }

    isValid(board, row, col, num) {
        // Check row
        for (let x = 0; x < 9; x++) {
            if (x !== col && board[row][x] === num) return false;
        }

        // Check column
        for (let x = 0; x < 9; x++) {
            if (x !== row && board[x][col] === num) return false;
        }

        // Check 3x3 box
        const startRow = row - (row % 3);
        const startCol = col - (col % 3);
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                const r = startRow + i;
                const c = startCol + j;
                if ((r !== row || c !== col) && board[r][c] === num) return false;
            }
        }

        return true;
    }

    removeCells() {
        const cellsToRemove = 81 - this.difficultySettings[this.currentDifficulty];
        const positions = [];

        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                positions.push([i, j]);
            }
        }

        this.shuffle(positions);

        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                this.initialBoard[i][j] = this.solution[i][j];
                this.userBoard[i][j] = this.solution[i][j];
            }
        }

        for (let i = 0; i < cellsToRemove; i++) {
            const [row, col] = positions[i];
            this.initialBoard[row][col] = 0;
            this.userBoard[row][col] = 0;
        }
    }

    selectCell(index) {
        const row = Math.floor(index / 9);
        const col = index % 9;

        if (this.initialBoard[row][col] !== 0) {
            return;
        }

        // Start timer on first cell click
        if (this.startTime === null) {
            this.startTimer();
        }

        if (this.selectedCell !== null) {
            const prevIndex = this.selectedCell.row * 9 + this.selectedCell.col;
            document.querySelectorAll('.cell')[prevIndex].classList.remove('selected');
        }

        this.selectedCell = { row, col };
        document.querySelectorAll('.cell')[index].classList.add('selected');
        
        // Show modal for number selection
        this.showNumberModal();
    }

    showNumberModal() {
        const modal = document.getElementById('number-modal');
        modal.classList.add('show');
    }

    hideNumberModal() {
        const modal = document.getElementById('number-modal');
        modal.classList.remove('show');
    }

    showCongratsModal() {
        const modal = document.getElementById('congrats-modal');
        const finalTimeElement = document.getElementById('final-time');
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        finalTimeElement.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        modal.classList.add('show');
    }

    hideCongratsModal() {
        const modal = document.getElementById('congrats-modal');
        modal.classList.remove('show');
    }

    setCellValue(value) {
        if (this.selectedCell === null) return;

        const { row, col } = this.selectedCell;

        if (this.initialBoard[row][col] !== 0) return;

        const index = row * 9 + col;
        const cellElement = document.querySelectorAll('.cell')[index];

        if (value === 0) {
            this.userBoard[row][col] = 0;
            cellElement.textContent = '';
            cellElement.classList.remove('user-filled', 'error');
        } else {
            this.userBoard[row][col] = value;
            cellElement.textContent = value;
            cellElement.classList.add('user-filled');
            cellElement.classList.remove('error');
        }

        // Check if all cells are filled, then validate for duplicates
        if (this.isAllCellsFilled()) {
            this.validateDuplicates();
            if (this.checkWin()) {
                this.stopTimer();
                setTimeout(() => {
                    this.showCongratsModal();
                }, 100);
            }
        }
    }

    isAllCellsFilled() {
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (this.userBoard[i][j] === 0) {
                    return false;
                }
            }
        }
        return true;
    }

    validateDuplicates() {
        // Clear all error states first
        document.querySelectorAll('.cell').forEach(cell => {
            cell.classList.remove('error');
        });

        // Check each cell for duplicates
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const value = this.userBoard[row][col];
                if (value === 0) continue;

                // Check if this number is duplicated in row, column, or box
                if (this.isDuplicate(row, col, value)) {
                    const index = row * 9 + col;
                    document.querySelectorAll('.cell')[index].classList.add('error');
                }
            }
        }
    }

    isDuplicate(row, col, num) {
        // Check row
        let rowCount = 0;
        for (let c = 0; c < 9; c++) {
            if (this.userBoard[row][c] === num) {
                rowCount++;
            }
        }
        if (rowCount > 1) return true;

        // Check column
        let colCount = 0;
        for (let r = 0; r < 9; r++) {
            if (this.userBoard[r][col] === num) {
                colCount++;
            }
        }
        if (colCount > 1) return true;

        // Check 3x3 box
        const startRow = row - (row % 3);
        const startCol = col - (col % 3);
        let boxCount = 0;
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (this.userBoard[startRow + i][startCol + j] === num) {
                    boxCount++;
                }
            }
        }
        if (boxCount > 1) return true;

        return false;
    }

    checkWin() {
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (this.userBoard[i][j] !== this.solution[i][j]) {
                    return false;
                }
            }
        }
        return true;
    }

    handleArrowKey(key) {
        if (this.selectedCell === null) {
            for (let i = 0; i < 81; i++) {
                const row = Math.floor(i / 9);
                const col = i % 9;
                if (this.initialBoard[row][col] === 0) {
                    this.selectCell(i);
                    return;
                }
            }
            return;
        }

        let { row, col } = this.selectedCell;
        let newRow = row;
        let newCol = col;

        switch (key) {
            case 'ArrowUp':
                newRow = (row - 1 + 9) % 9;
                break;
            case 'ArrowDown':
                newRow = (row + 1) % 9;
                break;
            case 'ArrowLeft':
                newCol = (col - 1 + 9) % 9;
                break;
            case 'ArrowRight':
                newCol = (col + 1) % 9;
                break;
        }

        const maxAttempts = 81;
        let attempts = 0;
        while (this.initialBoard[newRow][newCol] !== 0 && attempts < maxAttempts) {
            switch (key) {
                case 'ArrowUp':
                    newRow = (newRow - 1 + 9) % 9;
                    break;
                case 'ArrowDown':
                    newRow = (newRow + 1) % 9;
                    break;
                case 'ArrowLeft':
                    newCol = (newCol - 1 + 9) % 9;
                    break;
                case 'ArrowRight':
                    newCol = (newCol + 1) % 9;
                    break;
            }
            attempts++;
        }

        if (this.initialBoard[newRow][newCol] === 0) {
            const index = newRow * 9 + newCol;
            this.selectCell(index);
        }
    }

    updateDisplay() {
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                const index = i * 9 + j;
                const cellElement = document.querySelectorAll('.cell')[index];

                if (this.initialBoard[i][j] !== 0) {
                    cellElement.textContent = this.initialBoard[i][j];
                    cellElement.classList.add('fixed');
                    cellElement.classList.remove('user-filled', 'error');
                } else {
                    const userValue = this.userBoard[i][j];
                    cellElement.textContent = userValue !== 0 ? userValue : '';
                    cellElement.classList.remove('fixed');
                    if (userValue !== 0) {
                        cellElement.classList.add('user-filled');
                    } else {
                        cellElement.classList.remove('user-filled');
                    }
                }

                cellElement.classList.remove('error', 'selected');
            }
        }
        
        // If all cells are filled, validate for duplicates
        if (this.isAllCellsFilled()) {
            this.validateDuplicates();
        }
    }

    startTimer() {
        this.stopTimer();
        this.startTime = Date.now();
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            document.getElementById('timer').textContent =
                `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
});