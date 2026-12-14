
const ropeMarker = document.getElementById("ropeMarker");

const savedGameSettings = JSON.parse(
    localStorage.getItem("gameSettings") || "{}"
);

const selectedGrade = savedGameSettings.grade;

const API_URL = "http://localhost:3000/api/questions";

let ropePosition = 50;
let bluePower = 0;
let redPower = 0;
let gameOver = false;

let blueInput = "";
let redInput = "";

let blueCurrentQuestion = null;
let redCurrentQuestion = null;

let questions = [];
let timeLeft = (Number(savedGameSettings.timer) || 5) * 60;
let timerInterval;

const blueAnswer = document.getElementById("blueAnswer");
const redAnswer = document.getElementById("redAnswer");

const blueQuestion = document.getElementById("blueQuestion");
const redQuestion = document.getElementById("redQuestion");

let blueResultTimeout;
let redResultTimeout;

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

        answerDisplay.textContent = "0";
        answerDisplay.style.color = "";

    }, 1000);

    if (team === "blue") {
        blueResultTimeout = timeout;
    } else {
        redResultTimeout = timeout;
    }

}

// LOAD QUESTIONS FROM DATABASE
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

        loadBlueQuestion();
        loadRedQuestion();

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

    checkWinner();

}

// CHECK WINNER
function checkWinner() {

    if (ropePosition <= 5 && !gameOver) {

        gameOver = true;
        clearInterval(timerInterval);

        alert("BLUE TEAM WINS!");

    } else if (ropePosition >= 95 && !gameOver) {

        gameOver = true;
        clearInterval(timerInterval);

        alert("RED TEAM WINS!");

    }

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

// TIMER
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
            gameOver = true;

            if (bluePower > redPower) {

                alert("TIME UP! BLUE TEAM WINS!");

            } else if (redPower > bluePower) {

                alert("TIME UP! RED TEAM WINS!");

            } else {

                alert("TIME UP! IT'S A DRAW!");

            }

        }

    }, 1000);

}

// START GAME
async function startGame() {

    await loadQuestions();

    if (questions.length > 0) {
        startTimer();
    }

}

startGame();
