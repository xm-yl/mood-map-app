// backend/services/cloudMessage.service.ts
import { SupabaseService } from './supabase.service.ts';
import { getCurrentDeviceId } from '../utils/device.util.ts';

export interface NearbyNotification {
  id: string;
  target_device_id: string;
  trigger_note_id: string;
  trigger_device_id: string;
  note_title: string;
  note_content: string;
  note_category: string;
  distance_meters: number;
  is_read: boolean;
  created_at: string;
}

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
  duplicateCount?: number; 
  originalIds?: string[]; 
}

export class CloudMessageService {
  private supabase = SupabaseService.getInstance().getClient();
  

 /**
   * 获取用户的消息列表 - 简化版本，只查询不过滤
   */
  async getUserMessages(filter: 'all' | 'unread' = 'all'): Promise<{
    messages: MessageResponse[];
    total: number;
    unreadCount: number;
  }> {
    try {
      const deviceId = await getCurrentDeviceId();
      console.log('📨 获取用户消息列表, deviceId:', deviceId, 'filter:', filter);
      
      // 构建基础查询
      let query = this.supabase
        .from('nearby_notifications')
        .select('*')
        .eq('target_device_id', deviceId)
        .order('created_at', { ascending: false });
      
      // 只在查询级别过滤，不处理分页和去重
      if (filter === 'unread') {
        query = query.eq('is_read', false);
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('❌ 获取消息列表失败:', error);
        throw new Error(`获取消息失败: ${error.message}`);
      }
      
      console.log('🔍 查询到原始消息数量:', data?.length || 0);
      
      // 直接映射所有数据，不去重不分页
      const messages: MessageResponse[] = (data || []).map(item => 
        this.mapDbToResponse(item)
      ).filter(msg => msg !== null);
      
      // 计算未读数量
      const unreadCount = messages.filter(msg => !msg.isRead).length;
      
      console.log(`✅ 返回 ${messages.length} 条消息, ${unreadCount} 条未读`);
      
      return {
        messages,
        total: messages.length,
        unreadCount
      };
      
    } catch (error) {
      console.error('❌ 获取用户消息异常:', error);
      throw error;
    }
  }
  
  /**
   * 简化数据映射
   */
  private mapDbToResponse(dbData: any): MessageResponse {
    try {
      return {
        id: dbData.id,
        type: 'nearby_note',
        title: dbData.note_title || '无标题',
        content: dbData.note_content || '',
        distance: Math.round(dbData.distance_meters || 0),
        author: dbData.trigger_device_id || '未知用户',
        category: dbData.note_category || '未分类',
        timestamp: dbData.created_at,
        noteId: dbData.trigger_note_id,
        isRead: Boolean(dbData.is_read)
      };
    } catch (error) {
      console.error('❌ 数据映射异常:', error);
      return null;
    }
  }

private deduplicateMessages(messages: any[]): any[] {
  console.log('🔍 开始去重，原始消息数量:', messages.length);
  
  // 临时：直接返回原始数据，不进行去重
  // return messages;
  
  // 或者简单的去重
  const seen = new Set();
  const result = [];
  
  for (const message of messages) {
    const key = message.trigger_note_id;
    if (!seen.has(key)) {
      seen.add(key);
      result.push(message);
    }
  }
  
  console.log('🔍 去重后数量:', result.length);
  return result;
}

  /**
   * 获取未读消息
   */
  async getUnreadMessages(): Promise<MessageResponse[]> {
    try {
      const deviceId = await getCurrentDeviceId();
      console.log('📨 获取未读消息, deviceId:', deviceId);
      
      const { data, error } = await this.supabase
        .from('nearby_notifications')
        .select('*')
        .eq('target_device_id', deviceId)
        .eq('is_read', false)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('❌ 获取未读消息失败:', error);
        throw new Error(`获取未读消息失败: ${error.message}`);
      }
      
      const messages: MessageResponse[] = (data || []).map(this.mapDbToResponse);
      console.log(`✅ 获取到 ${messages.length} 条未读消息`);
      
      return messages;
      
    } catch (error) {
      console.error('❌ 获取未读消息异常:', error);
      throw error;
    }
  }
  
  /**
   * 获取未读消息数量
   */
  async getUnreadCount(): Promise<number> {
    try {
      const deviceId = await getCurrentDeviceId();
      
      const { count, error } = await this.supabase
        .from('nearby_notifications')
        .select('*', { count: 'exact', head: true })
        .eq('target_device_id', deviceId)
        .eq('is_read', false);
      
      if (error) {
        console.error('❌ 获取未读数量失败:', error);
        return 0;
      }
      
      return count || 0;
      
    } catch (error) {
      console.error('❌ 获取未读数量异常:', error);
      return 0;
    }
  }
  
  /**
   * 标记单条消息为已读
   */
  async markAsRead(messageId: string): Promise<boolean> {
    try {
      console.log('📨 标记消息为已读:', messageId);
      
      const { error } = await this.supabase
        .from('nearby_notifications')
        .update({ is_read: true })
        .eq('id', messageId);
      
      if (error) {
        console.error('❌ 标记已读失败:', error);
        return false;
      }
      
      console.log('✅ 消息标记为已读成功:', messageId);
      return true;
      
    } catch (error) {
      console.error('❌ 标记已读异常:', error);
      return false;
    }
  }
  
  /**
   * 标记所有消息为已读
   */
  async markAllAsRead(): Promise<boolean> {
    try {
      const deviceId = await getCurrentDeviceId();
      console.log('📨 标记所有消息为已读, deviceId:', deviceId);
      
      const { error } = await this.supabase
        .from('nearby_notifications')
        .update({ is_read: true })
        .eq('target_device_id', deviceId)
        .eq('is_read', false);
      
      if (error) {
        console.error('❌ 标记全部已读失败:', error);
        return false;
      }
      
      console.log('✅ 所有消息标记为已读成功');
      return true;
      
    } catch (error) {
      console.error('❌ 标记全部已读异常:', error);
      return false;
    }
  }
  
  /**
   * 删除单条消息
   */
  async deleteMessage(messageId: string): Promise<boolean> {
    try {
      console.log('🗑️ 删除消息:', messageId);
      
      const { error } = await this.supabase
        .from('nearby_notifications')
        .delete()
        .eq('id', messageId);
      
      if (error) {
        console.error('❌ 删除消息失败:', error);
        return false;
      }
      
      console.log('✅ 消息删除成功:', messageId);
      return true;
      
    } catch (error) {
      console.error('❌ 删除消息异常:', error);
      return false;
    }
  }
  

}