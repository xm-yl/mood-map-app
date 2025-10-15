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

    //计算属性
    displayLocation: [number,number] | null;
    locationDeviation: number;
    isRemoteMode: boolean;  // 修复拼写：isRemotaMode → isRemoteMode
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

    // 计算属性 - 全部使用 getter 语法
    get displayLocation(): [number, number] | null {
        const state = get();
        const location = state.manualLocation || state.gpsLocation;
        return location ? [location.latitude, location.longitude] : null;
    },

    get locationDeviation(): number {
        const state = get();
        if (!state.gpsLocation || !state.manualLocation) return 0;
        
        const { calculateDistance } = require('../hooks/useCoordinateUtils');
        return calculateDistance(
            state.gpsLocation.latitude, state.gpsLocation.longitude,
            state.manualLocation.latitude, state.manualLocation.longitude
        );
    },

    get isRemoteMode(): boolean {
        // 直接计算 deviation，避免循环依赖
        const state = get();
        if (!state.gpsLocation || !state.manualLocation) return false;
        
        const { calculateDistance } = require('../hooks/useCoordinateUtils');
        const deviation = calculateDistance(
            state.gpsLocation.latitude, state.gpsLocation.longitude,
            state.manualLocation.latitude, state.manualLocation.longitude
        );
        return deviation > 500;
    }
}));  // 这里只需要一个闭合括号