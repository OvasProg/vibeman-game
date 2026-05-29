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

        if (tile === 1) {
          cell.classList.add("wall");
        } else if (tile === 2) {
          const coinEl = document.createElement("div");
          coinEl.classList.add("coin");
          cell.appendChild(coinEl);
        }

        // Render Entities (Ghosts & Medkits)
        this.engine.state.entities.forEach((entity) => {
          if (entity.x === x && entity.y === y) {
            const entityEl = document.createElement("div");
            entityEl.classList.add(entity.type); // "ghost" or "medkit"
            cell.appendChild(entityEl);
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

    // AI Note: Status messages are now dynamic. Victory is only announced 
    // after clearing all 3 levels.
    if (this.engine.state.levelStatus === "victory") {
      this.statusEl.querySelector("#status-text").textContent = "YOU WIN! ALL LEVELS CLEARED!";
      this.statusEl.classList.remove("hidden");
    } else if (this.engine.state.levelStatus === "gameover") {
      this.statusEl.querySelector("#status-text").textContent = "GAME OVER";
      this.statusEl.classList.remove("hidden");
    } else {
      this.statusEl.classList.add("hidden");
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const engine = new GameEngine();
  const renderer = new UIRenderer(engine);

  const startScreen = document.getElementById("start-screen");
  const statusMessage = document.getElementById("status-message");
  const startBtn = document.getElementById("start-button");
  const restartBtn = document.getElementById("restart-button");

  let gameLoop;

  const startGame = () => {
    engine.state.levelStatus = "playing";
    startScreen.classList.add("hidden");
    statusMessage.classList.add("hidden");
    startLoop();
  };

  /**
   * AI Note: The restart orchestration clears any existing interval before 
   * resetting the engine. This prevents multiple parallel loops from 
   * fighting over the state.
   */
  const restartGame = () => {
    clearInterval(gameLoop);
    engine.resetGame();
    statusMessage.classList.add("hidden");
    renderer.render();
    startLoop();
  };

  const startLoop = () => {
    clearInterval(gameLoop);
    gameLoop = setInterval(() => {
      if (engine.state.levelStatus === "playing") {
        engine.updateGhosts();
        engine.checkCollisions();
        renderer.render();
      } else if (
        engine.state.levelStatus === "gameover" ||
        engine.state.levelStatus === "victory"
      ) {
        clearInterval(gameLoop);
        renderer.render(); // Final render to show victory/gameover message
      }
    }, 400);
  };

  startBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", restartGame);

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
    if (engine.state.levelStatus !== "playing") return;

    const direction = keyMap[e.key];
    if (direction) {
      engine.movePlayer(direction);
      renderer.render();
    }
  });

  // Initial Render (shows Start Screen)
  renderer.render();
});
