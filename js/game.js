
const ropeMarker = document.getElementById("ropeMarker");

const savedGameSettings = JSON.parse(
    localStorage.getItem("gameSettings") || "{}"
);

const selectedGrade = savedGameSettings.grade;

const API_URL = "http://localhost:3000/api/questions";

const ROUND_TIME = (Number(savedGameSettings.timer) || 5) * 60;
const MAX_ROUNDS = 3;

let roundNumber = 1;

let bluePower = 0;
let redPower = 0;

let blueRoundWins = 0;
let redRoundWins = 0;

let totalBluePower = 0;
let totalRedPower = 0;

let roundResults = [];

let ropePosition = 50;
let gameOver = false;

let blueInput = "";
let redInput = "";

let blueCurrentQuestion = null;
let redCurrentQuestion = null;

let questions = [];

let timeLeft = ROUND_TIME;
let timerInterval;

const blueAnswer = document.getElementById("blueAnswer");
const redAnswer = document.getElementById("redAnswer");

const blueQuestion = document.getElementById("blueQuestion");
const redQuestion = document.getElementById("redQuestion");

let blueResultTimeout;
let redResultTimeout;

let roundTransitionTimeout;

// SHOW ANSWER RESULT
function showAnswerResult(team, isCorrect) {

    const answerDisplay = team === "blue" ? blueAnswer : redAnswer;

    const message = isCorrect ? "CORRECT ANSWER!" : "WRONG ANSWER!";

    const color = isCorrect ? "#198754" : "#dc3545";

    clearTimeout(
        team === "blue" ? blueResultTimeout : redResultTimeout
    );

    answerDisplay.textContent = message;
    answerDisplay.style.color = color;

    const timeout = setTimeout(function () {

        if (gameOver) return;

        answerDisplay.textContent = "0";
        answerDisplay.style.color = "";

    }, 1000);

    if (team === "blue") {
        blueResultTimeout = timeout;
    } else {
        redResultTimeout = timeout;
    }

}

// LOAD QUESTIONS
async function loadQuestions() {

    try {

        if (!selectedGrade) {
            throw new Error("Grade not found. Please start the game again.");
        }

        const operations = [
            "addition",
            "subtraction",
            "multiplication",
            "division"
        ];

        const questionRequests = operations.map(operation => {

            return fetch(
                `${API_URL}?grade=${selectedGrade}&operation=${operation}`
            );

        });

        const responses = await Promise.all(questionRequests);

        for (const response of responses) {

            if (!response.ok) {
                throw new Error("Failed to load questions from API.");
            }

        }

        const questionLists = await Promise.all(
            responses.map(response => response.json())
        );

        questions = questionLists.flat();

        if (questions.length === 0) {
            throw new Error("No questions available for this grade.");
        }

        startRound();

    } catch (error) {

        console.error(error);

        blueQuestion.textContent = "Failed to load questions";
        redQuestion.textContent = "Failed to load questions";

        alert(error.message);

    }

}

// GET RANDOM QUESTION
function getRandomQuestion() {

    if (questions.length === 0) {
        return null;
    }

    const randomIndex = Math.floor(
        Math.random() * questions.length
    );

    return questions[randomIndex];

}

// LOAD BLUE QUESTION
function loadBlueQuestion() {

    blueCurrentQuestion = getRandomQuestion();

    if (blueCurrentQuestion) {
        blueQuestion.textContent = blueCurrentQuestion.question;
    }

}

// LOAD RED QUESTION
function loadRedQuestion() {

    redCurrentQuestion = getRandomQuestion();

    if (redCurrentQuestion) {
        redQuestion.textContent = redCurrentQuestion.question;
    }

}

// UPDATE GAME
function updateGame() {

    ropeMarker.style.left = ropePosition + "%";

    document.getElementById("bluePower").textContent = bluePower;
    document.getElementById("redPower").textContent = redPower;

    document.getElementById("blueMiddlePower").textContent = bluePower;
    document.getElementById("redMiddlePower").textContent = redPower;

    document.getElementById("blueRoundWins").textContent = blueRoundWins;
    document.getElementById("redRoundWins").textContent = redRoundWins;

    checkWinner();

}

// MOVE ROPE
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

