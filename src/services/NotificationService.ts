import PushNotification from 'react-native-push-notification';
import PushNotificationIOS from "@react-native-community/push-notification-ios";
import { Platform } from 'react-native';

// Module-level state instead of class statics
let inactivityTimer: number | null = null;
let isMonitoring = false;
let lastMovementTime: number = Date.now();
let settings = {
  notificationsEnabled: true,
  inactivityIntervalMinutes: 10
};

// Initialize notification service
export const init = async (appSettings?: any) => {
  console.log('🔔 Initializing NotificationService...');

  // Update settings if provided
  if (appSettings) {
    settings = {
      notificationsEnabled: appSettings.notificationsEnabled ?? true,
      inactivityIntervalMinutes: appSettings.inactivityIntervalMinutes ?? 10
    };
  }

  // Request permissions first
  const hasPermission = await requestPermissions();
  console.log('🔔 Notification permission granted:', hasPermission);

  const intervalText = settings.inactivityIntervalMinutes === 1 ? '1 minute' : `${settings.inactivityIntervalMinutes} minutes`;

  return new Promise<void>((resolve) => {
    PushNotification.createChannel({
      channelId: 'inactivity-channel',
      channelName: 'Inactivity Alerts',
      channelDescription: `Notifications for when user is inactive for ${intervalText}`,
      importance: 4,
      vibrate: true,
    }, (created) => {
      console.log('🔔 Inactivity channel created:', created);
      
      if (Platform.OS === 'android') {
        PushNotification.createChannel({
          channelId: 'location-tracking',
          channelName: 'Location Tracking',
          channelDescription: 'Persistent notification for location tracking',
          importance: 3,
          vibrate: false,
        }, (created) => {
          console.log('🔔 Tracking channel created:', created);
          configureNotifications();
          resolve();
        });
      } else {
        configureNotifications();
        resolve();
      }
    });
  });
};

const configureNotifications = () => {
  PushNotification.configure({
    // (optional) Called when Token is generated (iOS and Android)
    onRegister: function (token) {
      console.log("TOKEN:", token);
    },
    onNotification: function (notification: any) {
      console.log('Notification received:', notification);

      if (notification.userInteraction && notification.id === 'inactivity') {
        // User tapped the inactivity notification - stop tracking
        console.log('🔔 User tapped inactivity notification - stopping monitoring');
        stopMonitoring();
      }

      if (Platform.OS === 'ios') {
        notification.finish(PushNotificationIOS.FetchResult.NoData);
      }
    },
    onAction: function (notification: any) {
      console.log('Notification action:', notification);
    },
    onRegistrationError: function (err: any) {
      console.error('Notification registration error:', err);
    },
    permissions: {
      alert: true,
      badge: true,
      sound: true,
    },
    popInitialNotification: true,
    requestPermissions: Platform.OS === 'ios',
  });
};

// Start monitoring for inactivity
export const startMonitoring = (appSettings?: any) => {
  if (appSettings) {
    settings = {
      notificationsEnabled: appSettings.notificationsEnabled ?? true,
      inactivityIntervalMinutes: appSettings.inactivityIntervalMinutes ?? 10
    };
  }

  console.log('🔔 Starting inactivity monitoring, settings:', settings);

  if (!settings.notificationsEnabled) {
    console.log('🔔 Notifications disabled, skipping monitoring');
    return;
  }

  if (isMonitoring) {
    console.log('🔔 Already monitoring, skipping');
    return;
  }

  isMonitoring = true;

  // Reset the last movement time to now
  lastMovementTime = Date.now();

  checkInactivityPeriodically();
  console.log('✅ Started inactivity monitoring with', settings.inactivityIntervalMinutes, 'minute threshold');
};

// Stop monitoring for inactivity
export const stopMonitoring = () => {
  isMonitoring = false;
  if (inactivityTimer) {
    clearInterval(inactivityTimer);
    inactivityTimer = null;
  }

  // Cancel any pending inactivity notifications
  PushNotification.cancelLocalNotification('inactivity');
  console.log('Stopped inactivity monitoring');
};

// Check for inactivity every minute
const checkInactivityPeriodically = () => {
  inactivityTimer = setInterval(() => {
    if (!isMonitoring) {
      console.log('🔔 Monitoring stopped, clearing timer');
      return;
    }

    const timeSinceMovement = Date.now() - lastMovementTime;
    const inactivityThreshold = settings.inactivityIntervalMinutes * 60 * 1000; // Convert minutes to milliseconds
    const minutesSinceMovement = Math.floor(timeSinceMovement / 60000);

    console.log(`🔔 Inactivity check: ${minutesSinceMovement}/${settings.inactivityIntervalMinutes} minutes since movement`);

    if (timeSinceMovement >= inactivityThreshold) {
      console.log('🔔 Inactivity threshold reached, sending notification');
      sendInactivityNotification();
      stopMonitoring(); // Stop monitoring after sending notification
    }
  }, 60000) as any; // Check every minute
};

