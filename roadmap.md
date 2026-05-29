# Roadmap: VibeMan: The Echo Grid

## AI Code Assistant Guidelines & Rules

1. **Strict Separation of Concerns:** Keep game business logic (state, coordinates, collision arithmetic) entirely decoupled from the UI rendering layer (DOM manipulation, canvas drawing). The core engine must remain "headless" so it can be cleanly unit tested in Phase 5.
2. **Predictable Mutations:** All state changes (moving, collecting, taking damage) must pass through dedicated engine functions (e.g., `movePlayer()`, `checkCollisions()`).
3. **AI Transparency Requirement:** For every major function or file block generated or refactored, add a short inline comment block (`// AI Note: ...`) explaining what the code does and how it was optimized, adhering to the project's academic integrity rules.
4. **Incremental Stability:** Do not write code for future phases ahead of time. Focus strictly on the active phase requested by the user.

## Project Phases

### Phase 0: Base Structure & State Architecture

- **Goal:** Initialize file structure (`index.html`, `style.css`, `engine.js`, `app.js`) and define the initial core configuration object.
- **Verification:** Confirm all files exist and the console prints a baseline "Engine Ready" log.

### Phase 1: Level 1 – The Grid, Movement, & Coins

- **Goal:** Build the game map layout array, manage grid collision walls, implement Pac-Man keyboard movement, track coin placement, and process coin ingestion.
- **Verification:** Ensure Pac-Man cannot walk through walls, tracking variables show coins decrementing, and clearing all coins flags a Level 1 Win condition.

### Phase 2: Level 2 – The Ghosts & The Mortality Rate

- **Goal:** Introduce AI ghost entities with basic grid pathing, track player lives (start with 3), and detect ghost-to-player coordinate collisions.
- **Verification:** Crashing into a ghost reduces a life, resets position, and hitting 0 lives triggers a Game Over state.

### Phase 3: Level 3 – Survival Mode & Medkits

- **Goal:** Scale ghost quantity/speed, implement an item spawn system for health packs (medkits), and add logic that increments player lives up to a hard cap of 3.
- **Verification:** Getting damaged, then walking over a medkit successfully restores a lost life visually and algorithmically.

### Phase 4: State Machine, Game Loop, & UI Glue

- **Goal:** Build the overarching state runner (Main Menu -> Level 1 -> Level 2 -> Level 3 -> Victory Screen) using a formal game loop (`requestAnimationFrame`). Assemble the HTML/CSS UI interface.
- **Verification:** Play the complete, seamless loop from launch to game completion.

### Phase 5: Automated Unit Testing Suite

- **Goal:** Write an automated, reproducible unit testing suite confirming all isolated logic layers built in Phases 1–3 function as expected under strict assertions.
