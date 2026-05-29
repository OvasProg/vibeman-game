const GameEngine = require('./engine.js');

describe('GameEngine Unit Tests', () => {
    let engine;

    beforeEach(() => {
        engine = new GameEngine();
        engine.state.levelStatus = 'playing'; // Unlock engine for testing
    });

    // test: verify boundary condition where player attempts to move into a wall
    test('Player should not move into a wall (1)', () => {
        const initialX = engine.state.player.x;
        const initialY = engine.state.player.y;
        
        // At (1,1), moving 'up' hits the top wall [0,1]
        engine.movePlayer('up');
        
        expect(engine.state.player.x).toBe(initialX);
        expect(engine.state.player.y).toBe(initialY);
    });

    // test: verify boundary condition where player attempts to move out of grid bounds
    test('Player should not move out of grid boundaries', () => {
        // Mock a state at the edge
        engine.state.player.x = 0;
        engine.state.player.y = 0;
        
        engine.movePlayer('left');
        expect(engine.state.player.x).toBe(0);
        
        engine.movePlayer('up');
        expect(engine.state.player.y).toBe(0);
    });

    // test: verify coin collection increments score and decrements remaining count
    test('Moving onto a coin (2) updates score and grid', () => {
        const initialCoins = engine.state.remainingCoins;
        const initialScore = engine.state.score;
        
        // Initial player: x:1, y:1. Map shows coin at x:2, y:1 (row 1, col 2)
        engine.movePlayer('right');
        
        expect(engine.state.score).toBe(initialScore + engine.config.pointsPerCoin);
        expect(engine.state.remainingCoins).toBe(initialCoins - 1);
        expect(engine.state.grid[1][2]).toBe(0);
    });

    // test: verify empty path movement does not mutate stats
    test('Moving onto an empty path (0) does not change score', () => {
        // First collect the coin at x:2, y:1
        engine.movePlayer('right');
        const scoreAfterCoin = engine.state.score;
        
        // Move back to x:1, y:1 which is now empty
        engine.movePlayer('left');
        
        expect(engine.state.score).toBe(scoreAfterCoin);
        expect(engine.state.grid[1][1]).toBe(0);
    });

    // test: verify level progression when all coins are collected on Level 1
    test('Clearing Level 1 should transition to Level 2', () => {
        engine.state.remainingCoins = 1;
        engine.state.grid[1][2] = 2; // Last coin at x:2, y:1
        
        engine.movePlayer('right');
        
        expect(engine.state.currentLevel).toBe(2);
        expect(engine.state.levelStatus).toBe('playing');
        expect(engine.state.entities.length).toBe(2); // Level 2 spawns 2 ghosts
    });

    // test: verify ghost collision reduces lives and resets positions
    test('Collision with a ghost reduces lives and resets positions', () => {
        engine.state.entities = engine.spawnEntitiesForLevel(2);
        const initialLives = engine.state.lives;
        
        // Force player and ghost to same position (8,8)
        engine.state.player.x = 8;
        engine.state.player.y = 8;
        engine.state.entities[0] = { type: 'ghost', x: 8, y: 8, startX: 8, startY: 8 };
        
        engine.checkCollisions();
        
        expect(engine.state.lives).toBe(initialLives - 1);
        expect(engine.state.player.x).toBe(1);
        expect(engine.state.player.y).toBe(1);
    });

    // test: verify game over transition when lives reach zero
    test('Losing last life triggers gameover status', () => {
        engine.state.entities = engine.spawnEntitiesForLevel(2);
        engine.state.lives = 1;
        
        engine.state.player.x = 8;
        engine.state.player.y = 8;
        engine.state.entities[0] = { type: 'ghost', x: 8, y: 8, startX: 8, startY: 8 };
        
        engine.checkCollisions();
        
        expect(engine.state.levelStatus).toBe('gameover');
    });

    // test: verify medkit restores lives up to the maximum cap
    test('Collecting a medkit restores lives but respects max cap', () => {
        engine.state.lives = 1;
        // Place medkit at x:2, y:1 (right of spawn)
        engine.state.entities = [
            { type: 'medkit', x: 2, y: 1 }
        ];
        
        engine.movePlayer('right');
        
        expect(engine.state.lives).toBe(2);
        expect(engine.state.entities.length).toBe(0); // Medkit consumed
        
        // Restore to max (3)
        engine.state.entities = [{ type: 'medkit', x: 1, y: 1 }];
        engine.state.player.x = 2; // Position after first move
        engine.movePlayer('left');
        
        expect(engine.state.lives).toBe(3);
        
        // Try to exceed cap
        engine.state.entities = [{ type: 'medkit', x: 2, y: 1 }];
        engine.movePlayer('right');
        expect(engine.state.lives).toBe(3);
    });

    // test: verify deterministic ghost movement using mocked randomness
    test('Ghosts should move deterministically when Math.random is mocked', () => {
        engine.state.entities = engine.spawnEntitiesForLevel(2);
        const ghost = engine.state.entities[0];
        const initialX = ghost.x;
        const initialY = ghost.y;
        
        // Mock Math.random to always pick the first valid move
        const spy = jest.spyOn(Math, 'random').mockReturnValue(0);
        
        engine.updateGhosts();
        
        expect(ghost.x !== initialX || ghost.y !== initialY).toBe(true);
        spy.mockRestore();
    });

    // test: verify total victory when clearing Level 3
    test('Clearing Level 3 transitions to victory status', () => {
        engine.state.currentLevel = 3;
        engine.state.remainingCoins = 1;
        engine.state.grid[1][2] = 2; // Last coin at x:2, y:1
        
        engine.movePlayer('right');
        
        expect(engine.state.levelStatus).toBe('victory');
    });
});
