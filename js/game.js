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

// BLUE TEAM
let blueInput = "";

const blueAnswer = document.getElementById("blueAnswer");

document.querySelectorAll(".blue-panel [data-number]").forEach(button => {

    button.addEventListener("click", function () {

        blueInput += this.dataset.number;

        blueAnswer.textContent = blueInput;

    });

});

// RED TEAM
let redInput = "";

const redAnswer = document.getElementById("redAnswer");

document.querySelectorAll(".red-panel [data-number]").forEach(button => {

    button.addEventListener("click", function () {

        redInput += this.dataset.number;

        redAnswer.textContent = redInput;

    });

});

// CLEAR BLUE ANSWER
document.getElementById("blueClear").addEventListener("click", function () {

    blueInput = "";
    blueAnswer.textContent = "0";

});


// SUBMIT BLUE ANSWER
document.getElementById("blueSubmit").addEventListener("click", function () {

    if (blueInput === "") {
        alert("Please enter your answer!");
        return;
    }

    if (Number(blueInput) === 10) {

        alert("Correct Answer!");

        ropePosition -= 5;
        ropeMarker.style.left = ropePosition + "%";

    } else {

        alert("Wrong Answer!");

    }

    blueInput = "";
    blueAnswer.textContent = "0";
});

// CLEAR RED ANSWER
document.getElementById("redClear").addEventListener("click", function () {

    redInput = "";
    redAnswer.textContent = "0";

});

// CLEAR RED ANSWER
document.getElementById("redClear").addEventListener("click", function () {

    redInput = "";
    redAnswer.textContent = "0";

});


// SUBMIT RED ANSWER
document.getElementById("redSubmit").addEventListener("click", function () {

    if (redInput === "") {
        alert("Please enter your answer!");
        return;
    }

    if (Number(redInput) === 18) {

        alert("Correct Answer!");

        ropePosition += 5;
        ropeMarker.style.left = ropePosition + "%";

    } else {

        alert("Wrong Answer!");

    }

    redInput = "";
    redAnswer.textContent = "0";

});