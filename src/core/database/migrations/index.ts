//迁移管理器

import { SQLiteDatabase } from '../sqlite.ts';

// 迁移函数类型
type MigrationFunction = (db: SQLiteDatabase) => void;

// 迁移定义
interface Migration {
  id: string;
  name: string; 
  execute: MigrationFunction;
}

// 导入所有迁移
import { migration001 } from './001_create_devices_table.ts';
import { migration002 } from './002_create_notes_table.ts';
import { migration003 } from './003_create_media_files_table.ts';
import { migration004 } from './004_add_notes_remote_columns.ts';
import { migration005 } from './005_add_category_to_notes.ts';
import { migration006 } from './006_add_tags_to_notes.ts';
import { migration007 } from './007_create_simple_favorites.ts';
import { migration008 } from './008_add_favorite_count.ts';
import { migration009 } from './009_create_messages_table.ts';
import { migration010 } from './010_fix_favorites_timestamp.ts';
import { migration011 } from './011_remove_favorites_fk.ts';

// 迁移列表（按执行顺序）
const migrations: Migration[] = [
  { id: '001', name: 'create_devices_table', execute: migration001 },
  { id: '002', name: 'create_notes_table', execute: migration002 },
  { id: '003', name: 'create_media_files_table', execute: migration003 },
  { id: '004', name: 'add_notes_remote_columns', execute: migration004 },
  { id: '005', name: 'add_category_to_notes', execute: migration005},
  { id: '006_1', name: 'add_tags_to_notes', execute: migration006},
  { id: '007', name: 'create_simple_favorites', execute: migration007},
  { id: '008', name: 'add_favorite_count', execute: migration008},
  { id: '009', name: 'create_messages_table', execute: migration009},
  { id: '010', name: 'fix_favorites_timestamp', execute: migration010},
  { id: '011', name: 'remove_favorites_fk.ts', execute: migration011},

];

/**
 * 运行所有未执行的迁移
 * 作用：确保数据库结构达到最新版本
 */
export function runAllMigrations(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  // 创建迁移记录表
  database.exec(`
    CREATE TABLE IF NOT EXISTS migrations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 执行每个迁移
  migrations.forEach(migration => {
    const alreadyExecuted = database.prepare(
      'SELECT 1 FROM migrations WHERE id = ?'
    ).get(migration.id);
    
    if (!alreadyExecuted) {
      console.log(`🔄 执行迁移: ${migration.name}`);
      migration.execute(db);
      
      // 记录迁移执行
      database.prepare(
        'INSERT INTO migrations (id, name) VALUES (?, ?)'
      ).run(migration.id, migration.name);
      
      console.log(`✅ 迁移完成: ${migration.name}`);
    } else {
      console.log(`⏭️  跳过已执行迁移: ${migration.name}`);
    }
  });
  
  console.log(`🎉 所有迁移执行完成，共 ${migrations.length} 个迁移`);
}