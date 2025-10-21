// src/core/database/migrations/migration-manager.ts
import Database from 'better-sqlite3';

export class MigrationManager {
  constructor(private db: Database.Database) {}
  
  async initializeMigrationSystem() {
    // 这个表记录当前数据库版本 - 迁移系统的"大脑"
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        version INTEGER UNIQUE NOT NULL,
        description TEXT NOT NULL,
        applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

    // migration-manager.ts 中的核心方法
    async runAllMigrations() {
    await this.initializeMigrationSystem();
    const currentVersion = await this.getCurrentVersion();
    
    for (const migration of migrations) {
        if (migration.version > currentVersion) {
        console.log(`🔄 执行迁移 v${migration.version}: ${migration.description}`);
        
        // 在事务中执行，确保安全
        const transaction = this.db.transaction(() => {
            this.db.exec(migration.up);
            this.recordMigration(migration);
        });
        
        try {
            transaction();
            console.log(`✅ 迁移 v${migration.version} 完成`);
        } catch (error) {
            console.error(`❌ 迁移 v${migration.version} 失败:`, error);
            throw error; // 失败就停止，避免数据库处于中间状态
        }
        }
    }
    }
}