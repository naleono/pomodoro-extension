// browser.runtime.onInstalled.addListener(async ({ reason }) => {
//   // Create an alarm so we have something to look at in the demo
//   await browser.alarms.create("demo-default-alarm", {
//     delayInMinutes: 2 / 60,
//     periodInMinutes: 15 / 60,
//     persistAcrossSessions: true,
//   });

//   chrome.action.setBadgeText({
//     text: "DONE",
//   });
// });

browser.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "pom-alarm") {
    console.log("****************** TIMER FINISHED WOOHOOO!!!");

    browser.notifications.create("timer-done", {
      type: "basic",
      iconUrl: browser.runtime.getURL("hello_extensions.png"),
      title: "Timer is done!",
      message: "Time for a break :)",
    });
  }
});
