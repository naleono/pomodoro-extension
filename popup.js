console.log("This is a popup!");

// * Learn JavaScript event handling, Date.now(), and setInterval(). Implement Start, Pause, and Reset in an open popup.
let timer = document.getElementById("timer");
const startButton = document.getElementById("start");
let statusText = document.getElementById("status");


function startTimer () {
    const message = document.createElement("p");
    message.textContent = "Inside startTimer!";
    document.body.appendChild(message);
}

startButton.addEventListener("click", function () {
    statusText.textContent = "CLICKED!";
    startTimer();

});