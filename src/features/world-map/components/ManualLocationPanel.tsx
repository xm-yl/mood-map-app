// src/features/world-map/components/ManualLocationPanel.tsx
import React, { useState } from 'react';
import { useLocationStore } from '../stores/locationStore';
import { useCoordinateUtils } from '../hooks/useCoordinateUtils';

export const ManualLocationPanel: React.FC = () => {
  const [inputMode, setInputMode] = useState<'decimal' | 'dms'>('decimal');
  const [latDecimal, setLatDecimal] = useState('');
  const [lngDecimal, setLngDecimal] = useState('');
  const [latDegrees, setLatDegrees] = useState('');
  const [latMinutes, setLatMinutes] = useState('');
  const [latSeconds, setLatSeconds] = useState('');
  const [lngDegrees, setLngDegrees] = useState('');
  const [lngMinutes, setLngMinutes] = useState('');
  const [lngSeconds, setLngSeconds] = useState('');

  const { setManualLocation } = useLocationStore();
  const { dmsToDecimal } = useCoordinateUtils();

  const handleDecimalSubmit = () => {
    const lat = parseFloat(latDecimal);
    const lng = parseFloat(lngDecimal);
    
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      setManualLocation({ latitude: lat, longitude: lng });
      // 清空输入框
      setLatDecimal('');
      setLngDecimal('');
    } else {
      alert('请输入有效的经纬度坐标');
    }
  };

  const handleDmsSubmit = () => {
    const lat = dmsToDecimal(
      parseInt(latDegrees) || 0,
      parseInt(latMinutes) || 0,
      parseFloat(latSeconds) || 0
    );
    const lng = dmsToDecimal(
      parseInt(lngDegrees) || 0,
      parseInt(lngMinutes) || 0,
      parseFloat(lngSeconds) || 0
    );
    
    if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      setManualLocation({ latitude: lat, longitude: lng });
      // 清空输入框
      setLatDegrees(''); setLatMinutes(''); setLatSeconds('');
      setLngDegrees(''); setLngMinutes(''); setLngSeconds('');
    } else {
      alert('请输入有效的度分秒坐标');
    }
  };

  return (
    <div style={{ 
      background: 'white', 
      padding: '15px', 
      borderRadius: '8px',
      marginBottom: '10px',
      border: '1px solid #ddd'
    }}>
      <h5 style={{ margin: '0 0 10px 0' }}>📍 手动定位</h5>
      
      <div style={{ marginBottom: '10px' }}>
        <button 
          onClick={() => setInputMode('decimal')}
          style={{ 
            marginRight: '10px',
            background: inputMode === 'decimal' ? '#007bff' : '#f8f9fa',
            color: inputMode === 'decimal' ? 'white' : 'black',
            border: '1px solid #ddd',
            padding: '5px 10px',
            borderRadius: '4px'
          }}
        >
          小数格式
        </button>
        <button 
          onClick={() => setInputMode('dms')}
          style={{ 
            background: inputMode === 'dms' ? '#007bff' : '#f8f9fa',
            color: inputMode === 'dms' ? 'white' : 'black',
            border: '1px solid #ddd',
            padding: '5px 10px',
            borderRadius: '4px'
          }}
        >
          度分秒格式
        </button>
      </div>

      {inputMode === 'decimal' ? (
        <div>
          <div style={{ marginBottom: '10px' }}>
            <div style={{ fontSize: '12px', marginBottom: '2px' }}>纬度 (小数):</div>
            <input 
              type="text" 
              placeholder="例如: 30.531389"
              value={latDecimal}
              onChange={(e) => setLatDecimal(e.target.value)}
              style={{ width: '100%', padding: '5px', fontSize: '12px' }}
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            <div style={{ fontSize: '12px', marginBottom: '2px' }}>经度 (小数):</div>
            <input 
              type="text" 
              placeholder="例如: 114.355833"
              value={lngDecimal}
              onChange={(e) => setLngDecimal(e.target.value)}
              style={{ width: '100%', padding: '5px', fontSize: '12px' }}
            />
          </div>
          <button onClick={handleDecimalSubmit} style={{ width: '100%', padding: '8px', fontSize: '12px' }}>
            设置位置
          </button>
        </div>
      ) : (
        <div>
          <div style={{ marginBottom: '10px' }}>
            <div style={{ fontSize: '12px', marginBottom: '2px' }}>纬度 (度° 分′ 秒″):</div>
            <div style={{ display: 'flex', gap: '5px' }}>
              <input 
                type="number" 
                placeholder="度"
                value={latDegrees}
                onChange={(e) => setLatDegrees(e.target.value)}
                style={{ flex: 1, padding: '5px', fontSize: '12px' }}
              />
              <input 
                type="number" 
                placeholder="分"
                value={latMinutes}
                onChange={(e) => setLatMinutes(e.target.value)}
                style={{ flex: 1, padding: '5px', fontSize: '12px' }}
              />
              <input 
                type="number" 
                placeholder="秒"
                value={latSeconds}
                onChange={(e) => setLatSeconds(e.target.value)}
                style={{ flex: 1, padding: '5px', fontSize: '12px' }}
              />
            </div>
          </div>
          <div style={{ marginBottom: '10px' }}>
            <div style={{ fontSize: '12px', marginBottom: '2px' }}>经度 (度° 分′ 秒″):</div>
            <div style={{ display: 'flex', gap: '5px' }}>
              <input 
                type="number" 
                placeholder="度"
                value={lngDegrees}
                onChange={(e) => setLngDegrees(e.target.value)}
                style={{ flex: 1, padding: '5px', fontSize: '12px' }}
              />
              <input 
                type="number" 
                placeholder="分"
                value={lngMinutes}
                onChange={(e) => setLngMinutes(e.target.value)}
                style={{ flex: 1, padding: '5px', fontSize: '12px' }}
              />
              <input 
                type="number" 
                placeholder="秒"
                value={lngSeconds}
                onChange={(e) => setLngSeconds(e.target.value)}
                style={{ flex: 1, padding: '5px', fontSize: '12px' }}
              />
            </div>
          </div>
          <button onClick={handleDmsSubmit} style={{ width: '100%', padding: '8px', fontSize: '12px' }}>
            设置位置
          </button>
        </div>
      )}
    </div>
  );
};