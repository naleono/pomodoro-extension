console.log("This is a popup!");

// * Learn JavaScript event handling, Date.now(), and setInterval(). Implement Start, Pause, and Reset in an open popup.
let timer = document.getElementById("timer");
const startButton = document.getElementById("start");
let statusText = document.getElementById("status");

let active = false;

// 25min = 1500 seconds
const startTime = 65;
let remainingTime = startTime;

// Empty variable for storing interval ID
let intervalID;

function displayTime() {
  console.log(remainingTime);
  let min = Math.floor(remainingTime / 60);
  let sec = remainingTime % 60;
  timer.innerHTML = min + ":" + sec.toString().padStart(2, "0");
}

console.log("Start time: " + startTime);

function countDown() {
  if (remainingTime <= 0) {
    displayTime();
    // timer.innerHTML = "DONE!";
    clearInterval(intervalID);
    active = false;
    remainingTime = startTime;
    console.log("done. time reset. Active status: " + active);
    return;
  }
  displayTime();
  remainingTime -= 1;
}

// Start timer and store ID in variable
function startTimer() {
  active = true;
  intervalID = setInterval(countDown, 1000);

  // testing
  //   countDown();
}

// function stopTimer() {
//   clearInterval(intervalID);
// }

startButton.addEventListener("click", function () {
  statusText.textContent = "CLICKED!";
  if (!active) {
    startTimer();
  } else {
    console.log("timer already active");
  }

  // testing
  // startTimer();
});
