
const SIZE = 4;

let board = [];
let score = 0;
let best = Number(localStorage.getItem("2048Best")) || 0;
let previousState = null;
let won = false;
let keepPlaying = false;
let gameEnded = false;

const tiles = document.getElementById("tiles");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("bestScore");
const overlay = document.getElementById("gameOverlay");

bestEl.textContent = best;

function emptyBoard() {
    return Array.from({ length: SIZE }, () =>
        Array(SIZE).fill(0)
    );
}

function saveState() {
    previousState = {
        board: board.map(row => [...row]),
        score,
        won,
        keepPlaying,
        gameEnded
    };

    document.getElementById("undoBtn").disabled = false;
}

function startGame() {
    board = emptyBoard();
    score = 0;
    previousState = null;
    won = false;
    keepPlaying = false;
    gameEnded = false;

    overlay.classList.add("hidden");

    addRandomTile();
    addRandomTile();

    render();
}

function addRandomTile() {
    const empty = [];

    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
            if (board[r][c] === 0) {
                empty.push({ r, c });
            }
        }
    }

    if (empty.length === 0) return;

    const spot = empty[Math.floor(Math.random() * empty.length)];

    board[spot.r][spot.c] = Math.random() < 0.9 ? 2 : 4;
}

function render() {
    tiles.innerHTML = "";

    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {

            const value = board[r][c];

            if (value === 0) continue;

            const tile = document.createElement("div");

            tile.className = "tile";

            tile.textContent = value;

            tile.style.gridRow = r + 1;
            tile.style.gridColumn = c + 1;

            if (value <= 2048) {
                tile.classList.add("tile-" + value);
            } else {
                tile.classList.add("tile-super");
            }

            tiles.appendChild(tile);
        }
    }

    scoreEl.textContent = score;

    if (score > best) {
        best = score;
        localStorage.setItem("2048Best", best);
    }

    bestEl.textContent = best;
}

function getLineCoordinates(direction, index) {
    const coordinates = [];

    for (let i = 0; i < SIZE; i++) {

        if (direction === "left") {
            coordinates.push([index, i]);
        }

        if (direction === "right") {
            coordinates.push([index, SIZE - 1 - i]);
        }

        if (direction === "up") {
            coordinates.push([i, index]);
        }

        if (direction === "down") {
            coordinates.push([SIZE - 1 - i, index]);
        }
    }

    return coordinates;
}

function move(direction) {

    if (gameEnded) return;

    const oldBoard = board.map(row => [...row]);

    let gained = 0;

    for (let i = 0; i < SIZE; i++) {

        const coordinates = getLineCoordinates(direction, i);

        let values = coordinates.map(([r, c]) => board[r][c]);

        values = values.filter(value => value !== 0);

        const merged = [];

        for (let j = 0; j < values.length; j++) {

            if (values[j] === values[j + 1]) {

                const newValue = values[j] * 2;

                merged.push(newValue);

                gained += newValue;

                j++;

            } else {

                merged.push(values[j]);
            }
        }

        while (merged.length < SIZE) {
            merged.push(0);
        }

        coordinates.forEach(([r, c], index) => {
            board[r][c] = merged[index];
        });
    }

    const changed = JSON.stringify(oldBoard) !== JSON.stringify(board);

    if (!changed) return;

    saveState();

    score += gained;

    addRandomTile();

    render();

    if (!won && board.some(row => row.includes(2048))) {
        won = true;
        showOverlay(
            "YOU WIN! 🎉",
            "Tabriklaymiz! Siz 2048 raqamiga yetdingiz!",
            true
        );
        return;
    }

    if (!canMove()) {
        gameEnded = true;
        showOverlay(
            "GAME OVER!",
            "Boshqa yurish imkoniyati qolmadi. Ball: " + score,
            false
        );
    }
}

function canMove() {

    for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {

            if (board[r][c] === 0) return true;

            if (
                c < SIZE - 1 &&
                board[r][c] === board[r][c + 1]
            ) return true;

            if (
                r < SIZE - 1 &&
                board[r][c] === board[r + 1][c]
            ) return true;
        }
    }

    return false;
}

function showOverlay(title, text, canContinue) {

    document.getElementById("overlayTitle").textContent = title;
    document.getElementById("overlayText").textContent = text;

    document.getElementById("continueBtn").style.display =
        canContinue ? "block" : "none";

    overlay.classList.remove("hidden");
}

function undo() {

    if (!previousState) return;

    board = previousState.board.map(row => [...row]);
    score = previousState.score;
    won = previousState.won;
    keepPlaying = previousState.keepPlaying;
    gameEnded = previousState.gameEnded;

    previousState = null;

    overlay.classList.add("hidden");

    render();
}

function handleKey(e) {

    const directions = {
        ArrowLeft: "left",
        ArrowRight: "right",
        ArrowUp: "up",
        ArrowDown: "down"
    };

    if (directions[e.key]) {
        e.preventDefault();
        move(directions[e.key]);
    }
}

document.addEventListener("keydown", handleKey);

document.querySelectorAll("[data-move]").forEach(button => {

    button.addEventListener("click", () => {
        move(button.dataset.move);
    });
});

document.getElementById("newGameBtn")
    .addEventListener("click", startGame);

document.getElementById("restartBtn")
    .addEventListener("click", startGame);

document.getElementById("undoBtn")
    .addEventListener("click", undo);

document.getElementById("againBtn")
    .addEventListener("click", startGame);

document.getElementById("continueBtn")
    .addEventListener("click", () => {
        keepPlaying = true;
        overlay.classList.add("hidden");
    });

// Dark / Light mode

document.getElementById("themeBtn")
    .addEventListener("click", () => {

        document.body.classList.toggle("light");

        const light = document.body.classList.contains("light");

        document.getElementById("themeBtn").textContent =
            light ? "☀️" : "🌙";
    });

// Telefon uchun swipe boshqaruvi

let touchStartX = 0;
let touchStartY = 0;

const gameBoard = document.getElementById("board");

gameBoard.addEventListener("touchstart", e => {

    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;

}, { passive: true });

gameBoard.addEventListener("touchend", e => {

    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;

    if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return;

    if (Math.abs(dx) > Math.abs(dy)) {
        move(dx > 0 ? "right" : "left");
    } else {
        move(dy > 0 ? "down" : "up");
    }

}, { passive: true });

// O'yinni boshlash

startGame();
