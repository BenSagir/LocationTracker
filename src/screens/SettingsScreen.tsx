// src/screens/SettingsScreen.tsx
import React from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import PushNotification from 'react-native-push-notification';
import { useSettingsScreen } from '../hooks';
import { LocationService } from '../services/LocationService';
import { debugNotifications, NotificationService, sendTestNotification } from '../services/NotificationService';

export default function SettingsScreen() {

    const { settings, intervalText, inactivityIntervalText, setIntervalText, setInactivityIntervalText, updateSetting, handleIntervalChange, handleInactivityIntervalChange, requestPermissions } = useSettingsScreen();

    // Fallback test notification method
    const sendFallbackTestNotification = () => {
        console.log('🔔 Sending fallback test notification...');
        PushNotification.localNotificationSchedule({
            date: new Date(Date.now() + 5 * 1000), // in 5 seconds
            id: 'fallback-test',
            channelId: 'inactivity-channel',
            title: 'Fallback Test Notification',
            message: 'This is a fallback test notification sent directly from SettingsScreen.',
            playSound: true,
            soundName: 'default',
            importance: 'high',
            priority: 'high',
            vibrate: true,
            vibration: 300,
        });
        console.log('✅ Fallback test notification sent');
    };

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Location Tracker Settings</Text>

            {/* Debug Status */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Debug & Testing</Text>
                <TouchableOpacity style={styles.debugButton} onPress={() => {
                    console.log('🔍 Debug info:', LocationService.getDebugInfo());
                    console.log('🔍 NotificationService object:', NotificationService);
                    console.log('🔍 Available methods:', Object.getOwnPropertyNames(NotificationService));
                }}>
                    <Text style={styles.debugButtonText}>🔍 Log Current Status</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.debugButton, { backgroundColor: '#28A745' }]} onPress={() => {
                        console.log('🔔 Test button pressed');
                        console.log('NotificationService:', NotificationService);
                        console.log('sendTestNotification method:', NotificationService.sendTestNotification);

                        if (NotificationService && NotificationService.sendTestNotification) {
                            NotificationService.sendTestNotification();
                        } else {
                            console.error('sendTestNotification method not found');
                            Alert.alert('Error', 'sendTestNotification method not found');
                        }
                    }}
                >
                    <Text style={styles.debugButtonText}>🔔 Test Notification (Object)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.debugButton, { backgroundColor: '#20C997' }]}
                    onPress={() => {
                        console.log('🔔 Direct function test button pressed');
                        try {
                            sendTestNotification();
                            Alert.alert('Success', 'Direct function test notification sent!');
                        } catch (error) {
                            console.error('Direct function error:', error);
                            Alert.alert('Error', `Direct function failed: ${error}`);
                        }
                    }}
                >
                    <Text style={styles.debugButtonText}>🔔 Test Notification (Direct)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.debugButton, { backgroundColor: '#FFC107' }]}
                    onPress={() => {
                        console.log('⏰ Inactivity test button pressed');
                        console.log('NotificationService:', NotificationService);
                        console.log('triggerInactivityTest method:', NotificationService.triggerInactivityTest);

                        if (NotificationService && NotificationService.triggerInactivityTest) {
                            NotificationService.triggerInactivityTest();
                        } else {
                            console.error('triggerInactivityTest method not found');
                            Alert.alert('Error', 'triggerInactivityTest method not found. Try restarting the app.');
                        }
                    }}
                >
                    <Text style={[styles.debugButtonText, { color: '#000' }]}>⏰ Test Inactivity Alert</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.debugButton, { backgroundColor: '#DC3545' }]}
                    onPress={sendFallbackTestNotification}
                >
                    <Text style={styles.debugButtonText}>📱 Fallback Test Notification</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.debugButton, { backgroundColor: '#6610F2' }]}
                    onPress={async () => {
                        console.log('🔍 Debug notifications button pressed');
                        if (NotificationService && NotificationService.debugNotifications) {
                            await NotificationService.debugNotifications();
                        } else {
                            console.error('debugNotifications method not found');
                            Alert.alert('Error', 'debugNotifications method not found');
                        }
                    }}
                >
                    <Text style={styles.debugButtonText}>🔍 Debug Notifications (Object)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.debugButton, { backgroundColor: '#E83E8C' }]}
                    onPress={async () => {
                        console.log('🔍 Direct debug function button pressed');
                        try {
                            await debugNotifications();
                            Alert.alert('Success', 'Direct debug function executed!');
                        } catch (error) {
                            console.error('Direct debug function error:', error);
                            Alert.alert('Error', `Direct debug function failed: ${error}`);
                        }
                    }}
                >
                    <Text style={styles.debugButtonText}>🔍 Debug Notifications (Direct)</Text>
                </TouchableOpacity>
            </View>

            {/* Main Tracking Toggle */}
            <View style={styles.section}>
                <View style={styles.row}>
                    <View style={styles.labelContainer}>
                        <Text style={styles.label}>Location Tracking</Text>
                        <Text style={styles.description}>
                            Enable to start tracking your location
                        </Text>
                    </View>
                    <Switch
                        value={settings.trackingEnabled}
                        onValueChange={(value) => updateSetting('trackingEnabled', value)}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                        thumbColor={'#f4f3f4'}
                    />
                </View>
            </View>

            {/* Location Interval */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Location Settings</Text>

                <View style={styles.row}>
                    <View style={styles.labelContainer}>
                        <Text style={styles.label}>Update Interval (seconds)</Text>
                        <Text style={styles.description}>
                            How often to capture location (minimum 1 second)
                        </Text>
                    </View>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={intervalText}
                            onChangeText={setIntervalText}
                            onBlur={handleIntervalChange}
                            onSubmitEditing={handleIntervalChange}
                            placeholder="8"
                        />
                        <Text style={styles.unit}>sec</Text>
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={styles.labelContainer}>
                        <Text style={styles.label}>Background Tracking</Text>
                        <Text style={styles.description}>Continue tracking when app is in background</Text>
                    </View>
                    <Switch
                        value={settings.backgroundTrackingEnabled}
                        onValueChange={(value) => updateSetting('backgroundTrackingEnabled', value)}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                        thumbColor={'#f4f3f4'}
                    />
                </View>
            </View>

            {/* Notification Settings */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Notification Settings</Text>

                <View style={styles.row}>
                    <View style={styles.labelContainer}>
                        <Text style={styles.label}>Inactivity Notifications</Text>
                        <Text style={styles.description}>Get notified after inactivity period</Text>
                    </View>
                    <Switch
                        value={settings.notificationsEnabled}
                        onValueChange={(value) => updateSetting('notificationsEnabled', value)}
                        trackColor={{ false: '#767577', true: '#81b0ff' }}
                        thumbColor={'#f4f3f4'}
                    />
                </View>

                <View style={styles.row}>
                    <View style={styles.labelContainer}>
                        <Text style={styles.label}>Inactivity Interval (minutes)</Text>
                        <Text style={styles.description}>
                            How long without movement before notification (minimum 1 minute)
                        </Text>
                    </View>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            value={inactivityIntervalText}
                            onChangeText={setInactivityIntervalText}
                            onBlur={handleInactivityIntervalChange}
                            onSubmitEditing={handleInactivityIntervalChange}
                            placeholder="10"
                            editable={settings.notificationsEnabled}
                        />
                        <Text style={styles.unit}>min</Text>
                    </View>
                </View>
            </View>

            {/* Permissions */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Permissions</Text>
                <TouchableOpacity style={styles.button} onPress={requestPermissions}>
                    <Text style={styles.buttonText}>Request All Permissions</Text>
                </TouchableOpacity>
                <Text style={styles.permissionNote}>Grant location and notification permissions for full functionality</Text>
            </View>

            {/* Current Status */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Current Status</Text>
                <View style={styles.statusContainer}>
                    <Text style={styles.statusText}>Tracking: {settings.trackingEnabled ? 'Active' : 'Inactive'}</Text>
                    <Text style={styles.statusText}>Location Interval: {settings.locationInterval} seconds</Text>
                    <Text style={styles.statusText}>Background: {settings.backgroundTrackingEnabled ? 'Enabled' : 'Disabled'}</Text>
                    <Text style={styles.statusText}>Notifications: {settings.notificationsEnabled ? 'Enabled' : 'Disabled'}</Text>
                    <Text style={styles.statusText}>Inactivity Interval: {settings.inactivityIntervalMinutes} minutes</Text>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5'
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 20,
        marginTop: 20,
        textAlign: 'center',
        color: '#333'
    },
    section: {
        backgroundColor: '#fff',
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 16,
        color: '#333',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        minHeight: 50,
    },
    labelContainer: {
        flex: 1,
        marginRight: 16,
    },
    label: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
        marginBottom: 4,
    },
    description: {
        fontSize: 13,
        color: '#666',
        lineHeight: 18,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        width: 80,
        textAlign: 'center',
        fontSize: 16,
        backgroundColor: '#fff',
    },
    unit: {
        marginLeft: 8,
        fontSize: 14,
        color: '#666',
    },
    button: {
        backgroundColor: '#007AFF',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 8,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    permissionNote: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        fontStyle: 'italic',
    },
    statusContainer: {
        backgroundColor: '#f8f9fa',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    statusText: {
        fontSize: 14,
        color: '#495057',
        marginBottom: 4,
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    debugButton: {
        backgroundColor: '#FF6B35',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 8,
    },
    debugButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});