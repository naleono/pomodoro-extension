# Pomodoro Timer - Browser Extension

A lightweight browser extension designed to improve productivity through 25-minute focused work sessions using the Pomodoro Technique.

## Screenshots

|                  Idle                   |                  Running                   |                  Paused                   |
| :-------------------------------------: | :----------------------------------------: | :---------------------------------------: |
| <img src="images/idle.png" width="220"> | <img src="images/running.png" width="220"> | <img src="images/paused.png" width="220"> |

## Features

- 25-minute focus timer
- Start, pause, continue, and reset controls
- Timer state persistence when timer popup window is closed
- Browser notifications when a focus session ends

## Installation

1. Clone or download this repository
2. Open `chrome://extensions` in Chrome or `brave://extensions` in Brave
3. Enable Developer Mode.
4. Click "Load unpacked"
5. Select the directory containing `manifest.json`
6. Open the extension from the browser toolbar.

## Technologies Used

- JavaScript
- HTML
- Manifest V3
- WebExtensions APIs
  - Storage API
  - Alarms API
  - Notifications API

## Technical Implementation

- Uses timestamp-based countdown logic with `Date.now()` to maintain timer accuracy.
- Uses the Storage API (`storage.session`) to persist and restore timer state across popup closures within a browser session.
- Implements a background service worker and the Alarms API to handle timer completion independently of the popup.
- Uses the Notifications API to notify users when a focus session ends.
- Implements error-handling and recovery flows for storage and alarm operations.

## Future Improvements

- Customizable focus session durations
- Configurable break timers
- Session history and productivity statistics
