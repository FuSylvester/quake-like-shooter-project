// Enemies, weapons, and particle system
const WEAPON_FIRE_RATE = 150; // ms between shots
const ENEMY_DAMAGE = 25;
const ENEMY_FIRE_RATE = 1000; // ms
const ENEMY_HEALTH = 75; // 3 hits to kill

class Enemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.health = ENEMY_HEALTH;
        this.maxHealth = ENEMY_HEALTH;
        this.lastFireTime = 0;
        this.state = 'PATROL';
        this.patrolIndex = 0;
        this.visible = false;

        // Patrol waypoints
        this.waypoints = [
            { x: x, y: y },
            { x: x - 100, y: y },
            { x: x, y: y - 100 },
            { x: x, y: y }
        ];
    }

    update(dt, playerX, playerY, playerAngle) {
        if (this.health <= 0) return;

        const distToPlayer = distance(this, { x: playerX, y: playerY });

        // Check if player is in FOV
        const angleToPlayer = Math.atan2(playerY - this.y, playerX - this.x);
        let angleDiff = angleToPlayer - this.angle;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;

        this.visible = Math.abs(angleDiff) < Math.PI / 3 && distToPlayer < 500;

        if (this.visible) {
            this.state = 'CHASE';
        } else {
            this.state = 'PATROL';
        }

        if (this.state === 'CHASE') {
            // Move toward player
            const targetAngle = Math.atan2(playerY - this.y, playerX - this.x);
            const angleDiff = targetAngle - this.angle;
            this.angle = angleDiff;

            const speed = 80; // Enemy speed
            const newX = this.x + Math.cos(targetAngle) * speed * dt;
            const newY = this.y + Math.sin(targetAngle) * speed * dt;

            if (!checkEnemyCollision(newX, newY)) {
                this.x = newX;
                this.y = newY;
            }

            // Fire at player
            const now = Date.now();
            if (now - this.lastFireTime > ENEMY_FIRE_RATE) {
                this.lastFireTime = now;
                this.fire(playerX, playerY);
            }
        } else if (this.state === 'PATROL') {
            // Move to next waypoint
            const target = this.waypoints[this.patrolIndex];
            const dist = distance(this, target);

            if (dist < 20) {
                this.patrolIndex = (this.patrolIndex + 1) % this.waypoints.length;
            } else {
                const angle = Math.atan2(target.y - this.y, target.x - this.x);
                this.angle = angle;

                const newX = this.x + Math.cos(angle) * 40 * dt;
                const newY = this.y + Math.sin(angle) * 40 * dt;

                if (!checkEnemyCollision(newX, newY)) {
                    this.x = newX;
                    this.y = newY;
                }
            }
        }
    }

    fire(playerX, playerY) {
        // Check if player is in line of sight
        const angle = Math.atan2(playerY - this.y, playerX - this.x);
        let angleDiff = angle - this.angle;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;

        if (Math.abs(angleDiff) < Math.PI / 2) {
            // Raycast to player
            const rayResult = raycastToTarget(this.x, this.y, angle, playerX, playerY);
            if (rayResult.hit) {
                // Hit player
                if (window.handleEnemyHit) {
                    window.handleEnemyHit(ENEMY_DAMAGE);
                }
            }
        }
    }

    takeDamage(amount, playerX, playerY) {
        if (this.health <= 0) return false;

        this.health -= amount;

        // Spawn blood particles
        if (window.spawnBlood) {
            window.spawnBlood(this.x, this.y);
        }

        // Check if enemy died
        if (this.health <= 0) {
            if (window.onEnemyDeath) {
                window.onEnemyDeath(this.x, this.y);
            }
            return true;
        }

        return false;
    }
}

// Enemy hitbox
class EnemyHitbox {
    constructor(x, y, radius) {
        this.x = x;
        this.y = y;
        this.radius = radius;
    }

    checkHit(x, y, angle) {
        const result = raycastToTarget(this.x, this.y, angle, x, y);
        return result.hit && result.distance < this.radius;
    }
}

