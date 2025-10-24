//创建设备表迁移

import { SQLiteDatabase } from '../sqlite.ts';

/**
 * 迁移001：创建设备表
 * 作用：存储设备唯一标识，用于数据同步和归属
 */
export function migration001(db: SQLiteDatabase): void {
  const database = db.getInstance();
  
  // 创建设备表
  database.exec(`
    CREATE TABLE IF NOT EXISTS devices (
      id TEXT PRIMARY KEY,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  console.log('✅ 设备表创建完成');
}

/**
 * 生成设备ID（从原init.ts移动过来）
 */
function generateDeviceId(): string {
  return 'device_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * 初始化设备数据（从原init.ts移动过来）  
 */
export function initializeDevice(db: SQLiteDatabase): string {
  const database = db.getInstance();
  
  const existingDevice = database.prepare('SELECT id FROM devices LIMIT 1').get() as { id: string } | undefined;
  
  if (!existingDevice) {
    const deviceId = generateDeviceId();
    database.prepare('INSERT INTO devices (id) VALUES (?)').run(deviceId);
    console.log('📱 生成设备ID:', deviceId);
    return deviceId;
  } else {
    console.log('📱 使用现有设备ID:', existingDevice.id);
    return existingDevice.id;
  }
}