// CHECK ROPE WINNER
function checkWinner() {

    if (gameOver) return;

    if (ropePosition <= 5) {

        finishRound("blue");

    } else if (ropePosition >= 95) {

        finishRound("red");

    }

}

// START ROUND
function startRound() {

    gameOver = false;

    bluePower = 0;
    redPower = 0;

    ropePosition = 50;

    blueInput = "";
    redInput = "";

    blueAnswer.textContent = "0";
    redAnswer.textContent = "0";

    blueAnswer.style.color = "";
    redAnswer.style.color = "";

    clearTimeout(blueResultTimeout);
    clearTimeout(redResultTimeout);

    timeLeft = ROUND_TIME;

    document.getElementById("roundLabel").textContent =
        `ROUND ${roundNumber} / ${MAX_ROUNDS}`;

    document.getElementById("roundStatus").textContent =
        "LET THE GAME BEGIN!";

    updateGame();

    loadBlueQuestion();
    loadRedQuestion();

    startTimer();

}

// FINISH ROUND
function finishRound(winner) {

    if (gameOver) return;

    gameOver = true;

    clearInterval(timerInterval);

    clearTimeout(blueResultTimeout);
    clearTimeout(redResultTimeout);

    totalBluePower += bluePower;
    totalRedPower += redPower;

    if (winner === null) {

        if (bluePower > redPower) {
            winner = "blue";
        } else if (redPower > bluePower) {
            winner = "red";
        }

    }

    if (winner === "blue") {

        blueRoundWins++;

    } else if (winner === "red") {

        redRoundWins++;

    }

    roundResults.push({
        round: roundNumber,
        bluePower: bluePower,
        redPower: redPower,
        winner: winner
    });

    document.getElementById("blueRoundWins").textContent = blueRoundWins;
    document.getElementById("redRoundWins").textContent = redRoundWins;

    if (winner === "blue") {

        document.getElementById("roundStatus").textContent =
            "TEAM A WINS ROUND " + roundNumber + "!";

    } else if (winner === "red") {

        document.getElementById("roundStatus").textContent =
            "TEAM B WINS ROUND " + roundNumber + "!";

    } else {

        document.getElementById("roundStatus").textContent =
            "ROUND " + roundNumber + " IS A DRAW!";

    }

    roundTransitionTimeout = setTimeout(function () {

        if (blueRoundWins === 2 || redRoundWins === 2 || roundNumber === MAX_ROUNDS) {

            finishGame();

        } else {

            roundNumber++;

            startRound();

        }

    }, 2000);

}

// START TIMER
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

        if (gameOver) {
            clearInterval(timerInterval);
            return;
        }

        timeLeft--;

        updateTimerDisplay();

        if (timeLeft <= 0) {

            clearInterval(timerInterval);

            finishRound(null);

        }

    }, 1000);

}

// FINISH GAME
function finishGame() {

    gameOver = true;

    clearInterval(timerInterval);

    clearTimeout(roundTransitionTimeout);

    const finishedScreen = document.getElementById("finishedScreen");

    const winnerTitle = document.getElementById("winnerTitle");
    const winnerMessage = document.getElementById("winnerMessage");
    const winnerIcon = document.getElementById("winnerIcon");

    if (blueRoundWins > redRoundWins) {

        winnerTitle.textContent = "TEAM A WINS!";
        winnerMessage.textContent = "Congratulations Team A!";
        winnerIcon.textContent = "🏆";

    } else if (redRoundWins > blueRoundWins) {

        winnerTitle.textContent = "TEAM B WINS!";
        winnerMessage.textContent = "Congratulations Team B!";
        winnerIcon.textContent = "🏆";

    } else {

        winnerTitle.textContent = "IT'S A DRAW!";
        winnerMessage.textContent = "Both teams played well!";
        winnerIcon.textContent = "🤝";

    }

    document.getElementById("finalBlueWins").textContent = blueRoundWins;
    document.getElementById("finalRedWins").textContent = redRoundWins;

    document.getElementById("finalBluePower").textContent = totalBluePower;
    document.getElementById("finalRedPower").textContent = totalRedPower;

    createScoreboard();

    finishedScreen.classList.remove("d-none");

}

