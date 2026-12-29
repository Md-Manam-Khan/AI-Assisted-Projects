"use strict";

const TAU = Math.PI * 2;
const MIN_PLAYERS = 2;
const MAX_PLAYERS = 24;
const SPIN_DURATION_MS = 3200;

let inputs = [];
let mode = "";
let gameRunning = false;

const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");
const modeSelect = document.getElementById("mode");
const inputArea = document.getElementById("inputArea");
const spinBtn = document.getElementById("spinBtn");
const resultBox = document.getElementById("result");
const rankBox = document.getElementById("rankBox");

function setMessage(message) {
    resultBox.textContent = message;
}

function createNameInput(index) {
    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 24;
    input.autocomplete = "off";
    input.required = true;
    input.placeholder = `Player ${index + 1}`;
    input.setAttribute("aria-label", `Player ${index + 1} name`);
    input.className = "player-input";
    return input;
}

function setupMode() {
    if (gameRunning) return;

    mode = modeSelect.value;
    inputArea.replaceChildren();
    inputs = [];
    rankBox.replaceChildren();
    rankBox.hidden = true;
    setMessage("");
    clearWheel();

    if (!mode) return;

    if (mode === "best3") {
        inputs = [createNameInput(0), createNameInput(1)];
        inputArea.append(...inputs);
        return;
    }

    const countLabel = document.createElement("label");
    countLabel.htmlFor = "playerCount";
    countLabel.textContent = `Number of players (${MIN_PLAYERS}–${MAX_PLAYERS})`;

    const countInput = document.createElement("input");
    countInput.id = "playerCount";
    countInput.type = "number";
    countInput.min = String(MIN_PLAYERS);
    countInput.max = String(MAX_PLAYERS);
    countInput.step = "1";
    countInput.value = "4";
    countInput.inputMode = "numeric";
    countInput.required = true;

    const generateButton = document.createElement("button");
    generateButton.type = "button";
    generateButton.className = "secondary-button";
    generateButton.textContent = "Generate Players";
    generateButton.addEventListener("click", generatePlayers);

    inputArea.append(countLabel, countInput, generateButton);
}

function generatePlayers() {
    if (gameRunning) return;

    const countInput = document.getElementById("playerCount");
    const count = Number(countInput?.value);

    if (!Number.isInteger(count) || count < MIN_PLAYERS || count > MAX_PLAYERS) {
        setMessage(`Enter a whole number from ${MIN_PLAYERS} to ${MAX_PLAYERS}.`);
        return;
    }

    inputs = Array.from({ length: count }, (_, index) => createNameInput(index));
    inputArea.replaceChildren(...inputs);
    setMessage("");
}

function getNames() {
    return inputs.map((input) => input.value.trim());
}

function validatePlayers() {
    if (!mode) return "Select a game mode first.";
    if (inputs.length < MIN_PLAYERS) {
        return mode === "best3"
            ? "Enter both player names."
            : "Generate at least two players first.";
    }

    const names = getNames();

    if (names.some((name) => !name)) {
        return "Fill in every player name before starting.";
    }

    if (names.some((name) => name.length > 24)) {
        return "Player names must be 24 characters or fewer.";
    }

    const normalizedNames = names.map((name) => name.normalize("NFC").toLocaleLowerCase());
    if (new Set(normalizedNames).size !== names.length) {
        return "Duplicate player names are not allowed (case-insensitive).";
    }

    return "";
}

function setControlsDisabled(disabled) {
    modeSelect.disabled = disabled;
    inputArea.querySelectorAll("input, button").forEach((control) => {
        control.disabled = disabled;
    });
    spinBtn.disabled = disabled;
    spinBtn.textContent = disabled ? "⏳ PLAYING..." : "🎰 SPIN";
}

function randomUnit() {
    if (globalThis.crypto?.getRandomValues) {
        const value = new Uint32Array(1);
        globalThis.crypto.getRandomValues(value);
        return value[0] / 0x100000000;
    }

    return Math.random();
}

function randomIndex(length) {
    return Math.floor(randomUnit() * length);
}

function startGame() {
    if (gameRunning) return;

    const validationMessage = validatePlayers();
    if (validationMessage) {
        setMessage(validationMessage);
        return;
    }

    const names = getNames();
    gameRunning = true;
    setControlsDisabled(true);
    rankBox.replaceChildren();
    rankBox.hidden = true;
    setMessage("");

    runGame(names)
        .catch((error) => {
            console.error("The game could not be completed:", error);
            setMessage("Something went wrong while running the game. Please try again.");
        })
        .finally(() => {
            gameRunning = false;
            setControlsDisabled(false);
        });
}

