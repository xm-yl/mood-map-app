import { SQLiteDatabase } from './sqlite.ts';
import { runAllMigrations } from './migrations/index.ts';

let globalDatabase: SQLiteDatabase | null = null;
let initializationPromise: Promise<SQLiteDatabase> | null = null;

/**
 * 初始化数据库（显式调用）
 */
export async function initializeDatabase(): Promise<SQLiteDatabase> {
  if (globalDatabase) {
    console.log('♻️ 使用已初始化的数据库实例');
    return globalDatabase;
  }
  
  if (!initializationPromise) {
    initializationPromise = (async () => {
      console.log('🚀 开始初始化数据库...');
      const db = new SQLiteDatabase();
      globalDatabase = db;
      
      // 执行所有迁移
      await runAllMigrations(db);
      
      console.log('✅ 数据库初始化完成');
      return db;
    })();
  }
  
  return await initializationPromise;
}

/**
 * 获取数据库实例（等待初始化完成）
 */
export async function getDatabase(): Promise<SQLiteDatabase> {
  if (globalDatabase) {
    return globalDatabase;
  }
  
  if (initializationPromise) {
    console.log('⏳ 等待数据库初始化完成...');
    return await initializationPromise;
  }
  
  throw new Error('数据库未初始化，请先在应用启动时调用 initializeDatabase()');
}

/**
 * 检查数据库是否已初始化
 */
export function isDatabaseInitialized(): boolean {
  return globalDatabase !== null;
}