const studentInput = document.getElementById("studentCount");
const gradeInput = document.getElementById("grade");
const timerInput = document.getElementById("timer");
const roundsInput = document.getElementById("rounds");

const startButton = document.getElementById("startGame");

function startGame() {

    const totalStudents = Number(studentInput.value);
    const selectedGrade = Number(gradeInput.value);
    const selectedTimer = Number(timerInput.value);
    const selectedRounds = Number(roundsInput.value);

    const gameSettings = {
        students: totalStudents,
        grade: selectedGrade,
        timer: selectedTimer,
        rounds: selectedRounds
    };

    localStorage.setItem("gameSettings", JSON.stringify(gameSettings));

    window.location.href = "game.html";
}

startButton.addEventListener("click", function () {
    startGame();
});