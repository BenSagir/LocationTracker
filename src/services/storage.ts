import { MMKV } from 'react-native-mmkv';

export const storage = new MMKV();

// Helper functions for TypeScript safety
export const setItem = (key: string, value: any) => {
    storage.set(key, JSON.stringify(value));
};

export const getItem = <T>(key: string): T | null => {
    const value = storage.getString(key);
    return value ? JSON.parse(value) : null;
};

export const removeItem = (key: string) => {
    storage.delete(key);
};