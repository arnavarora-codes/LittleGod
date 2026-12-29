
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const TILE = 10;

const player = {
    x: 150,
    y: 80,
    width: 12,
    height: 16,
    speed: 80,
    direction: 1
};

const keys = {};
const terrain = [];
const foliage = [];
const particles = [];

let lastTime = 0;
let particleTimer = 0;

// KEYBOARD INPUT

document.addEventListener("keydown", event => {
    keys[event.key.toLowerCase()] = true;
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    for (let key in keys) keys[key] = false;
});

// PROCEDURAL TERRAIN

function generateWorld() {
    const offset = Math.random() * 100;

    for (let y = 0; y < canvas.height / TILE; y++) {
        terrain[y] = [];

        for (let x = 0; x < canvas.width / TILE; x++) {

            let noise =
                Math.sin(x * 0.25 + offset) +
                Math.cos(y * 0.35 + offset) +
                Math.sin((x + y) * 0.2);

            let height = Math.floor((noise + 3) / 2);
            height = Math.max(0, Math.min(2, height));

            terrain[y][x] = {
                height: height,
                detail: Math.random()
            };

            // Generate foliage randomly
            if (Math.random() < 0.045) {
                foliage.push({
                    x: x * TILE + 5,
                    y: y * TILE + 5,
                    type: Math.random() < 0.4
                        ? "tree"
                        : "bush"
                });
            }
        }
    }
}

// DRAW TERRAIN

function drawTerrain() {
    const colors = [
        "#507343",
        "#638448",
        "#789b56"
    ];

    for (let y = 0; y < terrain.length; y++) {
        for (let x = 0; x < terrain[y].length; x++) {

            const tile = terrain[y][x];
            const px = x * TILE;
            const py = y * TILE;

            ctx.fillStyle = colors[tile.height];
            ctx.fillRect(px, py, TILE, TILE);

            // Draw elevation edges
            if (terrain[y + 1] &&
                terrain[y + 1][x].height < tile.height) {

                ctx.fillStyle = "#665039";
                ctx.fillRect(px, py + TILE - 3, TILE, 3);
            }

            // Small grass details
            if (tile.detail > 0.65) {
                ctx.fillStyle = "#405f35";
                ctx.fillRect(px + 2, py + 5, 1, 2);
                ctx.fillRect(px + 4, py + 6, 1, 1);
            }
        }
    }
}

// FOLIAGE

function drawFoliage(object) {
    const x = object.x;
    const y = object.y;

    ctx.fillStyle = "#405d32";
    ctx.fillRect(x - 5, y, 11, 3);

    if (object.type === "tree") {

        // Trunk
        ctx.fillStyle = "#79553a";
        ctx.fillRect(x - 2, y - 10, 4, 12);

        // Leaves
        ctx.fillStyle = "#345b34";
        ctx.fillRect(x - 8, y - 20, 16, 13);
        ctx.fillRect(x - 5, y - 24, 10, 17);

        // Highlight
        ctx.fillStyle = "#527c41";
        ctx.fillRect(x - 5, y - 22, 8, 5);

    } else {

        // Bush
        ctx.fillStyle = "#426b37";
        ctx.fillRect(x - 5, y - 5, 11, 6);
        ctx.fillRect(x - 3, y - 7, 7, 8);

        ctx.fillStyle = "#71964b";
        ctx.fillRect(x - 3, y - 6, 4, 3);
    }
}

// PARTICLES

function spawnParticle() {
    particles.push({
        x: player.x + 6 + Math.random() * 6 - 3,
        y: player.y + 15,
        vx: -player.direction * 8 + Math.random() * 8,
        vy: Math.random() * 8 - 4,
        life: 0.5
    });
}

function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;

        if (p.life <= 0) particles.splice(i, 1);
    }
}

function drawParticles() {
    for (const p of particles) {
        ctx.fillStyle = p.life > 0.25
            ? "#c2b28a"
            : "#8b9463";

        const x = Math.floor(p.x);
        const y = Math.floor(p.y);

        // Checkerboard pixel dithering
        ctx.fillRect(x, y, 1, 1);

        if (p.life > 0.15) {
            ctx.fillRect(x + 1, y + 1, 1, 1);
        }

        if (p.life > 0.3) {
            ctx.fillRect(x - 1, y + 1, 1, 1);
        }
    }
}

// PLAYER

function updatePlayer(dt) {
    let dx = 0;
    let dy = 0;

    if (keys["w"]) dy -= 1;
    if (keys["s"]) dy += 1;
    if (keys["a"]) dx -= 1;
    if (keys["d"]) dx += 1;

    if (dx !== 0) {
        player.direction = Math.sign(dx);
    }

    if (dx !== 0 || dy !== 0) {

        // Normalize diagonal movement
        const length = Math.hypot(dx, dy);

        player.x += dx / length * player.speed * dt;
        player.y += dy / length * player.speed * dt;

        particleTimer += dt;

        if (particleTimer > 0.04) {
            spawnParticle();
            particleTimer = 0;
        }
    }

    player.x = Math.max(0, Math.min(
        canvas.width - player.width,
        player.x
    ));

    player.y = Math.max(0, Math.min(
        canvas.height - player.height,
        player.y
    ));
}

function drawPlayer() {
    const x = Math.floor(player.x);
    const y = Math.floor(player.y);

    // Shadow
    ctx.fillStyle = "#384c30";
    ctx.fillRect(x - 2, y + 14, 16, 3);

    // Body
    ctx.fillStyle = "#a83232";
    ctx.fillRect(x, y, 12, 16);

    // Highlight
    ctx.fillStyle = "#d65353";
    ctx.fillRect(x, y, 12, 4);

    // Eyes
    const eyeOffset = player.direction === 1 ? 4 : 1;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + eyeOffset, y + 5, 3, 3);
    ctx.fillRect(x + eyeOffset + 4, y + 5, 3, 3);

    ctx.fillStyle = "#222222";
    ctx.fillRect(x + eyeOffset + 1, y + 6, 2, 2);
    ctx.fillRect(x + eyeOffset + 5, y + 6, 2, 2);
}

// GAME LOOP

function gameLoop(time) {
    const dt = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;

    updatePlayer(dt);
    updateParticles(dt);

    drawTerrain();
    drawParticles();

    // Foliage behind the player
    for (const object of foliage) {
        if (object.y < player.y + player.height) {
            drawFoliage(object);
        }
    }

    drawPlayer();

    // Foliage in front of the player
    for (const object of foliage) {
        if (object.y >= player.y + player.height) {
            drawFoliage(object);
        }
    }

    requestAnimationFrame(gameLoop);
}

generateWorld();
requestAnimationFrame(gameLoop);
