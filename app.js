/**
 * AI Note: Entry point for the application. It bootstraps the GameEngine and 
 * handles the bridge between the logic layer and the browser environment.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize the Engine
    const engine = new GameEngine();

    // Verify Initialization
    console.log("VibeMan: The Echo Grid - Initialization Phase 0");
    console.log("Engine Ready:", engine);
    console.log("Initial State Schema:", engine.state);
    console.log("Configuration:", engine.config);

    // AI Note: UI synchronization logic will eventually reside here or in a dedicated Renderer class.
    const scoreEl = document.getElementById('score');
    const livesEl = document.getElementById('lives');
    const levelEl = document.getElementById('level');

    // Basic UI sync placeholder
    const syncUI = () => {
        scoreEl.textContent = engine.state.score;
        livesEl.textContent = engine.state.lives;
        levelEl.textContent = engine.state.currentLevel;
    };

    syncUI();
    
    window.gameEngine = engine; // Expose to console for debugging
});
