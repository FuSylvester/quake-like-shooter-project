# Plan: Retro Quake-Inspired Browser FPS

## Context

Goal: Build a playable Quake-inspired first-person shooter in a single HTML file. This will be a 1990s-style game with chunky pixels, fast movement, and satisfying combat mechanics.

**Problem/Need**: User wants to create an authentic retro FPS feel (like 1996 Quake) but limited to 30 minutes of coding time. Current directory is empty - starting fresh.

**Intended Outcome**: A working browser-based FPS with player movement, combat, enemies, and authentic retro aesthetic - playable immediately after creation.

---

## Tech Stack Decision: Custom Raycasting Engine

**Recommendation**: Use vanilla JavaScript with HTML5 Canvas raycasting (Doom-style), NOT Three.js.

**Rationale**:
- **Setup time**: 2-3 minutes (no dependencies, just Canvas API)
- **Core code**: 500-800 lines vs 1200-1800 for Three.js
- **Pixelation**: Automatic/natural (no extra shader code needed)
- **AI/Weapons**: 450-650 lines vs 900-1500 lines easier to implement
- **30-minute viability**: Clear path to playable prototype

**Research Evidence**:
- 320x200 resolution naturally creates chunky pixels
- CPU-bound rendering handles simple scenes at 60+ FPS
- No build tools or npm required
- Code is more readable and easier to maintain in single file

---

## Project Structure

**Flat, Simple Layout (<10 files total)**

```
quake-web/
├── index.html           # Main HTML file (entry point)
├── game.js              # Core game loop, state management
├── player.js            # Player movement, physics, input
├── map.js               # Map data and collision detection
├── raycaster.js         # Raycasting rendering engine
├── entities.js          # Enemies and weapon sprites
├── hud.js               # HUD rendering (health, ammo)
└── utils.js             # Math helpers, color utilities
```

**All in one file initially** (index.html contains all JS), then split if needed.

---

## Core Systems (Priority Order)

### 1. Raycasting Renderer (Priority 1)
- **File**: `raycaster.js`
- **Resolution**: 320x200 for authentic retro feel
- **Implementation**:
  - Cast vertical rays for each screen column
  - Find nearest wall intersection
  - Draw wall with solid colors (gray/brown palette)
  - No textures for MVP (avoid 30 min deadline)
  - Basic floor/ceiling (gray/black)
- **Why first**: This is the foundation - without it, nothing else renders
- **Estimated time**: 30-40 minutes
- **Key mechanics**:
  - Vertical strip rendering
  - Distance-based scaling (FOV 90°, tan(90°/2) ≈ 1)
  - Simple wall clipping

### 2. Player Movement (Priority 2)
- **File**: `player.js`
- **Movement constants** (Quake-inspired):
  - `sv_accelerate: 10` (reach max speed in ~0.1s)
  - `sv_friction: 4` (tuned grip/drag)
  - `sv_maxspeed: 320` (units/second)
  - `sv_airaccelerate: 0.7`
- **Input handling**:
  - WASD for movement
  - Mouse for look (no smoothing/filtering)
  - Click for sprint (optional)
- **Movement math**:
  - Accelerate velocity towards desired direction
  - Apply friction to slow down
  - Clamp to max speed
  - Simple AABB collision with map bounds
- **Why second**: Players can't move without visible walls
- **Estimated time**: 20-30 minutes
- **Key mechanics**:
  - Vector-based movement
  - Acceleration/friction physics
  - Input smoothing (optional)

### 3. Weapon System (Priority 3)
- **File**: `entities.js`
- **Implementation**:
  - Simple rectangle sprite at bottom center
  - Raycast-based hit detection from screen center
  - Single hitscan gun (blaster equivalent)
  - Muzzle flash (yellow square flash)
  - View kick (small camera shake when firing)
- **Hit confirmation**:
  - Check ray intersection with enemy hitboxes
  - Spawn blood particle on hit
  - Damage enemy health
  - Simple particle system (5 overlapping squares)
