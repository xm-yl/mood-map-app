// backend/services/cloudSync.service.ts
import { SupabaseService } from './supabase.service.ts';

interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  latitude: number;
  longitude: number;
  deviceId: string;
  isPublic: boolean;
  isRemoteMode: boolean;
  locationDeviation?: number;
  actualLatitude?: number;
  actualLongitude?: number;
  gridId?: string;
  createdAt: string;
  updatedAt: string;
}
export class CloudSyncService {
  private supabase = SupabaseService.getInstance().getClient();
  
  /**
   * 同步单条笔记到云端
   */
  async syncNoteToCloud(localNote: Note): Promise<boolean> {
    try {
      console.log('☁️ 开始同步笔记到云端:', localNote.id);
      
      const { error } = await this.supabase
        .from('public_notes')
        .insert({
          id: localNote.id,
          title: localNote.title,
          content: localNote.content,
          category: localNote.category,
          latitude: localNote.latitude,
          longitude: localNote.longitude,
          device_id: localNote.deviceId,
          is_public: localNote.isPublic,
          is_remote_mode: localNote.isRemoteMode,
          location_deviation: localNote.locationDeviation || null,
          actual_latitude: localNote.actualLatitude || null,
          actual_longitude: localNote.actualLongitude || null,
          grid_id: localNote.gridId || null,
          tags: localNote.tags || null,
          favorite_count: 0, // 云端初始值
          created_at: localNote.createdAt,
          updated_at: localNote.updatedAt
        });
      
      if (error) {
        console.error('❌ 云端同步失败:', error);
        return false;
      }
      
      console.log('✅ 笔记同步成功:', localNote.id);
      return true;
    } catch (error) {
      console.error('❌ 同步异常:', error);
      return false;
    }
  }
  
  /**
   * 从云端获取公开笔记
   */
  async getPublicNotes(page: number = 1, pageSize: number = 20): Promise<any[]> {
    try {
      console.log('☁️ 从云端获取公开笔记...');
      
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      
      const { data, error } = await this.supabase
        .from('public_notes')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .range(from, to);
      
      if (error) {
        console.error('❌ 获取云端笔记失败:', error);
        return [];
      }
      
      console.log(`✅ 获取到 ${data?.length || 0} 条云端笔记`);
      return data || [];
    } catch (error) {
      console.error('❌ 获取云端笔记异常:', error);
      return [];
    }
  }
  
  /**
   * 获取附近的公开笔记（基于地理位置）
   */
  async getNearbyPublicNotes(latitude: number, longitude: number, radiusKm: number = 10): Promise<any[]> {
    try {
      console.log('☁️ 获取附近公开笔记...');
      
      // 使用 PostGIS 函数进行距离查询
      const { data, error } = await this.supabase
        .from('public_notes')
        .select('*')
        .eq('is_public', true)
        .filter(
          'location', 
          'within', 
          `circle(${longitude},${latitude},${radiusKm / 111.32})` // 粗略估算
        )
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('❌ 获取附近笔记失败:', error);
        return [];
      }
      
      console.log(`✅ 获取到 ${data?.length || 0} 条附近公开笔记`);
      return data || [];
    } catch (error) {
      console.error('❌ 获取附近笔记异常:', error);
      return [];
    }
  }
  
  /**
   * 删除云端笔记（当本地删除时同步删除）
   */
  async deleteCloudNote(noteId: string): Promise<boolean> {
    try {
      console.log('☁️ 删除云端笔记:', noteId);
      
      const { error } = await this.supabase
        .from('public_notes')
        .delete()
        .eq('id', noteId);
      
      if (error) {
        console.error('❌ 删除云端笔记失败:', error);
        return false;
      }
      
      console.log('✅ 云端笔记删除成功:', noteId);
      return true;
    } catch (error) {
      console.error('❌ 删除云端笔记异常:', error);
      return false;
    }
  }
  
  /**
   * 检查笔记是否已同步到云端
   */
  async checkNoteSyncStatus(noteId: string): Promise<boolean> {
    try {
      const { data, error } = await this.supabase
        .from('public_notes')
        .select('id')
        .eq('id', noteId)
        .single();
      
      return !error && !!data;
    } catch (error) {
      return false;
    }
  }

   /**
   * 根据笔记ID从云端获取单条笔记
   */
  async getNoteById(noteId: string): Promise<any> {
    try {
      console.log('☁️ 从云端获取笔记:', noteId);
      
      const { data, error } = await this.supabase
        .from('public_notes')
        .select('*')
        .eq('id', noteId)
        .single();
      
      if (error) {
        console.error('❌ 获取云端笔记失败:', error);
        return null;
      }
      
      console.log('✅ 获取云端笔记成功');
      return data;
    } catch (error) {
      console.error('❌ 获取云端笔记异常:', error);
      return null;
    }
  }

  /**
   * 批量从云端获取笔记
   */
  async getNotesByIds(noteIds: string[]): Promise<any[]> {
    try {
      console.log('☁️ 批量从云端获取笔记:', noteIds);
      
      const { data, error } = await this.supabase
        .from('public_notes')
        .select('*')
        .in('id', noteIds);
      
      if (error) {
        console.error('❌ 批量获取云端笔记失败:', error);
        return [];
      }
      
      console.log(`✅ 批量获取云端笔记成功: ${data?.length || 0} 条`);
      return data || [];
    } catch (error) {
      console.error('❌ 批量获取云端笔记异常:', error);
      return [];
    }
  }
}