async function runGame(names) {
    if (mode === "regular") {
        const winner = await spin(names);
        setMessage(`🏆 Winner: ${winner}`);
        return;
    }

    if (mode === "ranked") {
        const remaining = [...names];
        const eliminated = [];

        while (remaining.length > 1) {
            const out = await spin(remaining);
            eliminated.push(out);
            remaining.splice(remaining.indexOf(out), 1);
            setMessage(`❌ Eliminated: ${out}`);

            if (remaining.length > 1) {
                drawWheel(remaining, 0);
                await wait(450);
            }
        }

        showRanking(eliminated, remaining[0]);
        setMessage(`🏆 Winner: ${remaining[0]}`);
        return;
    }

    if (mode === "best3") {
        const [playerOne, playerTwo] = names;
        let scoreOne = 0;
        let scoreTwo = 0;
        let round = 0;

        while (scoreOne < 2 && scoreTwo < 2 && round < 3) {
            round += 1;
            const winner = await spin([playerOne, playerTwo]);

            if (winner === playerOne) {
                scoreOne += 1;
            } else {
                scoreTwo += 1;
            }

            setMessage(
                `Round ${round}\n${playerOne}: ${scoreOne}  |  ${playerTwo}: ${scoreTwo}`
            );

            if (scoreOne < 2 && scoreTwo < 2 && round < 3) {
                await wait(450);
            }
        }

        const winner = scoreOne > scoreTwo ? playerOne : playerTwo;
        setMessage(
            `${playerOne}: ${scoreOne}  |  ${playerTwo}: ${scoreTwo}\n🏆 Winner: ${winner}`
        );
    }
}

function wait(milliseconds) {
    return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

function spin(names) {
    return new Promise((resolve) => {
        const selectedIndex = randomIndex(names.length);
        const sliceSize = TAU / names.length;

        // Keep the pointer well inside the selected slice, away from boundaries.
        const positionInsideSlice = 0.2 + randomUnit() * 0.6;
        const targetAngle = TAU - (selectedIndex + positionInsideSlice) * sliceSize;
        const fullTurns = 5 + Math.floor(randomUnit() * 3);
        const finalAngle = fullTurns * TAU + targetAngle;
        const startedAt = performance.now();

        function animate(now) {
            const progress = Math.min(1, (now - startedAt) / SPIN_DURATION_MS);
            const easedProgress = 1 - Math.pow(1 - progress, 5);
            const angle = finalAngle * easedProgress;

            drawWheel(names, angle);

            if (progress < 1) {
                requestAnimationFrame(animate);
                return;
            }

            drawWheel(names, finalAngle);
            resolve(names[getIndex(names.length, finalAngle)]);
        }

        requestAnimationFrame(animate);
    });
}

function drawWheel(names, angle = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!names.length) return;

    const center = canvas.width / 2;
    const radius = 120;
    const sliceSize = TAU / names.length;

    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(angle);

    for (let index = 0; index < names.length; index += 1) {
        const start = index * sliceSize;
        const end = start + sliceSize;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = getColor(index);
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.save();
        ctx.rotate(start + sliceSize / 2);
        ctx.fillStyle = "#000";
        ctx.font = names.length > 12 ? "bold 9px Arial" : "bold 12px Arial";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(names[index], radius - 12, 0, 105);
        ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, TAU);
    ctx.fillStyle = "#fff";
    ctx.fill();

    ctx.restore();

    // The pointer stays fixed while the wheel rotates underneath it.
    ctx.beginPath();
    ctx.moveTo(center + radius + 2, center);
    ctx.lineTo(center + radius + 18, center - 10);
    ctx.lineTo(center + radius + 18, center + 10);
    ctx.closePath();
    ctx.fillStyle = "#ff3030";
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
}

function getColor(index) {
    const colors = ["#ff3b30", "#ff9500", "#ffcc00", "#34c759", "#007aff", "#5856d6"];
    return colors[index % colors.length];
}

function getIndex(length, angle) {
    const sliceSize = TAU / length;
    const normalizedAngle = ((angle % TAU) + TAU) % TAU;
    const pointerPosition = ((TAU - normalizedAngle) % TAU + TAU) % TAU;
    return Math.floor(pointerPosition / sliceSize) % length;
}

function showRanking(eliminated, winner) {
    const heading = document.createElement("h3");
    heading.textContent = "🏆 Final Ranking";

    const list = document.createElement("ol");
    list.className = "ranking-list";

    [winner, ...eliminated.slice().reverse()].forEach((name) => {
        const item = document.createElement("li");
        item.textContent = name;
        list.appendChild(item);
    });

    rankBox.replaceChildren(heading, list);
    rankBox.hidden = false;
}

function clearWheel() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}
