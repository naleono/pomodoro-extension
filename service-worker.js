browser.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "pom-alarm") {
    console.log("****************** TIMER FINISHED WOOHOOO!!!");

    browser.notifications.create("timer-done", {
      type: "basic",
      iconUrl: browser.runtime.getURL("images/tomato_icon.png"),
      title: "Timer is done!",
      message: "Time for a break :)",
    });
  }
});
