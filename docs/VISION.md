# NEON COMMAND — Technical Vision Document

## 1. Concept

**Neon Command** is a modern reimagining of the 1980 Atari classic *Missile Command*. The player defends a futuristic city skyline against waves of incoming missiles, deploying counter-missiles from defense batteries. The core loop is faithful to the original — track, aim, detonate — but the presentation is built for 2026: neon vector aesthetics, fluid animations, responsive layout, and a progression system that adds strategic depth across sessions.

---

## 2. Core Gameplay Mechanics (Classic Foundation)

### 2.1 Defense Batteries
- Three missile batteries positioned along the bottom of the screen (left, center, right).
- Each battery has a finite ammo supply per wave.
- Center battery fires faster projectiles; outer batteries have larger blast radius.
- Batteries can be destroyed by enemy missiles — losing all three ends the round.

### 2.2 Counter-Missiles
- Player clicks/taps a point in the sky to designate a detonation target.
- A counter-missile launches from the nearest battery with available ammo.
- On arrival, the missile creates an expanding/contracting explosion sphere.
- Any enemy missile or warhead that contacts the explosion is destroyed.

### 2.3 Enemy Missiles
- Missiles descend from the top of the screen toward cities and batteries.
- Trajectories are linear but vary in speed and angle.
- Later waves introduce MIRVs (missiles that split mid-flight into multiple warheads).
- Smart missiles that curve to avoid existing explosions (introduced in mid-game).

### 2.4 Cities
- Six cities arranged along the bottom between the three batteries.
- Cities are the primary protection target — losing all six triggers game over.
- Surviving cities award bonus points at wave end.

### 2.5 Scoring
- Points per enemy missile destroyed.
- Bonus multiplier for chain detonations (one explosion triggering destruction of multiple missiles).
- End-of-wave bonus for surviving cities and remaining ammo.
- Score multiplier increases with wave number.

---

## 3. Modern Mechanics (Progression & Upgrades)

### 3.1 Wave / Level System
- The game is structured into discrete waves with increasing difficulty.
- Every 5 waves constitutes a "sector" with a distinct visual theme and enemy behavior set.
- Sector transitions feature a brief narrative beat and skyline transformation.

| Sector | Waves | Theme | New Enemy Type |
|--------|-------|-------|----------------|
| 1 | 1–5 | Neon Blue — The First Strike | Standard missiles |
| 2 | 6–10 | Electric Violet — Escalation | MIRVs |
| 3 | 11–15 | Plasma Red — Counterstrike | Smart missiles |
| 4 | 16–20 | Solar Gold — Saturation | Bombers (horizontal pass, drop payloads) |
| 5 | 21–25 | Void Green — Endgame | EMPs (disable one battery temporarily) |
| 6+ | 26+ | Chromatic Shift — Infinite | All types, escalating speed/density |

### 3.2 Upgrade System
Between waves, the player spends earned credits (derived from score) on upgrades:

**Battery Upgrades**
- `Reload Speed` — Reduces time between consecutive launches from a battery.
- `Blast Radius+` — Increases explosion size.
- `Ammo Capacity` — More counter-missiles per wave.
- `Auto-Repair` — Destroyed batteries rebuild after N waves instead of staying dead.

**New Weapon Types** (unlocked at sector thresholds)
- `Pulse Mine` — Place a persistent mine in the sky that detonates on proximity.
- `Laser Battery` — One battery converts to a continuous beam weapon (high accuracy, no splash).
- `EMP Burst` — Screen-wide slowdown of all enemy missiles for 3 seconds. Limited uses per wave.
- `Cluster Shot` — Counter-missile that fragments into 3 smaller explosions on detonation.

**City Upgrades**
- `Shield Generator` — A city can absorb one direct hit before destruction.
- `Reconstruction` — Rebuild one destroyed city every N waves.

### 3.3 Difficulty Scaling
Each wave increases along these axes:
- Missile count and density.
- Missile speed (capped at a human-reactable maximum).
- Introduction of new enemy types per sector table above.
- Reduced ammo allocation relative to threat count (forces efficiency).

---

## 4. Visual Design Language

### 4.1 Aesthetic: "Neon Vector"
The visual identity sits at the intersection of 80s vector arcade graphics and modern neon UI design. Nothing is pixelated — all elements are smooth, scalable, and glow.

