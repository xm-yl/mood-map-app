//定位状态管理

import { create } from 'zustand';
import { Location,LocationState } from '../types/location';

interface LocationStore extends LocationState {
    setGpsLocation:(location: Omit<Location, 'type' | 'timestamp'>) => void;
    setManualLocation: (location: Omit<Location, 'type' | 'timestamp'>) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    setAccuracy: (accuracy: number | null) => void;
    clearManualLocation: () => void;

}

export const useLocationStore = create<LocationStore>((set,get) => ({
    gpsLocation: null,
    manualLocation: null,
    isLoading: true,
    error: null,
    accuracy: null,

    setGpsLocation: (location) => set({
        gpsLocation: {
            ...location,
            type: 'gps' as const,
            timestamp: Date.now()
        }
    }),

    setManualLocation: (location) => set({
        manualLocation: {
            ...location,
            type: 'manual' as const,
            timestamp: Date.now()
        }
    }),

    setLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),
    setAccuracy: (accuracy) => set({ accuracy }),
    clearManualLocation: () => set({ manualLocation: null }),
}));  // 这里只需要一个闭合括号