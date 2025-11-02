import { SQLiteDatabase } from '../sqlite.ts';

/**
 * 迁移006：为笔记表添加标签字段
 * 作用：支持笔记标签功能
 */
export function migration006(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  const columnsToAdd = [
    { table: 'notes', column: 'tags', type: 'TEXT' } // JSON 字符串存储标签数组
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
        
        // 初始化现有记录的 tags 字段为空数组
        database.exec(`UPDATE ${table} SET ${column} = '[]' WHERE ${column} IS NULL`);
        console.log(`🔄 初始化现有记录的 ${table}.${column} 字段`);
        
      } catch (addError) {
        console.log(`⚠️ 添加字段失败 ${table}.${column}:`, (addError as Error).message);
      }
    }
  });
}