import { useFocusEffect } from "@react-navigation/native";
import { useState, useCallback, useEffect } from "react";
import { Alert } from "react-native";
import { LocationPoint, LocationService } from "../services";

export const useLocationList = () => {
    const [locations, setLocations] = useState<LocationPoint[]>([]);
    const [refreshing, setRefreshing] = useState(false);

    const loadLocations = useCallback(() => {
        const newLocations = LocationService.getLocations();
        console.log('Loading locations:', newLocations.length);
        setLocations(newLocations);
    }, []);
    useEffect(() => {
        loadLocations();

        // Set up automatic refresh every 3 seconds to catch new locations
        const interval = setInterval(() => {
            const newLocations = LocationService.getLocations();
            if (newLocations.length !== locations.length) {
                console.log(`New locations detected: ${newLocations.length} (was ${locations.length})`);
                setLocations(newLocations);
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [loadLocations, locations.length]);

    // Refresh locations when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            loadLocations();
        }, [loadLocations])
    );

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        loadLocations();
        setTimeout(() => setRefreshing(false), 500);
    }, [loadLocations]);

        const handleClear = () => {
        Alert.alert(
            'Clear All Locations',
            'Are you sure you want to delete ALL locations? This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: () => {
                        LocationService.clearLocations();
                        setLocations([]);
                    }
                }
            ]
        );
    };

    return { locations, refreshing, loadLocations, onRefresh, handleClear };
};