// CREATE SCOREBOARD
function createScoreboard() {

    const scoreboardBody = document.getElementById("scoreboardBody");

    scoreboardBody.innerHTML = "";

    roundResults.forEach(result => {

        const row = document.createElement("tr");

        const roundCell = document.createElement("td");
        const blueCell = document.createElement("td");
        const redCell = document.createElement("td");
        const winnerCell = document.createElement("td");

        roundCell.textContent = "Round " + result.round;
        blueCell.textContent = result.bluePower;
        redCell.textContent = result.redPower;

        if (result.winner === "blue") {

            winnerCell.textContent = "TEAM A";
            winnerCell.style.color = "#0284c7";

        } else if (result.winner === "red") {

            winnerCell.textContent = "TEAM B";
            winnerCell.style.color = "#ef4444";

        } else {

            winnerCell.textContent = "DRAW";

        }

        row.appendChild(roundCell);
        row.appendChild(blueCell);
        row.appendChild(redCell);
        row.appendChild(winnerCell);

        scoreboardBody.appendChild(row);

    });

}

// BLUE NUMBER PAD
document.querySelectorAll(".blue-panel [data-number]").forEach(button => {

    button.addEventListener("click", function () {

        if (gameOver || !blueCurrentQuestion) return;

        blueInput += this.dataset.number;

        blueAnswer.textContent = blueInput;

    });

});

