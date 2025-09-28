import BackgroundFetch from 'react-native-background-fetch';
import Geolocation from '@react-native-community/geolocation';
import { setItem, getItem } from './storage';
import { Platform, PermissionsAndroid, Alert } from 'react-native';

export interface LocationPoint {
  id: string;
  latitude: number;
  longitude: number;
  timestamp: number;
  accuracy?: number;
}

export interface AppSettings {
  notificationsEnabled: boolean;
  locationInterval: number; // in seconds
  trackingEnabled: boolean;
  backgroundTrackingEnabled: boolean;
  inactivityIntervalMinutes: number; // in minutes
}

const LOCATIONS_KEY = 'locations';
const SETTINGS_KEY = 'settings';
const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  locationInterval: 8, // 8 seconds
  trackingEnabled: false,
  backgroundTrackingEnabled: false,
  inactivityIntervalMinutes: 10, // 10 minutes
};

export class LocationService {
  private static trackingTimer: number | null = null;
  private static lastLocation: LocationPoint | null = null;
  private static lastMovementTime: number = Date.now();

  static getLocations(): LocationPoint[] {
    return getItem<LocationPoint[]>(LOCATIONS_KEY) || [];
  }

  static saveLocation(location: LocationPoint) {
    const locations = LocationService.getLocations();
    locations.push(location);
    setItem(LOCATIONS_KEY, locations);
    
    // Update last movement time if location changed significantly
    if (LocationService.lastLocation) {
      const distance = LocationService.calculateDistance(
        LocationService.lastLocation,
        location
      );
      if (distance > 10) { // 10 meters threshold
        LocationService.lastMovementTime = Date.now();
      }
    }
    LocationService.lastLocation = location;
  }

  static clearLocations() {
    setItem(LOCATIONS_KEY, []);
  }

  static deleteLocation(id: string) {
    const locations = LocationService.getLocations();
    const filteredLocations = locations.filter(loc => loc.id !== id);
    setItem(LOCATIONS_KEY, filteredLocations);
  }

  static updateLocation(id: string, newLocation: Partial<LocationPoint>) {
    const locations = LocationService.getLocations();
    const index = locations.findIndex(loc => loc.id === id);
    if (index !== -1) {
      locations[index] = { ...locations[index], ...newLocation };
      setItem(LOCATIONS_KEY, locations);
    }
  }

  static getSettings(): AppSettings {
    const savedSettings = getItem<AppSettings>(SETTINGS_KEY);
    // Merge with defaults to ensure all properties exist
    return {
      ...DEFAULT_SETTINGS,
      ...savedSettings,
    };
  }

  static updateSettings(settings: Partial<AppSettings>) {
    const currentSettings = LocationService.getSettings();
    const newSettings = { ...currentSettings, ...settings };
    setItem(SETTINGS_KEY, newSettings);
    
    console.log('📝 Settings updated from:', currentSettings, 'to:', newSettings);
    
    // Only restart tracking if the tracking enabled state changed or interval changed
    const trackingStateChanged = currentSettings.trackingEnabled !== newSettings.trackingEnabled;
    const intervalChanged = currentSettings.locationInterval !== newSettings.locationInterval;
    
    console.log('🔄 Tracking state changed:', trackingStateChanged, 'Interval changed:', intervalChanged);
    
    if (trackingStateChanged || (intervalChanged && newSettings.trackingEnabled)) {
      if (newSettings.trackingEnabled) {
        console.log('🚀 Starting tracking...');
        LocationService.startTracking();
      } else {
        console.log('🛑 Stopping tracking...');
        LocationService.stopTracking();
      }
    } else {
      console.log('💤 No tracking changes needed');
    }
  }

  static getLastMovementTime(): number {
    return LocationService.lastMovementTime;
  }

  static isTrackingActive(): boolean {
    return LocationService.trackingTimer !== null;
  }

  // Debug method to check current state
  static getDebugInfo() {
    const settings = LocationService.getSettings();
    const locationsCount = LocationService.getLocations().length;
    return {
      settings,
      locationsCount,
      timerActive: LocationService.isTrackingActive(),
      timerId: LocationService.trackingTimer
    };
  }

