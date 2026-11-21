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

// 25min = 1500 seconds
const startTimerDuration = 9;
// console.log("Start time duration: " + startTimerDuration);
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
async function startTimer() {
  // active = true;

  const succeeded = await createAlarm();
  if (!succeeded) {
    return; // exit event listener
  }

  startButton.style.display = "block"; // unhide
  startButton.textContent = "PAUSE";
  resetButton.style.display = "none";
  intervalID = setInterval(countDown, 1000);
}

// Create alarm
async function createAlarm() {
  console.log("CREATED ALARM 😈");
  try {
    await browser.alarms.create("pom-alarm", {
      when: finishTimestamp,
    });
    return true;
  } catch (err) {
    console.error(err);
    clearInterval(intervalID);
    active = false;
    const succeeded = await saveTime();

    if (!succeeded) {
      statusText.textContent =
        "Alarm creation & saving to storage failed failed. Reset timer.";
    } else {
      statusText.textContent = "Alarm creation failed. Reset timer.";
    }

    startButton.style.display = "none";
    resetButton.style.display = "block"; // unhide
    resetButton.textContent = "Reset";

    return false;
  }
}

async function delayAlarm() {
  const alarm = await browser.alarms.get("pom-alarm");
  if (!alarm) return false;

  return await browser.alarms.clear("pom-alarm");
}

async function saveTime() {
  console.log("attempting to save to storage...");

  try {
    startButton.style.display = "none";
    await chrome.storage.session.set({
      finishTimestamp: finishTimestamp,
      remainingTime: remainingTime,
      active: active,
      started: started,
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

  return true;
}

async function loadTime() {
  console.log("attempting to retrieve from storage...");
  let result;

  try {
    result = await chrome.storage.session.get();
    console.log(
      `timestamps retrieved -> finishTimestamp: ${result.finishTimestamp} | remainingTime: ${result.remainingTime} | active: ${result.active} | started: ${result.started}`,
    );
    finishTimestamp = result.finishTimestamp;
    active = result.active;
    started = result.started;
  } catch (err) {
    console.log(err);
    statusText.textContent = "Loading failed. Please retry.";
    retryLoadButton.hidden = false; // show
    return; // exit method
  }

  timerDiv.hidden = false; // show
  if (result.finishTimestamp == undefined) {
    // CASE 1: BRAND NEW TIMER
    started = false;
    active = false;
    console.log("CASE 1: BRAND NEW....................");
    console.log("started status: ", started);
    startButton.style.display = "block"; // unhide
    statusText.textContent = "Ready to focus :)";
  } else if (result.active == true) {
    // CASE 2: STARTED, CURRENTLY TICKING
    console.log("CASE 2: CURRENTLY TICKING ;)....................");
    // do something - need to load start button (labeled as 'pause')
    statusText.textContent = "TICKING...";
    remainingTime = Math.ceil((finishTimestamp - Date.now()) / 1000);
    console.log("inside loadTime(): remainingTime is ", remainingTime);
    if (remainingTime <= 0) {
      timerEndStatus();
      return;
    }
    await startTimer();
  } else {
    // CASE 3: STARTED, PAUSED
    // started = true; // i dont think i need this line *
    console.log("CASE 3: CURRENTLY PAUSED....................");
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

  delayAlarm();

  clearInterval(intervalID);
  active = false;

  remainingTime = Math.ceil((finishTimestamp - Date.now()) / 1000);

  const succeeded = await saveTime();

  if (succeeded) {
    startButton.style.display = "block"; // unhide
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
      active = true;
      started = true;
      const succeeded = await saveTime();
      if (!succeeded) {
        return; // exit event listener
      } else {
        statusText.textContent = "TICKING...";
        await startTimer();
      }
    } else {
      // Otherwise, continuing from pause
      finishTimestamp = Date.now() + remainingTime * 1000;
      console.log("inside listener HEHEHEH: ", finishTimestamp);
      active = true;
      const succeeded = await saveTime();
      if (!succeeded) {
        return; // exit event listener
      } else {
        statusText.textContent = "TICKING...";
        await startTimer();
      }
    }
  } else {
    pauseTimer();
  }
});
