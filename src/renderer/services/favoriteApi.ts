// src/renderer/services/favoriteApi.ts
const API_BASE = 'http://localhost:3001/api';

export const favoriteApi = {
  /**
   * 收藏笔记
   */
  async add(noteId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/favorites/${noteId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('❌ 收藏笔记失败:', error);
      return false;
    }
  },

  /**
   * 取消收藏
   */
  async remove(noteId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/favorites/${noteId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('❌ 取消收藏失败:', error);
      return false;
    }
  },

  /**
   * 检查收藏状态
   */
  async checkStatus(noteId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/favorites/${noteId}/status`);
      const result = await response.json();
      return result.data?.isFavorited || false;
    } catch (error) {
      console.error('❌ 检查收藏状态失败:', error);
      return false;
    }
  },

  /**
   * 批量检查收藏状态
   */
  async getBatchStatus(noteIds: string[]): Promise<Record<string, boolean>> {
    try {
      const response = await fetch(`${API_BASE}/favorites/batch-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ noteIds }),
      });
      
      const result = await response.json();
      return result.data || {};
    } catch (error) {
      console.error('❌ 批量检查收藏状态失败:', error);
      return {};
    }
  },

  /**
   * 获取用户收藏列表
   */
  async getFavorites(): Promise<any[]> {
    try {
      const response = await fetch(`${API_BASE}/favorites`);
      const result = await response.json();
      return result.data || [];
    } catch (error) {
      console.error('❌ 获取收藏列表失败:', error);
      return [];
    }
  },

  /**
   * 获取云端收藏计数
   */
  async getCloudFavoriteCount(noteId: string): Promise<number> {
    try {
      const response = await fetch(`${API_BASE}/favorites/${noteId}/cloud-count`);
      const result = await response.json();
      return result.data?.count || 0;
    } catch (error) {
      console.error('❌ 获取云端收藏计数失败:', error);
      return 0;
    }
  },

  /**
   * 批量获取云端收藏计数
   */
  async getCloudFavoriteCounts(noteIds: string[]): Promise<Record<string, number>> {
    try {
      const response = await fetch(`${API_BASE}/favorites/batch-cloud-counts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ noteIds }),
      });
      
      const result = await response.json();
      return result.data || {};
    } catch (error) {
      console.error('❌ 批量获取云端收藏计数失败:', error);
      return {};
    }
  }
};