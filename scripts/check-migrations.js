// scripts/check-migrations.js
async function checkMigrationStatus() {
  const currentVersion = await getCurrentVersion();
  const latestVersion = Math.max(...migrations.map(m => m.version));
  
  console.log('📊 数据库迁移状态:');
  console.log(`   当前版本: v${currentVersion}`);
  console.log(`   最新版本: v${latestVersion}`);
  
  if (currentVersion < latestVersion) {
    console.log('⚠️  有待执行的迁移');
    migrations
      .filter(m => m.version > currentVersion)
      .forEach(m => console.log(`   - v${m.version}: ${m.description}`));
  } else {
    console.log('✅ 数据库已是最新版本');
  }
}