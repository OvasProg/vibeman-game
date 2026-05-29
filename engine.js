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

        const level = 1;
        return {
            player: {
                x: spawnX,
                y: spawnY,
                direction: 'none',
                isAlive: true
            },
            entities: this.spawnEntitiesForLevel(level),
            score: 0,
            lives: this.config.initialLives,
            remainingCoins: totalCoins,
            currentLevel: level,
            levelStatus: 'init', // AI Note: Starts in 'init' to wait for Start button.
            grid: grid
        };
    }

    /**
     * AI Note: Full game reset routine. This restores the engine to a 
     * clean Level 1 state while preserving the configuration templates.
     */
    resetGame() {
        this.state = this.getInitialState();
        this.state.levelStatus = 'playing';
    }

    /**
     * AI Note: Difficulty scaling system. Ghosts increase per level, 
     * and Level 3 introduces a medkit for survival balance.
     */
    spawnEntitiesForLevel(level) {
        const entities = [];
        if (level === 2) {
            entities.push({ id: 'g1', type: 'ghost', x: 8, y: 8, startX: 8, startY: 8 });
            entities.push({ id: 'g2', type: 'ghost', x: 8, y: 1, startX: 8, startY: 1 });
        } else if (level === 3) {
            entities.push({ id: 'g1', type: 'ghost', x: 8, y: 8, startX: 8, startY: 8 });
            entities.push({ id: 'g2', type: 'ghost', x: 8, y: 1, startX: 8, startY: 1 });
            entities.push({ id: 'g3', type: 'ghost', x: 1, y: 8, startX: 1, startY: 8 });
            entities.push({ id: 'g4', type: 'ghost', x: 5, y: 5, startX: 5, startY: 5 });
            // Add medkit for Level 3 survival
            entities.push({ id: 'm1', type: 'medkit', x: 5, y: 3 });
        }
        return entities;
    }

    /**
     * AI Note: Level transition logic. Resets grid and repositions entities 
     * without resetting the cumulative score or lives.
     */
    nextLevel() {
        this.state.currentLevel++;
        this.state.grid = this.config.map.map(row => [...row]);
        
        // Ensure player spawn is clear in new grid
        if (this.state.grid[1][1] === 2) {
            this.state.grid[1][1] = 0;
        }

        // Recount coins for the new level
        let totalCoins = 0;
        this.state.grid.forEach(row => row.forEach(tile => {
            if (tile === 2) totalCoins++;
        }));
        
        this.state.remainingCoins = totalCoins;
        this.state.player.x = 1;
        this.state.player.y = 1;
        this.state.entities = this.spawnEntitiesForLevel(this.state.currentLevel);
    }

    /**
     * AI Note: updateGhosts cycles through all ghost entities and attempts to move 
     * them to a random adjacent valid tile. This creates a basic 'unpredictable' AI.
     */
    updateGhosts() {
        if (this.state.levelStatus !== 'playing') return;

        this.state.entities.forEach(entity => {
            if (entity.type !== 'ghost') return;

            const directions = [
                { x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }
            ];

            const validMoves = directions.filter(dir => 
                this.isValidMove(entity.x + dir.x, entity.y + dir.y)
            );

            if (validMoves.length > 0) {
                const move = validMoves[Math.floor(Math.random() * validMoves.length)];
                entity.x += move.x;
                entity.y += move.y;
            }
        });
    }

    /**
     * AI Note: Collision detection handles both harmful (ghosts) and helpful (medkits) items.
     * Medkits are consumed on contact and restore lives up to the config cap.
     */
    checkCollisions() {
        if (this.state.levelStatus !== 'playing') return;

        const playerX = this.state.player.x;
        const playerY = this.state.player.y;

        // Check Entity Collisions
        for (let i = this.state.entities.length - 1; i >= 0; i--) {
            const entity = this.state.entities[i];
            
            if (entity.x === playerX && entity.y === playerY) {
                if (entity.type === 'ghost') {
                    this.state.lives--;
                    if (this.state.lives <= 0) {
                        this.state.levelStatus = 'gameover';
                    } else {
                        this.resetPositions();
                    }
                    return; // Stop checking after a ghost hit
                } else if (entity.type === 'medkit') {
                    if (this.state.lives < this.config.maxLives) {
                        this.state.lives++;
                    }
                    this.state.entities.splice(i, 1); // Remove medkit from array
                }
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

        this.state.entities.forEach(entity => {
            if (entity.type === 'ghost') {
                entity.x = entity.startX;
                entity.y = entity.startY;
            }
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
            this.checkCollisions();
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
     * AI Note: Coin collection logic now triggers level progression if coins are cleared.
     * Victory is only achieved after clearing all coins in the final level (Level 3).
     */
    handleTileInteraction(x, y) {
        const tileValue = this.state.grid[y][x];

        if (tileValue === 2) {
            this.state.grid[y][x] = 0;
            this.state.score += this.config.pointsPerCoin;
            this.state.remainingCoins--;

            if (this.state.remainingCoins === 0) {
                if (this.state.currentLevel < 3) {
                    this.nextLevel();
                } else {
                    this.state.levelStatus = 'victory';
                }
            }
        }
    }
}

// Export for use in app.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameEngine;
}
