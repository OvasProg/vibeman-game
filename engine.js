/**
 * AI Note: The GameEngine class is designed as a "headless" state manager. 
 * It contains the raw game state and will handle logic for mutations (movement, scoring, etc.) 
 * without any direct knowledge of the DOM or Canvas rendering layers, 
 * fulfilling the "Strict Separation of Concerns" requirement from roadmap.md.
 */

class GameEngine {
    constructor() {
        this.config = {
            initialLives: 3,
            maxLives: 3,
            pointsPerCoin: 10,
            gridSize: 10, // 10x10 grid
            // 1: Wall, 0: Path, 2: Coin
            map: [
                [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
                [1, 2, 2, 2, 1, 2, 2, 2, 2, 1],
                [1, 2, 1, 2, 1, 2, 1, 1, 2, 1],
                [1, 2, 1, 2, 2, 2, 2, 2, 2, 1],
                [1, 2, 1, 1, 1, 1, 1, 1, 2, 1],
                [1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
                [1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
                [1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
                [1, 2, 1, 1, 1, 2, 1, 1, 2, 1],
                [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
            ]
        };

        this.state = this.getInitialState();
    }

    /**
     * AI Note: Deep cloning the map ensures that state mutations do not affect the original config template.
     * Coin counting is automated to make the victory condition dynamic.
     */
    getInitialState() {
        const grid = this.config.map.map(row => [...row]);
        const spawnX = 1;
        const spawnY = 1;

        if (grid[spawnY][spawnX] === 2) {
            grid[spawnY][spawnX] = 0;
        }

        let totalCoins = 0;
        grid.forEach(row => row.forEach(tile => {
            if (tile === 2) totalCoins++;
        }));

        return {
            player: {
                x: spawnX,
                y: spawnY,
                direction: 'none',
                isAlive: true
            },
            // AI Note: Ghosts are independent entities with their own coordinate tracking.
            // Starting positions are set to opposite corners to provide initial space for the player.
            entities: [
                { id: 'g1', type: 'ghost', x: 8, y: 8, startX: 8, startY: 8 },
                { id: 'g2', type: 'ghost', x: 8, y: 1, startX: 8, startY: 1 }
            ],
            score: 0,
            lives: this.config.initialLives,
            remainingCoins: totalCoins,
            currentLevel: 1,
            levelStatus: 'playing',
            grid: grid
        };
    }

    /**
     * AI Note: updateGhosts cycles through all ghost entities and attempts to move 
     * them to a random adjacent valid tile. This creates a basic 'unpredictable' AI.
     */
    updateGhosts() {
        if (this.state.levelStatus !== 'playing') return;

        this.state.entities.forEach(ghost => {
            const directions = [
                { x: 0, y: -1 }, // up
                { x: 0, y: 1 },  // down
                { x: -1, y: 0 }, // left
                { x: 1, y: 0 }   // right
            ];

            // Filter for valid moves only
            const validMoves = directions.filter(dir => 
                this.isValidMove(ghost.x + dir.x, ghost.y + dir.y)
            );

            if (validMoves.length > 0) {
                const move = validMoves[Math.floor(Math.random() * validMoves.length)];
                ghost.x += move.x;
                ghost.y += move.y;
            }
        });
    }

    /**
     * AI Note: Collision detection checks if player and ghost share the same grid index.
     * On collision, we decrement lives and either reset positions or trigger Game Over.
     */
    checkCollisions() {
        if (this.state.levelStatus !== 'playing') return;

        const collision = this.state.entities.some(ghost => 
            ghost.x === this.state.player.x && ghost.y === this.state.player.y
        );

        if (collision) {
            this.state.lives--;
            if (this.state.lives <= 0) {
                this.state.levelStatus = 'gameover';
            } else {
                this.resetPositions();
            }
        }
    }

    /**
     * AI Note: Resets player and ghosts to their spawn coordinates without resetting score/grid.
     */
    resetPositions() {
        this.state.player.x = 1;
        this.state.player.y = 1;
        this.state.player.direction = 'none';

        this.state.entities.forEach(ghost => {
            ghost.x = ghost.startX;
            ghost.y = ghost.startY;
        });
    }

    /**
     * AI Note: The movePlayer method performs 'look-ahead' collision detection. 
     * It strictly validates coordinates against the grid boundaries and wall codes (1).
     * This keeps the movement logic entirely mathematical and decoupled from the UI.
     */
    movePlayer(direction) {
        if (this.state.levelStatus !== 'playing') return;

        let nextX = this.state.player.x;
        let nextY = this.state.player.y;

        switch (direction) {
            case 'up': nextY--; break;
            case 'down': nextY++; break;
            case 'left': nextX--; break;
            case 'right': nextX++; break;
        }

        // Boundary and Wall check
        if (this.isValidMove(nextX, nextY)) {
            this.state.player.x = nextX;
            this.state.player.y = nextY;
            this.state.player.direction = direction;
            
            this.handleTileInteraction(nextX, nextY);
            this.checkCollisions(); // Immediate check after player moves
        }
    }

    /**
     * AI Note: Helper to ensure coordinates are within the grid and not a wall.
     */
    isValidMove(x, y) {
        return (
            y >= 0 && y < this.state.grid.length &&
            x >= 0 && x < this.state.grid[y].length &&
            this.state.grid[y][x] !== 1
        );
    }

    /**
     * AI Note: Coin collection logic updates both the score and the win-condition counter.
     * Once remainingCoins hits 0, the engine shifts state to 'victory' automatically.
     */
    handleTileInteraction(x, y) {
        const tileValue = this.state.grid[y][x];

        if (tileValue === 2) { // Coin
            this.state.grid[y][x] = 0; // Clear coin from grid
            this.state.score += this.config.pointsPerCoin;
            this.state.remainingCoins--;

            if (this.state.remainingCoins === 0) {
                this.state.levelStatus = 'victory';
            }
        }
    }
}

// Export for use in app.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameEngine;
}