// RED NUMBER PAD
document.querySelectorAll(".red-panel [data-number]").forEach(button => {

    button.addEventListener("click", function () {

        if (gameOver || !redCurrentQuestion) return;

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

    if (gameOver || !blueCurrentQuestion || blueInput === "") {
        return;
    }

    const isCorrect =
        Number(blueInput) === Number(blueCurrentQuestion.correct_answer);

    showAnswerResult("blue", isCorrect);

    if (isCorrect) {

        moveRope("blue");

        if (!gameOver) {
            loadBlueQuestion();
        }

    }

    blueInput = "";

});

// CLEAR RED ANSWER
document.getElementById("redClear").addEventListener("click", function () {

    if (gameOver) return;

    redInput = "";
    redAnswer.textContent = "0";

});

// SUBMIT RED ANSWER
document.getElementById("redSubmit").addEventListener("click", function () {

    if (gameOver || !redCurrentQuestion || redInput === "") {
        return;
    }

    const isCorrect =
        Number(redInput) === Number(redCurrentQuestion.correct_answer);

    showAnswerResult("red", isCorrect);

    if (isCorrect) {

        moveRope("red");

        if (!gameOver) {
            loadRedQuestion();
        }

    }

    redInput = "";

});

// PLAY AGAIN
document.getElementById("playAgainButton").addEventListener("click", function () {

    window.location.reload();

});

// HOME
document.getElementById("homeButton").addEventListener("click", function () {

    window.location.href = "index.html";

});

// START GAME
loadQuestions();

const ropeMarker = document.getElementById("ropeMarker");

const savedGameSettings = JSON.parse(
    localStorage.getItem("gameSettings") || "{}"
);

const selectedGrade = savedGameSettings.grade;

const API_URL = "http://localhost:3000/api/questions";

const ROUND_TIME = (Number(savedGameSettings.timer) || 5) * 60;
const MAX_ROUNDS = 3;

let roundNumber = 1;

let bluePower = 0;
let redPower = 0;

let blueRoundWins = 0;
let redRoundWins = 0;

let totalBluePower = 0;
let totalRedPower = 0;

let roundResults = [];

let ropePosition = 50;
let gameOver = false;

let blueInput = "";
let redInput = "";

let blueCurrentQuestion = null;
let redCurrentQuestion = null;

let questions = [];

let timeLeft = ROUND_TIME;
let timerInterval;

const blueAnswer = document.getElementById("blueAnswer");
const redAnswer = document.getElementById("redAnswer");

const blueQuestion = document.getElementById("blueQuestion");
const redQuestion = document.getElementById("redQuestion");

let blueResultTimeout;
let redResultTimeout;

let roundTransitionTimeout;

// SHOW ANSWER RESULT
function showAnswerResult(team, isCorrect) {

    const answerDisplay = team === "blue" ? blueAnswer : redAnswer;

    const message = isCorrect ? "CORRECT ANSWER!" : "WRONG ANSWER!";

    const color = isCorrect ? "#198754" : "#dc3545";

    clearTimeout(
        team === "blue" ? blueResultTimeout : redResultTimeout
    );

    answerDisplay.textContent = message;
    answerDisplay.style.color = color;

    const timeout = setTimeout(function () {

        if (gameOver) return;

        answerDisplay.textContent = "0";
        answerDisplay.style.color = "";

    }, 1000);

    if (team === "blue") {
        blueResultTimeout = timeout;
    } else {
        redResultTimeout = timeout;
    }

}

// LOAD QUESTIONS
async function loadQuestions() {

    try {

        if (!selectedGrade) {
            throw new Error("Grade not found. Please start the game again.");
        }

        const operations = [
            "addition",
            "subtraction",
            "multiplication",
            "division"
        ];

        const questionRequests = operations.map(operation => {

            return fetch(
                `${API_URL}?grade=${selectedGrade}&operation=${operation}`
            );

        });

        const responses = await Promise.all(questionRequests);

        for (const response of responses) {

            if (!response.ok) {
                throw new Error("Failed to load questions from API.");
            }

        }

        const questionLists = await Promise.all(
            responses.map(response => response.json())
        );

        questions = questionLists.flat();

        if (questions.length === 0) {
            throw new Error("No questions available for this grade.");
        }

        startRound();

    } catch (error) {

        console.error(error);

        blueQuestion.textContent = "Failed to load questions";
        redQuestion.textContent = "Failed to load questions";

        alert(error.message);

    }

}

// GET RANDOM QUESTION
function getRandomQuestion() {

    if (questions.length === 0) {
        return null;
    }

    const randomIndex = Math.floor(
        Math.random() * questions.length
    );

    return questions[randomIndex];

}

// LOAD BLUE QUESTION
function loadBlueQuestion() {

    blueCurrentQuestion = getRandomQuestion();

    if (blueCurrentQuestion) {
        blueQuestion.textContent = blueCurrentQuestion.question;
    }

}

// LOAD RED QUESTION
function loadRedQuestion() {

    redCurrentQuestion = getRandomQuestion();

    if (redCurrentQuestion) {
        redQuestion.textContent = redCurrentQuestion.question;
    }

}

// UPDATE GAME
function updateGame() {

    ropeMarker.style.left = ropePosition + "%";

    document.getElementById("bluePower").textContent = bluePower;
    document.getElementById("redPower").textContent = redPower;

    document.getElementById("blueMiddlePower").textContent = bluePower;
    document.getElementById("redMiddlePower").textContent = redPower;

    document.getElementById("blueRoundWins").textContent = blueRoundWins;
    document.getElementById("redRoundWins").textContent = redRoundWins;

    checkWinner();

}

// MOVE ROPE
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

// CHECK ROPE WINNER
function checkWinner() {

    if (gameOver) return;

    if (ropePosition <= 5) {

        finishRound("blue");

    } else if (ropePosition >= 95) {

        finishRound("red");

    }

}

// START ROUND
function startRound() {

    gameOver = false;

    bluePower = 0;
    redPower = 0;

    ropePosition = 50;

    blueInput = "";
    redInput = "";

    blueAnswer.textContent = "0";
    redAnswer.textContent = "0";

    blueAnswer.style.color = "";
    redAnswer.style.color = "";

    clearTimeout(blueResultTimeout);
    clearTimeout(redResultTimeout);

    timeLeft = ROUND_TIME;

    document.getElementById("roundLabel").textContent =
        `ROUND ${roundNumber} / ${MAX_ROUNDS}`;

    document.getElementById("roundStatus").textContent =
        "LET THE GAME BEGIN!";

    updateGame();

    loadBlueQuestion();
    loadRedQuestion();

    startTimer();

}

// WINNER CELEBRATION ANIMATION
function showWinnerCelebration(winner, subtitle, callback) {

    const celebration = document.getElementById("winnerCelebration");
    const celebrationTrophy = document.getElementById("celebrationTrophy");
    const celebrationTitle = document.getElementById("celebrationTitle");
    const celebrationSubtitle = document.getElementById("celebrationSubtitle");
    const confettiContainer = document.getElementById("confettiContainer");

    if (winner === "blue") {

        celebrationTrophy.textContent = "🏆";
        celebrationTitle.textContent = "TEAM A WINS!";
        celebrationTitle.style.color = "#38bdf8";

    } else if (winner === "red") {

        celebrationTrophy.textContent = "🏆";
        celebrationTitle.textContent = "TEAM B WINS!";
        celebrationTitle.style.color = "#f87171";

    } else {

        celebrationTrophy.textContent = "🤝";
        celebrationTitle.textContent = "IT'S A DRAW!";
        celebrationTitle.style.color = "#facc15";

    }

    celebrationSubtitle.textContent = subtitle;

    confettiContainer.innerHTML = "";

    const confettiColors = [
        "#38bdf8",
        "#f87171",
        "#facc15",
        "#4ade80",
        "#c084fc",
        "#fb923c"
    ];

    for (let i = 0; i < 70; i++) {

        const piece = document.createElement("span");

        piece.className = "confetti-piece";
        piece.style.left = Math.random() * 100 + "%";
        piece.style.backgroundColor =
            confettiColors[i % confettiColors.length];

        piece.style.animationDelay = Math.random() * 1.2 + "s";
        piece.style.animationDuration = 2 + Math.random() * 1.5 + "s";

        piece.style.transform =
            `rotate(${Math.random() * 360}deg)`;

        confettiContainer.appendChild(piece);

    }

    celebration.classList.remove("d-none");
    celebration.classList.remove("celebration-show");

    void celebration.offsetWidth;

    celebration.classList.add("celebration-show");

    roundTransitionTimeout = setTimeout(function () {

        celebration.classList.add("d-none");
        celebration.classList.remove("celebration-show");

        confettiContainer.innerHTML = "";

        callback();

    }, 3000);

}

// FINISH ROUND
function finishRound(winner) {

    if (gameOver) return;

    gameOver = true;

    clearInterval(timerInterval);

    clearTimeout(blueResultTimeout);
    clearTimeout(redResultTimeout);

    totalBluePower += bluePower;
    totalRedPower += redPower;

    if (winner === null) {

        if (bluePower > redPower) {
            winner = "blue";
        } else if (redPower > bluePower) {
            winner = "red";
        }

    }

    if (winner === "blue") {

        blueRoundWins++;

    } else if (winner === "red") {

        redRoundWins++;

    }

    roundResults.push({
        round: roundNumber,
        bluePower: bluePower,
        redPower: redPower,
        winner: winner
    });

    document.getElementById("blueRoundWins").textContent = blueRoundWins;
    document.getElementById("redRoundWins").textContent = redRoundWins;

    let statusMessage;

    if (winner === "blue") {

        statusMessage = "TEAM A WINS ROUND " + roundNumber + "!";

    } else if (winner === "red") {

        statusMessage = "TEAM B WINS ROUND " + roundNumber + "!";

    } else {

        statusMessage = "ROUND " + roundNumber + " IS A DRAW!";

    }

    document.getElementById("roundStatus").textContent = statusMessage;

    const matchFinished =
        blueRoundWins === 2 ||
        redRoundWins === 2 ||
        roundNumber === MAX_ROUNDS;

    let celebrationWinner = winner;

    if (matchFinished) {

        if (blueRoundWins > redRoundWins) {
            celebrationWinner = "blue";
        } else if (redRoundWins > blueRoundWins) {
            celebrationWinner = "red";
        } else {
            celebrationWinner = null;
        }

    }

    const celebrationMessage = matchFinished
        ? "THE GAME IS FINISHED!"
        : "GET READY FOR THE NEXT ROUND!";

    showWinnerCelebration(
        celebrationWinner,
        celebrationMessage,
        function () {

            if (matchFinished) {

                finishGame();

            } else {

                roundNumber++;
                startRound();

            }

        }
    );

}

// START TIMER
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

        if (gameOver) {

            clearInterval(timerInterval);
            return;

        }

        timeLeft--;

        updateTimerDisplay();

        if (timeLeft <= 0) {

            clearInterval(timerInterval);

            finishRound(null);

        }

    }, 1000);

}

