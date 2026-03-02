# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the Game

The game is a single HTML file application:
- Open `index.html` in any modern browser (Chrome, Edge, Firefox)
- Click to lock mouse pointer
- WASD - move, Mouse - look, Left Click - fire, R - reload/respawn
- **Goal**: Kill the red blob enemy in the large arena

No build tools required - runs directly from file system.

## Architecture Overview

The game uses a custom 3D raycasting engine (Doom-style) with the following core systems:

### Rendering Pipeline
1. **Game Loop** (`game.js`) - Runs at 60 FPS using `requestAnimationFrame`
2. **Update Phase** - Applies physics, AI, and state changes
3. **Render Phase** - Raycasts vertical strips, draws walls/floor/ceiling, renders sprites
4. **HUD Overlay** - Renders on top with CRT scanlines effect

### Resolution & Pixelation
- Internal rendering: 320x200 canvas
- CSS scaling: `image-rendering: pixelated` for authentic chunky pixels
- No texture mapping in MVP (solid colors only)

## Global State Pattern

The game uses `window` object for cross-file communication - this is a MVP constraint, not a design choice.

Key global references set in `game.js`:
- `window.player` - Player instance
- `window.enemies` - Array of Enemy instances
- `window.shake` - ScreenShake instance
- `window.WALL_MAP` - Map data for raycasting
- `window.handleEnemyHit` - Callback for enemy attacks
- `window.onEnemyDeath` - Callback for enemy death
- `window.drawMuzzleFlash` - Callback for weapon effects
- `window.spawnBlood` - Function to spawn blood particles

When modifying enemy/player systems, all files need access to these globals through `window.`

### Event Handlers
Player death (`game.js:71-103`), enemy death (`game.js:75-85`), muzzle flash (`game.js:88-94`) are registered as global functions and called from `entities.js`.

## Input System

Player.js maintains a global `Input` object (`player.js:151-158`) tracking:
- `moveForward`, `moveBackward`, `moveLeft`, `moveRight` - bool flags
- `mouseLook` - delta mouse movement (raw, no smoothing)
- `fire` - weapon fire state

Input updates from keydown/keyup events (`player.js:164-189`). Mouse look uses Pointer Lock API for smooth 360° rotation.

## Movement Physics

Based on Quake movement constants (`player.js:2-5`):
- `MOV_ACCEL = 10` - Acceleration toward input direction
- `MOV_FRICTION = 4` - Friction coefficient
- `MOV_MAX = 320` - Maximum units/second
- Movement uses velocity accumulation with clamping to max speed

Collision is AABB-style checking against map tiles (map.js:40-67). Separate checks for X and Y axes allow sliding along walls.

## Raycasting Engine

`raycaster.js` implements DDA algorithm for vertical raycasting:
- Casts one ray per screen column (320 rays)
- Perpendicular distance calculation for correct wall sizing
- Distance-based wall coloring (lighter on north/south walls)
- Fixed 90° FOV, no texture mapping

**Sprite Rendering** (entities.js):
- Enemy sprites are rendered as red blobs with 3D shading
- Sprites are depth-sorted (farther first) for correct occlusion
- Billboarded to always face the player
- Scaled based on distance (closer = larger)
- Visible only when in front of player and within range (100-800 units)

The engine renders to a single 2D canvas context but produces pseudo-3D view.

## Enemy AI

**Current Implementation**: Simplified chase AI
- Enemy patrols only when far from player (outside 600 unit range)
- When within range, enemy chases player directly
- Enemy always faces player and fires every 1 second if aligned
- Line-of-sight check for shooting (raycast to player)
- Death handling: spawns blood particles, adds 30 ammo, respawns after 5 seconds
- **Only one enemy exists at a time** (array always contains exactly one enemy)

**Sprite Rendering**:
- Enemy rendered as red blob with lighter center for 3D effect
- Sprite size: 100 pixels (scaled by distance for 3D effect)
- Visible range: 100-800 units from player
- Depth-sorted with walls (far sprites drawn before walls)

Enemy hitbox checks ray intersection with 20-unit radius.

## Particle System

