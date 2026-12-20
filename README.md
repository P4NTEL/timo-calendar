# Timo Calendar

A mobile calendar app built with React Native and Expo. Tap a day, add an event and get a reminder when it starts.

<img src="images/calendar.png" alt="December 2026 with an event on the 21st" width="280">

## Features

- Monthly calendar with a dot on every day that has events
- Events with a title, details and a time, sorted by time
- A reminder notification at the time of each event
- Events are saved on the device, so they are still there after closing the app

## Built with

React Native, Expo, Expo Router, react-native-calendars, Expo Notifications and AsyncStorage.

## Run it

You need [Node.js](https://nodejs.org) and an Android emulator or a phone with Expo.

```bash
npm install
npx expo start
```

The web version is only for a quick preview: choosing a time and reminders need a phone or an emulator.

## Tests

```bash
npm test
```

## How it is organised

| File | What it does |
|---|---|
| `app/index.js` | The calendar screen and the form for adding events |
| `lib/events.js` | Sorting, times and reminder dates, kept separate so they are easy to test |
| `lib/storage.js` | Saves and loads the events |
| `test/events.test.mjs` | Tests for the calendar logic |

## Next steps

- Edit and delete events
- Repeating events
