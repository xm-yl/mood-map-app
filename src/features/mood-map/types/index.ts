export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  latitude: number;
  longitude: number;
  location?: string;
  isRemoteMode?: boolean;
  locationDeviation?: number;
  createdAt: string;
}

export interface MapState {
  loading: boolean;
  error: string | null;
  notes: Note[];
}