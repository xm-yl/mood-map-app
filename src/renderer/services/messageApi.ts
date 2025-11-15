// src/renderer/services/messageApi.ts
const API_BASE = 'http://localhost:3001/api';

export interface MessageResponse {
  id: string;
  type: 'nearby_note';
  title: string;
  content: string;
  distance: number;
  author: string;
  category: string;
  timestamp: string;
  noteId: string;
  isRead: boolean;
}

export interface MessagesResult {
  messages: MessageResponse[];
  total: number;
  unreadCount: number;
}

export interface MessageStats {
  total: number;
  unread: number;
  read: number;
  today?: number;
}

export const messageApi = {
 /**
   * 获取消息列表 - 简化版本
   */
  async getMessages(filter: 'all' | 'unread' = 'all'): Promise<MessagesResult> {
    try {
      const params = new URLSearchParams({ filter });
      
      const response = await fetch(`${API_BASE}/messages?${params}`);
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      } else {
        console.error('❌ 获取消息列表失败:', result.error);
        return { messages: [], total: 0, unreadCount: 0 };
      }
    } catch (error) {
      console.error('❌ 获取消息列表失败:', error);
      return { messages: [], total: 0, unreadCount: 0 };
    }
  },


  /**
   * 获取未读消息数量
   */
  async getUnreadCount(deviceId: string): Promise<number> {
    try {
      const params = new URLSearchParams({ deviceId });
      const response = await fetch(`${API_BASE}/messages/unread-count?${params}`);
      const result = await response.json();
      
      if (result.success) {
        return result.data?.count || 0;
      } else {
        console.error('❌ 获取未读消息数量失败:', result.error);
        return 0;
      }
    } catch (error) {
      console.error('❌ 获取未读消息数量失败:', error);
      return 0;
    }
  },

  /**
   * 标记单条消息为已读
   */
  async markAsRead(messageId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/messages/${messageId}/read`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('❌ 标记消息已读失败:', error);
      return false;
    }
  },

  /**
   * 标记所有消息为已读
   */
  async markAllAsRead(deviceId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/messages/read-all`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deviceId }),
      });
      
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('❌ 标记所有消息已读失败:', error);
      return false;
    }
  },

  /**
   * 删除单条消息
   */
  async deleteMessage(messageId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/messages/${messageId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('❌ 删除消息失败:', error);
      return false;
    }
  },

  /**
   * 批量删除消息
   */
  async batchDeleteMessages(messageIds: string[]): Promise<Record<string, boolean>> {
    try {
      const response = await fetch(`${API_BASE}/messages/batch-delete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messageIds }),
      });
      
      const result = await response.json();
      if (result.success) {
        // 将数组结果转换为对象 { messageId: success }
        const results: Record<string, boolean> = {};
        result.data?.results?.forEach((item: any) => {
          results[item.messageId] = item.success;
        });
        return results;
      } else {
        console.error('❌ 批量删除消息失败:', result.error);
        return {};
      }
    } catch (error) {
      console.error('❌ 批量删除消息失败:', error);
      return {};
    }
  },

  /**
   * 获取消息统计信息
   */
  async getMessageStats(deviceId: string): Promise<MessageStats> {
    try {
      const params = new URLSearchParams({ deviceId });
      const response = await fetch(`${API_BASE}/messages/stats?${params}`);
      const result = await response.json();
      
      if (result.success) {
        return result.data;
      } else {
        console.error('❌ 获取消息统计失败:', result.error);
        return { total: 0, unread: 0, read: 0 };
      }
    } catch (error) {
      console.error('❌ 获取消息统计失败:', error);
      return { total: 0, unread: 0, read: 0 };
    }
  },

  /**
   * 清空所有消息
   */
  async clearAllMessages(deviceId: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/messages/clear-all`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deviceId }),
      });
      
      const result = await response.json();
      return result.success;
    } catch (error) {
      console.error('❌ 清空所有消息失败:', error);
      return false;
    }
  },

  /**
   * 批量标记消息为已读
   */
  async batchMarkAsRead(messageIds: string[]): Promise<Record<string, boolean>> {
    try {
      const results: Record<string, boolean> = {};
      
      // 逐个标记为已读
      for (const messageId of messageIds) {
        const success = await this.markAsRead(messageId);
        results[messageId] = success;
      }
      
      return results;
    } catch (error) {
      console.error('❌ 批量标记消息已读失败:', error);
      return {};
    }
  }
};