// Raycasting rendering engine
const VIEW_WIDTH = 320;
const VIEW_HEIGHT = 200;
const FOV = Math.PI / 2; // 90 degrees
const HALF_FOV = FOV / 2;
const NUM_RAYS = VIEW_WIDTH;

// Wall colors from palette
const WALL_COLOR = { r: 136, g: 136, b: 136 }; // #888888
const FLOOR_COLOR = { r: 68, g: 68, b: 68 };   // #444444
const CEILING_COLOR = { r: 0, g: 0, b: 0 };    // #000000

// Wall textures (solid colors for MVP)
const WALL_TYPES = {
    NORMAL: 0,
    TEXTURED: 1
};

// Render a vertical strip
function renderStrip(ctx, rayX, angle, playerX, playerY, mapWidth, mapHeight) {
    // Calculate ray direction
    const rayDirX = Math.cos(angle);
    const rayDirY = Math.sin(angle);

    // Map position and delta distance
    let mapX = Math.floor(playerX);
    let mapY = Math.floor(playerY);

    const deltaDistX = Math.abs(1 / rayDirX);
    const deltaDistY = Math.abs(1 / rayDirY);

    let stepX, stepY;
    let sideDistX, sideDistY;

    // Calculate step and initial sideDist
    if (rayDirX < 0) {
        stepX = -1;
        sideDistX = (playerX - mapX) * deltaDistX;
    } else {
        stepX = 1;
        sideDistX = (mapX + 1.0 - playerX) * deltaDistX;
    }

    if (rayDirY < 0) {
        stepY = -1;
        sideDistY = (playerY - mapY) * deltaDistY;
    } else {
        stepY = 1;
        sideDistY = (mapY + 1.0 - playerY) * deltaDistY;
    }

    // DDA algorithm
    let hit = 0;
    let side;
    let wallDist;

    while (hit === 0) {
        if (sideDistX < sideDistY) {
            sideDistX += deltaDistX;
            mapX += stepX;
            side = 0;
        } else {
            sideDistY += deltaDistY;
            mapY += stepY;
            side = 1;
        }

        // Check bounds
        if (mapX < 0 || mapX >= mapWidth || mapY < 0 || mapY >= mapHeight) {
            hit = 1;
            wallDist = 1000;
            break;
        }

        if (window.WALL_MAP && window.WALL_MAP[mapY] && window.WALL_MAP[mapY][mapX] === 1) {
            hit = 1;
        }
    }

    // Calculate perpendicular distance (correct for fisheye)
    if (side === 0) {
        wallDist = (sideDistX - deltaDistX);
    } else {
        wallDist = (sideDistY - deltaDistY);
    }

    // Calculate wall height
    const wallHeight = Math.floor(VIEW_HEIGHT / wallDist);

    // Calculate position to draw (centered)
    const drawStart = Math.floor(-wallHeight / 2 + VIEW_HEIGHT / 2);
    const drawEnd = Math.floor(wallHeight / 2 + VIEW_HEIGHT / 2);

    // Determine wall color
    let color;
    if (side === 1) {
        // Slightly darker on east/west walls
        color = { r: 110, g: 110, b: 110 };
    } else {
        color = WALL_COLOR;
    }

    // Draw wall strip
    ctx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
    ctx.fillRect(rayX, drawStart, 1, wallHeight);

    return {
        distance: wallDist,
        side: side
    };
}

// Render sprites (enemies)
function renderSprites(ctx, playerX, playerY, playerAngle, enemies) {
    const enemySprites = [];

    // Collect all visible enemies
    for (const enemy of enemies) {
        const spriteInfo = enemy.getSpritePos(playerX, playerY, playerAngle);
        if (spriteInfo.visible) {
            enemySprites.push({
                enemy: enemy,
                dist: spriteInfo.dist,
                angle: spriteInfo.angle
            });
        }
    }

    // Sort by distance (farther first)
    enemySprites.sort((a, b) => b.dist - a.dist);

    // Draw sprites
    for (const sprite of enemySprites) {
        const dx = sprite.enemy.x - playerX;
        const dy = sprite.enemy.y - playerY;
        const dist = sprite.dist;

        // Calculate billboard angle (make sprite face player)
        let angle = Math.atan2(dy, dx);
        let angleDiff = angle - playerAngle;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;

        // Calculate sprite size (closer = bigger)
        const spriteSize = (sprite.enemy.spriteSize * VIEW_HEIGHT) / dist;
        const spriteHeight = Math.min(spriteSize, VIEW_HEIGHT * 0.8);
        const spriteWidth = spriteHeight;

        // Calculate sprite position
        const spriteX = VIEW_WIDTH / 2 + (sprite.angle / FOV) * VIEW_WIDTH;
        const spriteY = VIEW_HEIGHT / 2;

        const drawStartY = spriteY - spriteHeight / 2;
        const drawEndY = spriteY + spriteHeight / 2;
        const drawStartX = spriteX - spriteWidth / 2;
        const drawEndX = spriteX + spriteWidth / 2;

        // Draw red blob sprite
        ctx.fillStyle = '#FF0000'; // Red enemy
        ctx.fillRect(drawStartX, drawStartY, spriteWidth, spriteHeight);

        // Add lighter center for 3D effect
        ctx.fillStyle = '#FF4444';
        ctx.fillRect(drawStartX + spriteWidth * 0.2, drawStartY + spriteHeight * 0.2, spriteWidth * 0.6, spriteHeight * 0.6);
    }
}

// Render entire frame
function renderFrame(ctx, playerX, playerY, playerAngle, mapWidth, mapHeight, enemies = []) {
    // Clear screen with ceiling color
    ctx.fillStyle = `rgb(${CEILING_COLOR.r}, ${CEILING_COLOR.g}, ${CEILING_COLOR.b})`;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT / 2);

    // Clear floor
    ctx.fillStyle = `rgb(${FLOOR_COLOR.r}, ${FLOOR_COLOR.g}, ${FLOOR_COLOR.b})`;
    ctx.fillRect(0, VIEW_HEIGHT / 2, VIEW_WIDTH, VIEW_HEIGHT / 2);

    // Cast rays
    for (let x = 0; x < VIEW_WIDTH; x++) {
        const rayAngle = playerAngle - HALF_FOV + (x / VIEW_WIDTH) * FOV;
        renderStrip(ctx, x, rayAngle, playerX, playerY, mapWidth, mapHeight);
    }

    // Render sprites (enemies)
    renderSprites(ctx, playerX, playerY, playerAngle, enemies);
}

// Initialize global wall map reference
window.WALL_MAP = null;

// Set wall map for collision/raycasting
function setWallMap(mapData) {
    window.WALL_MAP = mapData;
}