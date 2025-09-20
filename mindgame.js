class MemoryGame {
    constructor() {
        this.board = document.getElementById('gameBoard');
        this.movesDisplay = document.getElementById('moves');
        this.timeDisplay = document.getElementById('time');
        this.matchesDisplay = document.getElementById('matches');
        this.messageDisplay = document.getElementById('gameMessage');
        this.difficultyDisplay = document.getElementById('difficulty');
        
        this.cards = [];
        this.flippedCards = [];
        this.matches = 0;
        this.moves = 0;
        this.startTime = null;
        this.timer = null;
        this.isProcessing = false;
        this.difficulty = 'easy';
        this.cardSymbols = ['🎮', '🚀', '🎯', '⭐', '💎', '🔥', '🌟', '💫'];
        
        this.initGame();
    }

    initGame() {
        this.createCards();
        this.renderBoard();
        this.startTimer();
    }

    createCards() {
        const pairCount = this.difficulty === 'easy' ? 8 : 12;
        const symbols = this.cardSymbols.slice(0, pairCount);
        const cardPairs = [...symbols, ...symbols];
        
        // Shuffle cards
        for (let i = cardPairs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [cardPairs[i], cardPairs[j]] = [cardPairs[j], cardPairs[i]];
        }
        
        this.cards = cardPairs.map((symbol, index) => ({
            id: index,
            symbol: symbol,
            isFlipped: false,
            isMatched: false
        }));
    }

    renderBoard() {
        this.board.innerHTML = '';
        if (this.difficulty === 'hard') {
            this.board.style.gridTemplateColumns = 'repeat(6, 1fr)';
        } else {
            this.board.style.gridTemplateColumns = 'repeat(4, 1fr)';
        }

        this.cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.dataset.id = card.id;
            cardElement.onclick = () => this.flipCard(card.id);
            
            cardElement.innerHTML = `
                <div class="card-front">${card.symbol}</div>
                <div class="card-back"></div>
            `;
            
            this.board.appendChild(cardElement);
        });
    }

    flipCard(cardId) {
        if (this.isProcessing || this.flippedCards.length >= 2) return;
        
        const card = this.cards[cardId];
        if (card.isFlipped || card.isMatched) return;
        
        const cardElement = document.querySelector(`[data-id="${cardId}"]`);
        cardElement.classList.add('flipped');
        card.isFlipped = true;
        this.flippedCards.push(cardId);
        
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.movesDisplay.textContent = this.moves;
            this.checkMatch();
        }
    }

    checkMatch() {
        this.isProcessing = true;
        const [firstId, secondId] = this.flippedCards;
        const firstCard = this.cards[firstId];
        const secondCard = this.cards[secondId];
        
        setTimeout(() => {
            if (firstCard.symbol === secondCard.symbol) {
                // Match found
                firstCard.isMatched = true;
                secondCard.isMatched = true;
                
                const firstElement = document.querySelector(`[data-id="${firstId}"]`);
                const secondElement = document.querySelector(`[data-id="${secondId}"]`);
                
                firstElement.classList.add('matched', 'celebration');
                secondElement.classList.add('matched', 'celebration');
                
                this.matches++;
                this.matchesDisplay.textContent = this.matches;
                
                if (this.matches === this.cards.length / 2) {
                    this.gameWon();
                }
            } else {
                // No match
                const firstElement = document.querySelector(`[data-id="${firstId}"]`);
                const secondElement = document.querySelector(`[data-id="${secondId}"]`);
                
                firstElement.classList.add('card-shake');
                secondElement.classList.add('card-shake');
                
                setTimeout(() => {
                    firstElement.classList.remove('flipped', 'card-shake');
                    secondElement.classList.remove('flipped', 'card-shake');
                    firstCard.isFlipped = false;
                    secondCard.isFlipped = false;
                }, 500);
            }
            
            this.flippedCards = [];
            this.isProcessing = false;
        }, 800);
    }

    startTimer() {
        this.startTime = Date.now();
        this.timer = setInterval(() => {
            const elapsed = Date.now() - this.startTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            this.timeDisplay.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    gameWon() {
        clearInterval(this.timer);
        const totalTime = this.timeDisplay.textContent;
        
        this.messageDisplay.innerHTML = `
            <h2>🎉 Congratulations! 🎉</h2>
            <p>You won in <strong>${this.moves}</strong> moves!</p>
            <p>Time taken: <strong>${totalTime}</strong></p>
            <p>Difficulty: <strong>${this.difficulty}</strong></p>
            <br>
            <button class="btn" onclick="startNewGame()">Play Again</button>
        `;
        this.messageDisplay.classList.remove('hidden');
    }

    reset() {
        clearInterval(this.timer);
        this.matches = 0;
        this.moves = 0;
        this.flippedCards = [];
        this.isProcessing = false;
        this.movesDisplay.textContent = '0';
        this.timeDisplay.textContent = '00:00';
        this.matchesDisplay.textContent = '0';
        this.messageDisplay.classList.add('hidden');
    }

    toggleDifficulty() {
        this.difficulty = this.difficulty === 'easy' ? 'hard' : 'easy';
        this.difficultyDisplay.textContent = this.difficulty === 'easy' ? 'Easy' : 'Hard';
        this.startNewGame();
    }

    showHint() {
        if (this.isProcessing) return;
        
        const unmatched = this.cards.filter(card => !card.isMatched && !card.isFlipped);
        if (unmatched.length < 2) return;
        
        // Find a matching pair
        for (let i = 0; i < unmatched.length; i++) {
            for (let j = i + 1; j < unmatched.length; j++) {
                if (unmatched[i].symbol === unmatched[j].symbol) {
                    const firstElement = document.querySelector(`[data-id="${unmatched[i].id}"]`);
                    const secondElement = document.querySelector(`[data-id="${unmatched[j].id}"]`);
                    
                    firstElement.style.border = '3px solid #ffd700';
                    secondElement.style.border = '3px solid #ffd700';
                    
                    setTimeout(() => {
                        firstElement.style.border = '3px solid rgba(255,255,255,0.3)';
                        secondElement.style.border = '3px solid rgba(255,255,255,0.3)';
                    }, 2000);
                    
                    return;
                }
            }
        }
    }
}

let game;

function startNewGame() {
    if (game) game.reset();
    game = new MemoryGame();
}

function toggleDifficulty() {
    if (game) game.toggleDifficulty();
}

function showHint() {
    if (game) game.showHint();
}

// Initialize game when page loads
window.onload = () => {
    game = new MemoryGame();
};