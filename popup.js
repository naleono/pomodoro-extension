console.log("This is a popup!");

// * Learn JavaScript event handling, Date.now(), and setInterval(). Implement Start, Pause, and Reset in an open popup.
let timer = document.getElementById("timer");
let pause = document.getElementById("pause");
const startButton = document.getElementById("start");
let statusText = document.getElementById("status");
let active = false;

// 25min = 1500 seconds
const startTime = 5;
let remainingTime = startTime;

// Empty variable for storing interval ID
let intervalID;

displayTime();

function displayTime() {
  console.log(remainingTime);
  let min = Math.floor(remainingTime / 60);
  let sec = remainingTime % 60;
  timer.textContent = min + ":" + sec.toString().padStart(2, "0");
}

console.log("Start time: " + startTime);

function countDown() {
  remainingTime -= 1;
  if (remainingTime <= -1) {
    clearInterval(intervalID);
    timer.textContent = "DONE!";
    remainingTime = startTime;
    active = false;
    console.log("done. time reset. Active status: " + active);
    return;
  }
  displayTime();
}

// Start timer and store ID in variable
function startTimer() {
  displayTime();
  active = true;
  startButton.textContent = "PAUSE";
  intervalID = setInterval(countDown, 1000);

  // testing
  //   countDown();
}

function pauseTimer() {
  clearInterval(intervalID);
  active = false;
  startButton.textContent = "Continue";
}

startButton.addEventListener("click", function () {
  // statusText.textContent = "CLICKED!";
  if (!active) {
    startTimer();
    statusText.textContent = "TICKING...";
  } else {
    pauseTimer();
    statusText.textContent = "PAUSED!";
  }

  // testing
  // startTimer();
});
