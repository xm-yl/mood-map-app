// backend/services/favorite.service.ts
import { getDatabase } from '../../core/database/init.ts';
import { SQLiteDatabase } from '../../core/database/sqlite.ts';
import { SupabaseService } from './supabase.service.ts';

export interface Favorite {
  note_id: string;
  created_at: string;
}

export class FavoriteService {
  private dbPromise: Promise<SQLiteDatabase>;
  private supabase;

  constructor() {
    this.dbPromise = getDatabase();
    this.supabase = SupabaseService.getInstance().getClient();
    console.log('❤️ FavoriteService 初始化完成');
  }

  private async getDb(): Promise<SQLiteDatabase> {
    return await this.dbPromise;
  }

  /**
   * 添加收藏
   */
  async addFavorite(noteId: string): Promise<boolean> {
    const database = (await this.getDb()).getInstance();
    
    try {
      console.log(`❤️ 添加收藏: ${noteId}`);
      
      // 1. 检查是否已收藏
      const existing = database.prepare('SELECT * FROM favorites WHERE note_id = ?').get(noteId);
      if (existing) {
        console.log('⚠️ 笔记已收藏，跳过');
        return true;
      }

      // 2. 添加到本地收藏表
      const stmt = database.prepare('INSERT INTO favorites (note_id) VALUES (?)');
      stmt.run(noteId);
      
      console.log(`✅ 本地收藏添加成功: ${noteId}`);

      // 3. 直接调用 Supabase 更新云端收藏计数
      await this.incrementFavoriteCount(noteId);

      return true;
    } catch (error) {
      console.error('❌ 添加收藏失败:', error);
      return false;
    }
  }

  /**
   * 取消收藏
   */
  async removeFavorite(noteId: string): Promise<boolean> {
    const database = (await this.getDb()).getInstance();
    
    try {
      console.log(`💔 取消收藏: ${noteId}`);
      
      // 1. 从本地收藏表删除
      const stmt = database.prepare('DELETE FROM favorites WHERE note_id = ?');
      const result = stmt.run(noteId);
      
      if (result.changes === 0) {
        console.log('⚠️ 笔记未收藏，跳过');
        return true;
      }
      
      console.log(`✅ 本地收藏删除成功: ${noteId}`);

      // 2. 直接调用 Supabase 更新云端收藏计数
      await this.decrementFavoriteCount(noteId);

      return true;
    } catch (error) {
      console.error('❌ 取消收藏失败:', error);
      return false;
    }
  }

  /**
   * 增加云端收藏计数
   */
  private async incrementFavoriteCount(noteId: string): Promise<void> {
    try {
      console.log(`☁️ 增加云端收藏计数: ${noteId}`);
      
      // 1. 获取当前计数
      const { data: currentNote, error: fetchError } = await this.supabase
        .from('public_notes')
        .select('favorite_count')
        .eq('id', noteId)
        .single();
      
      if (fetchError) {
        console.error('❌ 获取云端笔记失败:', fetchError);
        return;
      }
      
      // 2. 更新计数
      const newCount = (currentNote.favorite_count || 0) + 1;
      
      const { error: updateError } = await this.supabase
        .from('public_notes')
        .update({ 
          favorite_count: newCount,
          updated_at: new Date().toISOString()
        })
        .eq('id', noteId);
      
      if (updateError) {
        console.error('❌ 更新云端收藏计数失败:', updateError);
        return;
      }
      
      console.log(`✅ 云端收藏计数增加成功: ${noteId} -> ${newCount}`);
      
    } catch (error) {
      console.error('❌ 增加云端收藏计数异常:', error);
    }
  }

