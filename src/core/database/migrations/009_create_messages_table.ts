import { SQLiteDatabase } from '../sqlite.ts';

/**
 * 迁移009：创建本地消息表
 * 作用：存储从云端同步的附近笔记消息通知
 */
export function migration009(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  console.log('🔄 创建本地消息表...');
  
  try {
    // 检查表是否已存在
    database.prepare('SELECT id FROM messages LIMIT 1').get();
    console.log('✅ 表已存在: messages');
  } catch (error) {
    // 表不存在，创建它
    try {
      database.exec(`
        CREATE TABLE messages (
          -- 标识字段
          id TEXT PRIMARY KEY,
          cloud_id TEXT UNIQUE,
          
          -- 内容字段
          note_id TEXT NOT NULL,
          note_title TEXT NOT NULL,
          note_category TEXT NOT NULL,
          note_tags TEXT,  -- JSON字符串格式: ["标签1","标签2"]
          distance INTEGER NOT NULL,  -- 距离（米）
          trigger_device_id TEXT NOT NULL,
          
          -- 状态字段
          is_read BOOLEAN DEFAULT 0,
          is_deleted BOOLEAN DEFAULT 0,
          
          -- 同步管理
          sync_status TEXT DEFAULT 'synced',  -- 'synced' | 'pending' | 'failed'
          last_sync_time INTEGER,  -- 时间戳（毫秒）
          
          -- 时间戳
          created_at TEXT NOT NULL,  -- ISO字符串（云端时间）
          updated_at TEXT NOT NULL   -- ISO字符串（本地时间）
        )
      `);
      
      // 创建索引
      database.exec('CREATE INDEX idx_messages_cloud_id ON messages(cloud_id)');
      database.exec('CREATE INDEX idx_messages_is_read ON messages(is_read)');
      database.exec('CREATE INDEX idx_messages_created_at ON messages(created_at)');
      database.exec('CREATE INDEX idx_messages_sync_status ON messages(sync_status)');
      
      console.log('🆕 创建新表: messages');
      console.log('📊 创建索引: messages 表索引');
    } catch (createError) {
      console.log('❌ 创建表失败 messages:', (createError as Error).message);
    }
  }
}