// FINISH GAME
function finishGame() {

    gameOver = true;

    clearInterval(timerInterval);

    clearTimeout(roundTransitionTimeout);

    const finishedScreen = document.getElementById("finishedScreen");

    const winnerTitle = document.getElementById("winnerTitle");
    const winnerMessage = document.getElementById("winnerMessage");
    const winnerIcon = document.getElementById("winnerIcon");

    if (blueRoundWins > redRoundWins) {

        winnerTitle.textContent = "TEAM A WINS!";
        winnerMessage.textContent = "Congratulations Team A!";
        winnerIcon.textContent = "🏆";

    } else if (redRoundWins > blueRoundWins) {

        winnerTitle.textContent = "TEAM B WINS!";
        winnerMessage.textContent = "Congratulations Team B!";
        winnerIcon.textContent = "🏆";

    } else {

        winnerTitle.textContent = "IT'S A DRAW!";
        winnerMessage.textContent = "Both teams played well!";
        winnerIcon.textContent = "🤝";

    }

    document.getElementById("finalBlueWins").textContent = blueRoundWins;
    document.getElementById("finalRedWins").textContent = redRoundWins;

    document.getElementById("finalBluePower").textContent = totalBluePower;
    document.getElementById("finalRedPower").textContent = totalRedPower;

    createScoreboard();

    finishedScreen.classList.remove("d-none");

}

