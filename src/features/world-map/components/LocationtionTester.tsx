// src/features/world-map/components/LocationTester.tsx
import React, { useState } from 'react';
import { isElectron } from '../../../utils/environment';

export const LocationTester: React.FC = () => {
  const [logs, setLogs] = useState<string[]>([]);
  const [testing, setTesting] = useState(false);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
    console.log(message);
  };

  const testBasicAPI = () => {
    addLog('🧪 开始基础API测试...');
    addLog(`📍 navigator.geolocation: ${!!navigator.geolocation}`);
    addLog(`📍 navigator.userAgent: ${navigator.userAgent}`);
    addLog(`📍 运行环境: ${isElectron() ? 'Electron' : 'Browser'}`);
    
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({name: 'geolocation'}).then(result => {
        addLog(`🔐 地理位置权限状态: ${result.state}`);
      });
    } else {
      addLog('🔐 权限API不可用');
    }
  };

  const testGeolocation = (testName: string, options: any) => {
    addLog(`🎯 开始测试: ${testName}`);
    addLog(`📋 配置: ${JSON.stringify(options)}`);
    
    return new Promise<void>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          addLog(`✅ ${testName} 成功: 纬度=${latitude}, 经度=${longitude}, 精度=${accuracy}米`);
          resolve();
        },
        (error) => {
          addLog(`❌ ${testName} 失败: 代码=${error.code}, 消息=${error.message}`);
          resolve();
        },
        options
      );
    });
  };

  const testIPLocation = async () => {
    addLog('🌐 开始IP定位测试...');
    try {
      const response = await fetch('https://api.ip.sb/geoip');
      const data = await response.json();
      addLog(`✅ IP定位成功: ${data.city}, ${data.region}, 纬度=${data.latitude}, 经度=${data.longitude}`);
    } catch (error) {
      addLog(`❌ IP定位失败: ${error}`);
    }
  };

  const runAllTests = async () => {
    setTesting(true);
    setLogs([]);
    
    try {
      // 1. 基础API测试
      testBasicAPI();
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 2. 快速低精度测试
      await testGeolocation('快速定位', {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 300000
      });
      
      // 3. 精准高精度测试  
      await testGeolocation('精准定位', {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      });
      
      // 4. 长超时测试
      await testGeolocation('长超时定位', {
        enableHighAccuracy: false,
        timeout: 30000,
        maximumAge: 60000
      });
      
      // 5. IP定位测试
      await testIPLocation();
      
      addLog('🎉 所有测试完成');
    } catch (error) {
      addLog(`💥 测试过程出错: ${error}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div style={{
      position: 'absolute',
      top: '10px',
      left: '10px',
      zIndex: 1000,
      background: 'rgba(255,255,255,0.95)',
      padding: '15px',
      borderRadius: '8px',
      maxWidth: '500px',
      maxHeight: '400px',
      overflow: 'auto',
      border: '2px solid #ff4444',
      fontSize: '12px'
    }}>
      <h4 style={{ margin: '0 0 10px 0' }}>🧪 地理位置测试工具</h4>
      
      <button 
        onClick={runAllTests}
        disabled={testing}
        style={{
          padding: '8px 12px',
          background: testing ? '#ccc' : '#ff4444',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          marginBottom: '10px'
        }}
      >
        {testing ? '测试中...' : '运行所有测试'}
      </button>
      
      <div style={{ 
        height: '300px', 
        overflow: 'auto',
        background: '#f5f5f5',
        padding: '10px',
        borderRadius: '4px',
        fontFamily: 'monospace'
      }}>
        {logs.map((log, index) => (
          <div key={index} style={{ 
            marginBottom: '4px',
            color: log.includes('❌') ? 'red' : log.includes('✅') ? 'green' : 'black'
          }}>
            {log}
          </div>
        ))}
        {logs.length === 0 && (
          <div style={{ color: '#999' }}>点击按钮开始测试...</div>
        )}
      </div>
    </div>
  );
};