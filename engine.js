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
            gridSize: 20 // Represents tile size or grid dimension units
        };

        this.state = this.getInitialState();
    }

    /**
     * Initializes or resets the game state.
     * @returns {Object} The default state schema.
     */
    getInitialState() {
        return {
            player: {
                x: 0,
                y: 0,
                direction: 'none',
                isAlive: true
            },
            score: 0,
            lives: this.config.initialLives,
            currentLevel: 1,
            levelStatus: 'init', // 'init', 'playing', 'paused', 'victory', 'gameover'
            entities: [], // Will hold ghosts and items
            grid: [] // Will hold the level map representation
        };
    }

    /**
     * Placeholder for state updates to be implemented in Phase 1.
     */
    update() {
        // Logic for movement and collision will be added here.
    }

    // AI Note: Methods for predictable mutations (roadmap rule #2) will be added below.
}

// Export for use in app.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GameEngine;
}
