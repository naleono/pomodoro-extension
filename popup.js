let timer = document.getElementById("timer");
const startButton = document.getElementById("start");
const resetButton = document.getElementById("reset");
let statusText = document.getElementById("status");

resetButton.style.display = "none"; // hide reset button
let active = false;
let started = false;

// Empty variable for storing interval ID
let intervalID;

// store finish time and compare it with the current time using Date.now().

// 25min = 1500 seconds
const startTimerDuration = 1500;
let remainingTime = startTimerDuration; // time in seconds
let finishTimestamp;

startButton.style.display = "none"; // hide [Prevents Start btn from showing before loadTime() finishes.]
loadTime();

function displayTime() {
  let min = Math.floor(remainingTime / 60);
  let sec = remainingTime % 60;
  console.log("inside displayTime(): " + remainingTime);
  timer.textContent = min + ":" + sec.toString().padStart(2, "0");
}

console.log("Start time duration: " + startTimerDuration);

function countDown() {
  remainingTime = Math.ceil((finishTimestamp - Date.now()) / 1000);

  console.log("-- inside countDown(), remainingTime: ", remainingTime);

  if (remainingTime == 0) startButton.style.display = "none"; // prevent pausing at 0 sec

  if (remainingTime <= -1) {
    timerEndStatus();
    return;
  }
  displayTime();
}

// Start timer and store ID in variable
function startTimer() {
  // displayTime();

  active = true;
  startButton.textContent = "PAUSE";
  resetButton.style.display = "none";
  intervalID = setInterval(countDown, 1000);
}

async function saveTime() {
  console.log("attempting to save to storage...");

  await chrome.storage.session.set({
    finishTimestamp: finishTimestamp,
    remainingTime: remainingTime,
  });
  console.log(
    "finish timestamp, & remainingTime saved!\n<----------------------------------------->",
  );
}

async function loadTime() {
  console.log("attempting to retrieve from storage...");

  const result = await chrome.storage.session.get();
  console.log(
    `timestamps retrieved -> finishTimestamp: ${result.finishTimestamp} | remainingTime: ${result.remainingTime}`,
  );

  if (result.finishTimestamp == undefined) {
    console.log("started status: ", started);
    startButton.style.display = "block"; // unhide
    console.log("start button loaded.");
  } else {
    started = true;
    startButton.style.display = "block"; // unhide
    startButton.textContent = "Continue";
    resetButton.style.display = "block"; // unhide
    remainingTime = result.remainingTime;
    console.log("inside loadTime(): remainingTime is ", remainingTime);
  }

  displayTime();
}

function pauseTimer() {
  console.log("****** PAUSED.");
  clearInterval(intervalID);
  active = false;
  startButton.textContent = "Continue";

  resetButton.style.display = "block"; // unhide

  remainingTime = Math.ceil((finishTimestamp - Date.now()) / 1000);

  // Save remaining time?
  saveTime();
}

function timerEndStatus() {
  clearInterval(intervalID);
  timer.textContent = "DONE!";
  remainingTime = startTimerDuration;
  active = false;
  startButton.style.display = "none"; // hide
  resetButton.style.display = "block"; // unhide
  statusText.textContent = "Time for a break :)";
  console.log("done. time for reset. Active status: " + active);
}

async function resetTimer() {
  resetButton.style.display = "none"; // hide
  const result = await chrome.storage.session.clear();
  if (result == undefined) {
    console.log("Storage cleared!");
  } else {
    console.error("Storage not cleared. Timer not reset.");
  }
  remainingTime = startTimerDuration;
  started = false;
  displayTime();
  console.log("<----------------------------------------->");
  startButton.style.display = "block"; // unhide
  startButton.textContent = "Start!";
  statusText.textContent = "Ready to focus :)";
}

resetButton.addEventListener("click", function () {
  resetTimer();
});

// Testing purposes
function createDataButton() {
  if (!document.getElementById("viewDataButton")) {
    const viewDataButton = document.createElement("button");
    viewDataButton.textContent = "Data (ONLY use when paused)";
    viewDataButton.id = "viewDataButton";
    document.body.appendChild(viewDataButton);

    viewDataButton.addEventListener("click", async () => {
      console.log("* Data bttn pressed, attempting to retrieve from storage *");
      const result = await chrome.storage.session.get();
      console.log(
        `timestamps retrieved -> finishTimestamp: ${result.finishTimestamp} | remainingTime: ${result.remainingTime}`,
      );
    });
  }
}
createDataButton();

startButton.addEventListener("click", function () {
  // statusText.textContent = "CLICKED!";

  // Chrome alarms - to do
  // const minutes = parseFloat(event.target.value);
  // chrome.action.setBadgeText({ text: "ON" });
  // chrome.alarms.create({ delayInMinutes: minutes });
  // chrome.storage.sync.set({ minutes: minutes });
  // window.close();

  if (!active) {
    if (!started) {
      // If first time starting timer
      const firstTimestamp = Date.now();
      console.log("firstTimestamp: ", firstTimestamp);

      finishTimestamp = firstTimestamp + startTimerDuration * 1000;
      console.log("calculated finishTimestamp: ", finishTimestamp);

      console.log(
        "CALCULATED DURATION: ",
        (finishTimestamp - firstTimestamp) / 1000,
      );
      saveTime();
      startTimer();
      statusText.textContent = "TICKING...";
      started = true;
    } else {
      // Otherwise, continue from pause
      finishTimestamp = Date.now() + remainingTime * 1000;
      startTimer();
      statusText.textContent = "TICKING...";
    }
  } else {
    pauseTimer();
    statusText.textContent = "PAUSED!";
  }
});
