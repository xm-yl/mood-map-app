// src/core/database/init.ts
import { SQLiteDatabase } from './sqlite.ts'; 

// 生成设备ID
function generateDeviceId(): string {
  return 'device_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// 添加缺失字段的函数
function addMissingColumns(database: any) {
  const columnsToAdd = [
    { table: 'notes', column: 'is_remote_mode', type: 'BOOLEAN DEFAULT 0' },
    { table: 'notes', column: 'location_deviation', type: 'REAL' },
    { table: 'notes', column: 'actual_latitude', type: 'REAL' },
    { table: 'notes', column: 'actual_longitude', type: 'REAL' },
    { table: 'notes', column: 'grid_id', type: 'TEXT' }
  ];

  columnsToAdd.forEach(({ table, column, type }) => {
    try {
      // 尝试查询该字段，如果字段不存在会报错
      const checkSql = `SELECT ${column} FROM ${table} LIMIT 1`;
      database.prepare(checkSql).get();
      console.log(`✅ 字段已存在: ${table}.${column}`);
    } catch (error) {
      // 字段不存在，添加它
      try {
        const addSql = `ALTER TABLE ${table} ADD COLUMN ${column} ${type}`;
        database.exec(addSql);
        console.log(`🆕 添加新字段: ${table}.${column}`);
      } catch (addError) {
        console.log(`⚠️ 添加字段失败 ${table}.${column}:`, addError.message);
      }
    }
  });
}

export function initializeDatabase(): SQLiteDatabase {
  const db = new SQLiteDatabase();
  const database = db.getInstance();

  try {
    // 创建设备表
    database.exec(`
      CREATE TABLE IF NOT EXISTS devices (
        id TEXT PRIMARY KEY,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 检查是否已有设备ID，如果没有则创建
    const existingDevice = database.prepare('SELECT id FROM devices LIMIT 1').get();
    if (!existingDevice) {
      const deviceId = generateDeviceId();
      database.prepare('INSERT INTO devices (id) VALUES (?)').run(deviceId);
      console.log('📱 生成设备ID:', deviceId);
    } else {
      console.log('📱 使用现有设备ID:', existingDevice.id);
    }

    // 创建笔记表（使用新结构）
    database.exec(`
      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        content TEXT,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        device_id TEXT NOT NULL,
        is_public BOOLEAN DEFAULT 0,
        is_remote_mode BOOLEAN DEFAULT 0,
        location_deviation REAL,
        actual_latitude REAL,
        actual_longitude REAL,
        grid_id TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (device_id) REFERENCES devices (id)
      )
    `);

    // 为现有表添加缺失的字段（兼容旧版本）
    addMissingColumns(database);

    // 创建媒体文件表
    database.exec(`
      CREATE TABLE IF NOT EXISTS media_files (
        id TEXT PRIMARY KEY,
        note_id TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_type TEXT NOT NULL,
        file_name TEXT NOT NULL,
        file_size INTEGER,
        uploaded_to_cloud BOOLEAN DEFAULT 0,
        cloud_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (note_id) REFERENCES notes (id) ON DELETE CASCADE
      )
    `);

    console.log('✅ 数据库初始化完成');
    return db;

  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
    throw error;
  }
}