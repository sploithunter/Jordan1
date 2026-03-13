# NEON COMMAND — Implementation Plan

## Context

We are building "Neon Command," a modern web-based reimagining of Missile Command. The project is greenfield — only `docs/VISION.md` and `docs/SPEC_GWT.md` exist. The spec defines 55 GWT acceptance tests across 15 feature areas. The user requires:

- Unit tests at every point in every module
- End-to-end tests when modules connect
- All phases must pass all tests (unit, e2e, GWT acceptance) before proceeding
- Any failing test must be fixed before moving to the next phase
- Upgrades reset on game over (roguelike), tap-to-target, procedural audio, no multiplayer, no accessibility scope

**Stack:** TypeScript, Vite, HTML5 Canvas 2D, Web Audio API, localStorage
**Unit tests:** Vitest (jsdom environment)
**E2E + GWT tests:** Playwright (chromium)

## Testability Architecture

All modules use dependency injection for testability:
- **`Clock` interface** (`{ now(), delta() }`) wraps `performance.now()` — tests use `FakeClock` for deterministic timing
- **`Random` interface** (`{ next(), range() }`) wraps `Math.random()` — tests use `SeededRandom` for reproducibility
- **Canvas context** injected, never globally accessed — unit tests use mock/spy context
- **Entity `update(dt)`** receives delta time as param, never reads clock directly
- **Audio** is event-driven (explicit `audioSystem.playX()` calls), not polling — trivially spied

---

## PHASE 0: Project Scaffolding

**Goal:** Build toolchain, test infrastructure, empty canvas filling viewport.

**Files created:**
- `package.json` — scripts: `dev`, `build`, `test`, `test:e2e`
- `tsconfig.json` — strict mode
- `vite.config.ts` — resolve aliases for `src/`
- `vitest.config.ts` — jsdom environment, globals, coverage
- `playwright.config.ts` — baseURL `http://localhost:5173`, chromium
- `index.html` — `<canvas id="gameCanvas">`, links `src/main.ts`
- `src/main.ts` — creates canvas, sizes to viewport, fills `#0a0a0f`, resize listener
- `src/types.ts` — `Vec2`, `Rect`, `GameState` enum, `Clock`/`Random` interfaces
- `src/utils/canvas-mock.ts` — mock CanvasRenderingContext2D factory for unit tests

**Unit tests** (`tests/unit/setup.test.ts`, `tests/unit/canvas-mock.test.ts`):
- TypeScript compiles without errors
- Vec2 type correctly defined, GameState enum has MENU/PLAYING/PAUSED/GAME_OVER/UPGRADING
- Mock context provides fillRect, arc, records calls via spy