- **Why third**: Combat needs rendering before enemies
- **Estimated time**: 25-35 minutes
- **Key mechanics**:
  - Raycast from player through screen center
  - Screen space to world space conversion
  - Enemy hitbox array
  - Particle array for blood effects

### 4. Enemy AI (Priority 4)
- **File**: `entities.js`
- **Enemy type**: Simple walker (Ogre-like - slow, tanky)
- **States**:
  - `PATROL`: Move between waypoints (2-3 predefined points)
  - `CHASE`: Move toward player when visible
  - `ATTACK`: Stop and fire raycast (simple hit check every 1s)
- **Pathfinding**: Simple waypoint system (no A* needed for 1 enemy)
- **Line of sight**: 120° FOV check using raycast
- **Difficulty**: Fire rate ~1s, damage 20-30 points
- **Why fourth**: Don't need complex AI before having weapons
- **Estimated time**: 25-30 minutes
- **Key mechanics**:
  - Distance to player check
  - Simple FOV angle math
  - Stationary fire behavior (no bullet travel time)
  - Health system (3 hits to kill)

### 5. Level (Priority 5)
- **File**: `map.js`
- **Implementation**: Simple grid-based map (1 = wall, 0 = floor)
- **Handcrafted arena**: Square room with:
  - Central pillar (serves as enemy spawn point)
  - Perimeter walls
  - Room size: 32 units wide × 32 units tall (quake unit scale)
  - Player spawn: (16, 16)
  - Enemy spawn: (16, 10) — high on pillar
- **Map format**: 2D array (32x32 or simpler 16x16)
- **Why fifth**: Fixed map needed before rendering
- **Estimated time**: 10-15 minutes
- **Key mechanics**:
  - Static wall collisions
  - Map boundary checks
  - Player spawn point

### 6. HUD (Priority 6)
- **File**: `hud.js`
- **Elements**:
  - Health bar (top left, chunky 3D-ish border)
  - Ammo counter (top center)
  - Crosshair (center screen, white dot)
- **Style**:
  - Windows 95-style flat gray borders
  - Gray-bevel borders (inset/outset)
  - Pixel font (Courier New, 8px)
  - Colors: #000000 text, #808080 borders
- **Why sixth**: Feedback needs to be visible but not critical for MVP
- **Estimated time**: 15-20 minutes
- **Key mechanics**:
  - Canvas overlay rendering
  - Simple text rendering
  - Health/Ammo state updates

---

## Retro Aesthetic Checklist

### 1. Pixelation Shader
- **Method**: Canvas API with `imageSmoothingEnabled = false`
- **Resolution**: 320x200 scaled up via CSS to full screen
- **Implementation**:
  - Set canvas width=320, height=200
  - Render game at low resolution
  - CSS: `width: 100%; height: 100%; image-rendering: pixelated;`
- **Result**: Authentic chunky pixels automatically

### 2. Limited Color Palette
- **16-color VGA palette**:
  ```javascript
  ['#000000', '#0000AA', '#00AA00', '#00AAAA',
   '#AA0000', '#AA00AA', '#AA5500', '#AAAAAA',
   '#555555', '#5555FF', '#55FF55', '#55FFFF',
   '#FF5555', '#FF55FF', '#FFFF55', '#FFFFFF']
  ```
- **Use**:
  - Walls: #888888 (gray), #8B7355 (brown)
  - Floor: #444444 (dark gray)
  - Ceiling: #000000 (black)
  - Enemy: #880000 (dark red)
  - Blood: #FF0000 (bright red)
  - HUD: #C0C0C0 (light gray), #000000 (text)
- **Implementation**: Simplify colors directly (no quantization needed for MVP)

### 3. Screen Shake
- **Classes**: `ScreenShake` in `utils.js`
- **Triggers**:
  - Weapon fire (intensity 5, duration 50ms)
  - Enemy hit (intensity 3, duration 30ms)
  - Player hit (intensity 8, duration 150ms)
