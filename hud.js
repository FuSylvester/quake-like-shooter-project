// HUD rendering
const HUD_WIDTH = 320;
const HUD_HEIGHT = 200;

function drawHUD(ctx, player, ammo, frameCount) {
    // Draw border around screen
    ctx.strokeStyle = '#808080';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, HUD_WIDTH, HUD_HEIGHT);

    // Top panel background
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, HUD_WIDTH, 40);

    // Health bar (left side)
    drawHealthBar(ctx, 10, 8, player.health);

    // Ammo counter (center)
    drawAmmoCounter(ctx, HUD_WIDTH / 2 - 30, 12, ammo);

    // Kill the red blob instruction
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('KILL THE RED BLOB', HUD_WIDTH / 2, 25);

    // Crosshair (center)
    drawCrosshair(ctx, HUD_WIDTH / 2, HUD_HEIGHT / 2);

    // Retro CRT scanlines (subtle overlay)
    drawScanlines(ctx);

    // Death message if player is dead
    if (!player.alive) {
        drawDeathMessage(ctx);
    }
}

function drawHealthBar(ctx, x, y, health) {
    const barWidth = 100;
    const barHeight = 16;

    // Background
    ctx.fillStyle = '#C0C0C0';
    ctx.fillRect(x, y, barWidth, barHeight);

    // Fill based on health
    const fillWidth = (health / 100) * barWidth;
    ctx.fillStyle = health > 30 ? '#00FF00' : '#FF0000';
    ctx.fillRect(x + 1, y + 1, fillWidth - 2, barHeight - 2);

    // Border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, barWidth, barHeight);

    // Text
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 10px Courier New';
    ctx.fillText(`HEALTH ${health}`, x + 3, y + 12);
}

function drawAmmoCounter(ctx, x, y, ammo) {
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 14px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(`AMMO ${ammo}`, x + 30, y + 14);
    ctx.textAlign = 'left';
}

function drawCrosshair(ctx, x, y) {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x - 2, y);
    ctx.moveTo(x + 2, y);
    ctx.lineTo(x + 8, y);
    ctx.moveTo(x, y - 8);
    ctx.lineTo(x, y - 2);
    ctx.moveTo(x, y + 2);
    ctx.lineTo(x, y + 8);
    ctx.stroke();
}

function drawScanlines(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    for (let y = 0; y < HUD_HEIGHT; y += 2) {
        ctx.fillRect(0, y, HUD_WIDTH, 1);
    }
}

function drawDeathMessage(ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, HUD_WIDTH, HUD_HEIGHT);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Courier New';
    ctx.textAlign = 'center';

    ctx.fillText('YOU DIED', HUD_WIDTH / 2, HUD_HEIGHT / 2);

    ctx.font = 'bold 16px Courier New';
    ctx.fillText('Press R to respawn', HUD_WIDTH / 2, HUD_HEIGHT / 2 + 30);

    ctx.textAlign = 'left';
}

function drawLoadingScreen(ctx, progress) {
    // Black background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, HUD_WIDTH, HUD_HEIGHT);

    // Green progress bar
    ctx.fillStyle = '#00FF00';
    const barWidth = 200;
    const barHeight = 20;
    const progressWidth = (progress / 100) * barWidth;

    ctx.fillRect((HUD_WIDTH - barWidth) / 2, (HUD_HEIGHT - barHeight) / 2, progressWidth, barHeight);

    // Border
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.strokeRect((HUD_WIDTH - barWidth) / 2, (HUD_HEIGHT - barHeight) / 2, barWidth, barHeight);

    // Text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('LOADING...', HUD_WIDTH / 2, HUD_HEIGHT / 2 - 30);
    ctx.fillText(`${Math.floor(progress)}%`, HUD_WIDTH / 2, HUD_HEIGHT / 2 + 35);

    ctx.textAlign = 'left';
}