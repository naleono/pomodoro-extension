let timerDiv = document.getElementById("timer-div");
let timer = document.getElementById("timer");
const startButton = document.getElementById("start");
const resetButton = document.getElementById("reset");
const retryLoadButton = document.getElementById("retry-load");
let statusText = document.getElementById("status");

resetButton.style.display = "none"; // hide reset button
let active = false;
let started = false;

// Empty variable for storing interval ID
let intervalID;

// store finish time and compare it with the current time using Date.now().

// 25min = 1500 seconds
const startTimerDuration = 1500;
console.log("Start time duration: " + startTimerDuration);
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
  active = true;
  startButton.textContent = "PAUSE";
  resetButton.style.display = "none";
  intervalID = setInterval(countDown, 1000);
}

async function saveTime() {
  console.log("attempting to save to storage...");

  try {
    startButton.style.display = "none";
    await chrome.storage.session.set({
      finishTimestamp: finishTimestamp,
      remainingTime: remainingTime,
    });
  } catch (err) {
    console.log(err);
    clearInterval(intervalID);
    active = false;
    startButton.style.display = "none";
    resetButton.style.display = "block"; // unhide
    resetButton.textContent = "Reset";
    statusText.textContent = "Saving to storage failed. Reset timer.";
    return false; // exit method
  }
  console.log(
    "finish timestamp, & remainingTime saved!\n<----------------------------------------->",
  );
  startButton.style.display = "block";
  return true;
}

async function loadTime() {
  console.log("attempting to retrieve from storage...");
  let result;

  try {
    result = await chrome.storage.session.get();
    console.log(
      `timestamps retrieved -> finishTimestamp: ${result.finishTimestamp} | remainingTime: ${result.remainingTime}`,
    );
  } catch (err) {
    console.log(err);
    statusText.textContent = "Loading failed. Please retry.";
    retryLoadButton.hidden = false; // show
    return; // exit method
  }

  timerDiv.hidden = false; // show
  if (result.finishTimestamp == undefined) {
    console.log("started status: ", started);
    startButton.style.display = "block"; // unhide
    console.log("start button loaded.");
    statusText.textContent = "Ready to focus :)";
  } else {
    started = true;
    statusText.textContent = "PAUSED!";
    startButton.style.display = "block"; // unhide
    startButton.textContent = "Continue";
    resetButton.style.display = "block"; // unhide
    remainingTime = result.remainingTime;
    console.log("inside loadTime(): remainingTime is ", remainingTime);
  }

  displayTime();
}

retryLoadButton.addEventListener("click", function () {
  retryLoadButton.hidden = true;
  loadTime();
});

async function pauseTimer() {
  console.log("****** PAUSED.");
  clearInterval(intervalID);
  active = false;

  remainingTime = Math.ceil((finishTimestamp - Date.now()) / 1000);

  const succeeded = await saveTime();

  if (succeeded) {
    statusText.textContent = "PAUSED!";
    startButton.textContent = "Continue";
    resetButton.style.display = "block"; // unhide
  }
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
  startButton.style.display = "none"; // hide
  resetButton.style.display = "none"; // hide

  try {
    await chrome.storage.session.clear();
  } catch (err) {
    console.error(err);
    resetButton.style.display = "block"; // show
    resetButton.textContent = "Reset failed. Retry?";
    return; // exit method
  }

  console.log("Storage cleared!");
  remainingTime = startTimerDuration;
  started = false;
  displayTime();
  console.log("<----------------------------------------->");
  startButton.style.display = "block"; // unhide
  startButton.textContent = "Start!";
  resetButton.textContent = "RESET"; // reset RESET button just in case of failed attempt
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

startButton.addEventListener("click", async function () {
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
      const succeeded = await saveTime();
      if (!succeeded) {
        return; // exit event listener
      } else {
        startTimer();
      }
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
  }
});
