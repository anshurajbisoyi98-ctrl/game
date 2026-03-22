const snakeCanvas = document.getElementById('snakegame');
const ctx = snakeCanvas.getContext('2d');
const sz = 20; // grid size
const tc = 20; // tile count

let snake = [{ x: 10, y: 10 }];
let d = 'RIGHT';
let apple = { x: 15, y: 15 };
let score = 0;
let snakeHigh = parseInt(localStorage.getItem("snakeHighScore")) || 0;
let spd = 200;

// Sounds
const eatSound = new Audio('sound.mp3');
eatSound.preload = 'auto';
const deadSound = new Audio('sound2.mp3');
deadSound.preload = 'auto';

function drawMain() {
    // Background
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, snakeCanvas.width, snakeCanvas.height);

    // Grid lines
    ctx.strokeStyle = '#222'; 
    for (let i = 0; i < snakeCanvas.width; i += sz) {
        ctx.strokeRect(i, 0, sz, snakeCanvas.height);
        ctx.strokeRect(0, i, snakeCanvas.width, sz);
    }

    // Draw snake body
    ctx.fillStyle = '#00FF00';
    for (let j = 0; j < snake.length; j++) {
        let p = snake[j];
        ctx.fillRect(p.x * sz, p.y * sz, sz - 2, sz - 2);
    }

    // Draw food
    ctx.fillStyle = '#FF0000';
    ctx.fillRect(apple.x * sz, apple.y * sz, sz - 2, sz - 2);

    // Scores
    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    ctx.fillText("Score: " + score, 10, 25);
    ctx.fillText("High: " + snakeHigh, 10, 45);
}

function updatePos() {
    let nx = snake[0].x;
    let ny = snake[0].y;

    if (d == 'UP') ny--;
    if (d == 'DOWN') ny++;
    if (d == 'RIGHT') nx++;
    if (d == 'LEFT') nx--;
    
    let head = { x: nx, y: ny };
    snake.unshift(head);

    // Eat logic
    if (nx == apple.x && ny == apple.y) {
        score++;
        eatSound.currentTime = 0;
        eatSound.play(); 
        
        if (spd > 50) {
            spd = spd - 5;
        }
        resetApple();
    } else {
        snake.pop();
    }
}

document.addEventListener('keydown', function(e) {
    let k = e.key;
    if (k === 'ArrowDown' && d !== 'UP') d = 'DOWN';
    if (k === 'ArrowUp' && d !== 'DOWN') d = 'UP';
    if (k === 'ArrowRight' && d !== 'LEFT') d = 'RIGHT';
    if (k === 'ArrowLeft' && d !== 'RIGHT') d = 'LEFT';
});

function checkHit() {
    let h = snake[0];
    
    // Bounds
    if (h.x < 0 || h.x >= tc || h.y < 0 || h.y >= tc) {
        return true;
    }
    
    // Self
    for (let i = 1; i < snake.length; i++) {
        if (h.x === snake[i].x && h.y === snake[i].y) {
            return true;
        }
    }
    return false;
}

function resetApple() {
    do {
        apple.x = Math.floor(Math.random() * tc);
        apple.y = Math.floor(Math.random() * tc);
    } while (snake.some(p => p.x === apple.x && p.y === apple.y));
}

let loopTimer = null;

function snakeLoop() {
    updatePos();
    
    if (checkHit()) {
        // Stop eat/background sound immediately, play kill sound from start
        eatSound.pause();
        eatSound.currentTime = 0;
        deadSound.currentTime = 0;
        deadSound.play();

        if (score > snakeHigh) {
            snakeHigh = score;
            localStorage.setItem("snakeHighScore", snakeHigh);
        }

        drawMain();
        clearTimeout(loopTimer);
        alert("Game Over! Score: " + score); 
        
        // Reset
        snake = [{ x: 10, y: 10 }];
        d = 'RIGHT';
        score = 0;
        spd = 200;
        resetApple();
    } else {
        drawMain();
    }
    
    loopTimer = setTimeout(snakeLoop, spd);
}

// Start
resetApple();
snakeLoop();