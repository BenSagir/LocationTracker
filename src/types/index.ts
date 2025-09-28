export type StoredLocation = {
    id: string; // uuid
    latitude: number;
    longitude: number;
    accuracy?: number | null;
    speed?: number | null;
    timestamp: number;
};