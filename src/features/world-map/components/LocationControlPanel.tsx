// src/features/world-map/components/LocationControlPanel.tsx
import React, { useState } from 'react';
import { useLocationStore } from '../stores/locationStore';
import { ManualLocationPanel } from './ManualLocationPanel';

interface LocationControlPanelProps {
  onClose: () => void;
}

export const LocationControlPanel: React.FC<LocationControlPanelProps> = ({ onClose }) => {
  const [showManualPanel, setShowManualPanel] = useState(false);
  const { 
    gpsLocation, 
    manualLocation, 
    isLoading, 
    error, 
    accuracy,
    isRemoteMode,
    locationDeviation,
    clearManualLocation
  } = useLocationStore();

  return (
    <div style={{ 
      background: 'white', 
      padding: '15px', 
      borderRadius: '8px',
      boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
      maxWidth: '300px'
    }}>
      {/* 标题和关闭按钮 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <h4 style={{ margin: 0 }}>🗺️ 位置系统</h4>
        <button 
          onClick={onClose}
          style={{ 
            background: 'none', 
            border: 'none', 
            fontSize: '16px', 
            cursor: 'pointer' 
          }}
        >
          ✕
        </button>
      </div>

      {/* 位置状态显示 */}
      <div style={{ marginBottom: '10px' }}>
        {isRemoteMode && manualLocation && (
          <div style={{ 
            background: '#fff3cd', 
            color: '#856404', 
            padding: '8px', 
            borderRadius: '4px',
            marginBottom: '10px',
            border: '1px solid #ffeaa7'
          }}>
            🌍 <strong>远程模式</strong>
            <div style={{ fontSize: '12px' }}>
              偏差: {locationDeviation.toFixed(0)}米
            </div>
          </div>
        )}
        
        {gpsLocation && (
          <div style={{ fontSize: '12px', marginBottom: '5px', padding: '5px', background: '#f8f9fa', borderRadius: '4px' }}>
            <div><strong>📍 GPS位置</strong></div>
            <div>纬度: {gpsLocation.latitude.toFixed(6)}</div>
            <div>经度: {gpsLocation.longitude.toFixed(6)}</div>
            {accuracy && <div>精度: {accuracy.toFixed(0)}米</div>}
          </div>
        )}
        
        {manualLocation && (
          <div style={{ fontSize: '12px', marginBottom: '5px', padding: '5px', background: '#e8f5e8', borderRadius: '4px' }}>
            <div><strong>📌 手动位置</strong></div>
            <div>纬度: {manualLocation.latitude.toFixed(6)}</div>
            <div>经度: {manualLocation.longitude.toFixed(6)}</div>
            <button 
              onClick={clearManualLocation}
              style={{ 
                marginTop: '5px', 
                padding: '2px 6px', 
                fontSize: '10px',
                background: '#dc3545', 
                color: 'white', 
                border: 'none', 
                borderRadius: '3px' 
              }}
            >
              清除
            </button>
          </div>
        )}
      </div>

      {/* 手动定位按钮 */}
      <button 
        onClick={() => setShowManualPanel(!showManualPanel)}
        style={{ 
          width: '100%', 
          padding: '8px', 
          background: showManualPanel ? '#6c757d' : '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          marginBottom: '10px'
        }}
      >
        {showManualPanel ? '收起手动定位' : '📌 手动定位'}
      </button>

      {/* 手动定位面板 */}
      {showManualPanel && (
        <ManualLocationPanel />
      )}

      {/* 操作提示 */}
      <div style={{ fontSize: '11px', color: '#666', marginTop: '10px' }}>
        💡 提示: 点击地图任意位置设置标记
      </div>

      {error && (
        <div style={{ color: 'red', fontSize: '12px', marginTop: '10px' }}>
          ❌ {error}
        </div>
      )}

      {isLoading && (
        <div style={{ fontSize: '12px', marginTop: '10px' }}>
          🔍 正在获取位置...
        </div>
      )}
    </div>
  );
};