**E2E tests** (`tests/e2e/canvas-setup.spec.ts`):
- Canvas element exists on page
- Canvas fills viewport
- Canvas background is near-black (#0a0a0f)
- Canvas resizes with window

**Gate:** `npm run test` + `npm run test:e2e` — all pass

---

## PHASE 1: Math Utilities and Object Pool

**Goal:** Pure utility modules with zero DOM/canvas dependency.

**Files created:**
- `src/utils/math.ts` — `distance`, `lerp`, `clamp`, `normalize`, `scale`, `add`, `subtract`, `magnitude`, `angleBetween`, `easeOutQuad`, `easeInQuad`, `randomRange`
- `src/utils/pool.ts` — `ObjectPool<T>` with `acquire()`, `release()`, `activeCount`, `availableCount`, `clear()`
- `src/utils/storage.ts` — `saveHighScore`, `loadHighScore`, `saveSettings`, `loadSettings`, `clearAll` (localStorage with try/catch)

**Unit tests** (`tests/unit/utils/math.test.ts`, `pool.test.ts`, `storage.test.ts`):
- Math: distance (0,0→3,4=5), lerp boundaries and midpoint, clamp min/max/within, normalize unit vector + zero vector, scale/add/subtract, easing boundaries, randomRange in range (17 tests)
- Pool: initial size, acquire/release, beyond initial size auto-grow, reset function called, activeCount tracking, clear (8 tests)
- Storage: high score round-trip, default 0, settings round-trip, default settings, clearAll, localStorage error handling (6 tests)

**Gate:** All previous + Phase 1 unit tests pass

---

## PHASE 2: Entity Base Class and City Entity

**Files created:**
- `src/entities/Entity.ts` — abstract base: `position`, `active`, `update(dt)`, `render(ctx)`, `destroy()`, `reset()`
- `src/entities/City.ts` — `alive`, `shielded`, `index`, `hit()`, `rebuild()`, `applyShield()`

**Unit tests** (`tests/unit/entities/Entity.test.ts`, `City.test.ts`):
- Entity: has position, starts active, destroy/reset toggles active (4 tests)
- City: starts alive, no shield, hit destroys, shield absorbs then consumed, double hit after shield kills, rebuild restores, correct index, reset (8 tests)

**Gate:** All previous + Phase 2 pass

---

## PHASE 3: Battery Entity

**Files created:**
- `src/entities/Battery.ts` — `ammo`, `maxAmmo`, `alive`, `cooldownRemaining`, `cooldownDuration`, `speed`, `blastRadius`, `disabled`, `disableTimer`, `type` ('left'|'center'|'right'). Center = faster speed, lower blast radius. Outer = slower, larger blast. Methods: `canFire()`, `consumeAmmo()`, `refill()`, `update(dt)`, `hit()`, `repair()`, `disable(duration)`

**Unit tests** (`tests/unit/entities/Battery.test.ts`):
- Starts alive, full ammo, center faster than outer, outer larger blast than center
- canFire true when alive+ammo+no cooldown+not disabled; false for each failure condition
- consumeAmmo decrements, starts cooldown; update ticks cooldown/disable timer
- refill/hit/repair/reset behaviors (17 tests)

**Gate:** All previous + Phase 3 pass

---

## PHASE 4: Explosion Entity

**Files created:**
- `src/entities/Explosion.ts` — lifecycle phases: `expanding` (0.3s) → `holding` (0.4s) → `contracting` (0.3s) → `done`. `currentRadius`, `maxRadius`, `containsPoint(point)`, `isActive()`

**Unit tests** (`tests/unit/entities/Explosion.test.ts`):
- Starts expanding at radius 0
- Expands with easeOut over 0.3s, reaches maxRadius
- Transitions through all phases at correct timings
- isActive true during expand/hold, false when done
- containsPoint inside/outside radius
- Total lifecycle ~1 second (15 tests)

**Gate:** All previous + Phase 4 pass. GWT 3.2 logic verified.

---

## PHASE 5: Counter-Missile, Enemy Missile, Particle Entities

**Files created:**
- `src/entities/CounterMissile.ts` — interpolates origin→target, `progress`, `arrived`, `trail: Vec2[]`, `blastRadius`
- `src/entities/EnemyMissile.ts` — descends origin→target, `type` (standard/mirv/smart/emp), `splitAltitude`, `hasSplit`, `shouldSplit()`, `points`
- `src/entities/Particle.ts` — `position`, `velocity`, `alpha`, `lifetime`, `age`, `update(dt)`

**Unit tests** (`tests/unit/entities/CounterMissile.test.ts`, `EnemyMissile.test.ts`, `Particle.test.ts`):
- CounterMissile: starts at origin, moves toward target, arrives, speed affects travel time, trail stores positions, progress 0→1, stops after arrival (8 tests)
- EnemyMissile: starts at origin, descends, arrives, standard no split, MIRV shouldSplit at altitude/before/after, point value (8 tests)
- Particle: position updates by velocity, alpha decays, expired after lifetime (3 tests)

**Gate:** All previous + Phase 5 pass

---

## PHASE 6: Collision System

**Files created:**
- `src/systems/CollisionSystem.ts` — `checkExplosionVsMissiles()` returns `{explosion, missile}[]`, `checkMissileVsTargets()` returns `{missile, target, targetType}[]`
- `src/types/collision.ts` — result interfaces

**Unit tests** (`tests/unit/systems/CollisionSystem.test.ts`):
- Detects missile inside explosion, ignores outside, detects on boundary
- Multiple collisions from one explosion
- Empty arrays handled gracefully
- Inactive explosion doesn't collide
- Enemy arrival at city/battery triggers impact, non-arrived doesn't (11 tests)

**Gate:** All previous + Phase 6 pass. GWT 4.4 logic verified.

---

## PHASE 7: Input System and Firing Logic

**Files created:**
- `src/game/Input.ts` — mouse + touch handling, coordinate normalization, defense line filtering, `onFire(callback)`, `enable()`, `disable()`, `setDefenseLineY()`
- `src/game/FiringController.ts` — `findNearestBattery(targetX)`, `fire(target): CounterMissile | null`

**Unit tests** (`tests/unit/game/Input.test.ts`, `FiringController.test.ts`):
- Input: click above/below/on defense line, disable/enable, touch event, coordinate normalization (7 tests)
- FiringController: nearest battery selection, skip destroyed, skip empty, all unavailable returns null, fire creates missile from nearest, consumes ammo, center speed vs outer speed, outer blast vs center blast (10 tests)

**Gate:** All previous + Phase 7 pass. GWT 2.3, 2.4, 2.5, 2.6, 3.4, 3.5 logic verified.

---

## PHASE 8: Wave Configuration and Scoring

**Files created:**
- `src/data/waves.ts` — `getWaveConfig(waveNumber): WaveConfig`
- `src/data/themes.ts` — `getSectorTheme(waveNumber): SectorTheme`
- `src/game/Scoring.ts` — `score`, `multiplier`, `addKill(type, killCount)`, `addWaveBonus(cities, ammo)`, `getMultiplier(wave)`, `reset()`
- `src/game/Wave.ts` — spawning schedule, `update(dt): EnemyMissile[]`, `isComplete(activeEnemies, activeExplosions)`
- `src/game/WaveManager.ts` — `currentWave`, `startWave()`, `getCurrentSector()`, `nextWave()`

**Unit tests** (`tests/unit/data/waves.test.ts`, `themes.test.ts`, `game/Scoring.test.ts`, `Wave.test.ts`, `WaveManager.test.ts`):
- Waves: missile counts increase, enemy types introduced at correct wave thresholds, speed scales (8 tests)
- Themes: correct sector mapping for waves 1-5, 6-10, 11-15, 16-20, 21-25, 26+ (6 tests)
- Scoring: initial 0, addKill increases, chain bonus for 3+, no chain for <3, multiplier increases with wave, multiplier applies, wave bonus for cities/ammo, reset (10 tests)
- Wave: spawns over time, allSpawned flag, isComplete true/false conditions (5 tests)
- WaveManager: starts wave 1, creates wave, nextWave increments, correct sector (4 tests)

**Gate:** All previous + Phase 8 pass. GWT 5.1-5.4, 6.2 logic verified.

---

## PHASE 9: Game Loop, Game State Machine, Render System — MVP Integration

**Goal:** First playable build. All core mechanics wired together.

**Files created/modified:**
- `src/game/GameLoop.ts` — `requestAnimationFrame` with fixed timestep, `start()`, `stop()`, `pause()`, `resume()`
- `src/game/Game.ts` — central orchestrator composing all entities/systems, state machine (MENU→PLAYING→GAME_OVER), `init()`, `update(dt)`, `render()`, `startGame()`, `gameOver()`, `reset()`
- `src/systems/RenderSystem.ts` — `clear()`, `drawCity()`, `drawBattery()`, `drawCounterMissile()`, `drawEnemyMissile()`, `drawExplosion()`, `applyGlow()` (shadowBlur)
- `src/ui/HUD.ts` — `drawWaveNumber()`, `drawScore()`, `drawAmmo()`
- `src/main.ts` — **modified** to initialize Game and wire input

**Unit tests** (`tests/unit/game/GameLoop.test.ts`, `Game.test.ts`, `systems/RenderSystem.test.ts`, `ui/HUD.test.ts`):
- GameLoop: calls update/render, pause stops, resume restarts, fixed timestep accumulator, stop halts (6 tests)
- Game: 3 batteries, 6 cities, starts MENU, startGame→PLAYING, spawns enemies, moves missiles, collision kills enemies, scores on kill, city/battery destruction, game over on all cities dead, counter-missile creates explosion, reset restores state, ammo replenished (16 tests)
- RenderSystem: clear fills background, draw calls invoke ctx methods, shadowBlur for glow, trail draws (5 tests)
- HUD: wave text, score text, ammo per battery (3 tests)

**E2E tests** (`tests/e2e/gameplay-mvp.spec.ts`):
- Title screen visible, Start begins game, click fires missile, enemies descend, explosion appears, score updates, game over screen (7 tests)

**GWT tests now passing:** 1.1, 1.2, 1.3, 2.1, 2.5, 2.6, 3.1, 3.2, 4.1, 4.2, 4.3, 4.4, 5.1, 6.1, 9.1

**Gate:** All previous + Phase 9 unit/e2e/GWT pass

---

## PHASE 10: Menus, Pause, Game Over Screen, High Scores

**Files created/modified:**
- `src/ui/MenuScreen.ts` — title screen ("NEON COMMAND", animated background, Start), game over screen (score breakdown, high score indicator, Play Again), pause overlay (frosted glass, Resume/Settings/Quit)
- `src/ui/SettingsScreen.ts` — volume slider, reads/writes storage
- `src/game/Game.ts` — **modified**: pause/resume on Escape, menu integration, high score save
- `src/game/Input.ts` — **modified**: `onPause()` for Escape key

**Unit tests** (`tests/unit/ui/MenuScreen.test.ts`, `SettingsScreen.test.ts`, additional `Game.test.ts`):
- MenuScreen: title text rendered, game over shows score, high score indicator logic, pause overlay 3 options (5 tests)
- Settings: volume slider, persistence, loads from storage (3 tests)
- Game: Escape pauses/resumes, quit→MENU, high score saved, play again resets (5 tests)

**E2E tests** (`tests/e2e/menu-navigation.spec.ts`):
- Title screen content, Escape shows pause, resume continues, quit returns to title, game over shows score, play again works, high score persists on reload (7 tests)

**GWT tests now passing:** 9.2, 9.3, 9.4, 13.1, 13.2, 13.3, 13.4, 15.1, 15.2, 15.3

**Gate:** All previous + Phase 10 pass

---

## PHASE 11: Particle System and Visual Polish

**Files created/modified:**
- `src/systems/ParticleSystem.ts` — `emit(config)`, `update(dt)`, `render(ctx)`, `getActiveCount()`, budget cap at 500, oldest-first culling
- `src/systems/RenderSystem.ts` — **modified**: `drawCitySkyline()` (animated windows), `applyBloom()` (CSS filter), `drawCrosshair()`, `applyScreenShake()`, `drawWaveTransition()`
- `src/game/Game.ts` — **modified**: integrate particles (missile trails, explosion bursts, city debris), screen shake on impact, wave transition animation
- `src/entities/City.ts` — **modified**: animated window lights state

**Unit tests** (`tests/unit/systems/ParticleSystem.test.ts`, additional `RenderSystem.test.ts`):
- Particles: emit creates particles, die after lifetime, budget cap 500, oldest culled, clear, position updates, burst vs stream emission (8 tests)
- Render: bloom CSS filter, crosshair draws at position, screen shake offsets, shake decays (4 tests)

**E2E tests** (`tests/e2e/visual-polish.spec.ts`):
- Missile trail visible, explosion particles, custom crosshair, screen shake, animated windows (5 tests)

**GWT tests now passing:** 10.1, 10.2, 10.3, 10.5, 10.6, 3.3, 14.2

**Gate:** All previous + Phase 11 pass

---

## PHASE 12: Wave Progression Polish and Scoring Animation

**Files modified:**
- `src/game/Game.ts` — WAVE_ENDING state, animated score tally, delay before next wave
- `src/ui/HUD.ts` — animated counter (typewriter increment), multiplier badge, wave bonus breakdown
- `src/game/WaveManager.ts` — ammo refill, battery persistence, sector transition check

**Unit tests** (additional to `WaveManager.test.ts`, `HUD.test.ts`):
- WaveManager: ammo replenished, destroyed batteries persist, sector transition flag at wave 5→6, wave N+1 > N missiles (4 tests)
- HUD: animated counter approaches target, bonus breakdown text (2 tests)

**E2E tests** (`tests/e2e/wave-progression.spec.ts`):
- Wave counter increments, bonus displayed, ammo refills, destroyed battery persists (4 tests)

**GWT tests now passing:** 5.2, 5.3, 5.4, 6.2, 6.3, 6.5, 10.7

**Gate:** All previous + Phase 12 pass

---

## PHASE 13: Upgrade System and Sector Theming

**Files created/modified:**
- `src/data/upgrades.ts` — upgrade definitions: `BATTERY_UPGRADES` (reload_speed, blast_radius, ammo_capacity, auto_repair), `CITY_UPGRADES` (shield_generator, reconstruction)
- `src/game/UpgradeState.ts` — `levels`, `credits`, `canAfford()`, `purchase()`, `getEffect()`, `applyToBatteries()`, `applyCityShields()`, `checkAutoRepair()`, `checkReconstruction()`, `reset()`
- `src/ui/UpgradeScreen.ts` — card-based layout, dimmed if unaffordable, click to purchase, Continue button
- `src/game/Game.ts` — **modified**: UPGRADING state between waves, upgrade application, reset on game over

**Unit tests** (`tests/unit/data/upgrades.test.ts`, `game/UpgradeState.test.ts`, `ui/UpgradeScreen.test.ts`):
- Upgrades data: all defs have valid costs, costs increase, each upgrade ID exists (8 tests)
- UpgradeState: initial credits 0, canAfford true/false, purchase deducts/increments/fails, applyToBatteries effects (blast radius, reload speed, ammo capacity), city shields, auto-repair at/before threshold, reconstruction, reset (16 tests)
- UpgradeScreen: renders cards, affordable interactive, unaffordable dimmed, click purchases, continue calls callback (5 tests)

**E2E tests** (`tests/e2e/upgrade-system.spec.ts`, `sector-theming.spec.ts`):
- Upgrade screen appears, card content, purchase works, dimming, continue starts wave, reset on game over (6 tests)
- Sector 1 blue palette, sector 2 transition (2 tests)

**GWT tests now passing:** 7.1–7.11, 6.4, 10.4

**Gate:** All previous + Phase 13 pass

---

## PHASE 14: Advanced Enemy Types (MIRV, Smart, Bomber, EMP)

**Files created/modified:**
- `src/entities/EnemyMissile.ts` — **modified**: `split(): EnemyMissile[]` for MIRVs, `evade(explosions)` for smart missiles
- `src/entities/Bomber.ts` — horizontal movement, `dropInterval`, `shouldDrop()`, `createPayload()`, `hit()`, health system
- `src/entities/EMPMissile.ts` — extends EnemyMissile, disables battery on arrival instead of destroying
- `src/game/Game.ts` — **modified**: MIRV splitting, smart evasion, bomber spawning/payloads, EMP effects

**Unit tests** (`tests/unit/entities/EnemyMissile.test.ts` additional, `Bomber.test.ts`, `EMPMissile.test.ts`):
- MIRV: split creates 2-3 children, diverging targets, appropriate speed, marks hasSplit (4 tests)
- Smart: curves away from nearby explosion, still heads toward target, ignores distant explosions (3 tests)
- Bomber: horizontal movement, correct direction, drops at interval, payload targets below, health/hit, exits at edge (7 tests)
- EMP: disables battery, duration expires, doesn't destroy, correct type (4 tests)

**E2E tests** (`tests/e2e/advanced-enemies.spec.ts`):
- MIRV splits visually, smart curves, bomber traverses, bomber drops, EMP disables/re-enables (5 tests)

**GWT tests now passing:** 4.5, 4.6, 4.7, 4.8

**Gate:** All previous + Phase 14 pass

---

## PHASE 15: Special Weapons (Pulse Mine, Laser, EMP Burst, Cluster Shot)

**Files created/modified:**
- `src/entities/PulseMine.ts` — stationary, `triggerRadius`, `checkProximity(missiles)`, `detonate(): Explosion`
- `src/entities/LaserBeam.ts` — line segment from battery to target, `checkIntersection(missile)`, duration-limited
- `src/entities/ClusterShot.ts` — extends CounterMissile, `detonate(): Explosion[]` (3 sub-explosions in triangle)
- `src/game/SpecialWeapons.ts` — manager: `activateEMPBurst()` (30% speed, 3s), `placePulseMine()`, `fireLaser()`, `fireClusterShot()`, charge tracking
- `src/game/Game.ts` — **modified**: integrate SpecialWeapons, weapon mode switching
- `src/systems/CollisionSystem.ts` — **modified**: `checkLaserVsMissiles()` (line-segment intersection)

**Unit tests** (`tests/unit/entities/PulseMine.test.ts`, `LaserBeam.test.ts`, `ClusterShot.test.ts`, `game/SpecialWeapons.test.ts`, additional `CollisionSystem.test.ts`):
- PulseMine: stationary, proximity detect/miss, detonation, pulse visual (5 tests)
- Laser: segment positions, intersection hit/miss, deactivates after duration (4 tests)
- ClusterShot: 3 sub-explosions, triangle arrangement, each independent (3 tests)
- SpecialWeapons: EMP slows to 30%, wears off after 3s, decrements charges, fails at 0, mine placement, laser creation (6 tests)
- Collision: laser intersection detect/miss (2 tests)

**E2E tests** (`tests/e2e/special-weapons.spec.ts`):
- Pulse mine placement + detonation, laser destroys, EMP slows, cluster 3 explosions (4 tests)

**GWT tests now passing:** 8.1, 8.2, 8.3, 8.4, 8.5

**Gate:** All previous + Phase 15 pass

---

## PHASE 16: Audio, Responsive Layout, Mobile, Performance — Final

**Files created/modified:**
- `src/systems/AudioSystem.ts` — procedural Web Audio: `playLaunchSound()` (ascending sweep), `playExplosionSound()` (low thump, pitch variation), `playCityDestructionSound()` (rumble + glass shatter), `playWaveCompleteSound()` (ascending arpeggio), `playGameOverSound()` (descending minor chord), `playUpgradePurchaseSound()` (chime), `setVolume()`, `mute()`/`unmute()`
- `src/game/ResponsiveManager.ts` — layout detection (desktop/tablet/mobile), scale factor, position recalculation on resize
- `src/game/Input.ts` — **modified**: full touch support (touchstart/end/move), mobile pause button
- `src/game/Game.ts` — **modified**: integrate AudioSystem + ResponsiveManager
- `src/main.ts` — **modified**: responsive canvas, meta viewport

**Unit tests** (`tests/unit/systems/AudioSystem.test.ts`, `game/ResponsiveManager.test.ts`, additional `Input.test.ts`):
- Audio: creates without error, launch creates oscillator, explosion low freq, pitch variation, volume control, mute/unmute (7 tests)
- Responsive: desktop/tablet/mobile layout detection, positions scale, defense line adjusts, scale factor varies (7 tests)
- Input: touch fires missile, touch coords normalized (2 tests)

**E2E tests** (`tests/e2e/audio.spec.ts`, `responsive.spec.ts`, `performance.spec.ts`):
- Audio: launch sound, explosion sound, volume persists (3 tests)
- Responsive: desktop/tablet/mobile layouts, canvas resizes, touch works (5 tests)
- Performance: 60fps during gameplay, no frame >33ms (2 tests)

**GWT tests now passing:** 2.2, 2.3, 2.4, 3.4, 3.5, 11.1–11.5, 12.1–12.4, 14.1

**Gate (FINAL):** ALL 55 GWT tests pass, ALL unit tests pass, ALL e2e tests pass, ZERO failures

---

## GWT Coverage Matrix

| GWT | Description | Phase |
|-----|-------------|-------|
| 1.1 | Game loads and renders | 9 |
| 1.2 | Game starts from title screen | 9 |
| 1.3 | Initial game state correct | 9 |
| 2.1 | Mouse click fires counter-missile | 9 |
| 2.2 | Tap fires counter-missile (mobile) | 16 |
| 2.3 | Nearest battery selection | 16 |
| 2.4 | Skip destroyed battery | 16 |
| 2.5 | No ammo — no fire | 9 |
| 2.6 | Click below defense line ignored | 9 |
| 3.1 | Counter-missile reaches target | 9 |
| 3.2 | Explosion lifecycle | 9 |
| 3.3 | Counter-missile trail rendering | 11 |
| 3.4 | Center battery fires faster | 16 |
| 3.5 | Outer batteries larger blast | 16 |
| 4.1 | Enemy missiles spawn/descend | 9 |
| 4.2 | Enemy missile destroys city | 9 |
| 4.3 | Enemy missile destroys battery | 9 |
| 4.4 | Enemy missile destroyed by explosion | 9 |
| 4.5 | MIRV split | 14 |
| 4.6 | Smart missile evasion | 14 |
| 4.7 | Bomber behavior | 14 |
| 4.8 | EMP enemy behavior | 14 |
| 5.1 | Score increases on kill | 9 |
| 5.2 | Chain detonation bonus | 12 |
| 5.3 | End-of-wave bonus | 12 |
| 5.4 | Score multiplier scales | 12 |
| 6.1 | Wave ends when threats resolved | 9 |
| 6.2 | Next wave has more missiles | 12 |
| 6.3 | Ammo replenished between waves | 12 |
| 6.4 | Sector transition | 13 |
| 6.5 | Destroyed batteries persist | 12 |
| 7.1–7.11 | Upgrade system (11 tests) | 13 |
| 8.1–8.5 | Special weapons (5 tests) | 15 |
| 9.1 | Game over — all cities destroyed | 9 |
| 9.2 | Game over screen — final score | 10 |
| 9.3 | High score persistence | 10 |
| 9.4 | Play again resets state | 10 |
| 10.1 | Neon glow on elements | 11 |
| 10.2 | Explosion visual lifecycle | 11 |
| 10.3 | City destruction animation | 11 |
| 10.4 | Sector color theme changes | 13 |
| 10.5 | Custom crosshair cursor | 11 |
| 10.6 | Screen shake on impact | 11 |
| 10.7 | Wave transition animation | 12 |
| 11.1–11.5 | Audio (5 tests) | 16 |
| 12.1–12.4 | Responsive layout (4 tests) | 16 |
| 13.1 | Pause during gameplay | 10 |
| 13.2 | Resume from pause | 10 |
| 13.3 | Quit to title | 10 |
| 13.4 | Volume control | 10 |
| 14.1 | Frame rate target | 16 |
| 14.2 | Particle budget enforced | 11 |
| 15.1 | High scores survive reload | 10 |
| 15.2 | Settings survive reload | 10 |
| 15.3 | No run state persists | 10 |

---

## Complete Source File Manifest

```
src/
  main.ts
  types.ts
  game/
    Game.ts, GameLoop.ts, Input.ts, FiringController.ts
    Wave.ts, WaveManager.ts, Scoring.ts
    UpgradeState.ts, SpecialWeapons.ts, ResponsiveManager.ts
  entities/
    Entity.ts, Battery.ts, City.ts
    CounterMissile.ts, EnemyMissile.ts, Explosion.ts, Particle.ts
    Bomber.ts, EMPMissile.ts, PulseMine.ts, LaserBeam.ts, ClusterShot.ts
  systems/
    CollisionSystem.ts, ParticleSystem.ts, RenderSystem.ts, AudioSystem.ts
  ui/
    HUD.ts, MenuScreen.ts, UpgradeScreen.ts, SettingsScreen.ts
  data/
    waves.ts, upgrades.ts, themes.ts
  utils/
    math.ts, pool.ts, storage.ts, canvas-mock.ts
  types/
    collision.ts
```

```
tests/
  unit/
    setup.test.ts, canvas-mock.test.ts
    utils/     math.test.ts, pool.test.ts, storage.test.ts
    entities/  Entity.test.ts, City.test.ts, Battery.test.ts, Explosion.test.ts,
               CounterMissile.test.ts, EnemyMissile.test.ts, Particle.test.ts,
               Bomber.test.ts, EMPMissile.test.ts, PulseMine.test.ts,
               LaserBeam.test.ts, ClusterShot.test.ts
    systems/   CollisionSystem.test.ts, ParticleSystem.test.ts,
               RenderSystem.test.ts, AudioSystem.test.ts
    game/      GameLoop.test.ts, Game.test.ts, Input.test.ts,
               FiringController.test.ts, Wave.test.ts, WaveManager.test.ts,
               Scoring.test.ts, UpgradeState.test.ts, SpecialWeapons.test.ts,
               ResponsiveManager.test.ts
    ui/        HUD.test.ts, MenuScreen.test.ts, UpgradeScreen.test.ts,
               SettingsScreen.test.ts
    data/      waves.test.ts, upgrades.test.ts, themes.test.ts
  e2e/
    canvas-setup.spec.ts, gameplay-mvp.spec.ts, menu-navigation.spec.ts,
    visual-polish.spec.ts, wave-progression.spec.ts, upgrade-system.spec.ts,
    sector-theming.spec.ts, advanced-enemies.spec.ts, special-weapons.spec.ts,
    audio.spec.ts, responsive.spec.ts, performance.spec.ts
  gwt/
    01-initialization.spec.ts, 02-firing.spec.ts, 03-counter-missile.spec.ts,
    04-enemy-missiles.spec.ts, 05-scoring.spec.ts, 06-waves.spec.ts,
    07-upgrades.spec.ts, 08-special-weapons.spec.ts, 09-game-over.spec.ts,
    10-visual.spec.ts, 11-audio.spec.ts, 12-responsive.spec.ts,
    13-pause.spec.ts, 14-performance.spec.ts, 15-persistence.spec.ts
```

## Verification

At every phase gate:
1. `npm run test` — all Vitest unit tests pass
2. `npm run test:e2e` — all Playwright e2e + GWT tests pass
3. Any failure → fix before proceeding, even if the failure is in previously completed code
4. Final gate (Phase 16): all 55 GWT tests, all ~200+ unit tests, all ~60+ e2e tests — zero failures
