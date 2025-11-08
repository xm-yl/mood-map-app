import { getDatabase } from '../../core/database/init.ts';
//import { SQLiteDatabase } from '../../core/database/sqlite.ts';

/**
 * 获取当前设备的唯一ID
 * 如果设备表为空，会生成新的设备ID并保存
 */
export async function getCurrentDeviceId(): Promise<string> {
  const dbPromise = getDatabase();
  const database = (await dbPromise).getInstance();
  
  try {
    // 尝试从devices表获取设备ID
    const device = database.prepare('SELECT id FROM devices LIMIT 1').get() as { id: string } | undefined;
    
    if (device && device.id) {
      console.log('✅ 获取到设备ID:', device.id);
      return device.id;
    }
    
    // 如果没有设备记录，生成新的设备ID并保存
    console.log('⚠️ 设备表为空，生成新设备ID');
    const newDeviceId = 'device_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // 插入新设备记录
    const stmt = database.prepare('INSERT OR REPLACE INTO devices (id, created_at) VALUES (?, datetime("now"))');
    stmt.run(newDeviceId);
    
    console.log('🆕 生成并保存新设备ID:', newDeviceId);
    return newDeviceId;
    
  } catch (error) {
    console.error('❌ 获取设备ID失败:', error);
    // 如果出现异常，返回一个默认的设备ID
    return 'default_device_' + Date.now();
  }
}

/**
 * 检查当前设备ID是否存在
 */
export async function checkDeviceIdExists(): Promise<boolean> {
  const dbPromise = getDatabase();
  const database = (await dbPromise).getInstance();
  
  try {
    const device = database.prepare('SELECT id FROM devices LIMIT 1').get() as { id: string } | undefined;
    return !!(device && device.id);
  } catch (error) {
    console.error('❌ 检查设备ID失败:', error);
    return false;
  }
}