
const audioContext = new (
    window.AudioContext || window.webkitAudioContext
)();

function playSound(frequency, duration, type = "sine") {

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gainNode.gain.setValueAtTime(
        0.3,
        audioContext.currentTime
    );

    gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        audioContext.currentTime + duration
    );

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function playCorrectSound() {
    playSound(700, 0.15);
    setTimeout(() => playSound(1000, 0.2), 150);
}

function playWrongSound() {
    playSound(250, 0.3, "triangle");
}
