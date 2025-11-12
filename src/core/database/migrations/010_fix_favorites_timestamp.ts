// backend/migrations/010_fix_favorites_timestamp.ts
import { SQLiteDatabase } from '../sqlite.ts';

/**
 * 迁移010：修复收藏表时间戳为本地时间
 * 作用：将收藏表的默认时间从UTC改为本地时间，保持与笔记表一致
 */
export function migration010(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  console.log('🔄 修复收藏表时间戳为本地时间...');
  
  try {
    // 检查收藏表是否存在
    database.prepare('SELECT note_id FROM favorites LIMIT 1').get();
    console.log('✅ 表已存在: favorites');
    
    // 重建收藏表使用本地时间
    console.log('🔄 重建收藏表使用本地时间...');
    
    // 1. 创建临时表
    database.exec(`
      CREATE TABLE favorites_new (
        note_id TEXT PRIMARY KEY,
        created_at DATETIME DEFAULT (datetime('now', 'localtime')),
        FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
      )
    `);
    
    // 2. 迁移数据（由于表是空的，这步主要是为了保持完整性）
    database.exec(`
      INSERT INTO favorites_new (note_id, created_at)
      SELECT note_id, 
             CASE 
               WHEN created_at IS NULL THEN datetime('now', 'localtime')
               ELSE created_at 
             END
      FROM favorites
    `);
    
    // 3. 删除旧表
    database.exec('DROP TABLE favorites');
    
    // 4. 重命名新表
    database.exec('ALTER TABLE favorites_new RENAME TO favorites');
    
    console.log('✅ 收藏表时间戳修复完成');
    
  } catch (error) {
    // 表不存在，创建它
    try {
      console.log('🆕 创建收藏表（使用本地时间）...');
      
      database.exec(`
        CREATE TABLE favorites (
          note_id TEXT PRIMARY KEY,
          created_at DATETIME DEFAULT (datetime('now', 'localtime')),
          FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
        )
      `);
      
      console.log('🆕 创建新表: favorites（使用本地时间）');
      
    } catch (createError) {
      console.log('❌ 创建/修复收藏表失败:', (createError as Error).message);
    }
  }
}