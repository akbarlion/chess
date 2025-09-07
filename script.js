class SpaceChess {
    constructor() {
        this.board = this.initializeBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameBoard = document.getElementById('chessboard');
        this.turnIndicator = document.getElementById('turnIndicator');
        this.gameOver = false;
        this.winner = null;
        this.createBoard();
        this.renderBoard();
    }

    initializeBoard() {
        const pieces = {
            'r': '♜', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'p': '♟',
            'R': '♖', 'N': '♘', 'B': '♗', 'Q': '♕', 'K': '♔', 'P': '♙'
        };
        
        return [
            ['r','n','b','q','k','b','n','r'],
            ['p','p','p','p','p','p','p','p'],
            [null,null,null,null,null,null,null,null],
            [null,null,null,null,null,null,null,null],
            [null,null,null,null,null,null,null,null],
            [null,null,null,null,null,null,null,null],
            ['P','P','P','P','P','P','P','P'],
            ['R','N','B','Q','K','B','N','R']
        ];
    }

    createBoard() {
        this.gameBoard.innerHTML = '';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                square.addEventListener('click', () => this.handleSquareClick(row, col));
                this.gameBoard.appendChild(square);
            }
        }
    }

    renderBoard() {
        const squares = this.gameBoard.children;
        const pieces = {
            'r': '♜', 'n': '♞', 'b': '♝', 'q': '♛', 'k': '♚', 'p': '♟',
            'R': '♖', 'N': '♘', 'B': '♗', 'Q': '♕', 'K': '♔', 'P': '♙'
        };

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = squares[row * 8 + col];
                const piece = this.board[row][col];
                
                if (piece) {
                    const pieceElement = document.createElement('div');
                    pieceElement.className = `piece ${piece === piece.toUpperCase() ? 'white-piece' : 'black-piece'}`;
                    pieceElement.textContent = pieces[piece];
                    square.innerHTML = '';
                    square.appendChild(pieceElement);
                } else {
                    square.innerHTML = '';
                }
            }
        }
    }

    handleSquareClick(row, col) {
        if (this.gameOver) return;
        
        if (this.selectedSquare) {
            if (this.selectedSquare.row === row && this.selectedSquare.col === col) {
                this.clearSelection();
                return;
            }
            
            if (this.isValidMove(this.selectedSquare.row, this.selectedSquare.col, row, col)) {
                this.makeMove(this.selectedSquare.row, this.selectedSquare.col, row, col);
                this.clearSelection();
                this.switchPlayer();
            } else {
                this.clearSelection();
                this.selectSquare(row, col);
            }
        } else {
            this.selectSquare(row, col);
        }
    }

    selectSquare(row, col) {
        const piece = this.board[row][col];
        if (!piece) return;
        
        const isWhitePiece = piece === piece.toUpperCase();
        if ((this.currentPlayer === 'white' && !isWhitePiece) || 
            (this.currentPlayer === 'black' && isWhitePiece)) {
            return;
        }

        this.selectedSquare = { row, col };
        const square = this.gameBoard.children[row * 8 + col];
        square.classList.add('selected');
        this.highlightPossibleMoves(row, col);
    }

    clearSelection() {
        if (this.selectedSquare) {
            const square = this.gameBoard.children[this.selectedSquare.row * 8 + this.selectedSquare.col];
            square.classList.remove('selected');
        }
        this.selectedSquare = null;
        this.clearHighlights();
    }

    highlightPossibleMoves(row, col) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (this.isValidMove(row, col, r, c)) {
                    const square = this.gameBoard.children[r * 8 + c];
                    square.classList.add('possible-move');
                }
            }
        }
    }

    clearHighlights() {
        const squares = this.gameBoard.children;
        for (let square of squares) {
            square.classList.remove('possible-move');
        }
    }

    isValidMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        const targetPiece = this.board[toRow][toCol];
        
        if (!piece) return false;
        if (targetPiece) {
            const isWhitePiece = piece === piece.toUpperCase();
            const isWhiteTarget = targetPiece === targetPiece.toUpperCase();
            if (isWhitePiece === isWhiteTarget) return false;
        }

        const pieceType = piece.toLowerCase();
        const rowDiff = toRow - fromRow;
        const colDiff = toCol - fromCol;

        switch (pieceType) {
            case 'p':
                const direction = piece === piece.toUpperCase() ? -1 : 1;
                const startRow = piece === piece.toUpperCase() ? 6 : 1;
                
                if (colDiff === 0) {
                    if (rowDiff === direction && !targetPiece) return true;
                    if (fromRow === startRow && rowDiff === 2 * direction && !targetPiece) return true;
                } else if (Math.abs(colDiff) === 1 && rowDiff === direction && targetPiece) {
                    return true;
                }
                return false;
            
            case 'r':
                return (rowDiff === 0 || colDiff === 0) && this.isPathClear(fromRow, fromCol, toRow, toCol);
            
            case 'n':
                return (Math.abs(rowDiff) === 2 && Math.abs(colDiff) === 1) || 
                       (Math.abs(rowDiff) === 1 && Math.abs(colDiff) === 2);
            
            case 'b':
                return Math.abs(rowDiff) === Math.abs(colDiff) && this.isPathClear(fromRow, fromCol, toRow, toCol);
            
            case 'q':
                return ((rowDiff === 0 || colDiff === 0) || (Math.abs(rowDiff) === Math.abs(colDiff))) && 
                       this.isPathClear(fromRow, fromCol, toRow, toCol);
            
            case 'k':
                return Math.abs(rowDiff) <= 1 && Math.abs(colDiff) <= 1;
        }
        return false;
    }

    isPathClear(fromRow, fromCol, toRow, toCol) {
        const rowStep = toRow > fromRow ? 1 : toRow < fromRow ? -1 : 0;
        const colStep = toCol > fromCol ? 1 : toCol < fromCol ? -1 : 0;
        
        let currentRow = fromRow + rowStep;
        let currentCol = fromCol + colStep;
        
        while (currentRow !== toRow || currentCol !== toCol) {
            if (this.board[currentRow][currentCol]) return false;
            currentRow += rowStep;
            currentCol += colStep;
        }
        return true;
    }

    makeMove(fromRow, fromCol, toRow, toCol) {
        const capturedPiece = this.board[toRow][toCol];
        
        if (capturedPiece && capturedPiece.toLowerCase() === 'k') {
            this.winner = this.currentPlayer;
            this.gameOver = true;
        }
        
        this.board[toRow][toCol] = this.board[fromRow][fromCol];
        this.board[fromRow][fromCol] = null;
        this.renderBoard();
        
        if (this.gameOver) {
            this.showGameOver();
        }
    }

    switchPlayer() {
        if (!this.gameOver) {
            this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
            this.turnIndicator.textContent = `${this.currentPlayer === 'white' ? 'White' : 'Black'}'s Turn`;
        }
    }
    
    showGameOver() {
        const winnerText = this.winner === 'white' ? 'WHITE WINS!' : 'BLACK WINS!';
        this.turnIndicator.innerHTML = `<span class="winner-text">${winnerText}</span><br><span class="game-over-text">GAME OVER</span>`;
    }
}

let game;

function resetGame() {
    game = new SpaceChess();
    game.turnIndicator.textContent = "White's Turn";
}

window.onload = function() {
    game = new SpaceChess();
};