**Key Principles:**
- Black (#0a0a0f) background — deep void, not flat black.
- All game elements rendered with glowing vector strokes and soft bloom.
- Color palette is sector-driven (see table above) with consistent accent usage.
- Cityscape is a stylized geometric skyline with interior window lights that flicker.
- Explosions are concentric rings with radial particle dispersal, not sprite-based.

### 4.2 Animation Standards
- **Counter-missile travel:** Smooth bezier path with a trailing particle tail (fade over 200ms).
- **Explosions:** Expand over 300ms with ease-out, hold 400ms, contract over 300ms with ease-in. Bloom intensity peaks at full expansion.
- **Enemy missiles:** Constant velocity with a subtle pulsing glow on the warhead.
- **MIRV split:** Parent missile flashes, pauses 100ms, then child warheads fan out with individual trails.
- **City destruction:** Shockwave ring expands outward, building geometry fragments and falls with gravity simulation, glow fades to ember particles over 1.5s.
- **Wave transition:** Score tallies with typewriter counters, city status pulses, screen wipes via horizontal scanline to next wave.
- **UI transitions:** All menus slide/fade with 200ms ease-in-out. No hard cuts.

### 4.3 Particle Systems
- Missile trails: 20–30 small particles per second, velocity-inherited, fade over 150ms.
- Explosions: 40–60 particles burst radially, decelerate, fade over 500ms.
- Ambient: Slow-drifting star field in background (parallax optional).
- City destruction: Debris particles with gravity, ember glow particles rising.

---

## 5. UI / UX Design

### 5.1 HUD (In-Game)
Minimal, non-intrusive, positioned at screen edges:
- **Top-left:** Wave number, sector name.
- **Top-right:** Score (animated counter), multiplier badge.
- **Bottom:** Battery ammo counts (vertical bar indicators above each battery), special weapon slots.
- All HUD text uses a monospace or geometric sans-serif font with neon glow.

### 5.2 Menus
- **Title Screen:** Animated cityscape silhouette with slow missile rain in background. "NEON COMMAND" in large glowing type. Start / Settings / High Scores.
- **Upgrade Screen (between waves):** Card-based layout. Each upgrade is a card with icon, name, cost, current level. Cards glow on hover/tap. Insufficient credits dim the card.
- **Pause Menu:** Frosted glass overlay (backdrop-filter: blur). Resume / Settings / Quit.
- **Game Over:** Final score with breakdown animation, high score comparison, restart prompt.

### 5.3 Responsive Layout
- **Desktop (>1024px):** Full landscape viewport. Mouse-aimed. Cursor is a custom crosshair with subtle glow.
- **Tablet (768–1024px):** Same layout, scaled. Touch-aimed.
- **Mobile (<768px):** Portrait mode supported. Cityscape compresses. Touch targets enlarged. HUD repositioned to avoid thumb zones.

### 5.4 Dark Mode
- The game is inherently dark-themed (black background, neon elements).
- Menu screens and any non-game UI (settings, high scores) also use dark palette.
- No light mode is planned — the aesthetic requires it.

---

## 6. Technical Architecture

### 6.1 Stack
| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Rendering | HTML5 Canvas (2D context) | Full control over drawing, performant for particle systems and vector graphics |
| Game Loop | `requestAnimationFrame` with fixed timestep | Consistent physics regardless of frame rate |
| UI Overlays | HTML/CSS positioned over canvas | Menus, HUD elements, upgrade screens — leverage CSS animations and transitions |
| State Management | Vanilla JS module pattern or lightweight store | No framework overhead in the game loop |
| Build Tool | Vite | Fast dev server, ES module support, asset optimization |
| Language | TypeScript | Type safety for game state, entity systems, upgrade trees |
| Audio | Web Audio API | Low-latency sound effects, procedural audio possible |
| Storage | localStorage | High scores, upgrade progress, settings |

### 6.2 Game Architecture
```
src/
  main.ts              — Entry point, initializes canvas and game loop
  game/
    Game.ts            — Top-level game state machine (menu, playing, paused, gameover, upgrading)
    GameLoop.ts        — requestAnimationFrame loop, fixed timestep accumulator
    Input.ts           — Unified mouse/touch input handling, coordinate normalization
    Wave.ts            — Wave configuration, enemy spawning schedule
    WaveManager.ts     — Progression through waves, sector transitions
  entities/
    Entity.ts          — Base entity class (position, velocity, update, render)
    Battery.ts         — Defense battery state, ammo, cooldowns
    CounterMissile.ts  — Player-fired missile, targeting, trail
    EnemyMissile.ts    — Incoming missile, trajectory, MIRV logic
    Explosion.ts       — Expanding/contracting explosion with collision
    City.ts            — City state, shield, destruction animation
    Particle.ts        — Individual particle for trails, explosions, debris
  systems/
    CollisionSystem.ts — Circle-based collision detection (explosions vs missiles)
    ParticleSystem.ts  — Particle pool, emission, lifecycle management
    RenderSystem.ts    — Draw calls, glow effects, bloom post-processing
    AudioSystem.ts     — Sound effect triggers, Web Audio nodes
  ui/
    HUD.ts             — In-game overlay rendering
    MenuScreen.ts      — Title, pause, game over screens
    UpgradeScreen.ts   — Between-wave upgrade card interface
  data/
    waves.ts           — Wave definitions (enemy count, types, speeds)
    upgrades.ts        — Upgrade tree definitions (costs, effects, caps)
    themes.ts          — Per-sector color palettes and visual parameters
  utils/
    math.ts            — Vector math, distance, interpolation
    pool.ts            — Object pool for particles and projectiles (GC avoidance)
    storage.ts         — localStorage wrapper for persistence
```

### 6.3 Rendering Pipeline (per frame)
1. Clear canvas.
2. Draw background (star field, optional parallax).
3. Draw city skyline geometry.
4. Draw battery structures.
5. Draw active enemy missiles + trails.
6. Draw active counter-missiles + trails.
7. Draw active explosions (with additive blend for glow).
8. Draw particles (trails, debris, ambient).
9. Draw HUD elements.
10. Apply post-processing (bloom via secondary canvas or CSS filter).

### 6.4 Performance Targets
- 60 FPS on modern desktop browsers.
- 30+ FPS on mid-range mobile devices.
- Object pooling for all frequently created/destroyed entities (missiles, particles, explosions).
- Particle count budget: cap at ~500 active particles; oldest particles culled first.

### 6.5 Bloom / Glow Technique
Two approaches ranked by preference:
1. **CSS filter on canvas element:** `filter: brightness(1.1) contrast(1.1)` combined with `shadowBlur` on canvas context for per-element glow. Simple, performant.
2. **Dual-canvas composite:** Render bright elements to a second canvas, apply Gaussian blur, composite with `globalCompositeOperation: 'lighter'`. More control, higher cost.

Start with approach 1; upgrade to 2 if visual quality is insufficient.

---

## 7. Audio Design

### 7.1 Sound Effects
- **Counter-missile launch:** Short ascending synth sweep.
- **Explosion:** Low-frequency thump with reverb tail, pitch varies slightly per instance.
- **Enemy missile impact:** Distorted crunch with screen shake.
- **MIRV split:** High-pitched fracture sound.
- **City destruction:** Extended low rumble with glass-shatter transient.
- **Upgrade purchased:** Bright chime with harmonic.
- **Wave complete:** Ascending arpeggio.
- **Game over:** Descending minor chord, slow fade.

### 7.2 Music (Optional / Future)
- Ambient synthwave loop per sector, tempo increases with wave number within sector.
- Can be deferred to post-MVP; sound effects alone carry the experience.

---

## 8. Milestones

### MVP (Milestone 1)
- Single HTML page with canvas.
- Player can fire counter-missiles with mouse click.
- Enemy missiles descend in straight lines.
- Explosions destroy enemy missiles on contact.
- 6 cities, 3 batteries with finite ammo.
- Wave progression (waves 1–5, increasing missile count).
- Score tracking and display.
- Basic neon glow rendering.
- Game over on all cities destroyed.

### Visual Polish (Milestone 2)
- Full particle system (trails, explosion particles, debris).
- Bloom/glow post-processing.
- Animated city skyline with window lights.
- Wave transition animations.
- Custom crosshair cursor.
- Screen shake on city hits.

### Progression System (Milestone 3)
- Upgrade screen between waves.
- Upgrade tree implementation (battery upgrades, city shields).
- Credit/currency system tied to score.
- Sector theming (color palette shifts every 5 waves).
- MIRVs and smart missiles.

### Weapons & Late Game (Milestone 4)
- New weapon types (pulse mine, laser, EMP burst, cluster shot).
- Bombers and EMP enemy types.
- Infinite mode (sector 6+) with escalating difficulty.
- High score persistence (localStorage).

### Mobile & Polish (Milestone 5)
- Touch input support.
- Responsive layout for tablet and phone.
- Settings screen (volume, controls).
- Title screen with animated background.
- Audio implementation.

---

## 9. Design Decisions (Resolved)

1. **Multiplayer:** No. Single-player only.
2. **Audio:** Procedural via Web Audio API oscillators/nodes. No pre-recorded samples.
3. **Progression persistence:** Roguelike — upgrades reset on game over. Each run is a fresh start.
4. **Mobile control scheme:** Tap-to-target only (classic Missile Command style). No drag-to-aim.
5. **Accessibility:** Out of scope for this prototype.
