// core/database/migrations/008_remove_favorites_fk.ts
import { SQLiteDatabase } from '../sqlite.ts';

/**
 * 迁移011：移除收藏表的外键约束
 */
export function migration011(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  console.log('🔄 移除收藏表的外键约束...');
  
  try {
    // 创建临时表
    database.exec(`
      CREATE TABLE favorites_new (
        note_id TEXT PRIMARY KEY,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // 复制数据
    database.exec(`
      INSERT INTO favorites_new (note_id, created_at)
      SELECT note_id, created_at FROM favorites
    `);
    
    // 删除旧表
    database.exec('DROP TABLE favorites');
    
    // 重命名新表
    database.exec('ALTER TABLE favorites_new RENAME TO favorites');
    
    // 创建索引
    database.exec(`
      CREATE INDEX IF NOT EXISTS idx_favorites_note_id ON favorites(note_id);
      CREATE INDEX IF NOT EXISTS idx_favorites_created_at ON favorites(created_at DESC);
    `);
    
    console.log('✅ 成功移除收藏表的外键约束');
    
  } catch (error) {
    console.error('❌ 移除外键约束失败:', error);
    throw error;
  }
}