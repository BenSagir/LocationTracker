import { useState, useEffect } from "react";
import { Platform, Alert } from "react-native";
import { AppSettings, LocationService, NotificationService } from "../services";

export const useSettingsScreen = () => {
    const [settings, setSettings] = useState<AppSettings>({
        notificationsEnabled: true,
        locationInterval: 8,
        trackingEnabled: true,
        backgroundTrackingEnabled: true,
        inactivityIntervalMinutes: 10,
    });
    const [intervalText, setIntervalText] = useState('8');
    const [inactivityIntervalText, setInactivityIntervalText] = useState('10');

    useEffect(() => {
        const currentSettings = LocationService.getSettings();
        setSettings(currentSettings);
        setIntervalText(String(currentSettings.locationInterval));
        setInactivityIntervalText(String(currentSettings.inactivityIntervalMinutes));
    }, []);
    const updateSetting = (key: keyof AppSettings, value: any) => {
        console.log(`⚙️ Settings: Updating ${key} to:`, value);
        const newSettings = { ...settings, [key]: value };
        setSettings(newSettings);
        LocationService.updateSettings({ [key]: value });

        // Update NotificationService settings
        NotificationService.updateSettings(newSettings);

        // Handle side effects
        if (key === 'trackingEnabled') {
            console.log(`🔔 Settings: Tracking enabled changed to: ${value}`);
            try {
                if (value) {
                    NotificationService.startMonitoring(newSettings);
                    if (Platform.OS === 'android') {
                        NotificationService.showTrackingNotification();
                    }
                } else {
                    NotificationService.stopMonitoring();
                    NotificationService.hideTrackingNotification();
                }
            } catch (error) {
                console.error('Error managing notification monitoring:', error);
            }
        }
    };

    const handleIntervalChange = () => {
        const interval = parseInt(intervalText, 10);
        if (isNaN(interval) || interval < 1) {
            Alert.alert('Invalid Interval', 'Please enter a valid number of seconds (minimum 1)');
            setIntervalText(String(settings.locationInterval));
            return;
        }

        if (interval > 300) {
            Alert.alert('Long Interval', 'Are you sure you want to set such a long interval?', [
                { text: 'Cancel', onPress: () => setIntervalText(String(settings.locationInterval)) },
                { text: 'Yes', onPress: () => updateSetting('locationInterval', interval) }
            ]);
        } else {
            updateSetting('locationInterval', interval);
        }
    };

    const handleInactivityIntervalChange = () => {
        const interval = parseInt(inactivityIntervalText, 10);
        if (isNaN(interval) || interval < 1) {
            Alert.alert('Invalid Interval', 'Please enter a valid number of minutes (minimum 1)');
            setInactivityIntervalText(String(settings.inactivityIntervalMinutes));
            return;
        }

        if (interval > 60) {
            Alert.alert('Long Interval', 'Are you sure you want to set such a long inactivity interval?', [
                { text: 'Cancel', onPress: () => setInactivityIntervalText(String(settings.inactivityIntervalMinutes)) },
                { text: 'Yes', onPress: () => updateSetting('inactivityIntervalMinutes', interval) }
            ]);
        } else {
            updateSetting('inactivityIntervalMinutes', interval);
        }
    };

    const requestPermissions = async () => {
        const locationPermission = await LocationService.requestLocationPermission();
        const notificationPermission = await NotificationService.requestPermissions();

        if (locationPermission && notificationPermission) {
            Alert.alert('Success', 'All permissions granted successfully!');
        } else {
            Alert.alert('Permissions',
                `Location: ${locationPermission ? 'Granted' : 'Denied'}\n` +
                `Notifications: ${notificationPermission ? 'Granted' : 'Denied'}`
            );
        }
    };
    return {
        settings,
        intervalText,
        inactivityIntervalText,
        setSettings,
        setIntervalText,
        setInactivityIntervalText,
        updateSetting,
        handleIntervalChange,
        handleInactivityIntervalChange,
        requestPermissions
    };
};