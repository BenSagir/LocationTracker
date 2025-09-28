import React, { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { EditLocationModal, EmptyListComponent, LocationItem } from '../components';
import { useLocationList } from '../hooks';
import { LocationPoint, LocationService } from '../services/LocationService';

export default function LocationListScreen() {
    const { locations, refreshing, loadLocations, onRefresh, handleClear } = useLocationList();
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editingLocation, setEditingLocation] = useState<LocationPoint | null>(null);

    const openEditModal = (location: LocationPoint) => {
        setEditingLocation(location);
        setEditModalVisible(true);
    };

    const closeEditModal = () => {
        setEditingLocation(null);
        setEditModalVisible(false);
    };


    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Location History</Text>
                <Text style={styles.subtitle}>{locations.length} locations recorded</Text>

                {/* Show tracking status */}
                <View style={styles.statusContainer}>
                    <Text style={styles.statusText}>Tracking: {LocationService.getSettings().trackingEnabled ? '🟢 Active' : '🔴 Inactive'}</Text>
                    <Text style={styles.statusText}>Interval: {LocationService.getSettings().locationInterval}s</Text>
                </View>

                {/* Debug button to manually capture location */}
                <TouchableOpacity style={styles.debugButton} onPress={async () => {
                    console.log('Manual location capture requested');
                    await LocationService.captureLocation();
                    loadLocations();
                }}>
                    <Text style={styles.debugButtonText}>📍 Capture Location</Text>
                </TouchableOpacity>

                {/* Debug button to manually start tracking */}
                <TouchableOpacity style={[styles.debugButton, { backgroundColor: '#34C759' }]} onPress={async () => {
                    console.log('🚀 Manual tracking start requested');
                    console.log('Current settings:', LocationService.getSettings());
                    await LocationService.startTracking();
                }}>
                    <Text style={styles.debugButtonText}>🚀 Start Tracking</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={locations}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <LocationItem item={item} openEditModal={openEditModal} loadLocations={loadLocations} />}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={EmptyListComponent}
                contentContainerStyle={locations.length === 0 ? styles.emptyListContainer : undefined}
            />

            {locations.length > 0 && (
                <View style={styles.bottomActions}>
                    <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
                        <Text style={styles.iconText}>🗑️</Text>
                        <Text style={styles.clearButtonText}>Clear All</Text>
                    </TouchableOpacity>
                </View>
            )}

            {editModalVisible && editingLocation && <EditLocationModal
                visible={editModalVisible}
                onClose={closeEditModal}
                location={editingLocation}
                loadLocations={loadLocations}
            />}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5'
    },
    header: {
        padding: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e1e1e1',
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#333',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
    },
    iconText: {
        fontSize: 14,
        color: '#fff',
    },
    debugButton: {
        backgroundColor: '#007AFF',
        padding: 8,
        borderRadius: 6,
        marginTop: 8,
        alignItems: 'center',
    },
    debugButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    statusContainer: {
        backgroundColor: '#f8f9fa',
        padding: 8,
        borderRadius: 4,
        marginTop: 8,
    },
    statusText: {
        fontSize: 12,
        color: '#495057',
        marginBottom: 2,
    },
    emptyListContainer: {
        flex: 1,
    },
    bottomActions: {
        padding: 16,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e1e1e1',
    },
    clearButton: {
        backgroundColor: '#FF3B30',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 8,
    },
    clearButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
});