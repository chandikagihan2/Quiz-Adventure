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

    console.log("Students:", totalStudents);
    console.log("Grade:", selectedGrade);
    console.log("Timer:", selectedTimer);
    console.log("Rounds:", selectedRounds);

    console.log("Game Starting!");
}

startButton.addEventListener("click", function () {
    startGame();
});