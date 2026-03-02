// Map data and collision detection
// 1 = wall, 0 = floor/empty
const TILE_SIZE = 64;
const MAP_WIDTH = 16;
const MAP_HEIGHT = 16;

// Simple 16x16 grid based arena
const MAP_DATA = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,1,1,0,0,1,1,0,0,0,0,1],
    [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,0,1,1,0,0,1,1,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

// Map collision detection
function getTile(x, y) {
    const tileX = Math.floor(x / TILE_SIZE);
    const tileY = Math.floor(y / TILE_SIZE);

    if (tileX < 0 || tileX >= MAP_WIDTH || tileY < 0 || tileY >= MAP_HEIGHT) {
        return 1; // Boundary is a wall
    }

    return MAP_DATA[tileY][tileX];
}

// Check collision with a radius around a point
function checkCollision(x, y, radius) {
    const margin = radius + 2; // Small padding

    // Check surrounding tiles
    const minX = Math.floor((x - margin) / TILE_SIZE);
    const maxX = Math.floor((x + margin) / TILE_SIZE);
    const minY = Math.floor((y - margin) / TILE_SIZE);
    const maxY = Math.floor((y + margin) / TILE_SIZE);

    for (let ty = minY; ty <= maxY; ty++) {
        for (let tx = minX; tx <= maxX; tx++) {
            if (ty >= 0 && ty < MAP_HEIGHT && tx >= 0 && tx < MAP_WIDTH) {
                if (MAP_DATA[ty][tx] === 1) {
                    // Check if point is near this wall tile
                    const wallX = tx * TILE_SIZE + TILE_SIZE / 2;
                    const wallY = ty * TILE_SIZE + TILE_SIZE / 2;
                    const dist = Math.hypot(x - wallX, y - wallY);

                    if (dist < margin) {
                        return true;
                    }
                }
            }
        }
    }

    return false;
}

// Player spawn point
const PLAYER_SPAWN = { x: 128, y: 128 };

// Enemy spawn point (on the pillar)
const ENEMY_SPAWN = { x: 256, y: 128 };