export const sendInactivityNotification = () => {
  if (!settings.notificationsEnabled) {
    console.log('🔔 Notifications disabled, not sending notification');
    return;
  }

  const intervalText = settings.inactivityIntervalMinutes === 1 ? '1 minute' : `${settings.inactivityIntervalMinutes} minutes`;

  PushNotification.localNotification({
    id: 'inactivity',
    channelId: 'inactivity-channel',
    title: 'No Movement Detected',
    message: `You have not moved for ${intervalText}. Tap to stop location tracking.`,
    playSound: true,
    soundName: 'default',
    importance: 'high',
    priority: 'high',
    vibrate: true,
    vibration: 300,
    actions: ['Stop Tracking'],
    invokeApp: true,
    userInfo: { type: 'inactivity' }
  });

  console.log(`✅ Sent inactivity notification (${intervalText})`);
};

// Test notification method
export const sendTestNotification = () => {
  console.log('🔔 Sending test notification...');
  PushNotification.localNotification({
    id: 'test',
    channelId: 'inactivity-channel',
    title: 'Test Notification',
    message: 'This is a test notification to verify the system is working.',
    playSound: true,
    soundName: 'default',
    importance: 'high',
    priority: 'high',
    vibrate: true,
    vibration: 300,
    userInfo: { type: 'test' }
  });
  console.log('✅ Test notification sent');
};

// Force trigger inactivity notification for testing
export const triggerInactivityTest = () => {
  console.log('🧪 Forcing inactivity notification for testing...');

  // Simulate old movement time
  const testTime = Date.now() - (settings.inactivityIntervalMinutes * 60 * 1000) - 60000; // 1 minute past threshold

  // Temporarily override the last movement time for testing
  lastMovementTime = testTime;

  sendInactivityNotification();
  console.log('🧪 Test inactivity notification triggered');
};

// Method to update movement time when location changes
export const updateMovementTime = () => {
  lastMovementTime = Date.now();
};

// Method to update settings
export const updateSettings = (newSettings: any) => {
  settings = {
    ...settings,
    ...newSettings
  };
};

// Show persistent notification for tracking (Android)
export const showTrackingNotification = () => {
  if (Platform.OS !== 'android') return;

  PushNotification.localNotification({
    id: 'tracking',
    channelId: 'location-tracking',
    title: 'Location Tracking Active',
    message: 'Tracking your location in the background',
    ongoing: true, // Makes it persistent
    priority: 'low',
    importance: 'low',
    vibrate: false,
    playSound: false,
    userInfo: { type: 'tracking' }
  });
};

// Hide tracking notification
export const hideTrackingNotification = () => {
  PushNotification.cancelLocalNotification('tracking');
};

// Request notification permissions (iOS)
export const requestPermissions = async (): Promise<boolean> => {
  if (Platform.OS === 'ios') {
    return new Promise((resolve) => {
      PushNotification.requestPermissions(['alert', 'badge', 'sound']).then((permissions: any) => {
        console.log('🔔 iOS notification permissions:', permissions);
        resolve(permissions.alert);
      });
    });
  }
  return true; // Android permissions are handled in AndroidManifest.xml
};

// Debug method to check notification status and permissions
export const debugNotifications = async () => {
  console.log('🔍 === NOTIFICATION DEBUG ===');
  console.log('Platform:', Platform.OS);
  console.log('Settings:', settings);
  
  if (Platform.OS === 'ios') {
    const permissions = await PushNotification.requestPermissions(['alert', 'badge', 'sound']);
    console.log('🔔 Current permissions:', permissions);
    
    // Check if notifications are enabled in iOS settings
    PushNotificationIOS.checkPermissions((permissions) => {
      console.log('🔔 iOS permissions check:', permissions);
    });
  }
  
  // Send immediate test notification
  console.log('🔔 Sending immediate test notification...');
  PushNotification.localNotification({
    id: 'debug-test',
    channelId: 'inactivity-channel',
    title: '🧪 Debug Test',
    message: 'If you see this, notifications are working!',
    playSound: true,
    soundName: 'default',
    importance: 'high',
    priority: 'high',
    vibrate: true,
    vibration: 300,
    userInfo: { type: 'debug' }
  });
  
  console.log('✅ Debug notification sent');
};

// Export for backward compatibility
export const NotificationService = {
  init,
  startMonitoring,
  stopMonitoring,
  sendInactivityNotification,
  sendTestNotification,
  triggerInactivityTest,
  updateMovementTime,
  updateSettings,
  showTrackingNotification,
  hideTrackingNotification,
  requestPermissions,
  debugNotifications
};
