import { SQLiteDatabase } from '../sqlite.ts';

/**
 * 迁移004：为笔记表添加远程模式相关字段
 * 作用：支持远程定位和网格化管理功能
 */
export function migration004(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  const columnsToAdd = [
    { table: 'notes', column: 'is_remote_mode', type: 'BOOLEAN DEFAULT 0' },
    { table: 'notes', column: 'location_deviation', type: 'REAL' },
    { table: 'notes', column: 'actual_latitude', type: 'REAL' },
    { table: 'notes', column: 'actual_longitude', type: 'REAL' },
    { table: 'notes', column: 'grid_id', type: 'TEXT' }
  ];

  columnsToAdd.forEach(({ table, column, type }) => {
    try {
      // 检查字段是否已存在
      database.prepare(`SELECT ${column} FROM ${table} LIMIT 1`).get();
      console.log(`✅ 字段已存在: ${table}.${column}`);
    } catch (error) {
      // 字段不存在，添加它
      try {
        database.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
        console.log(`🆕 添加新字段: ${table}.${column}`);
      } catch (addError) {
        console.log(`⚠️ 添加字段失败 ${table}.${column}:`, (addError as Error).message);
      }
    }
  });
}