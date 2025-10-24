import { SQLiteDatabase } from './sqlite.ts';
import { runAllMigrations } from './migrations/index.ts';

let globalDatabase: SQLiteDatabase | null = null;

/**
 * 初始化数据库
 * 作用：应用启动时调用，确保数据库结构最新并返回数据库实例
 */
export function initializeDatabase(): SQLiteDatabase {
  if (globalDatabase) {
    console.log('♻️ 使用已初始化的数据库实例');
    return globalDatabase;
  }
  
  console.log('🚀 开始初始化数据库...');
  const db = new SQLiteDatabase();
  globalDatabase = db;
  
  // 执行所有迁移
  runAllMigrations(db);
  
  console.log('✅ 数据库初始化完成');
  return db;
}

/**
 * 获取数据库实例
 * 作用：供其他服务获取已初始化的数据库实例
 */
export function getDatabase(): SQLiteDatabase {
  if (!globalDatabase) {
    throw new Error('数据库未初始化，请先在应用启动时调用 initializeDatabase()');
  }
  return globalDatabase;
}