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