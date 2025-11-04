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
    //保存到本地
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
    const noteId = result.data;
    console.log(noteData.isPublic); 
        // 如果是公开笔记，异步同步到云端
    if (noteData.isPublic) {
      console.log('🔄 开始云同步流程...'); 
    // 获取后端保存的完整数据（包含所有默认值）
    const savedNote = await this.getNoteById(noteId);
      // 异步操作，不阻塞主流程
      this.syncNoteToCloud(savedNote).then(success => {
        if (success) {
          console.log('✅ 笔记已发布到云端');
        }
      }).catch(error => {
        console.warn('⚠️ 云端同步失败:', error);
      });
    }

    return noteId;
  },


  // 获取单个笔记
async getNoteById(noteId: string): Promise<Note | null> {
  const response = await fetch(`${API_BASE}/notes/${noteId}`);
  if (!response.ok) {
    return null;
  }
  const result = await response.json();
    // 解析 tags 字段
  return result.data.map((note: any) => ({
    ...note,
    tags: note.tags ? JSON.parse(note.tags) : []
  }));
},

  // 获取本地所有笔记
  async getAllNotes(): Promise<Note[]> {
    const response = await fetch(`${API_BASE}/notes`);
    const result = await response.json();
      // 解析 tags 字段
    return result.data.map((note: any) => ({
      ...note,
      tags: note.tags ? JSON.parse(note.tags) : []
    }));
  },

  // 获取用户自己本地的笔记（可以根据需要添加过滤）
  async getMyNotes(): Promise<Note[]> {
    const response = await fetch(`${API_BASE}/notes`);
    const result = await response.json();
      // 解析 tags 字段
    return result.data.map((note: any) => ({
      ...note,
      tags: note.tags ? JSON.parse(note.tags) : []
    }));
  },

/**
   * 删除笔记
   */
  async deleteNote(noteId: string): Promise<boolean> {
    try {
      console.log('🔄 前端 API: 开始删除笔记', noteId);
      const response = await fetch(`${API_BASE}/notes/${noteId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error('删除笔记失败');
      }
      
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('删除笔记失败:', error);
      return false;
    }
  },

  /**
   * 更新笔记的公开状态
   */
  async updateNoteVisibility(noteId: string, isPublic: boolean): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/notes/${noteId}/visibility`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isPublic })
      });
      
      if (!response.ok) {
        throw new Error('更新状态失败');
      }
      
      const result = await response.json();
      
      // 可以在这里添加成功提示
      if (isPublic) {
        console.log('✅ 笔记已设为公开');
      } else {
        console.log('🔒 笔记已设为私密');
      }
      
      return result.success;
    } catch (error) {
      console.error('❌ 更新笔记状态失败:', error);
      alert('更新失败，请稍后重试');
      return false;
    }
  },

// 同步单条笔记到云端
async syncNoteToCloud(note: Note): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/notes/${note.id}/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(note)
    });
    return response.ok;
  } catch (error) {
    console.error('同步到云端失败:', error);
    return false;
  }
},

   /**
   * 从云端获取公开笔记（不保存到本地）
   */
  async getCloudNotes(page: number = 1, pageSize: number = 20): Promise<Note[]> {
    try {
      const response = await fetch(`${API_BASE}/notes/cloud/public?page=${page}&pageSize=${pageSize}`);
      const result = await response.json();
      return result.data || [];
    } catch (error) {
      console.error('获取云端笔记失败:', error);
      return [];
    }
  },

  /**
   * 获取附近的云端公开笔记
   */
  async getNearbyCloudNotes(latitude: number, longitude: number, radiusKm: number = 10): Promise<Note[]> {
    try {
      const response = await fetch(
        `${API_BASE}/notes/cloud/nearby?lat=${latitude}&lng=${longitude}&radius=${radiusKm}`
      );
      const result = await response.json();
      return result.data || [];
    } catch (error) {
      console.error('获取附近云端笔记失败:', error);
      return [];
    }
  },

  /**
   * 手动同步所有公开笔记到云端
   */
  async syncAllPublicNotes(): Promise<{ success: number; failed: number }> {
    try {
      const response = await fetch(`${API_BASE}/notes/sync/all`, {
        method: 'POST'
      });
      
      if (!response.ok) {
        throw new Error('同步失败');
      }
      
      const result = await response.json();
      return result.data;
    } catch (error) {
      console.error('批量同步失败:', error);
      return { success: 0, failed: 0 };
    }
  },

  /**
   * 更新笔记的公开状态并同步到云端
   */
  async updateNoteVisibility(noteId: string, isPublic: boolean): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/notes/${noteId}/visibility`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isPublic })
      });
      
      if (!response.ok) return false;
      
      // 如果设置为公开，同步到云端
      if (isPublic) {
        // 需要先获取完整笔记数据
        const note = await this.getNoteById(noteId);
        if (note) {
          this.syncNoteToCloud(note);
        }
      }
      
      return true;
    } catch (error) {
      console.error('更新可见性失败:', error);
      return false;
    }
  }
};