- **Implementation**: CSS transform `translate(x, y)` with random offset
- **Code snippet**:
  ```javascript
  shake.trigger(5, 50);
  setTimeout(() => shake.apply(), 50);
  ```

### 4. Chunky UI
- **Font**: Courier New (monospace), 8-10px size
- **Borders**: Simple 2px bevels
  ```javascript
  ctx.strokeStyle = '#C0C0C0';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h); // white/light
  ctx.strokeStyle = '#808080';
  ctx.strokeRect(x+1, y+1, w-2, h-2); // dark
  ```
- **Colors**: Win95-style grays (#C0C0C0, #808080, #000080)
- **Style**: Sharp edges, no anti-aliasing

### 5. Additional Polish
- **CRT scanlines**: Draw horizontal lines every 2px with low opacity
  ```javascript
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let y=0; y<canvas.height; y+=2) {
    ctx.fillRect(0, y, canvas.width, 1);
  }
  ```
- **Loading screen**: Fake DOS-style progress bar (3 seconds)
  - Black background (#0000AA)
  - Yellow text "LOADING..."
  - Green progress bar

---

## MVP Milestone

**"Playable in 30 minutes" means**:

✅ **Minimum Viable Features**:
- Player can move around in a room (WASD + mouse look)
- Player can see walls, floor, ceiling (raycasting working)
- Player can shoot at stationary enemy (hitscan gun)
- Enemy takes damage and displays blood particles (hit feedback)
- Enemy fires back at player (simple AI)
- Player can die and respawn
- HUD shows health, ammo, crosshair

❌ **Out of Scope for MVP**:
- No textures (solid colors only)
- No complex AI (simple patrol/chase only)
- No sprint
- No levels other than one handcrafted arena
- No audio
- No weapon switching
- No jumping mechanics
- No enemy infighting

**Playthrough Example**:
1. Load index.html
2. See retro loading screen (3s delay)
3. Spawn in arena, see gray walls, brown floor, black ceiling
4. Press WASD to move, mouse to look
5. Aim at red enemy on pillar
6. Click to fire - see muzzle flash and screen shake
7. Hit enemy spawns blood particles
8. Enemy shoots back after 1s delay
9. After 3 hits, enemy dies with death message
10. Progress to next arena? (Not implemented in MVP)

---

## Risk List

### High Risk (Could Block Progress)

**1. CPU Performance Issues**
- **Risk**: Raycaster too slow on high-DPI displays
- **Mitigation**: Force canvas to 320x200, never use high-DPI scaling
- **Backup**: Downscale resolution to 256x200 if needed

**2. Mouse Input Timing**
- **Risk**: Mouse look feels laggy or jittery
- **Mitigation**: Use raw `mousemove` event, no smoothing, 90° FOV fixed
- **Backup**: Add small input smoothing if jitter is severe

**3. Map Complexity**
- **Risk**: Handcrafted map too complex for collision detection
- **Mitigation**: Keep map to 16x16 grid or less
- **Backup**: Simplify to single room with one pillar

**4. Enemy AI Logic**
- **Risk**: Enemy gets stuck or runs into walls
- **Mitigation**: Use waypoint system (enemy moves to waypoint, then to player)
- **Backup**: Simplify to fully static enemy, no chase behavior

**5. Code Organization**
- **Risk**: 600+ lines in single file becomes unmaintainable
- **Mitigation**: Keep functions under 50 lines, add comments at top
- **Backup**: Split into 2-3 files if code exceeds 800 lines

### Medium Risk (Could Slow Development)

**6. Screen Shake Coordinate System**
- **Risk**: Screen shake happens in wrong direction or magnitude
- **Mitigation**: Test with specific values, use CSS transforms instead of canvas offset
- **Backup**: Skip screen shake if causing bugs

**7. HUD Canvas Overlay**
- **Risk**: HUD draws on top of game or flickers
- **Mitigation**: Use separate canvas overlay (not same canvas as raycaster)
- **Backup**: Draw HUD before game rendering loop

**8. Pixel Scaling on Different Browsers**
- **Risk**: CSS image-rendering works differently on Chrome vs Firefox
- **Mitigation**: Test on both browsers early, use fallback values
- **Backup**: Allow user to manually scale canvas via CSS

**9. Enemy Hitbox Detection**
- **Risk**: Raycast misses enemy or feels unfair
- **Mitigation**: Make hitboxes slightly larger than visual, increase enemy hit chance
- **Backup**: Simplify to hitbox at enemy center, ignore precise positioning

**10. Map Boundary Cases**
- **Risk**: Player gets stuck in walls or sees through gaps
- **Mitigation**: Test movement at all angles, add padding to walls
- **Backup**: Reduce map complexity, use single room

### Low Risk (Likely to Work First Try)

**11. Basic Input Handling**
- **Risk**: Keys not registering or repeat rates wrong
- **Mitigation**: Use `keydown`/`keyup` state tracking, not repeat events
- **Backup**: Add input delay if keys feel unresponsive

**12. Color Rendering**
- **Risk**: Colors not matching Quake palette
- **Mitigation**: Manually define exact RGB values from research
- **Backup**: Use predefined color constants

**13. Game Loop Timing**
- **Risk**: Game runs too fast or slow on different refresh rates
- **Mitigation**: Use `performance.now()` delta time, cap at 60 FPS
- **Backup**: Fixed timestep if delta time issues arise

---

## Critical Files

### Files to Create/Modify:
1. **index.html** - HTML skeleton, CSS styles, main script
2. **game.js** - Main game loop, state management
3. **player.js** - Player class, movement physics
4. **map.js** - Map data structure, collision detection
5. **raycaster.js** - Raycasting rendering engine
6. **entities.js** - Enemy sprites, weapon, particles
7. **hud.js** - HUD rendering (health, ammo, crosshair)
8. **utils.js** - Math helpers, color utilities, screen shake

### Key Existing Code Patterns to Reuse:
- Screen shake: CSS transform with random offsets
- Input: `keydown`/`keyup` state tracking
- Loop: `requestAnimationFrame` with delta time
- Colors: VGA palette array for consistent look
- Collision: Simple AABB (axis-aligned bounding box) checks

---

## Implementation Approach

### Phase 1: Foundation (Minutes 0-10)
**Goal**: Get a wall room visible

1. Create HTML skeleton
2. Set up Canvas (320x200, hidden)
3. Create Map (16x16 grid, one room)
4. Implement basic raycaster (solid color walls)
5. Test: See walls appear

**Success criteria**: Room renders with gray walls and floor

### Phase 2: Player Movement (Minutes 10-25)
**Goal**: Player can walk around

1. Add player class (position, velocity)
2. Implement WASD input
3. Add camera rotation (mouse)
4. Apply acceleration/friction
5. Add collision with walls
6. Test: Can move around freely

**Success criteria**: Movement feels snappy, physics follows Quake constants

### Phase 3: Weapon & Enemies (Minutes 25-55)
**Goal**: Combat works

1. Add weapon sprite (center screen)
2. Implement hitcast firing (raycast from screen center)
3. Add muzzle flash effect
4. Create enemy class (health, position, FOV)
5. Simple patrol/chase AI
6. Blood particle system
7. Test: Can shoot and damage enemy

**Success criteria**: Hits confirm, enemies take damage, feedback feels good

### Phase 4: HUD & Polish (Minutes 55-70)
**Goal**: UI and feel

1. Add health bar (HUD)
2. Add ammo counter
3. Add crosshair
4. Implement screen shake
5. Add CRT scanlines overlay
6. Add retro loading screen
7. Test: All UI present, retro aesthetic achieved

**Success criteria**: HUD visible, screen shake works, scanlines visible

### Phase 5: Testing & Tweak (Minutes 70-90)
**Goal**: Gameplay feels right

1. Test movement balance (speed, acceleration)
2. Test enemy difficulty (damage, fire rate)
3. Test hit detection (accuracy)
4. Test collision (no getting stuck)
5. Adjust constants (acceleration, friction)
6. Final test: Play through full level

**Success criteria**: Gameplay feels snappy like Quake, issues resolved

---

## Verification

### How to Test End-to-End:

1. **Basic rendering test**:
   - Open `index.html` in Chrome/Edge/Firefox
   - Verify 320x200 rendering scaled to full screen
   - Check pixelated look (no smoothing)

2. **Movement test**:
   - Press WASD - verify smooth acceleration
   - Check max speed ~320 units/sec
   - Test friction - slide on ice, stop on solid ground
   - Check no wall clipping

3. **Combat test**:
   - Aim at enemy - verify FOV check works
   - Fire weapon - see muzzle flash and screen shake
   - Hit enemy - blood particles appear
   - Enemy dies after 3 hits
   - Check weapon has slight recoil (small camera shake)

4. **HUD test**:
   - Health bar visible at top left
   - Ammo counter at top center
   - Crosshair in center
   - No flickering or overlapping

5. **Retro aesthetic test**:
   - 16-color palette (no gradients)
   - CRT scanlines visible as dark horizontal lines
   - Screen shake is sudden/jerky, not smooth
   - HUD has gray bevel borders
   - Loading screen appears at startup (3 seconds)

### Expected Performance:
- Target: 60 FPS on modern hardware
- Min: 30 FPS on older laptops
- No stuttering, no dropped frames

### Success Metrics:
- Code file count: 7-8 files (all expected)
- Total lines: 600-800 lines (manageable)
- Playable: Yes (can move, shoot, kill enemy)
- Feel: Quake-like (fast, snappy, satisfying)

---

## Developer Notes

### Constants to Tune (Research Values):

```javascript
// Movement
const MOV_ACCEL = 10;      // sv_accelerate (Quake default)
const MOV_FRICTION = 4;    // sv_friction
const MOV_MAX = 320;       // sv_maxspeed
const MOV_AIRACCEL = 0.7;  // sv_airaccelerate

// Combat
const WEAPON_FIRE_RATE = 150; // ms between shots
const ENEMY_DAMAGE = 25;
const ENEMY_FIRE_RATE = 1000; // ms
const ENEMY_HEALTH = 75; // 3 hits to kill

// Rendering
const VIEW_WIDTH = 320;
const VIEW_HEIGHT = 200;
const FOV = 90; // degrees
```

### Priority for MVP:
1. **Fast movement** (WASD + acceleration) - feel good first
2. **Satisfying shooting** (screen shake + particles) - combat need feedback
3. **Simple enemy** (static or simple patrol) - less AI complexity
4. **Chunky UI** - doesn't affect gameplay, just aesthetics

### What NOT to Include:
- No jumping (Quake movement is complex enough)
- No sprinting (keep controls simple)
- No jumping mechanics
- No enemy infighting (not tested in MVP)
- No weapon switching (single gun for MVP)
- No sound (audio requires browser permissions)

---

## Exit Criteria

Game is complete when:
1. Raycasting renders visible room
2. Player can move with Quake-like physics (acceleration, friction)
3. Player can shoot enemy with hitscan
4. Enemy takes damage and has health system
5. Hit confirmation with blood particles
6. Enemy fires back at player
7. Player can die and respawn
8. HUD shows health, ammo, crosshair
9. Screen shake on fire and hits
10. CRT scanlines overlay
11. Retro 16-color palette used
12. Loading screen appears at startup
13. Game runs at 60 FPS
14. All code fits in 7 files under 800 lines total

**This is a prototype** - not production quality, but playable and fun. Can be expanded later with textures, enemy infighting, multiple levels, etc.
