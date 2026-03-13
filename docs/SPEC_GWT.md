# Neon Command — Functional Acceptance Spec (Given/When/Then)

This document defines acceptance tests for Neon Command using Given/When/Then style. Each entry is a testable acceptance criterion grouped by feature area. These are functional tests — unit test coverage is defined separately in the implementation plan.

---

## 1. Game Initialization

### 1.1 Game loads and renders

**Given** the player opens the game URL in a browser
**When** the page finishes loading
**Then** a canvas element fills the viewport, the background is near-black (#0a0a0f), and the title screen is displayed with "NEON COMMAND" text and a "Start" option visible.

### 1.2 Game starts from title screen

**Given** the title screen is displayed
**When** the player clicks/taps "Start"
**Then** the title screen transitions out (fade/slide over ~200ms), and the game view appears with 6 cities, 3 batteries, a wave counter showing "Wave 1", and a score of 0.

### 1.3 Initial game state is correct

**Given** the game has just started on Wave 1
**When** the game view is fully rendered
**Then** all 3 batteries are intact and display their ammo counts, all 6 cities are intact and visually undamaged, the HUD shows "Wave 1" and "Score: 0", and no enemy missiles are yet on screen (brief pre-wave delay).

---

## 2. Player Input — Firing Counter-Missiles

### 2.1 Mouse click fires a counter-missile (desktop)

**Given** the game is in the playing state and at least one battery has ammo
**When** the player clicks on a point in the sky area (above the city/battery line)
**Then** a counter-missile launches from the nearest battery that has ammo, traveling toward the clicked point, with a visible glowing trail behind it.

### 2.2 Tap fires a counter-missile (mobile)

**Given** the game is in the playing state on a touch device and at least one battery has ammo
**When** the player taps a point in the sky area
**Then** a counter-missile launches from the nearest battery with ammo toward the tapped point, with a visible glowing trail.

### 2.3 Nearest battery selection

**Given** batteries at positions left, center, and right all have ammo
**When** the player clicks a point in the sky closest to the left battery's x-position
**Then** the counter-missile launches from the left battery.

### 2.4 Skip destroyed battery

**Given** the left battery has been destroyed but center and right batteries have ammo
**When** the player clicks a point in the sky closest to the left battery's x-position
**Then** the counter-missile launches from the next nearest battery with ammo (center or right), not from the destroyed battery.

### 2.5 No ammo — no fire

**Given** all batteries have zero ammo remaining
**When** the player clicks/taps anywhere in the sky
**Then** no counter-missile is fired, and no visual or audio feedback suggests a launch occurred (or a "click" / empty indicator plays).

### 2.6 Click below the defense line is ignored

**Given** the game is in the playing state
**When** the player clicks on or below the city/battery line at the bottom of the screen
**Then** no counter-missile is fired.

---

## 3. Counter-Missile Behavior

### 3.1 Counter-missile reaches target and detonates

**Given** a counter-missile has been fired toward a target point
**When** the counter-missile reaches the target coordinates
**Then** the counter-missile disappears and an explosion appears at that point, expanding outward with a visible glowing radius.

### 3.2 Explosion lifecycle

**Given** a counter-missile has detonated and an explosion is active
**When** time progresses
**Then** the explosion expands over ~300ms, holds at max radius for ~400ms, then contracts over ~300ms and disappears. Total visible duration is approximately 1 second.

### 3.3 Counter-missile trail rendering

**Given** a counter-missile is in flight
**When** the missile is rendered each frame
**Then** a particle trail is visible behind the missile, with particles fading out over ~150ms, and the trail follows the missile's path.

### 3.4 Center battery fires faster projectiles

**Given** the center battery fires a counter-missile to a target point at distance D
**And** an outer battery fires a counter-missile to the same distance D
**When** both missiles travel
**Then** the center battery's missile arrives at its target measurably sooner than the outer battery's missile.

### 3.5 Outer batteries have larger blast radius

**Given** a counter-missile from an outer battery detonates
**And** a counter-missile from the center battery detonates
**When** both explosions reach maximum size
**Then** the outer battery's explosion has a visibly larger radius than the center battery's explosion.

---

## 4. Enemy Missiles

### 4.1 Enemy missiles spawn and descend

**Given** a wave is active
**When** enemy missiles are spawned
**Then** they appear at the top of the screen and travel downward along a linear trajectory toward a city or battery target.

### 4.2 Enemy missile destroys a city

**Given** an enemy missile is targeting an intact city
**When** the missile reaches the city's position
**Then** the city is destroyed: a destruction animation plays (shockwave, debris, fading glow), and the city is visually marked as destroyed for the remainder of the run.

### 4.3 Enemy missile destroys a battery

**Given** an enemy missile is targeting an intact battery
**When** the missile reaches the battery's position
**Then** the battery is destroyed, its ammo becomes unavailable, and the battery is visually marked as destroyed.

### 4.4 Enemy missile destroyed by explosion

**Given** an explosion is active on screen with a defined radius
**When** an enemy missile's position enters the explosion's radius
**Then** the enemy missile is destroyed, removed from play, and the player's score increases.

### 4.5 MIRV split (Sector 2+)

**Given** the game is on wave 6 or later and a MIRV missile is in flight
**When** the MIRV reaches its predetermined split altitude
**Then** the parent missile disappears with a flash, a brief pause (~100ms) occurs, and 2–3 child warheads fan out on diverging trajectories toward different targets, each with its own trail.

### 4.6 Smart missile evasion (Sector 3+)

**Given** the game is on wave 11 or later and a smart missile is in flight
**When** an active explosion exists near the smart missile's trajectory
**Then** the smart missile curves its path to avoid the explosion radius while still heading toward its target.

### 4.7 Bomber behavior (Sector 4+)

**Given** the game is on wave 16 or later
**When** a bomber enemy spawns
**Then** it enters from the left or right edge, moves horizontally across the screen, and periodically drops payload missiles downward toward cities/batteries below.

### 4.8 EMP enemy behavior (Sector 5+)

**Given** the game is on wave 21 or later and an EMP missile reaches a battery
**When** the EMP detonates
**Then** the targeted battery is temporarily disabled (cannot fire) for a defined duration, with a visual indicator showing the disabled state. The battery is not destroyed and reactivates after the duration.

---

## 5. Scoring

### 5.1 Score increases on enemy kill

**Given** the player has a current score
**When** an enemy missile is destroyed by an explosion
**Then** the score increases by the base point value for that enemy type, and the score display updates with an animated counter.

### 5.2 Chain detonation bonus

**Given** a single explosion is active
**When** that explosion destroys 3 or more enemy missiles before it contracts
**Then** a chain multiplier bonus is applied to the points earned (visually indicated near the explosion).

### 5.3 End-of-wave bonus

**Given** all enemy missiles in a wave have been destroyed or have impacted
**When** the wave ends
**Then** a score breakdown is displayed: bonus points for each surviving city, bonus points for each remaining ammo unit, and the total is added to the score with animated counters.

### 5.4 Score multiplier scales with wave

**Given** the player is on wave N
**When** points are earned (kills, bonuses)
**Then** the points are multiplied by a factor that increases with N (e.g., wave 1 = 1x, wave 5 = 2x, wave 10 = 3x).

---

## 6. Wave Progression

### 6.1 Wave ends when all threats resolved

**Given** all enemy missiles for the current wave have either been destroyed or have impacted a target
**When** no enemy missiles or active explosions remain on screen
**Then** the wave is declared complete and the end-of-wave bonus sequence begins.

### 6.2 Next wave has more missiles

**Given** wave N has just been completed
**When** wave N+1 begins
**Then** the number of enemy missiles spawned is greater than wave N.

### 6.3 Ammo is replenished between waves

**Given** a wave has just been completed
**When** the next wave begins
**Then** all surviving batteries have their ammo refilled to their current maximum capacity (base or upgraded).

### 6.4 Sector transition at wave boundaries

**Given** the player completes wave 5 (end of Sector 1)
**When** the transition to wave 6 occurs
**Then** a sector transition sequence plays: the color palette shifts to the Sector 2 theme (Electric Violet), a brief narrative/title beat is displayed ("Sector 2 — Escalation"), and the city skyline subtly transforms.

### 6.5 Destroyed batteries persist across waves

**Given** a battery was destroyed during wave N and the Auto-Repair upgrade has not been purchased
**When** wave N+1 begins
**Then** the destroyed battery remains destroyed and unusable.

---

## 7. Upgrade System

### 7.1 Upgrade screen appears between waves

**Given** a wave has just been completed and the end-of-wave bonus has been tallied
**When** the bonus sequence finishes
**Then** the upgrade screen is displayed, showing available upgrades as cards with names, icons, costs, and current levels.

### 7.2 Purchase an upgrade

**Given** the upgrade screen is displayed and the player has enough credits for "Blast Radius+"
**When** the player clicks/taps the "Blast Radius+" card
**Then** the credits are deducted, the card updates to show the new level, and a purchase confirmation animation/sound plays.

### 7.3 Insufficient credits — card is dimmed

**Given** the upgrade screen is displayed and the player has 50 credits
**When** an upgrade costs 100 credits
**Then** that upgrade's card is visually dimmed/grayed out and is not interactive.

### 7.4 Upgrade effect applies in next wave

**Given** the player purchases the "Blast Radius+" upgrade
**When** the next wave begins and the player fires a counter-missile from an upgraded battery
**Then** the resulting explosion has a measurably larger radius than before the upgrade.

### 7.5 Reload Speed upgrade reduces fire delay

**Given** the player purchases the "Reload Speed" upgrade
**When** the next wave begins and the player fires rapidly from the upgraded battery
**Then** the minimum time between consecutive launches from that battery is shorter than the base rate.

### 7.6 Ammo Capacity upgrade increases ammo

**Given** the player purchases the "Ammo Capacity" upgrade
**When** the next wave begins
**Then** the upgraded battery starts with more ammo than the base amount, and the ammo indicator reflects the higher count.

### 7.7 Auto-Repair rebuilds destroyed batteries

**Given** the player has purchased the "Auto-Repair" upgrade and a battery was destroyed N waves ago
**When** N equals the Auto-Repair threshold
**Then** the battery is rebuilt at the start of the next wave with full ammo.

### 7.8 Shield Generator absorbs one hit

**Given** the player has purchased "Shield Generator" for a city and that city has an active shield
**When** an enemy missile hits that shielded city
**Then** the shield absorbs the hit (shield break animation plays), the city survives, and the shield is consumed (does not regenerate within the run).

### 7.9 Reconstruction rebuilds a city

**Given** the player has purchased the "Reconstruction" upgrade and at least one city is destroyed
**When** the reconstruction cycle completes (every N waves)
**Then** one destroyed city is rebuilt with a reconstruction animation, restoring it as a valid protection target.

### 7.10 Upgrades reset on game over

**Given** the player has purchased multiple upgrades during a run and then receives a game over
**When** the player starts a new run
**Then** all upgrades are reset to their base/default levels, credits are zero, and the player starts fresh on wave 1.

### 7.11 Continue to next wave from upgrade screen

**Given** the upgrade screen is displayed
**When** the player clicks/taps "Continue" or "Next Wave"
**Then** the upgrade screen transitions out and the next wave begins.

---

## 8. Special Weapons

### 8.1 Pulse Mine placement

**Given** the player has unlocked "Pulse Mine" and has uses remaining
**When** the player activates the Pulse Mine mode and clicks/taps a sky position
**Then** a pulse mine is placed at that position, visually distinct (pulsing glow), and remains stationary in the sky.

### 8.2 Pulse Mine detonation on proximity

**Given** a pulse mine is placed in the sky
**When** an enemy missile passes within the mine's trigger radius
**Then** the mine detonates, creating an explosion, and the enemy missile is destroyed.

### 8.3 Laser Battery fires a beam

**Given** the player has unlocked and activated "Laser Battery" on one battery
**When** the player clicks/taps while Laser Battery is active
**Then** a continuous beam is drawn from the battery to the cursor/tap position, and any enemy missile intersecting the beam is destroyed. The beam has no splash radius (precision weapon).

### 8.4 EMP Burst slows all enemies

**Given** the player has unlocked "EMP Burst" and has uses remaining
**When** the player activates EMP Burst
**Then** all enemy missiles currently on screen slow to ~30% speed for 3 seconds, a screen-wide visual pulse effect plays, and the EMP use count decrements.

### 8.5 Cluster Shot fragments

**Given** the player has unlocked "Cluster Shot" and fires one
**When** the cluster shot reaches its target point
**Then** it detonates into 3 smaller explosions arranged around the target point, each capable of destroying enemy missiles independently.

---

## 9. Game Over

### 9.1 Game over triggers when all cities destroyed

**Given** 5 cities have already been destroyed
**When** the last remaining city is hit by an enemy missile
**Then** the game enters the "game over" state: a destruction sequence plays, remaining batteries cease to function, and enemy missiles are cleared.

### 9.2 Game over screen displays final score

**Given** the game over state has been entered
**When** the game over screen is displayed
**Then** the final score is shown with a breakdown animation (cities lost per wave, total enemies destroyed, highest chain), and a "Play Again" option is visible.

### 9.3 High score persistence

**Given** the player achieved a score higher than any previous run stored locally
**When** the game over screen is displayed
**Then** a "New High Score" indicator is shown, and the score is saved to localStorage.

### 9.4 Play Again resets all state

**Given** the game over screen is displayed
**When** the player clicks/taps "Play Again"
**Then** all game state resets: score to 0, wave to 1, all cities and batteries restored, all upgrades reset to base, and the game begins fresh.

---

## 10. Visual / Rendering

### 10.1 Neon glow on all game elements

**Given** the game is rendering
**When** any frame is drawn
**Then** missiles, explosions, cities, batteries, and HUD text all exhibit a neon glow effect (via shadowBlur or bloom post-processing). No elements appear flat or un-lit.

### 10.2 Explosion visual matches lifecycle

**Given** an explosion is active
**When** observed over its ~1 second lifecycle
**Then** it visually expands (growing concentric rings), holds, then contracts, with bloom intensity peaking at maximum expansion. Particles burst radially at detonation.

### 10.3 City destruction animation

**Given** a city is hit by an enemy missile
**When** the destruction sequence plays
**Then** a shockwave ring expands outward, building geometry fragments and falls (simulated gravity), and glow fades to rising ember particles over ~1.5 seconds.

### 10.4 Sector color theme changes

**Given** the player transitions from Sector 1 to Sector 2
**When** the transition completes
**Then** the primary color palette shifts from Neon Blue to Electric Violet. Missiles, explosions, HUD accents, and city lighting all reflect the new palette.

### 10.5 Custom crosshair cursor (desktop)

**Given** the game is running on a desktop browser
**When** the mouse is within the game canvas
**Then** the default cursor is hidden and replaced with a custom crosshair graphic that has a subtle glow matching the current sector's color theme.

### 10.6 Screen shake on city impact

**Given** a city or battery is hit by an enemy missile
**When** the impact occurs
**Then** the canvas or viewport shakes briefly (±3–5px offset for ~200ms, decaying), conveying impact force.

### 10.7 Wave transition animation

**Given** a wave has ended and the end-of-wave bonus is complete (after upgrade screen)
**When** the next wave begins
**Then** a transition animation plays: a horizontal scanline wipe or equivalent visual effect sweeps across the screen, and the wave counter updates.

---

## 11. Audio (Procedural)

### 11.1 Counter-missile launch produces sound

**Given** the game is running and audio is enabled
**When** the player fires a counter-missile
**Then** a short ascending synth sweep sound plays, generated procedurally via Web Audio API oscillators.

### 11.2 Explosion produces sound

**Given** an explosion occurs (counter-missile detonation)
**When** the explosion begins
**Then** a low-frequency thump with reverb plays. Successive explosions have slight pitch variation to avoid repetitive feel.

### 11.3 City destruction produces sound

**Given** a city is destroyed by an enemy missile
**When** the destruction animation begins
**Then** an extended low rumble with a glass-shatter transient plays, longer and more impactful than a standard explosion sound.

### 11.4 Wave complete produces sound

**Given** all enemies in a wave have been resolved
**When** the wave-complete state triggers
**Then** an ascending arpeggio sound plays.

### 11.5 Game over produces sound

**Given** the last city is destroyed
**When** the game over state triggers
**Then** a descending minor chord plays with a slow fade-out.

---

## 12. Responsive Layout

### 12.1 Desktop layout (>1024px)

**Given** the browser window width is greater than 1024px
**When** the game is rendered
**Then** the game fills the viewport in landscape orientation, the HUD is positioned at top-left (wave) and top-right (score), and ammo indicators appear above each battery.

### 12.2 Tablet layout (768–1024px)

**Given** the browser window width is between 768px and 1024px
**When** the game is rendered
**Then** the layout matches desktop but elements are proportionally scaled down, and touch input is active.

### 12.3 Mobile layout (<768px)

**Given** the browser window width is less than 768px
**When** the game is rendered
**Then** portrait mode is supported, the cityscape is compressed horizontally, touch targets are enlarged, and HUD elements are repositioned to avoid thumb zones (not at bottom corners).

### 12.4 Canvas resizes with viewport

**Given** the game is running
**When** the browser window is resized
**Then** the canvas dimensions update to match the new viewport size, game element positions recalculate proportionally, and no visual artifacts or stretching occur.

---

## 13. Pause and Settings

### 13.1 Pause during gameplay

**Given** the game is in the playing state
**When** the player presses Escape (desktop) or taps a pause button (mobile)
**Then** the game pauses: all missiles, explosions, and timers freeze, and a pause overlay appears with a frosted glass backdrop (backdrop-filter: blur). Options for Resume, Settings, and Quit are visible.

### 13.2 Resume from pause

**Given** the game is paused and the pause overlay is visible
**When** the player clicks/taps "Resume" or presses Escape
**Then** the pause overlay dismisses, and the game resumes exactly where it left off with no state changes.

### 13.3 Quit to title from pause

**Given** the game is paused
**When** the player clicks/taps "Quit"
**Then** the current run is abandoned (no high score saved unless it qualifies), and the player is returned to the title screen.

### 13.4 Volume control in settings

**Given** the settings screen is accessible (from pause or title screen)
**When** the player adjusts the volume slider
**Then** the master volume of all procedural audio changes in real time and the preference is persisted to localStorage.

---

## 14. Performance

### 14.1 Frame rate target on desktop

**Given** the game is running on a modern desktop browser with active gameplay (missiles, explosions, particles)
**When** performance is measured over a 10-second window
**Then** the average frame rate is 60 FPS or higher, with no frame exceeding 33ms (no drops below 30 FPS).

### 14.2 Particle budget is enforced

**Given** a high-intensity moment with many simultaneous explosions and missile trails
**When** the active particle count approaches the budget cap (~500)
**Then** the oldest particles are culled to stay within budget, and no visible stutter or frame drop occurs.

---

## 15. State Persistence

### 15.1 High scores survive page reload

**Given** the player has achieved a high score and the game over screen has been shown
**When** the player closes and reopens the browser/tab
**Then** the high score is still displayed on the title screen / high scores view, loaded from localStorage.

### 15.2 Settings survive page reload

**Given** the player has adjusted volume in settings
**When** the player closes and reopens the browser/tab
**Then** the volume setting is restored to the previously saved value.

### 15.3 No run state persists

**Given** the player is mid-run on wave 12 with upgrades
**When** the player closes and reopens the browser/tab
**Then** no in-progress game is restored. The player sees the title screen and must start a new run from wave 1.
