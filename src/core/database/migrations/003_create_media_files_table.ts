import { SQLiteDatabase } from '../sqlite.ts';

/**
 * 迁移003：创建媒体文件表
 * 作用：存储笔记相关的图片、视频等媒体文件信息
 */
export function migration003(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  database.exec(`
    CREATE TABLE IF NOT EXISTS media_files (
      id TEXT PRIMARY KEY,
      note_id TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_type TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_size INTEGER,
      uploaded_to_cloud BOOLEAN DEFAULT 0,
      cloud_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (note_id) REFERENCES notes (id) ON DELETE CASCADE
    )
  `);
  
  console.log('✅ 媒体文件表创建完成');
}