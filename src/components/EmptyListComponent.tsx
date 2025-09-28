import { View, Text, TouchableOpacity, Alert, Platform, StyleSheet } from "react-native";
import { LocationService } from "../services";

export const EmptyListComponent: React.FC<{}> = () => {
    const isTrackingEnabled = LocationService.getSettings().trackingEnabled;

    return (
        <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📍</Text>
            <Text style={styles.emptyText}>No locations recorded yet</Text>
            <Text style={styles.emptySubtext}>
                {isTrackingEnabled
                    ? 'Location tracking is active. New locations will appear here automatically.'
                    : 'Enable location tracking in Settings to start recording your location'
                }
            </Text>
            {!isTrackingEnabled && (
                <TouchableOpacity
                    style={styles.settingsPromptButton}
                    onPress={() => {
                        // You could navigate to settings here if you have navigation prop
                        Alert.alert(
                            'Enable Tracking',
                            'Go to the Settings tab and toggle "Location Tracking" to start recording locations.',
                            [{ text: 'OK' }]
                        );
                    }}
                >
                    <Text style={styles.settingsPromptText}>⚙️ Go to Settings</Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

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
    emptyIcon: {
        fontSize: 80,
        color: '#ccc',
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
    settingsPromptButton: {
        backgroundColor: '#FF9500',
        padding: 12,
        borderRadius: 8,
        marginTop: 16,
        alignItems: 'center',
    },
    settingsPromptText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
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
    emptyListContainer: {
        flex: 1,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#999',
        marginTop: 16,
        marginBottom: 8,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: 14,
        color: '#bbb',
        textAlign: 'center',
        lineHeight: 20,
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
    modalContainer: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e1e1e1',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    cancelButton: {
        fontSize: 16,
        color: '#FF3B30',
    },
    saveButton: {
        fontSize: 16,
        color: '#007AFF',
        fontWeight: '600',
    },
    modalContent: {
        padding: 20,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
        marginBottom: 8,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#fff',
    },
    originalTimestamp: {
        fontSize: 13,
        color: '#666',
        fontStyle: 'italic',
        textAlign: 'center',
        marginTop: 20,
    },
    // Legacy styles to avoid breaking existing references
    item: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    deleteBtn: { backgroundColor: 'red', padding: 6, borderRadius: 4 },
    deleteText: { color: '#fff' },
});