  // Calculate distance between two points in meters
  private static calculateDistance(point1: LocationPoint, point2: LocationPoint): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (point1.latitude * Math.PI) / 180;
    const φ2 = (point2.latitude * Math.PI) / 180;
    const Δφ = ((point2.latitude - point1.latitude) * Math.PI) / 180;
    const Δλ = ((point2.longitude - point1.longitude) * Math.PI) / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  // Request location permissions
  static async requestLocationPermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        // For iOS, we rely on Info.plist permissions and the geolocation API will prompt
        return true;
      } else {
        const fineLocation = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to location to track your movement',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        
        const backgroundLocation = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
          {
            title: 'Background Location Permission',
            message: 'This app needs background location access to track movement when app is closed',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        
        return fineLocation === PermissionsAndroid.RESULTS.GRANTED && 
               backgroundLocation === PermissionsAndroid.RESULTS.GRANTED;
      }
    } catch (error) {
      console.warn('Permission request error:', error);
      return false;
    }
  }

  // Start location tracking
  static async startTracking() {
    const settings = LocationService.getSettings();
    console.log('startTracking called with settings:', settings);
    
    if (!settings.trackingEnabled) {
      console.log('Tracking not enabled in settings');
      return;
    }

    const hasPermission = await LocationService.requestLocationPermission();
    if (!hasPermission) {
      console.log('Location permission denied');
      Alert.alert(
        'Permission Required',
        'Location permission is required for tracking. Please enable it in settings.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Stop existing timer to avoid duplicates
    LocationService.stopTracking();

    // Start foreground tracking
    console.log(`Setting up timer with interval: ${settings.locationInterval} seconds`);
    LocationService.trackingTimer = setInterval(() => {
      console.log('⏰ Timer triggered - capturing location...');
      LocationService.captureLocation();
    }, settings.locationInterval * 1000) as any;

    // Immediately capture first location
    console.log('📍 Capturing initial location...');
    await LocationService.captureLocation();

    // Initialize background tracking
    if (settings.backgroundTrackingEnabled) {
      await LocationService.initBackgroundTracking();
    }

    console.log(`✅ Location tracking started with ${settings.locationInterval}s interval, timer ID:`, LocationService.trackingTimer);
  }

  // Stop location tracking
  static stopTracking() {
    if (LocationService.trackingTimer) {
      console.log('🛑 Clearing tracking timer:', LocationService.trackingTimer);
      clearInterval(LocationService.trackingTimer);
      LocationService.trackingTimer = null;
    } else {
      console.log('⚠️ No tracking timer to clear');
    }
    
    // Stop background fetch
    BackgroundFetch.stop();
    console.log('✅ Location tracking stopped');
  }

  // Initialize background fetch + location
  static async initBackgroundTracking() {
    console.info('======== LocationService.initBackgroundTracking ========');
    const settings = LocationService.getSettings();
    
    await BackgroundFetch.configure({
      minimumFetchInterval: Math.max(1, Math.ceil(settings.locationInterval / 60)), // Convert seconds to minutes, minimum 1 minute
      stopOnTerminate: false,
      startOnBoot: true,
      enableHeadless: true,
      requiresCharging: false,
      requiresDeviceIdle: false,
    }, async (taskId) => {
      console.log('[BackgroundFetch] Background task started:', taskId);
      
      // In background, capture location more frequently to match foreground interval
      const captureCount = Math.max(1, Math.floor(60 / settings.locationInterval)); // How many captures per minute
      
      for (let i = 0; i < captureCount; i++) {
        await LocationService.captureLocation();
        if (i < captureCount - 1) {
          // Wait between captures if we need multiple per minute
          await new Promise<void>(resolve => setTimeout(() => resolve(), (settings.locationInterval * 1000)));
        }
      }
      
      console.log(`[BackgroundFetch] Completed ${captureCount} location captures`);
      BackgroundFetch.finish(taskId);
    }, (error) => {
      console.log('[BackgroundFetch] configure failed: ', error);
    });

    // Start background fetch
    BackgroundFetch.start();
    console.log('[BackgroundFetch] Started with interval:', Math.max(1, Math.ceil(settings.locationInterval / 60)), 'minutes');
  }

  // Capture a single location point
  static async captureLocation() {
    console.log('captureLocation called');
    return new Promise<void>((resolve) => {
      Geolocation.getCurrentPosition((pos) => {
        console.log('Geolocation success:', pos);
        const { latitude, longitude, accuracy } = pos.coords;
        const location: LocationPoint = {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          latitude,
          longitude,
          timestamp: Date.now(),
          accuracy: accuracy || undefined,
        };
        LocationService.saveLocation(location);
        console.log('Location captured and saved:', location);
        resolve();
      }, (err) => {
        console.error('[Geolocation] error: ', err);
        resolve();
      }, { 
        enableHighAccuracy: true, 
        timeout: 15000, 
        maximumAge: 10000 
      });
    });
  }
}