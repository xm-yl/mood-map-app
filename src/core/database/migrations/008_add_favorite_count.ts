import { SQLiteDatabase } from '../sqlite.ts';

/**
 * 迁移008：为笔记表添加收藏计数字段
 * 作用：高效显示笔记的收藏数量，避免频繁COUNT查询
 */
export function migration008(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  console.log('🔄 为笔记表添加收藏计数...');
  
  try {
    // 检查字段是否已存在
    database.prepare('SELECT favorite_count FROM notes LIMIT 1').get();
    console.log('✅ 字段已存在: notes.favorite_count');
  } catch (error) {
    // 字段不存在，添加它
    try {
      database.exec(`
        ALTER TABLE notes ADD COLUMN favorite_count INTEGER DEFAULT 0
      `);
      console.log('🆕 添加新字段: notes.favorite_count');
    } catch (addError) {
      console.log('⚠️ 添加字段失败 notes.favorite_count:', (addError as Error).message);
    }
  }
}