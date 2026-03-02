// Main game loop and state management
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

// Game state
let gameState = {
    isRunning: false,
    isPaused: false,
    loading: true,
    loadingProgress: 0
};

// Initialize global references
window.shake = null;
window.enemies = [];
window.player = null;
window.ammo = 30;
window.weapon = null;
window.lastTime = 0;

// Initialize game
function init() {
    // Create screen shake
    window.shake = new ScreenShake();

    // Create player
    window.player = new Player(PLAYER_SPAWN.x, PLAYER_SPAWN.y);

    // Create enemy
    const enemy = new Enemy(ENEMY_SPAWN.x, ENEMY_SPAWN.y);
    window.enemies.push(enemy);

    // Set wall map for raycaster
    window.WALL_MAP = MAP_DATA;

    // Setup input
    setupInput();

    // Start loading screen
    startLoading();

    // Start game loop
    requestAnimationFrame(gameLoop);
}

// Loading screen animation
function startLoading() {
    const loadingInterval = setInterval(() => {
        gameState.loadingProgress += 2;

        if (gameState.loadingProgress >= 100) {
            clearInterval(loadingInterval);
            gameState.loading = false;
            gameState.isRunning = true;
        }
    }, 30); // 3 seconds total

    // Draw initial loading frame
    drawLoadingFrame(gameState.loadingProgress);
}

function drawLoadingFrame(progress) {
    drawLoadingScreen(ctx, progress);
}

// Game over handler
function handlePlayerDeath() {
    gameState.isRunning = false;
}

// Enemy death handler
function onEnemyDeath(x, y) {
    // Respawn ammo
    window.ammo += 30;

    // Enemy respawn after 5 seconds
    setTimeout(() => {
        const newEnemy = new Enemy(ENEMY_SPAWN.x, ENEMY_SPAWN.y);
        window.enemies.push(newEnemy);
    }, 5000);
}

// Muzzle flash effect
function drawMuzzleFlash() {
    ctx.fillStyle = '#FFFF00';
    ctx.fillRect(VIEW_WIDTH / 2 - 10, VIEW_HEIGHT * 0.65, 20, 20);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(VIEW_WIDTH / 2 - 5, VIEW_HEIGHT * 0.65, 10, 10);
}

// Handle enemy hitting player
function handleEnemyHit(damage) {
    window.player.takeDamage(damage);
    window.shake.trigger(8, 150);

    if (!window.player.alive) {
        handlePlayerDeath();
    }
}

// Set up global handlers
window.handleEnemyHit = handleEnemyHit;
window.onEnemyDeath = onEnemyDeath;
window.drawMuzzleFlash = drawMuzzleFlash;
window.spawnBlood = spawnBlood;

// Main game loop
function gameLoop(timestamp) {
    const dt = (timestamp - window.lastTime) / 1000;
    window.lastTime = timestamp;

    if (dt < 0.1) { // Prevent huge dt on tab switch
        update(dt);
    }
    render();

    requestAnimationFrame(gameLoop);
}

// Update game state
function update(dt) {
    if (!gameState.isRunning) return;

    // Update screen shake
    window.shake.update();

    // Update player
    window.player.update(dt, Input, MAP_WIDTH, MAP_HEIGHT);

    // Update enemies
    window.enemies.forEach(enemy => {
        enemy.update(dt, window.player.x, window.player.y, window.player.angle);
    });

    // Update particles
    updateParticles(dt);

    // Update weapon
    Weapon.update(dt);

    // Check for respawn
    if (!window.player.alive && keys['KeyR']) {
        window.player.resurrect();
        window.ammo = 30;
    }

    // Reload weapon
    if (keys['KeyR']) {
        if (ammo < 30) {
            ammo = 30;
        }
        Input.fire = false;
    }

    // Fire weapon
    if (Input.fire && ammo > 0) {
        const hit = Weapon.fire(window.player.angle);
        if (hit) {
            ammo--;
        }
        Input.fire = false;
    }
}

// Render game frame
function render() {
    // Apply screen shake
    const shakeOffset = window.shake.apply();

    // Clear context
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // Save context for shake
    ctx.save();
    ctx.translate(shakeOffset.x, shakeOffset.y);

    // Draw game
    renderFrame(ctx, window.player.x, window.player.y, window.player.angle, MAP_WIDTH, MAP_HEIGHT);

    // Draw particles
    drawParticles(ctx);

    // Draw weapon
    Weapon.draw(ctx, window.player.alive);

    // Restore context
    ctx.restore();

    // Draw HUD (on top, no shake)
    drawHUD(ctx, window.player, ammo, 0);

    // Handle loading screen
    if (gameState.loading) {
        drawLoadingFrame(gameState.loadingProgress);
    }
}

// Start the game
init();