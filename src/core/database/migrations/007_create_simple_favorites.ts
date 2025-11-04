import { SQLiteDatabase } from '../sqlite.ts';

/**
 * 迁移007：创建简化收藏表
 * 作用：支持笔记收藏功能，极简设计只存储笔记ID
 */
export function migration007(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  console.log('🔄 创建简化收藏表...');
  
  try {
    // 创建收藏表
    database.exec(`
      CREATE TABLE IF NOT EXISTS favorites (
        note_id TEXT PRIMARY KEY,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE
      )
    `);
    
    console.log('✅ 简化收藏表创建完成');
    
  } catch (error) {
    console.log('⚠️ 创建收藏表失败:', (error as Error).message);
  }
}