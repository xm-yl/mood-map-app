// scripts/test-geo.js
const geolocation = require('node-geolocation');

console.log('🧪 测试 node-geolocation...');
const geoloc = new geolocation();

console.log('📍 开始获取位置...');
geoloc.getCurrentPosition((err, position) => {
  if (err) {
    console.log('❌ 失败:', err.message || err);
  } else {
    console.log('✅ 成功!');
    console.log('纬度:', position.coords.latitude);
    console.log('经度:', position.coords.longitude);
    console.log('精度:', position.coords.accuracy);
  }
  process.exit();
});

// 15秒超时
setTimeout(() => {
  console.log('❌ 超时');
  process.exit(1);
}, 15000);