// CREATE SCOREBOARD
function createScoreboard() {

    const scoreboardBody = document.getElementById("scoreboardBody");

    scoreboardBody.innerHTML = "";

    roundResults.forEach(result => {

        const row = document.createElement("tr");

        const roundCell = document.createElement("td");
        const blueCell = document.createElement("td");
        const redCell = document.createElement("td");
        const winnerCell = document.createElement("td");

        roundCell.textContent = "Round " + result.round;
        blueCell.textContent = result.bluePower;
        redCell.textContent = result.redPower;

        if (result.winner === "blue") {

            winnerCell.textContent = "TEAM A";
            winnerCell.style.color = "#0284c7";

        } else if (result.winner === "red") {

            winnerCell.textContent = "TEAM B";
            winnerCell.style.color = "#ef4444";

        } else {

            winnerCell.textContent = "DRAW";

        }

        row.appendChild(roundCell);
        row.appendChild(blueCell);
        row.appendChild(redCell);
        row.appendChild(winnerCell);

        scoreboardBody.appendChild(row);

    });

}

// BLUE NUMBER PAD
document.querySelectorAll(".blue-panel [data-number]").forEach(button => {

    button.addEventListener("click", function () {

        if (gameOver || !blueCurrentQuestion) return;

        blueInput += this.dataset.number;

        blueAnswer.textContent = blueInput;

    });

});

// RED NUMBER PAD
document.querySelectorAll(".red-panel [data-number]").forEach(button => {

    button.addEventListener("click", function () {

        if (gameOver || !redCurrentQuestion) return;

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

    if (gameOver || !blueCurrentQuestion || blueInput === "") {
        return;
    }

    const isCorrect =
        Number(blueInput) === Number(blueCurrentQuestion.correct_answer);

    showAnswerResult("blue", isCorrect);

    if (isCorrect) {

        moveRope("blue");

        if (!gameOver) {
            loadBlueQuestion();
        }

    }

    blueInput = "";

});

// CLEAR RED ANSWER
document.getElementById("redClear").addEventListener("click", function () {

    if (gameOver) return;

    redInput = "";
    redAnswer.textContent = "0";

});

// SUBMIT RED ANSWER
document.getElementById("redSubmit").addEventListener("click", function () {

    if (gameOver || !redCurrentQuestion || redInput === "") {
        return;
    }

    const isCorrect =
        Number(redInput) === Number(redCurrentQuestion.correct_answer);

    showAnswerResult("red", isCorrect);

    if (isCorrect) {

        moveRope("red");

        if (!gameOver) {
            loadRedQuestion();
        }

    }

    redInput = "";

});

// PLAY AGAIN
document.getElementById("playAgainButton").addEventListener("click", function () {

    window.location.reload();

});

// HOME
document.getElementById("homeButton").addEventListener("click", function () {

    window.location.href = "index.html";

});

// START GAME
loadQuestions();
