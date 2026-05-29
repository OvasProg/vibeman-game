# VibeMan: The Echo Grid

A modern, retro-neon 3-level Pac-Man variant built using vanilla JavaScript, HTML5, and CSS3. The project demonstrates an advanced decoupled architecture, bridging a completely headless, pure-mathematics game engine with a downstream reactive UI rendering layer.

**Live Deployment:** [Play VibeMan: The Echo Grid on GitHub Pages](https://OvasProg.github.io/vibeman-game)

---

## 🎮 Core Features & Gameplay Mechanics

The game features an immersive multi-level state machine with dynamic progression and difficulty scaling:

- **Level 1 – Coins Collection:** A clean introductory board. VibeMan must navigate the grid using Arrow keys or WASD to collect all magenta coins. There are no hazards present.
- **Level 2 – Increased Difficulty:** Introduces two enemy ghost entities crawling through the pathways using random look-ahead directional logic. Touching a ghost reduces your lives and resets positions.
- **Level 3 – Survival Mode:** Scales up to four active hunting ghosts. This level introduces a glowing green medkit (health pack) that programmatically restores a lost life up to a strict maximum cap of 3.
- **UX Interface & Bonus UI Polish:** Wrapped inside an isolated menu state machine. The game starts on a frozen splash screen and includes custom absolute modal overlays for "GAME OVER" and "YOU WIN" scenarios with integrated safe game-reset loops.

---

## 🏗️ Architectural Design & Testing Strategy

To ensure high reliability and enterprise-grade testability, the application utilizes a strict **Separation of Concerns**:

- **`engine.js` (The Headless Core):** Manages raw data structures, grid coordinate arrays, mutation methods, and state flags. It contains zero references to the browser environment, DOM variables, or pixel math.
- **`app.js` & `style.css` (The Reactive UI):** Acts as a downstream consumer. It listens to keyboard/mouse events, pings the engine's public interfaces, reads the mutated state, and completely repaints the DOM dynamically.

### Targeted Testing Philosophy

Because the core engine is decoupled from the UI, our unit tests (built via Jest) avoid brittle, flaky DOM checks and target critical **branching validation rules** and **boundary conditions**:

1.  **Wall & Boundary Collisions:** Validates that look-ahead functions reject out-of-bounds metrics and wall codes (`1`) to prevent grid clipping.
2.  **State Mutations:** Proves that coin consumption alters the score variables and decrements inventory precisely.
3.  **Progression Limits:** Asserts that the game machine correctly transitions between levels and locks input on final victory/defeat triggers.
4.  **Item Cap Boundaries:** Checks that medkit interactions cleanly increment life data structure variables without ever exceeding the hardcoded ceiling of 3 lives.
5.  **Deterministic Execution:** Eliminates pipeline flakiness by stubbing `Math.random()` to verify ghost logic transitions predictably.

---

## 🤖 AI Co-Authorship & "Vibe Coding" Documentation

This project was built using an incremental, AI-assisted development workflow in active collaboration with a local code assistant.

- **What Helped:** The assistant excelled at rapidly setting up baseline architectural skeletons, generating clean functional boilerplate, and self-correcting test suite errors by dynamically tracking object lifecycles across modular codebases.
- **The Review Process:** To prevent blind copy-pasting, a rigid `roadmap.md` file was enforced as a single source of truth. Code changes were audited phase-by-phase. Layout issues (such as CSS track collapsing or ID specificity overriding the hidden status blocks) were caught manually via developer tools and patched through precise corrective prompt-engineering.

---

## 🚀 How to Run Locally

### Run the Game

No build or compilation steps are required to play the game.

1. Clone the repository.
2. Open `index.html` directly in any modern web browser.

### Run the Test Suite

The test suite utilizes Jest to verify all core engine operations.

1. Open your terminal in the project root directory.
2. Install the dev-dependencies:
   ```bash
   npm install
   ```
3. Execute the automated tests using the native testing script or the direct runner:
   ```bash
   npx jest engine.test.js --verbose
   ```
