// LocationControlPanel.tsx
import React, { useState } from 'react';
import { useLocationStore } from '../stores/locationStore';
import { ManualLocationPanel } from './ManualLocationPanel';
import './LocationControlPanel.css'; // 导入 CSS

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
    <div className="location-control-panel">
      {/* 标题和关闭按钮 */}
      <div className="panel-header">
        <h4 className="panel-title">🗺️ 位置系统</h4>
        <button className="close-btn" onClick={onClose}>
          ✕
        </button>
      </div>

      {/* 位置状态显示 */}
      <div>
        {isRemoteMode && manualLocation && (
          <div className="remote-mode-alert">
            🌍 <strong>远程模式</strong>
            <div>偏差: {locationDeviation?.toFixed(0) || 0}米</div>
          </div>
        )}
        
        {gpsLocation && (
          <div className="location-info gps-info">
            <strong>📍 GPS位置</strong>
            <div>纬度: {gpsLocation.latitude.toFixed(6)}</div>
            <div>经度: {gpsLocation.longitude.toFixed(6)}</div>
            {accuracy && <div>精度: {accuracy.toFixed(0)}米</div>}
          </div>
        )}
        
        {manualLocation && (
          <div className="location-info manual-info">
            <strong>📌 手动位置</strong>
            <div>纬度: {manualLocation.latitude.toFixed(6)}</div>
            <div>经度: {manualLocation.longitude.toFixed(6)}</div>
            <button className="clear-btn" onClick={clearManualLocation}>
              清除
            </button>
          </div>
        )}
      </div>

      {/* 手动定位按钮 */}
      <button 
        className={`toggle-btn ${showManualPanel ? 'active' : ''}`}
        onClick={() => setShowManualPanel(!showManualPanel)}
      >
        {showManualPanel ? '收起手动定位' : '📌 手动定位'}
      </button>

      {/* 手动定位面板 */}
      {showManualPanel && <ManualLocationPanel />}

      {/* 操作提示 */}
      <div className="tips">
        💡 提示: 点击地图任意位置设置标记
      </div>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {isLoading && (
        <div className="loading-message">
          🔍 正在获取位置...
        </div>
      )}
    </div>
  );
};