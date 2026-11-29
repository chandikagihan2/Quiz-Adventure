const studentInput = document.getElementById("studentCount");
const gradeInput = document.getElementById("grade");

const startButton = document.getElementById("startGame");

function startGame() {
    console.log(studentInput.value);
    console.log(gradeInput.value);
    console.log("Game Starting!");
}

startButton.addEventListener("click", function () {
    startGame();
});