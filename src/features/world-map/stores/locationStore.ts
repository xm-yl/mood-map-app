// 定位状态管理
import { create } from 'zustand';
import { Location, LocationState } from '../types/location';
import { useCoordinateUtils } from '../hooks/useCoordinateUtils';
import { NoteMarker } from '../types/location';

interface LocationStore extends LocationState {
  setGpsLocation: (location: Omit<Location, 'type' | 'timestamp'>) => void;
  setManualLocation: (location: Omit<Location, 'type' | 'timestamp'>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setAccuracy: (accuracy: number | null) => void;
  clearManualLocation: () => void;
  
  //临时坐标数据，用于自动填充输入框
  tempCoordinates: {
    latitude: number | null;
    longitude: number | null;
  };
  
  //设置临时坐标的方法
  setTempCoordinates: (coords: { latitude: number; longitude: number }) => void;
  
  //清除临时坐标的方法
  clearTempCoordinates: () => void;

  // 获取当前位置信息的方法
  getCurrentLocation: () => {
    manualLocation: Location | null;
    gpsLocation: Location | null;
    currentLocation: Location | null;
    accuracy: number | null;
    isRemoteMode: boolean;
    locationDeviation: number | null;
  };

    // 新增笔记标记相关方法
    setNoteMarker: (note: NoteMarker | null) => void;
    clearNoteMarker: () => void;
}

// 计算远程模式和偏差的辅助函数
const calculateRemoteMode = (gpsLocation: Location | null, manualLocation: Location | null) => {
  if (!gpsLocation || !manualLocation) {
    return { isRemoteMode: false, locationDeviation: null };
  }
  
  // 使用 useCoordinateUtils 中的 calculateDistance
  const { calculateDistance } = useCoordinateUtils();
  const deviation = calculateDistance(
    gpsLocation.latitude, gpsLocation.longitude,
    manualLocation.latitude, manualLocation.longitude
  );
  
  // 距离超过1公里认为是远程模式
  const isRemoteMode = deviation > 1000;
  
  return { isRemoteMode, locationDeviation: deviation };
}

export const useLocationStore = create<LocationStore>((set, get) => ({
  gpsLocation: null,
  manualLocation: null,
  isLoading: true,
  error: null,
  accuracy: null,
  
  // 远程模式相关状态
  isRemoteMode: false,
  locationDeviation: null,

  // 临时坐标状态
  tempCoordinates: {
    latitude: null,
    longitude: null
  },

  //笔记标记状态
  noteMarker: null,
  
  setGpsLocation: (location) => set((state) => {
    const gpsLocation = {
      ...location,
      type: 'gps' as const,
      timestamp: Date.now()
    };
    
    // 更新GPS位置时重新计算远程模式
    const { isRemoteMode, locationDeviation } = calculateRemoteMode(gpsLocation, state.manualLocation);
    
    return {
      gpsLocation,
      isRemoteMode,
      locationDeviation
    };
  }),

  setManualLocation: (location) => set((state) => {
    const manualLocation = {
      ...location,
      type: 'manual' as const,
      timestamp: Date.now()
    };
    
    // 设置手动位置时重新计算远程模式
    const { isRemoteMode, locationDeviation } = calculateRemoteMode(state.gpsLocation, manualLocation);
    
    return {
      manualLocation,
      isRemoteMode,
      locationDeviation
    };
  }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setAccuracy: (accuracy) => set({ accuracy }),
  
  clearManualLocation: () => set((state) => {
    // 清除手动位置时重新计算远程模式
    const { isRemoteMode, locationDeviation } = calculateRemoteMode(state.gpsLocation, null);
    
    return {
      manualLocation: null,
      isRemoteMode,
      locationDeviation
    };
  }),
  
  // 新增：设置临时坐标
  setTempCoordinates: (coords) => {
    set({ 
      tempCoordinates: { 
        latitude: coords.latitude, 
        longitude: coords.longitude 
      } 
    });
  },
  
  // 新增：清除临时坐标
  clearTempCoordinates: () => {
    set({ 
      tempCoordinates: { 
        latitude: null, 
        longitude: null 
      } 
    });
  },

  // 新增：获取当前位置信息
  getCurrentLocation: () => {
    const state = get();
    
    return {
      manualLocation: state.manualLocation,
      gpsLocation: state.gpsLocation,
      currentLocation: state.manualLocation || state.gpsLocation,
      accuracy: state.accuracy,
      isRemoteMode: state.isRemoteMode,
      locationDeviation: state.locationDeviation
    };
  },
    // 新增：设置笔记标记
  setNoteMarker: (noteMarker) => set({ noteMarker }),
  
  // 新增：清除笔记标记
  clearNoteMarker: () => set({ noteMarker: null }),
}));