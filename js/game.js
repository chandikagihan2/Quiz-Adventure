const savedSettings = localStorage.getItem("gameSettings");

const gameSettings = JSON.parse(savedSettings);

document.getElementById("students").textContent =
    "Students: " + gameSettings.students;

document.getElementById("grade").textContent =
    "Grade: " + gameSettings.grade;

document.getElementById("timer").textContent =
    "Timer: " + gameSettings.timer + " seconds";

document.getElementById("rounds").textContent =
    "Rounds: " + gameSettings.rounds;

const ropeMarker = document.getElementById("ropeMarker");

let ropePosition = 50;

function pullBlue() {

    if (ropePosition > 5) {
        ropePosition -= 5;
    }

    ropeMarker.style.left = ropePosition + "%";

}

function pullRed() {

    if (ropePosition < 95) {
        ropePosition += 5;
    }

    ropeMarker.style.left = ropePosition + "%";
    checkWinner();

}  

// Rope Movement

const ropeMarker = document.getElementById("ropeMarker");

let ropePosition = 50;

function pullBlue() {

    if (ropePosition > 5) {
        ropePosition -= 5;
    }

    ropeMarker.style.left = ropePosition + "%";
}

function pullRed() {

    if (ropePosition < 95) {
        ropePosition += 5;
    }

    ropeMarker.style.left = ropePosition + "%";
}

function resetRope() {

    ropePosition = 50;

    ropeMarker.style.left = "50%";

}

let bluePower = 0;
let redPower = 0;

function updatePower() {

    document.getElementById("bluePower").textContent = bluePower;

    document.getElementById("redPower").textContent = redPower;

}

function checkWinner() {

    if (ropePosition <= 5) {

        alert("BLUE TEAM WINS!");

    } else if (ropePosition >= 95) {

        alert("RED TEAM WINS!");

    }

}