import { SQLiteDatabase } from '../sqlite.ts';

/**
 * 迁移005：为笔记表添加分类和作者字段
 * 作用：支持笔记分类和作者信息
 */
export function migration005(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  const columnsToAdd = [
    { table: 'notes', column: 'category', type: 'TEXT DEFAULT "未分类"' }
    //{ table: 'notes', column: 'author', type: 'TEXT DEFAULT "匿名用户"' }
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