Blood particles (`entities.js:205-231`):
- 5 squares spawned per hit with random velocity
- Gravity affects Y velocity
- Fade out over 0.5 seconds
- Updated every frame, culled when life <= 0

## HUD & Aesthetics

HUD rendering (`hud.js`) runs after game rendering:
- Health bar (green/red based on health %)
- Ammo counter
- **"KILL THE RED BLOB" instruction** at top center
- White crosshair (4 lines)
- CRT scanlines (0.15 opacity horizontal lines)
- Win95-style gray borders

Screen shake (`utils.js`): CSS `translate()` applied to canvas context before rendering (game.js:227).

## Constants by File

### map.js
- `TILE_SIZE = 64` (quake units)
- `MAP_WIDTH/HEIGHT = 16` (grid size)
- MAP_DATA: 2D array representing a single large rectangular arena
- `PLAYER_SPAWN = { x: 128, y: 128 }`
- `ENEMY_SPAWN = { x: 384, y: 384 }`

### player.js
- Movement constants (ACCEL, FRICTION, MAX)
- Player radius: 10 units

### entities.js
- `WEAPON_FIRE_RATE = 150` ms
- `ENEMY_FIRE_RATE = 1000` ms
- `ENEMY_HEALTH = 100` (4 hits to kill)
- Enemy sprite size: 100 pixels
- Enemy chase range: 600 units
- Enemy collision margin: 15 units

### raycaster.js
- `VIEW_WIDTH/HEIGHT = 320/200`
- FOV = 90° (π/2 radians)
- Ray step size: 10 units

## Modifying Map Design

Edit MAP_DATA in map.js (16x16 grid):
```javascript
const MAP_DATA = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    // ... 14 more rows
];
```
- 1 = wall, 0 = empty space
- Adjust PLAYER_SPAWN/ENEMY_SPAWN coordinates to match new arena layout

## Known Limitations

- Single static arena (no level loading)
- Sprites now render for enemies (red blob) and walls use solid colors
- Enemy AI is simplified (chase only)
- No sound/audio
- Fixed 60 FPS target (delta time clamped at 0.1s)

## Commit Message Format

All git commits must follow the following format:

```
<type>: <subject>

<body>

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

### Types
- **feat**: New feature (enemy AI, weapons, HUD elements)
- **fix**: Bug fix (collision, raycasting, AI behavior)
- **refactor**: Code restructuring without behavior change
- **enhance**: Enhancement to existing feature (tune constants, improve visuals)
- **chore**: Maintenance tasks (git config, README updates, dependency changes)
- **docs**: Documentation (CLAUDE.md, inline comments)
- **perf**: Performance improvements (optimizations)
- **style**: Code style changes (formatting, spacing) - rarely needed

### Subject Line
- Use imperative mood: "Add enemy AI" not "Added enemy AI"
- Keep under 50 characters
- Start with capital letter
- No period at the end

### Body
- Wrap at 72 characters
- Use blank line between subject and body
- Explain what was changed and why
- For bug fixes, reference the issue number if applicable

### Examples

```
feat: Add enemy patrol behavior with waypoints

Enemy now patrols between two waypoints when not chasing player.
Waypoints defined in constructor and can be modified in entities.js.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

```
fix: Correct raycasting distance calculation

Fixed fisheye effect by using perpendicular distance instead of
raw ray distance. Walls now appear with consistent size when
viewing at different angles.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

```
tune: Adjust movement constants for better feel

Increased MOV_ACCEL to 12 for snappier acceleration.
Decreased MOV_FRICTION to 3 for slightly more slide.
Target: Reach max speed in ~0.08s instead of 0.1s.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

```
docs: Update CLAUDE.md with commit message guidelines

Added commit message format section with types, subject line
guidelines, and examples for different commit scenarios.

Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
```

## Important Notes

- Always add the `Co-Authored-By` line for AI-assisted commits
- Avoid merging multiple unrelated changes in one commit
- Use `--no-verify` only for convenience commits, not feature work
- PR descriptions should reference relevant commits
- Never skip hooks (--no-verify) on main branch
- When pushing to GitHub, use `git push -u origin master`