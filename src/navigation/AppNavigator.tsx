import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { LocationListScreen, SettingsScreen } from '../screens';
import { LocationService } from '../services/LocationService';
import { NotificationService } from '../services/NotificationService';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  useEffect(() => {
    // Initialize services
    const initServices = async () => {
      try {
        console.log('🚀 Initializing services...');

        // Get settings first
        const settings = LocationService.getSettings();
        console.log('📱 Current settings:', settings);

        // Initialize notification service with settings
        await NotificationService.init(settings);

        // Auto-enable tracking if not explicitly disabled by user
        if (!settings.trackingEnabled) {
          console.log('🚀 Auto-enabling tracking on app start');
          LocationService.updateSettings({ trackingEnabled: true });
        }

        // Start tracking and monitoring
        await LocationService.startTracking();
        NotificationService.startMonitoring(settings);

        console.log('✅ Services initialized and tracking started');
      } catch (error) {
        console.error('❌ Error initializing services:', error);
      }
    };

    initServices();
  }, []);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ size }) => <Text style={{ fontSize: size - 4 }}>{route.name === 'Locations' ? '📍' : '⚙️'}</Text>,
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        })}
      >
        <Tab.Screen name="Locations" component={LocationListScreen} options={{ title: 'Location History' }} />
        <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}