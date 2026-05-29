/**
 * AI Note: The UIRenderer class is responsible for the visual representation of the game.
 * It uses a reactive approach, re-rendering the entire board when the state changes.
 * This is decoupled from the engine logic, as it only reads the engine's state.
 */
class UIRenderer {
  constructor(engine) {
    this.engine = engine;
    this.boardEl = document.getElementById("game-board");
    this.scoreEl = document.getElementById("score");
    this.livesEl = document.getElementById("lives");
    this.levelEl = document.getElementById("level");
    this.statusEl = document.getElementById("status-message");

    // Configure CSS Grid dynamically based on engine dimensions
    const rows = this.engine.state.grid.length;
    const cols = this.engine.state.grid[0].length;
    this.boardEl.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    this.boardEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  }

  /**
   * AI Note: render() iterates through the engine's grid and creates DOM elements.
   * While less performant than Canvas for large games, this DOM-based approach
   * allows for easy styling with CSS and serves the project's scale perfectly.
   */
  render() {
    // Sync UI stats
    this.scoreEl.textContent = this.engine.state.score;
    this.livesEl.textContent = this.engine.state.lives;
    this.levelEl.textContent = this.engine.state.currentLevel;

    // Clear and rebuild board
    this.boardEl.innerHTML = "";

    this.engine.state.grid.forEach((row, y) => {
      row.forEach((tile, x) => {
        const cell = document.createElement("div");
        cell.classList.add("tile");

        // AI Note: Structural separation. Walls are property of the tile,
        // but coins and players are independent entities rendered INSIDE the tile.
        if (tile === 1) {
          cell.classList.add("wall");
        } else if (tile === 2) {
          const coinEl = document.createElement("div");
          coinEl.classList.add("coin");
          cell.appendChild(coinEl);
        }

        // Render Ghosts
        this.engine.state.entities.forEach((entity) => {
          if (entity.type === "ghost" && entity.x === x && entity.y === y) {
            const ghostEl = document.createElement("div");
            ghostEl.classList.add("ghost");
            cell.appendChild(ghostEl);
          }
        });

        // Render Player
        if (
          this.engine.state.player.x === x &&
          this.engine.state.player.y === y
        ) {
          const playerEl = document.createElement("div");
          playerEl.classList.add("player");
          cell.appendChild(playerEl);
        }

        this.boardEl.appendChild(cell);
      });
    });

    // Handle Victory/GameOver Status
    if (this.engine.state.levelStatus === "victory") {
      this.statusEl.textContent = "LEVEL 1 CLEAR! VICTORY!";
      this.statusEl.classList.remove("hidden");
    } else if (this.engine.state.levelStatus === "gameover") {
      this.statusEl.textContent = "GAME OVER";
      this.statusEl.classList.remove("hidden");
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const engine = new GameEngine();
  const renderer = new UIRenderer(engine);

  // AI Note: Input mapping for both Arrows and WASD keys.
  const keyMap = {
    ArrowUp: "up",
    w: "up",
    W: "up",
    ArrowDown: "down",
    s: "down",
    S: "down",
    ArrowLeft: "left",
    a: "left",
    A: "left",
    ArrowRight: "right",
    d: "right",
    D: "right",
  };

  window.addEventListener("keydown", (e) => {
    const direction = keyMap[e.key];
    if (direction) {
      engine.movePlayer(direction);
      renderer.render();
    }
  });

  // AI Note: Establish a repeating interval for ghost movement and collision checks.
  // This turns the static grid into a dynamic game environment.
  const gameLoop = setInterval(() => {
    if (engine.state.levelStatus === "playing") {
      engine.updateGhosts();
      engine.checkCollisions();
      renderer.render();
    } else if (
      engine.state.levelStatus === "gameover" ||
      engine.state.levelStatus === "victory"
    ) {
      clearInterval(gameLoop);
    }
  }, 400);

  // Initial Render
  renderer.render();
});
