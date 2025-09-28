import { useState } from "react";
import { Alert, Modal, View, TouchableOpacity, Text, TextInput, StyleSheet } from "react-native";
import { LocationPoint, LocationService } from "../services";
import { formatDate } from "../utils";

interface Props {
    visible: boolean;
    onClose: () => void;
    location: LocationPoint | null;
    loadLocations: () => void;
}
export const EditLocationModal: React.FC<Props> = props => {
    const { visible, onClose, location, loadLocations } = props;

    
    const [editingLocation, setEditingLocation] = useState<LocationPoint | null>(location);
    const [editLatitude, setEditLatitude] = useState(location ? String(location.latitude) : '');
    const [editLongitude, setEditLongitude] = useState(location ? String(location.longitude) : '');
    console.info('========location',location);
    console.info('========editLatitude',editLatitude);

    const saveEdit = () => {
        if (!editingLocation) return;

        const newLat = parseFloat(editLatitude);
        const newLng = parseFloat(editLongitude);

        if (isNaN(newLat) || isNaN(newLng)) {
            Alert.alert('Invalid Input', 'Please enter valid latitude and longitude values');
            return;
        }

        if (newLat < -90 || newLat > 90) {
            Alert.alert('Invalid Latitude', 'Latitude must be between -90 and 90');
            return;
        }

        if (newLng < -180 || newLng > 180) {
            Alert.alert('Invalid Longitude', 'Longitude must be between -180 and 180');
            return;
        }

        LocationService.updateLocation(editingLocation.id, {
            latitude: newLat,
            longitude: newLng
        });

        onClose();
        setEditingLocation(null);
        loadLocations();
    };


    return <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
    >
        <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
                <TouchableOpacity onPress={onClose}>
                    <Text style={styles.cancelButton}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.modalTitle}>Edit Location</Text>
                <TouchableOpacity onPress={saveEdit}>
                    <Text style={styles.saveButton}>Save</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.modalContent}>
                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Latitude</Text>
                    <TextInput
                        style={styles.modalInput}
                        value={editLatitude}
                        onChangeText={setEditLatitude}
                        keyboardType="numeric"
                        placeholder="-90 to 90"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Longitude</Text>
                    <TextInput
                        style={styles.modalInput}
                        value={editLongitude}
                        onChangeText={setEditLongitude}
                        keyboardType="numeric"
                        placeholder="-180 to 180"
                    />
                </View>

                {editingLocation && (
                    <Text style={styles.originalTimestamp}>
                        Original timestamp: {formatDate(editingLocation.timestamp)}
                    </Text>
                )}
            </View>
        </View>
    </Modal>
}

const styles = StyleSheet.create({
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
});