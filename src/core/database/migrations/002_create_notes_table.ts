import { SQLiteDatabase } from '../sqlite.ts';
import { initializeDevice } from './001_create_devices_table.ts';

/**
 * 迁移002：创建笔记表
 * 作用：存储用户的位置笔记核心数据
 */
export function migration002(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  // 确保设备表已存在并初始化设备ID
  initializeDevice(db);
  
  // 创建笔记表 - 使用本地时间
  database.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      device_id TEXT NOT NULL,
      is_public BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now', 'localtime')),
      updated_at DATETIME DEFAULT (datetime('now', 'localtime')),
      FOREIGN KEY (device_id) REFERENCES devices (id)
    )
  `);
  
  console.log('✅ 笔记表创建完成 - 使用本地时间');
}