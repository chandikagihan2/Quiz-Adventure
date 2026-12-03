const ropeMarker = document.getElementById("ropeMarker");

let ropePosition = 50;
let bluePower = 0;
let redPower = 0;
let gameOver = false;

function pullBlue() {

    if (gameOver) return;

    if (ropePosition > 5) {
        ropePosition -= 5;
        bluePower++;
    }

    updateGame();
}

function pullRed() {

    if (gameOver) return;

    if (ropePosition < 95) {
        ropePosition += 5;
        redPower++;
    }

    updateGame();
}

function updateGame() {

    ropeMarker.style.left = ropePosition + "%";

    document.getElementById("bluePower").textContent = bluePower;
    document.getElementById("redPower").textContent = redPower;

    if (ropePosition <= 5) {
        gameOver = true;
        alert("BLUE TEAM WINS!");
    }

    if (ropePosition >= 95) {
        gameOver = true;
        alert("RED TEAM WINS!");
    }
}