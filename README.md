# LocationTracker

A comprehensive React Native location tracking application that monitors user location, provides inactivity notifications, and maintains a history of visited locations.

## Features

- **Real-time Location Tracking**: Captures user location at configurable intervals (default: 8 seconds)
- **Background Location Support**: Continues tracking when app is in background/closed
- **Inactivity Detection**: Sends push notification after 10 minutes without movement
- **Location History**: View, edit, delete, and share saved locations
- **Interactive Maps**: Open locations in native maps application
- **Configurable Settings**: 
  - Toggle location tracking on/off
  - Adjust location sampling frequency
  - Enable/disable push notifications
  - Configure background tracking
- **Modern UI**: Clean, intuitive interface with emoji icons
- **Data Persistence**: Uses MMKV for fast, secure local storage

## Technical Requirements

- ✅ **Lightweight**: Optimized for performance with minimal dependencies
- ✅ **Well-optimized**: Efficient location tracking with background support
- ✅ **Best practices**: TypeScript, proper error handling, clean architecture
- ✅ **TypeScript**: Fully typed for better development experience
- ✅ **Beautiful UI**: Modern design with good UX

## Architecture

### Services
- **LocationService**: Handles GPS tracking, permissions, and data storage
- **NotificationService**: Manages push notifications and inactivity monitoring
- **Storage**: Fast MMKV-based persistence layer

### Screens
- **LocationListScreen**: Display, edit, delete, and share location history
- **SettingsScreen**: Configure all app behavior and permissions

## Installation & Setup

### Prerequisites
- Node.js >= 18
- React Native development environment setup
- iOS: Xcode 14+ and CocoaPods
- Android: Android Studio and SDK

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd LocationTracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **iOS Setup**
   ```bash
   cd ios && pod install && cd ..
   ```

4. **Start Metro Bundler**
   ```bash
   npm start
   ```

5. **Run the app**
   ```bash
   # iOS
   npm run ios
   
   # Android
   npm run android
   ```

## Permissions

### iOS (Info.plist)
The app requires these location permissions:
- `NSLocationWhenInUseUsageDescription`
- `NSLocationAlwaysAndWhenInUseUsageDescription` 
- `NSLocationAlwaysUsageDescription`

### Android (AndroidManifest.xml)
- `ACCESS_FINE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION`
- `RECEIVE_BOOT_COMPLETED` (for background tracking)

## Usage

1. **Enable Tracking**: Open Settings and toggle "Location Tracking" on
2. **Grant Permissions**: Allow location and notification permissions when prompted
3. **Configure Interval**: Set how often to capture location (1-300 seconds)
4. **Background Tracking**: Enable to continue tracking when app is closed
5. **View History**: Check Locations tab to see captured coordinates
6. **Manage Locations**: Edit coordinates, view on map, share, or delete entries

## Key Features Explained

### Location Tracking
- Captures GPS coordinates at user-defined intervals
- Automatically detects movement vs. stationary periods
- Supports both foreground and background tracking
- Handles permission requests gracefully

### Inactivity Monitoring
- Monitors user movement using GPS data
- Calculates distance between location points
- Sends push notification after 10 minutes of no movement
- User can tap notification to stop tracking

### Location Management
- **View**: See all captured locations with timestamps and accuracy
- **Edit**: Modify latitude/longitude coordinates
- **Map**: Open location in device's native maps app
- **Share**: Send location details via any sharing app
- **Delete**: Remove individual locations or clear all

### Settings Management
- **Tracking Toggle**: Enable/disable location capture
- **Interval Control**: Adjust frequency from 1-300 seconds
- **Background Mode**: Continue tracking when app is backgrounded
- **Notifications**: Control inactivity alerts
- **Permissions**: Easy access to permission requests

## Technical Implementation

### Location Service
```typescript
class LocationService {
  static async startTracking(): Promise<void>
  static stopTracking(): void
  static async captureLocation(): Promise<void>
  static saveLocation(location: LocationPoint): void
  // ... more methods
}
```

### Data Models
```typescript
interface LocationPoint {
  id: string;
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy?: number;
}

interface AppSettings {
  notificationsEnabled: boolean;
  locationInterval: number;
  trackingEnabled: boolean;
  backgroundTrackingEnabled: boolean;
}
```

## Dependencies

### Core
- `react-native`: 0.81.4
- `@react-navigation/native`: Navigation framework
- `@react-native-community/geolocation`: GPS access
- `react-native-mmkv`: Fast storage
- `react-native-background-fetch`: Background processing

### UI & Maps
- `react-native-maps`: Map integration  
- `react-native-safe-area-context`: Safe area handling

### Notifications
- `react-native-push-notification`: Local notifications
- `@react-native-community/push-notification-ios`: iOS support

## Troubleshooting

### Location Not Capturing
1. Check if permissions are granted in device settings
2. Ensure location services are enabled system-wide
3. Verify GPS signal strength
4. Check console logs for error messages

### Background Tracking Issues
1. Ensure background app refresh is enabled
2. Check battery optimization settings
3. Verify background location permission is granted
4. Test on physical device (not simulator)

### Notifications Not Working
1. Grant notification permissions when prompted
2. Check device notification settings
3. Ensure app is not in Do Not Disturb mode
4. Test on physical device

## Development

### Project Structure
```
src/
├── navigation/     # App navigation setup
├── screens/        # UI screens
├── components/     # Reusables components
├── hooks/          # Custom hooks
├── services/       # Business logic services
└── types/          # TypeScript type definitions
```

### Adding Features
1. Update relevant service (LocationService, NotificationService)
2. Modify UI screens as needed
3. Update TypeScript types
4. Test on both iOS and Android
5. Update README documentation

## License

This project is licensed under the MIT License.