  /**
   * 减少云端收藏计数
   */
  private async decrementFavoriteCount(noteId: string): Promise<void> {
    try {
      console.log(`☁️ 减少云端收藏计数: ${noteId}`);
      
      // 1. 获取当前计数
      const { data: currentNote, error: fetchError } = await this.supabase
        .from('public_notes')
        .select('favorite_count')
        .eq('id', noteId)
        .single();
      
      if (fetchError) {
        console.error('❌ 获取云端笔记失败:', fetchError);
        return;
      }
      
      // 2. 更新计数
      const currentCount = currentNote.favorite_count || 0;
      const newCount = Math.max(0, currentCount - 1);
      
      const { error: updateError } = await this.supabase
        .from('public_notes')
        .update({ 
          favorite_count: newCount,
          updated_at: new Date().toISOString()
        })
        .eq('id', noteId);
      
      if (updateError) {
        console.error('❌ 更新云端收藏计数失败:', updateError);
        return;
      }
      
      console.log(`✅ 云端收藏计数减少成功: ${noteId} -> ${newCount}`);
      
    } catch (error) {
      console.error('❌ 减少云端收藏计数异常:', error);
    }
  }

  /**
   * 检查是否已收藏
   */
  async isFavorite(noteId: string): Promise<boolean> {
    const database = (await this.getDb()).getInstance();
    
    try {
      const stmt = database.prepare('SELECT * FROM favorites WHERE note_id = ?');
      const result = stmt.get(noteId);
      return !!result;
    } catch (error) {
      console.error('❌ 检查收藏状态失败:', error);
      return false;
    }
  }

  /**
   * 获取用户的所有收藏
   */
  async getFavorites(): Promise<Favorite[]> {
    const database = (await this.getDb()).getInstance();
    
    try {
      const stmt = database.prepare(`
        SELECT note_id, created_at 
        FROM favorites 
        ORDER BY created_at DESC
      `);
      return stmt.all() as Favorite[];
    } catch (error) {
      console.error('❌ 获取收藏列表失败:', error);
      return [];
    }
  }

  /**
   * 批量检查收藏状态
   */
  async getFavoriteStatus(noteIds: string[]): Promise<Record<string, boolean>> {
    const database = (await this.getDb()).getInstance();
    
    try {
      if (noteIds.length === 0) return {};
      
      const placeholders = noteIds.map(() => '?').join(',');
      const stmt = database.prepare(`
        SELECT note_id FROM favorites 
        WHERE note_id IN (${placeholders})
      `);
      
      const favorites = stmt.all(...noteIds) as { note_id: string }[];
      const favoriteSet = new Set(favorites.map(f => f.note_id));
      
      return noteIds.reduce((acc, noteId) => {
        acc[noteId] = favoriteSet.has(noteId);
        return acc;
      }, {} as Record<string, boolean>);
    } catch (error) {
      console.error('❌ 批量检查收藏状态失败:', error);
      return {};
    }
  }

  /**
   * 获取云端笔记的收藏计数
   */
  async getCloudFavoriteCount(noteId: string): Promise<number> {
    try {
      const { data, error } = await this.supabase
        .from('public_notes')
        .select('favorite_count')
        .eq('id', noteId)
        .single();
      
      if (error) {
        console.error('❌ 获取云端收藏计数失败:', error);
        return 0;
      }
      
      return data.favorite_count || 0;
    } catch (error) {
      console.error('❌ 获取云端收藏计数异常:', error);
      return 0;
    }
  }

  /**
   * 批量获取云端笔记收藏计数
   */
  async getCloudFavoriteCounts(noteIds: string[]): Promise<Record<string, number>> {
    try {
      if (noteIds.length === 0) return {};
      
      const { data, error } = await this.supabase
        .from('public_notes')
        .select('id, favorite_count')
        .in('id', noteIds);
      
      if (error) {
        console.error('❌ 批量获取云端收藏计数失败:', error);
        return {};
      }
      
      const result: Record<string, number> = {};
      data.forEach(note => {
        result[note.id] = note.favorite_count || 0;
      });
      
      // 为不存在的笔记设置默认值
      noteIds.forEach(noteId => {
        if (!(noteId in result)) {
          result[noteId] = 0;
        }
      });
      
      return result;
    } catch (error) {
      console.error('❌ 批量获取云端收藏计数异常:', error);
      return {};
    }
  }
}