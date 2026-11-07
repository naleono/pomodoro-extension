let timer = document.getElementById("timer");
const startButton = document.getElementById("start");
const resetButton = document.getElementById("reset");
let statusText = document.getElementById("status");

resetButton.style.display = "none"; // hide reset button
let active = false;

// Empty variable for storing interval ID
let intervalID;

// 25min = 1500 seconds
const startTime = 1500;
let remainingTime = startTime; // time in seconds

displayTime();

function displayTime() {
  let min = Math.floor(remainingTime / 60);
  let sec = remainingTime % 60;
  console.log(remainingTime);
  timer.textContent = min + ":" + sec.toString().padStart(2, "0");
}

console.log("Start time: " + startTime);

function countDown() {
  remainingTime -= 1;

  if (remainingTime == 0) startButton.style.display = "none"; // prevent pausing at 0 sec

  if (remainingTime <= -1) {
    timerEndStatus();
    return;
  }
  displayTime();
}

// Start timer and store ID in variable
function startTimer() {
  displayTime();
  active = true;
  startButton.textContent = "PAUSE";
  resetButton.style.display = "none";
  intervalID = setInterval(countDown, 1000);
}

function pauseTimer() {
  clearInterval(intervalID);
  active = false;
  startButton.textContent = "Continue";

  resetButton.style.display = "block";

  console.log("PAUSED.");
}

function timerEndStatus() {
  clearInterval(intervalID);
  timer.textContent = "DONE!";
  remainingTime = startTime;
  active = false;
  startButton.style.display = "none"; // hide
  resetButton.style.display = "block"; // unhide
  statusText.textContent = "Time for a break :)";
  console.log("done. time for reset. Active status: " + active);
}

function resetTimer() {
  // active = false;
  remainingTime = startTime;
  displayTime();
  startButton.style.display = "block"; // unhide
  startButton.textContent = "Start!";
  resetButton.style.display = "none"; // hide
  statusText.textContent = "Ready to focus :)";
  console.log("Timer Reset to " + timer.textContent);
}

resetButton.addEventListener("click", function () {
  resetTimer();
});

startButton.addEventListener("click", function () {
  // statusText.textContent = "CLICKED!";
  if (!active) {
    startTimer();
    statusText.textContent = "TICKING...";
  } else {
    pauseTimer();
    statusText.textContent = "PAUSED!";
  }
});
