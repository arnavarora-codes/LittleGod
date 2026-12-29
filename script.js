
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Player properties
let player = {
    x: 150,
    y: 80,
    width: 12,
    height: 16,
    speed: 2
};

// Keyboard input
const keys = {};

document.addEventListener("keydown", function(event) {
    keys[event.key.toLowerCase()] = true;
});

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", function() {
    for (let key in keys) {
        keys[key] = false;
    }
});

// Update player position
function update() {
    if (keys["w"]) player.y -= player.speed;
    if (keys["s"]) player.y += player.speed;
    if (keys["a"]) player.x -= player.speed;
    if (keys["d"]) player.x += player.speed;

    // Prevent leaving the canvas
    player.x = Math.max(0, Math.min(
        canvas.width - player.width, player.x
    ));

    player.y = Math.max(0, Math.min(
        canvas.height - player.height, player.y
    ));
}

// Draw the game
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Player shadow
    ctx.fillStyle = "#3b5032";
    ctx.fillRect(player.x - 2, player.y + 13, 16, 4);

    // Player body
    ctx.fillStyle = "#a83232";
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    // Player highlight
    ctx.fillStyle = "#d65353";
    ctx.fillRect(player.x, player.y, 12, 4);
}

// Main game loop
function gameLoop() {
    update();
    draw();

    requestAnimationFrame(gameLoop);
}

gameLoop();
