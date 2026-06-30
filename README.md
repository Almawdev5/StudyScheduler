# Study Scheduler

A cross-platform mobile application built with React Native and Expo for managing study schedules, tracking progress, and achieving learning goals.

## Features

- **Home Screen**: Dashboard for quick access and overview
- **Calendar View**: Track study sessions on a calendar
- **Study Timer**: Pomodoro-style study timer for focused work sessions
- **Goals Management**: Set and track learning goals
- **Statistics**: View detailed progress analytics and charts
- **Export Data**: Export your study data for backup or analysis
- **Dark Mode Support**: Automatic theme switching based on system preferences
- **Push Notifications**: Stay updated with study reminders
- **Offline Support**: Full functionality without internet connection

## Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: React Navigation (Bottom Tab Navigator)
- **Storage**: AsyncStorage for local data persistence
- **UI Components**: Expo Vector Icons, React Native Calendars, React Native Chart Kit
- **Notifications**: Expo Notifications
- **Styling**: React Native (Native components)

## Requirements

- Node.js 18+ and npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- For Android: Android SDK (Android Studio)
- For iOS: Xcode (macOS only)
- EAS CLI for building (`npm install -g eas-cli`)

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Choose your platform:
   - **Android**: Press `a` or run `npm run android`
   - **iOS**: Press `i` or run `npm run ios`
   - **Web**: Run `npm run web`

## Project Structure

```
StudyScheduler/
├── src/
│   ├── components/       # Reusable UI components
│   ├── screens/         # Screen components
│   │   ├── HomeScreen.js
│   │   ├── CalendarScreen.js
│   │   ├── TimerScreen.js
│   │   ├── GoalsScreen.js
│   │   ├── StatsScreen.js
│   │   └── ExportScreen.js
│   └── storage/
│       ├── notifications.js  # Push notification configuration
│       └── theme.js         # Theme provider and utilities
├── assets/              # App icons, splash screen, favicon
├── android/            # Android native code
├── App.js              # Root app component
├── app.json            # Expo configuration
├── eas.json            # EAS Build configuration
└── package.json        # Dependencies and scripts
```

## Building for Production

### Android
```bash
eas build --platform android --auto-submit
```

### iOS
```bash
eas build --platform ios --auto-submit
```

### Both Platforms
```bash
eas build --platform all --auto-submit
```

## Configuration

### EAS Build Settings
The project uses EAS Build for automated app compilation and distribution:
- **Development**: Internal distribution with dev client
- **Preview**: Internal distribution for testing
- **Production**: Optimized build for app stores with auto-increment versioning

### App Configuration (app.json)
- **Project ID**: `e8a0d390-b898-4e1d-a192-4e728893a0e5`
- **Android Package**: `com.almawtadele.studyscheduler`
- **Version**: 1.0.0
- **Orientation**: Portrait
- **Brand Color**: #6C63FF

## Development Scripts

```bash
npm start        # Start development server
npm run android  # Run on Android emulator/device
npm run ios      # Run on iOS simulator/device
npm run web      # Run in web browser
```

## Deployment Checklist

Before submitting to app stores:

- [ ] Test all features on both Android and iOS devices
- [ ] Verify push notifications work correctly
- [ ] Test offline functionality (airplane mode)
- [ ] Confirm dark/light theme switching
- [ ] Check data export functionality
- [ ] Verify app performance and loading times
- [ ] Update version number in `package.json` and `app.json`
- [ ] Test with EAS Build production configuration
- [ ] Review and comply with app store guidelines
- [ ] Prepare app store descriptions and screenshots
- [ ] Test on multiple device sizes and OS versions

## Data Storage

All user data is stored locally on the device using AsyncStorage. No data is sent to external servers by default. Ensure compliance with privacy regulations.

## Known Limitations

- Currently offline-first (local storage only)
- Notifications require device permissions
- Android package name is locked to `com.almawtadele.studyscheduler`

## Support

For issues or questions, review the code structure and ensure all dependencies are properly installed.

## License

Private project - All rights reserved.

---

**Version**: 1.0.0  
**Last Updated**: 2026-07-01
