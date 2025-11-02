const API_BASE = 'http://localhost:3001/api';

export interface CreateNoteRequest {
  title: string;
  content: string;
  category: string;
  location?: string;
  latitude: number;
  longitude: number;
  isPublic?: boolean;
  isRemoteMode?: boolean;      
  locationDeviation?: number | null;  
  actualLatitude?: number | null;      
  actualLongitude?: number | null;    
  gridId?: string;             
  tags?: string[];
}

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  location?: string;
  latitude: number;
  longitude: number;
  isPublic: boolean;
  isRemoteMode?: boolean;
  locationDeviation?: number | null;
  actualLatitude?: number | null;
  actualLongitude?: number | null;
  gridId?: string | null;
  tags?: string[];
  author?: string;
  createdAt: string;
  updatedAt: string;
}

export const noteApi = {
  async createNote(noteData: CreateNoteRequest): Promise<string> {
    const response = await fetch(`${API_BASE}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...noteData,
        isPublic: noteData.isPublic ?? true,
        isRemoteMode: noteData.isRemoteMode ?? false,  // 默认 false
        locationDeviation: noteData.locationDeviation || null,
        actualLatitude: noteData.actualLatitude || null,
        actualLongitude: noteData.actualLongitude || null,
        gridId: noteData.gridId || null,
        tags: noteData.tags || []
      }),
    });
    
    if (!response.ok) {
      throw new Error('发布笔记失败');
    }
    
    const result = await response.json();
    return result.data;
  },

  // 获取所有笔记
  async getAllNotes(): Promise<Note[]> {
    const response = await fetch(`${API_BASE}/notes`);
    const result = await response.json();
    return result.data;
  },

  // 获取用户自己的笔记（可以根据需要添加过滤）
  async getMyNotes(): Promise<Note[]> {
    const response = await fetch(`${API_BASE}/notes`);
    const result = await response.json();
    return result.data; // 暂时返回所有笔记，后面可以添加用户过滤
  }
};
