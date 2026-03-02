// Main game loop and state management
let canvas = null;
let ctx = null;

// Initialize canvas context
function initCanvas() {
    canvas = document.getElementById('gameCanvas');
    if (!canvas) {
        console.error('Canvas element not found!');
        return false;
    }

    try {
        ctx = canvas.getContext('2d');
        if (!ctx) {
            console.error('Failed to get canvas context!');
            return false;
        }

        // Set canvas size
        canvas.width = VIEW_WIDTH;
        canvas.height = VIEW_HEIGHT;

        console.log('✓ Canvas initialized:', VIEW_WIDTH + 'x' + VIEW_HEIGHT);
        return true;
    } catch (error) {
        console.error('Error initializing canvas:', error);
        return false;
    }
}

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
    try {
        console.log('=== Game Initialization ===');

        // Initialize canvas first
        if (!initCanvas()) {
            throw new Error('Failed to initialize canvas');
        }

        // Create screen shake
        window.shake = new ScreenShake();
        console.log('✓ ScreenShake created');

        // Create player
        window.player = new Player(PLAYER_SPAWN.x, PLAYER_SPAWN.y);
        console.log('✓ Player created at:', PLAYER_SPAWN.x, PLAYER_SPAWN.y);

        // Create enemy
        const enemy = new Enemy(ENEMY_SPAWN.x, ENEMY_SPAWN.y);
        window.enemies.push(enemy);
        console.log('✓ Enemy created');

        // Set wall map for raycaster
        window.WALL_MAP = MAP_DATA;
        console.log('✓ Wall map set');

        // Setup input
        setupInput();
        console.log('✓ Input handlers set up');

        // Start loading screen
        startLoading();
        console.log('✓ Loading screen started');

        // Start game loop
        requestAnimationFrame(gameLoop);
        console.log('✓ Game loop started');
        console.log('=== Initialization Complete ===');
    } catch (error) {
        console.error('❌ Error during initialization:', error);
        alert('Error initializing game: ' + error.message);
    }
}

// Loading screen animation
function startLoading() {
    console.log('Loading screen: Starting interval');

    const loadingInterval = setInterval(() => {
        gameState.loadingProgress += 2;

        if (gameState.loadingProgress >= 100) {
            clearInterval(loadingInterval);
            console.log('Loading complete: Progress = 100');
            gameState.loading = false;
            gameState.isRunning = true;
            console.log('Game state: isRunning = true');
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
        // Ensure only one enemy exists
        window.enemies = [newEnemy];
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
    try {
        if (!ctx) {
            console.log('Canvas not initialized yet, waiting...');
            requestAnimationFrame(gameLoop);
            return;
        }

        const dt = (timestamp - window.lastTime) / 1000;
        window.lastTime = timestamp;

        if (dt < 0.1) { // Prevent huge dt on tab switch
            update(dt);
        }
        render();

        requestAnimationFrame(gameLoop);
    } catch (error) {
        console.error('Error in game loop:', error);
    }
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
        enemy.update(dt, window.player.x, window.player.y);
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
    // Handle loading screen first (before any rendering operations)
    if (gameState.loading) {
        drawLoadingFrame(ctx, gameState.loadingProgress);
        return; // Don't draw game when loading
    }

    // Check if game is ready
    if (!ctx || !window.player) {
        return;
    }

    try {
        // Apply screen shake
        const shakeOffset = window.shake.apply();

        // Clear context
        ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

        // Save context for shake
        ctx.save();
        ctx.translate(shakeOffset.x, shakeOffset.y);

        // Draw game
        renderFrame(ctx, window.player.x, window.player.y, window.player.angle, MAP_WIDTH, MAP_HEIGHT, window.enemies);

        // Draw particles
        drawParticles(ctx);

        // Draw weapon
        Weapon.draw(ctx, window.player.alive);

        // Restore context
        ctx.restore();

        // Draw HUD (on top, no shake)
        drawHUD(ctx, window.player, ammo, 0);
    } catch (error) {
        console.error('Error during render:', error);
    }
}

// Start the game
init();