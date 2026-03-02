// Player movement and physics
const MOV_ACCEL = 10;       // sv_accelerate
const MOV_FRICTION = 4;     // sv_friction
const MOV_MAX = 320;        // sv_maxspeed
const MOV_AIRACCEL = 0.7;   // sv_airaccelerate
const MOV_GRAVITY = 0;      // No jumping in MVP

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.angle = 0; // Radians, 0 = east

        // Velocity
        this.vx = 0;
        this.vy = 0;

        // Health
        this.health = 100;
        this.alive = true;

        // Stats
        this.speed = MOV_MAX;
        this.radius = 10;
    }

    update(dt, input, mapWidth, mapHeight) {
        if (!this.alive) return;

        // Get forward and right vectors
        const forward = {
            x: Math.cos(this.angle),
            y: Math.sin(this.angle)
        };

        const right = {
            x: Math.cos(this.angle + Math.PI / 2),
            y: Math.sin(this.angle + Math.PI / 2)
        };

        // Calculate desired velocity based on input
        let moveSpeed = input.moveForward ? 1 : 0;
        moveSpeed -= input.moveBackward ? 1 : 0;
        moveSpeed *= this.speed;

        let strafeSpeed = input.moveRight ? 1 : 0;
        strafeSpeed -= input.moveLeft ? 1 : 0;
        strafeSpeed *= this.speed;

        // Apply movement
        if (input.moveForward || input.moveBackward) {
            this.vx += forward.x * moveSpeed * MOV_ACCEL * dt;
            this.vy += forward.y * moveSpeed * MOV_ACCEL * dt;
        }

        if (input.moveLeft || input.moveRight) {
            this.vx += right.x * strafeSpeed * MOV_ACCEL * dt;
            this.vy += right.y * strafeSpeed * MOV_ACCEL * dt;
        }

        // Apply friction
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > 0) {
            const friction = MOV_FRICTION * speed * dt;
            this.vx -= (this.vx / speed) * friction;
            this.vy -= (this.vy / speed) * friction;

            // Clamp to max speed
            const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            if (currentSpeed > this.speed) {
                const scale = this.speed / currentSpeed;
                this.vx *= scale;
                this.vy *= scale;
            }
        }

        // Apply gravity (none in MVP)
        this.vy += MOV_GRAVITY * dt;

        // Predict new position
        const newX = this.x + this.vx * dt;
        const newY = this.y + this.vy * dt;

        // Collision detection
        if (!this.checkCollision(newX, this.y, this.radius, mapWidth, mapHeight)) {
            this.x = newX;
        }

        if (!this.checkCollision(this.x, newY, this.radius, mapWidth, mapHeight)) {
            this.y = newY;
        }

        // Update angle from mouse input
        if (input.mouseLook) {
            const sensitivity = 0.002;
            this.angle += input.mouseLook * sensitivity;
        }

        // Keep angle in range 0-2PI
        if (this.angle < 0) this.angle += Math.PI * 2;
        if (this.angle >= Math.PI * 2) this.angle -= Math.PI * 2;
    }

    checkCollision(x, y, radius, mapWidth, mapHeight) {
        const margin = radius + 2;

        const minX = Math.floor((x - margin) / TILE_SIZE);
        const maxX = Math.floor((x + margin) / TILE_SIZE);
        const minY = Math.floor((y - margin) / TILE_SIZE);
        const maxY = Math.floor((y + margin) / TILE_SIZE);

        for (let ty = minY; ty <= maxY; ty++) {
            for (let tx = minX; tx <= maxX; tx++) {
                if (ty >= 0 && ty < mapHeight && tx >= 0 && tx < mapWidth) {
                    if (MAP_DATA[ty][tx] === 1) {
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

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.health = 0;
            this.alive = false;
        }
    }

    resurrect() {
        this.health = 100;
        this.alive = true;
        this.x = PLAYER_SPAWN.x;
        this.y = PLAYER_SPAWN.y;
        this.vx = 0;
        this.vy = 0;
        this.angle = 0;
    }
}

// Input state
const Input = {
    moveForward: false,
    moveBackward: false,
    moveLeft: false,
    moveRight: false,
    mouseLook: 0,
    fire: false
};

// Keyboard state
const keys = {};

// Setup input handlers
function setupInput() {
    document.addEventListener('keydown', (e) => {
        keys[e.code] = true;
        updateInputFromKeys();
    });

    document.addEventListener('keyup', (e) => {
        keys[e.code] = false;
        updateInputFromKeys();
    });

    // Mouse look
    document.addEventListener('mousemove', (e) => {
        if (document.pointerLockElement) {
            Input.mouseLook = e.movementX;
        }
    });

    // Prevent context menu
    document.addEventListener('contextmenu', (e) => e.preventDefault());

    // Request pointer lock on click
    document.addEventListener('click', () => {
        document.body.requestPointerLock();
    });
}

function updateInputFromKeys() {
    Input.moveForward = keys['KeyW'];
    Input.moveBackward = keys['KeyS'];
    Input.moveLeft = keys['KeyA'];
    Input.moveRight = keys['KeyD'];
}