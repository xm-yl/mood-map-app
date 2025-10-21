// src/core/database/migrations/migrations-list.ts
export const migrations: Migration[] = [
  // 第1个迁移：初始表结构（你现在已经有的）
  {
    version: 1,
    description: '初始表结构 - 笔记表和设备表',
    up: `
      CREATE TABLE IF NOT EXISTS notes (...你现有的表结构...);
      CREATE TABLE IF NOT EXISTS device (...);
    `,
    down: `
      DROP TABLE IF EXISTS notes;
      DROP TABLE IF EXISTS device; 
    `
  },
  // 版本2、3、4... 先留空，以后填充
  // {
  //   version: 2, 
  //   description: '预留扩展',
  //   up: '-- 待实现',
  //   down: '-- 待实现'
  // }
];