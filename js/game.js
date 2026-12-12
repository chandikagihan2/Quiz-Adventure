const ropeMarker = document.getElementById("ropeMarker");

let ropePosition = 50;
let bluePower = 0;
let redPower = 0;
let gameOver = false;

function updateGame() {

    ropeMarker.style.left = ropePosition + "%";

    document.getElementById("bluePower").textContent = bluePower;
    document.getElementById("redPower").textContent = redPower;

    checkWinner();
}

function checkWinner() {

    if (ropePosition <= 5) {

        gameOver = true;
        alert("BLUE TEAM WINS!");

    } else if (ropePosition >= 95) {

        gameOver = true;
        alert("RED TEAM WINS!");

    }
}

function moveRope(team) {

    if (gameOver) return;

    if (team === "blue") {

        ropePosition = Math.max(5, ropePosition - 5);
        bluePower++;

    } else if (team === "red") {

        ropePosition = Math.min(95, ropePosition + 5);
        redPower++;

    }

    updateGame();
}

// BLUE TEAM
let blueInput = "";

const blueAnswer = document.getElementById("blueAnswer");

document.querySelectorAll(".blue-panel [data-number]").forEach(button => {

    button.addEventListener("click", function () {
        if (gameOver) return;

        blueInput += this.dataset.number;

        blueAnswer.textContent = blueInput;

    });

});

// RED TEAM
let redInput = "";

const redAnswer = document.getElementById("redAnswer");

document.querySelectorAll(".red-panel [data-number]").forEach(button => {

    button.addEventListener("click", function () {
        if (gameOver) return;

        redInput += this.dataset.number;

        redAnswer.textContent = redInput;

    });

});

// CLEAR BLUE ANSWER
document.getElementById("blueClear").addEventListener("click", function () {
    if (gameOver) return;

    blueInput = "";
    blueAnswer.textContent = "0";

});

// SUBMIT BLUE ANSWER
document.getElementById("blueSubmit").addEventListener("click", function () {

    if (gameOver) return;

    if (blueInput === "") {
        return;
    }

    if (Number(blueInput) === 10) {

        moveRope("blue");

    }

    blueInput = "";
    blueAnswer.textContent = "0";

});
// CLEAR RED ANSWER
document.getElementById("redClear").addEventListener("click", function () {
    if (gameOver) return;

    redInput = "";
    redAnswer.textContent = "0";

});

// SUBMIT RED ANSWER
document.getElementById("redSubmit").addEventListener("click", function () {

    if (gameOver) return;

    if (redInput === "") {
        return;
    }

    if (Number(redInput) === 18) {

        moveRope("red");

    }

    redInput = "";
    redAnswer.textContent = "0";

});

// TIMER
const savedGameSettings = JSON.parse(
    localStorage.getItem("gameSettings") || "{}"
);

let timeLeft = (Number(savedGameSettings.timer) || 5) * 60;
let timerInterval;

function startTimer() {

    function updateTimerDisplay() {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;

        document.getElementById("gameTimer").textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");
    }

    updateTimerDisplay();
    timerInterval = setInterval(function () {
        timeLeft--;

        updateTimerDisplay();


        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            gameOver = true;

            if (bluePower > redPower) {
                alert("TIME UP! BLUE TEAM WINS!");
            } else if (redPower > bluePower) {
                alert("TIME UP! RED TEAM WINS!");
            } else {
                alert("TIME UP! IT'S A DRAW!");
            }
        }

    },
        1000);
}
startTimer();