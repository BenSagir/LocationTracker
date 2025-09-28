import { View, Text, TouchableOpacity, StyleSheet, Platform, Alert, Linking, Share } from "react-native";
import { LocationPoint, LocationService } from "../services";
import { formatDate } from "../utils";

interface Props {
    item: LocationPoint;
    openEditModal: (location: LocationPoint) => void;
    loadLocations: () => void;
}
export const LocationItem: React.FC<Props> = props => {
    const { item, openEditModal, loadLocations } = props;

    const handleDelete = (id: string) => {
        Alert.alert(
            'Delete Location',
            'Are you sure you want to delete this location?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        LocationService.deleteLocation(id);
                        loadLocations();
                    }
                }
            ]
        );
    };

    const openInMaps = (location: LocationPoint) => {
        const scheme = Platform.select({
            ios: 'maps:0,0?q=',
            android: 'geo:0,0?q='
        });
        const latLng = `${location.latitude},${location.longitude}`;
        const label = `Location from ${new Date(location.timestamp).toLocaleString()}`;
        const url = Platform.select({
            ios: `${scheme}${label}@${latLng}`,
            android: `${scheme}${latLng}(${label})`
        });

        Linking.openURL(url || '').catch(() => {
            Alert.alert('Error', 'Could not open maps application');
        });
    };

    const shareLocation = async (location: LocationPoint) => {
        const message = `Location: ${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}\nCaptured: ${new Date(location.timestamp).toLocaleString()}\nAccuracy: ${location.accuracy ? location.accuracy.toFixed(1) + 'm' : 'Unknown'}\n\nView on Google Maps: https://maps.google.com/maps?q=${location.latitude},${location.longitude}`;

        try {
            await Share.share({
                message,
                title: 'Location Share'
            });
        } catch (error) {
            Alert.alert('Error', 'Could not share location');
        }
    };
    
    return <View style={styles.locationItem}>
        <View style={styles.locationHeader}>
            <View style={styles.coordinatesContainer}>
                <Text style={styles.coordinates}>
                    {item.latitude.toFixed(6)}, {item.longitude.toFixed(6)}
                </Text>
                {item.accuracy && (
                    <Text style={styles.accuracy}>±{item.accuracy.toFixed(1)}m</Text>
                )}
            </View>
        </View>

        <Text style={styles.timestamp}>{formatDate(item.timestamp)}</Text>

        <View style={styles.actionButtons}>
            <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => openEditModal(item)}
            >
                <Text style={styles.iconText}>✏️</Text>
                <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.actionButton, styles.mapButton]}
                onPress={() => openInMaps(item)}
            >
                <Text style={styles.iconText}>🗺️</Text>
                <Text style={styles.actionButtonText}>Map</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.actionButton, styles.shareButton]}
                onPress={() => shareLocation(item)}
            >
                <Text style={styles.iconText}>📤</Text>
                <Text style={styles.actionButtonText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDelete(item.id)}
            >
                <Text style={styles.iconText}>🗑️</Text>
                <Text style={styles.actionButtonText}>Delete</Text>
            </TouchableOpacity>
        </View>
    </View>
        
};

const styles = StyleSheet.create({
    locationItem: {
        backgroundColor: '#fff',
        margin: 12,
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    locationHeader: {
        marginBottom: 8,
    },
    coordinatesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    coordinates: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    accuracy: {
        fontSize: 12,
        color: '#666',
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    timestamp: {
        fontSize: 13,
        color: '#666',
        marginBottom: 12,
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
        minWidth: 70,
    },
    actionButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 4,
    },
    iconText: {
        fontSize: 14,
        color: '#fff',
    },
    editButton: {
        backgroundColor: '#007AFF',
    },
    mapButton: {
        backgroundColor: '#34C759',
    },
    shareButton: {
        backgroundColor: '#FF9500',
    },
    deleteButton: {
        backgroundColor: '#FF3B30',
    },
});