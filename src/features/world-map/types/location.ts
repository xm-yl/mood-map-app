// ../types/location.ts
export interface Location {
    latitude: number;
    longitude: number;
    type: 'gps'|'manual';
    accuracy?: number;
    timestamp: number;
}

export interface LocationState {
    gpsLocation: Location | null;
    manualLocation: Location | null;
    isLoading: boolean;
    error: string | null;
    accuracy: number | null;
    
    // 新增：远程模式相关状态
    isRemoteMode: boolean;
    locationDeviation: number | null;
    noteMarker: NoteMarker | null;
}

export interface CoordinateDMS {
    degrees: number;
    minutes: number;
    seconds: number;
}

export interface NoteMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  category: string;
  content?: string;
  tags?: string[]; 
  createdAt?: string;
}