// Check enemy collision with walls
function checkEnemyCollision(x, y) {
    const margin = 15;

    const minX = Math.floor((x - margin) / TILE_SIZE);
    const maxX = Math.floor((x + margin) / TILE_SIZE);
    const minY = Math.floor((y - margin) / TILE_SIZE);
    const maxY = Math.floor((y + margin) / TILE_SIZE);

    for (let ty = minY; ty <= maxY; ty++) {
        for (let tx = minX; tx <= maxX; tx++) {
            if (ty >= 0 && ty < MAP_HEIGHT && tx >= 0 && tx < MAP_WIDTH) {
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

// Raycast from source to target
function raycastToTarget(sx, sy, angle, tx, ty) {
    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.hypot(dx, dy);

    const dirX = Math.cos(angle);
    const dirY = Math.sin(angle);

    const steps = Math.ceil(dist / 10);
    const stepSize = dist / steps;

    for (let i = 0; i < steps; i++) {
        const checkX = sx + dirX * i * stepSize;
        const checkY = sy + dirY * i * stepSize;

        // Check if we hit a wall
        const tileX = Math.floor(checkX / TILE_SIZE);
        const tileY = Math.floor(checkY / TILE_SIZE);

        if (tileX < 0 || tileX >= MAP_WIDTH || tileY < 0 || tileY >= MAP_HEIGHT) {
            return { hit: false, distance: dist };
        }

        if (MAP_DATA[tileY][tileX] === 1) {
            return { hit: true, distance: i * stepSize };
        }
    }

    return { hit: true, distance: dist };
}

// Particle system
class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 150;
        this.vy = (Math.random() - 0.5) * 150;
        this.life = 1.0;
        this.size = randomRange(2, 5);
    }

    update(dt) {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vy += 100 * dt; // Gravity
        this.life -= dt * 2; // Fade out
    }

    draw(ctx) {
        ctx.fillStyle = `rgba(255, 0, 0, ${this.life})`;
        ctx.fillRect(
            this.x - this.size / 2,
            this.y - this.size / 2,
            this.size,
            this.size
        );
    }
}

let particles = [];

function spawnBlood(x, y) {
    for (let i = 0; i < 5; i++) {
        particles.push(new Particle(x, y));
    }
}

function updateParticles(dt) {
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => p.update(dt));
}

function drawParticles(ctx) {
    particles.forEach(p => p.draw(ctx));
}

// Weapon state
const Weapon = {
    lastFireTime: 0,
    fireReady: true,
    isFiring: false,

    fire(playerAngle) {
        if (!this.fireReady) return false;

        const now = Date.now();
        if (now - this.lastFireTime < WEAPON_FIRE_RATE) return false;

        this.lastFireTime = now;
        this.fireReady = false;

        // Check hits
        const screenCenter = { x: VIEW_WIDTH / 2, y: VIEW_HEIGHT / 2 };
        let hitEnemy = false;

        if (window.enemies) {
            for (const enemy of window.enemies) {
                const hitbox = new EnemyHitbox(enemy.x, enemy.y, 20);
                if (hitbox.checkHit(player.x, player.y, playerAngle)) {
                    hitEnemy = true;

                    const killed = enemy.takeDamage(25, player.x, player.y);
                    if (killed) {
                        // Remove dead enemy
                        window.enemies = window.enemies.filter(e => e !== enemy);
                    }
                    break;
                }
            }
        }

        // Screen shake
        if (window.shake) {
            const intensity = hitEnemy ? 5 : 3;
            window.shake.trigger(intensity, 50);
        }

        // Muzzle flash
        if (window.drawMuzzleFlash) {
            window.drawMuzzleFlash();
        }

        return hitEnemy;
    },

    update(dt) {
        const now = Date.now();
        if (now - this.lastFireTime > WEAPON_FIRE_RATE * 0.8) {
            this.fireReady = true;
        }
    },

    draw(ctx, isDead) {
        if (isDead) return;

        const screenCenterX = VIEW_WIDTH / 2;
        const screenCenterY = VIEW_HEIGHT * 0.7;

        // Draw weapon (simple rectangle)
        ctx.fillStyle = '#444';
        ctx.fillRect(screenCenterX - 40, screenCenterY - 20, 80, 20);
        ctx.fillStyle = '#333';
        ctx.fillRect(screenCenterX - 35, screenCenterY - 18, 70, 16);

        // Barrel
        ctx.fillStyle = '#555';
        ctx.fillRect(screenCenterX + 20, screenCenterY - 5, 20, 10);

        // Handle
        ctx.fillStyle = '#555';
        ctx.fillRect(screenCenterX - 15, screenCenterY + 5, 30, 15);
    }
};