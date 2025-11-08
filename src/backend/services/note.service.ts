import { getDatabase } from '../../core/database/init.ts';
import { SQLiteDatabase } from '../../core/database/sqlite.ts';
import { getCurrentDeviceId } from '../utils/device.util.ts';
//import { CloudSyncService } from './cloudSync.service.ts';

// 创建笔记的请求数据接口
export interface CreateNoteRequest {
  title: string;
  content: string;
  category: string;
  // location?: string;
  latitude: number;
  longitude: number;
  tags?: string[];
  isPublic?: boolean;
  isRemoteMode?: boolean;
  locationDeviation?: number | null;
  actualLatitude?: number | null;
  actualLongitude?: number | null;
  gridId?: string | null;
}

// 笔记数据接口（对应数据库表结构）
export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  //location?: string;
  latitude: number;
  longitude: number;
  tags?: string[];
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

export class NoteService {
  private dbPromise: Promise<SQLiteDatabase>;


  constructor() {
    this.dbPromise = getDatabase();
    console.log('📝 NoteService 初始化完成(等待数据库就绪)');
  }

  private async getDb(): Promise<SQLiteDatabase> {
    return await this.dbPromise;
  }

  /**
   * 创建新笔记
   */
  async createNote(noteData: CreateNoteRequest): Promise<string> {
    const database = (await this.getDb()).getInstance();
    
    console.log('🔍 创建笔记参数:', noteData);
    console.log('🔍 title 值:', noteData.title);

    // 生成笔记ID
    const noteId = 'note_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // 获取设备ID
    const deviceId = await getCurrentDeviceId();
    // let deviceId = 'default_device';
    // try {
    //   const device = database.prepare('SELECT id FROM devices LIMIT 1').get() as { id: string };
    //   if (device) {
    //     deviceId = device.id;
    //   }
    // } catch (error) {
    //   console.log('⚠️ 无法获取设备ID，使用默认值');
    // }
    const stmt = database.prepare(`
      INSERT INTO notes (
        id, title, content, category, latitude, longitude, 
        device_id, is_public, is_remote_mode, location_deviation,
        actual_latitude, actual_longitude, grid_id, tags
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      noteId,
      noteData.title,
      noteData.content,
      noteData.category,
      noteData.latitude,
      noteData.longitude,
      deviceId,
      noteData.isPublic ? 1 : 0,
      noteData.isRemoteMode ? 1 : 0,
      noteData.locationDeviation || null,
      noteData.actualLatitude || null,
      noteData.actualLongitude || null,
      noteData.gridId || null,
      JSON.stringify(noteData.tags || []) // 将数组转为 JSON 字符串存储
    );
    
    console.log(`✅ 笔记创建成功: ${noteId}`);
    return noteId;
  }

  /**
   * 获取所有笔记（支持分页）
   */
  async getNotes(page: number = 1, pageSize: number = 20): Promise<Note[]> {
    console.log('🔍 开始获取笔记...');
    const database = (await this.getDb()).getInstance();
    console.log('✅ 数据库连接成功');
    const offset = (page - 1) * pageSize;
    
    const stmt = database.prepare(`
      SELECT 
        id, title, content, category, latitude, longitude,
        device_id as deviceId, is_public as isPublic, is_remote_mode as isRemoteMode,
        location_deviation as locationDeviation, actual_latitude as actualLatitude,
        actual_longitude as actualLongitude, grid_id as gridId, tags, 
        created_at as createdAt, updated_at as updatedAt
      FROM notes 
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `);
    
    const rows = stmt.all(pageSize, offset) as any[];
    
    // 转换数据类型
    return rows.map(row => ({
      ...row,
      isPublic: row.isPublic === 1,
      isRemoteMode: row.isRemoteMode === 1,
      locationDeviation: row.locationDeviation ? parseFloat(row.locationDeviation) : undefined,
      actualLatitude: row.actualLatitude ? parseFloat(row.actualLatitude) : undefined,
      actualLongitude: row.actualLongitude ? parseFloat(row.actualLongitude) : undefined,
    }));
  }

  /**
   * 按分类获取笔记
   */
  async getNotesByCategory(category: string, page: number = 1, pageSize: number = 20): Promise<Note[]> {
    const database = (await this.getDb()).getInstance();
    const offset = (page - 1) * pageSize;
    
    const stmt = database.prepare(`
      SELECT 
        id, title, content, category, latitude, longitude,
        device_id as deviceId, is_public as isPublic, is_remote_mode as isRemoteMode,
        location_deviation as locationDeviation, actual_latitude as actualLatitude,
        actual_longitude as actualLongitude, grid_id as gridId, tags, 
        created_at as createdAt, updated_at as updatedAt
      FROM notes 
      WHERE category = ?
      ORDER BY created_at DESC 
      LIMIT ? OFFSET ?
    `);
    
    const rows = stmt.all(category, pageSize, offset) as any[];
    
    return rows.map(row => ({
      ...row,
      isPublic: row.isPublic === 1,
      isRemoteMode: row.isRemoteMode === 1,
      locationDeviation: row.locationDeviation ? parseFloat(row.locationDeviation) : undefined,
      actualLatitude: row.actualLatitude ? parseFloat(row.actualLatitude) : undefined,
      actualLongitude: row.actualLongitude ? parseFloat(row.actualLongitude) : undefined,
    }));
  }

  /**
   * 获取附近的笔记（基于经纬度）
   */
  async getNearbyNotes(latitude: number, longitude: number, radiusKm: number = 10): Promise<Note[]> {
    const database = (await this.getDb()).getInstance();
    
    // 简单的经纬度范围查询（实际应该用Haversine公式）
    const latRange = 0.09 * radiusKm; // 粗略估算：1度纬度约111km
    const lngRange = 0.09 * radiusKm * Math.cos(latitude * Math.PI / 180);
    
    const stmt = database.prepare(`
      SELECT 
        id, title, content, category, latitude, longitude,
        device_id as deviceId, is_public as isPublic, is_remote_mode as isRemoteMode,
        location_deviation as locationDeviation, actual_latitude as actualLatitude,
        actual_longitude as actualLongitude, grid_id as gridId, tags, 
        created_at as createdAt, updated_at as updatedAt
      FROM notes 
      WHERE latitude BETWEEN ? AND ? 
        AND longitude BETWEEN ? AND ?
        AND is_public = 1
      ORDER BY created_at DESC
    `);
    
    const rows = stmt.all(
      latitude - latRange,
      latitude + latRange,
      longitude - lngRange,
      longitude + lngRange
    ) as any[];
    
    return rows.map(row => ({
      ...row,
      isPublic: row.isPublic === 1,
      isRemoteMode: row.isRemoteMode === 1,
      locationDeviation: row.locationDeviation ? parseFloat(row.locationDeviation) : undefined,
      actualLatitude: row.actualLatitude ? parseFloat(row.actualLatitude) : undefined,
      actualLongitude: row.actualLongitude ? parseFloat(row.actualLongitude) : undefined,
    }));
  }

  /**
   * 获取近期笔记（最近7天）
   */
  async getRecentNotes(days: number = 7): Promise<Note[]> {
    const database = (await this.getDb()).getInstance();
    
    const stmt = database.prepare(`
      SELECT 
        id, title, content, category, latitude, longitude,
        device_id as deviceId, is_public as isPublic, is_remote_mode as isRemoteMode,
        location_deviation as locationDeviation, actual_latitude as actualLatitude,
        actual_longitude as actualLongitude, grid_id as gridId,
        created_at as createdAt, updated_at as updatedAt
      FROM notes 
      WHERE created_at >= datetime('now', ?)
      ORDER BY created_at DESC
    `);
    
    const rows = stmt.all(`-${days} days`) as any[];
    
    return rows.map(row => ({
      ...row,
      isPublic: row.isPublic === 1,
      isRemoteMode: row.isRemoteMode === 1,
      locationDeviation: row.locationDeviation ? parseFloat(row.locationDeviation) : undefined,
      actualLatitude: row.actualLatitude ? parseFloat(row.actualLatitude) : undefined,
      actualLongitude: row.actualLongitude ? parseFloat(row.actualLongitude) : undefined,
    }));
  }

  /**
   * 根据ID获取单个笔记
   */
  async getNoteById(id: string): Promise<Note | null> {
    const database = (await this.getDb()).getInstance();
    
    const stmt = database.prepare(`
      SELECT 
        id, title, content, category, latitude, longitude,
        device_id as deviceId, is_public as isPublic, is_remote_mode as isRemoteMode,
        location_deviation as locationDeviation, actual_latitude as actualLatitude,
        actual_longitude as actualLongitude, grid_id as gridId,tags,
        created_at as createdAt, updated_at as updatedAt
      FROM notes 
      WHERE id = ?
    `);
    
    const row = stmt.get(id) as any;
    
    if (!row) return null;
    
    return {
      ...row,
      isPublic: row.isPublic === 1,
      isRemoteMode: row.isRemoteMode === 1,
      locationDeviation: row.locationDeviation ? parseFloat(row.locationDeviation) : undefined,
      actualLatitude: row.actualLatitude ? parseFloat(row.actualLatitude) : undefined,
      actualLongitude: row.actualLongitude ? parseFloat(row.actualLongitude) : undefined,
    };
  }

  /**
   * 删除笔记
   */
  async deleteNote(id: string): Promise<boolean> {
    const database = (await this.getDb()).getInstance();
    
    const stmt = database.prepare('DELETE FROM notes WHERE id = ?');
    const result = stmt.run(id);
    
    const success = result.changes > 0;
    if (success) {
      console.log(`🗑️ 笔记删除成功: ${id}`);
    }
    
    return success;
  }

}
