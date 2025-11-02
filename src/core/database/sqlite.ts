// src/core/database/sqlite.ts
import Database from 'better-sqlite3';
//import { app } from 'electron';
import path from 'path';
import fs from 'fs';

export class SQLiteDatabase {
  private db: Database.Database;

  constructor() {
    const dbDir = this.getDevDataDirectory();
    const dbPath = path.join(dbDir, 'mood-map.db');
    
    this.db = new Database(dbPath);
    this.db.pragma('foreign_keys = ON');
    
    console.log('📦 数据库路径:', dbPath);
  }

  private getDevDataDirectory(): string {
    // 开发环境：直接使用项目根目录下的 data 文件夹
    const projectRoot = process.cwd(); // 这指向你的项目根目录
    const dataDir = path.join(projectRoot, 'data');
    
    console.log('🔧 开发模式，项目根目录:', projectRoot);
    
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
      console.log('📁 创建数据目录:', dataDir);
    }
    
    return dataDir;
  }

  getInstance(): Database.Database {
    return this.db;
  }

  close(): void {
    this.db.close();
  }
}
