import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';

export class DatabaseService {
  private static instance: DatabaseService;
  private db: Database.Database;

  private constructor() {
    const userDataPath = app.getPath('userData');
    const dbPath = path.join(userDataPath, 'mood-map.db');
    
    this.db = new Database(dbPath);
    this.setupDatabase();
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  public getDatabase(): Database.Database {
    return this.db;
  }

  private setupDatabase(): void {
    this.db.pragma('foreign_keys = ON');
    this.db.pragma('journal_mode = WAL');
    this.createTestTable();
    console.log('数据库连接已建立');
  }

  private createTestTable(): void {
    try {
        const createTestSQL = `
        CREATE TABLE IF NOT EXISTS app_test (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            test_value TEXT DEFAULT 'OK',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        `;
        this.db.exec(createTestSQL);
        
        // 插入测试数据
        const insertSQL = `INSERT INTO app_test (test_value) VALUES (?)`;
        const stmt = this.db.prepare(insertSQL);
        stmt.run('Database connection test');
        
        console.log('测试表创建成功');
    } catch (error) {
        console.error('测试表创建失败:', error);
    }
  }
}

