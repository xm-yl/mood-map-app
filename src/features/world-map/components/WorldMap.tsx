// src/features/world-map/components/WorldMap.tsx
import React, { useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

import { useLocationStore } from '../stores/locationStore';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { LocationControlPanel } from './LocationControlPanel';
import { LocationMarkers } from './LocationMarkers';
import { NoteMarker } from './NoteMarker';
import { MapClickHandler } from './MapClickHandler';

// 自动移动视图到显示位置
function LocationView() {
  const map = useMap();
  const displayLocation = useLocationStore(state => state.displayLocation);
  const noteMarker = useLocationStore(state => state.noteMarker);

  React.useEffect(() => {
    if (displayLocation) {
      map.setView(displayLocation, 16);
    }
  }, [displayLocation, map]);

  // 监听 noteMarker 变化
  React.useEffect(() => {
    if (noteMarker) {
      map.setView([noteMarker.latitude, noteMarker.longitude], 16);
    }
  }, [noteMarker, map]);
  
  return null;
}

const WorldMap: React.FC = () => {


  const [showControlPanel, setShowControlPanel] = useState(true);
  
  // 启动定位跟踪
  useLocationTracking();

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
      {/* 可折叠的控制面板 */}
      {showControlPanel && (
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px', // 改为右侧，不遮挡地图操作
          zIndex: 1000,
          maxWidth: '300px'
        }}>
          <LocationControlPanel 
            onClose={() => setShowControlPanel(false)}
          />
        </div>
      )}

      {/* 显示控制面板的按钮 */}
      {!showControlPanel && (
        <button
          onClick={() => setShowControlPanel(true)}
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            zIndex: 1000,
            padding: '8px 12px',
            background: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          📍 显示控制面板
        </button>
      )}

      {/* 地图容器 */}
      <MapContainer 
        center={[30.5313889, 114.3558333]} 
        zoom={13} 
        style={{ height: '100%', width: '100%' }}
      >
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            attribution="&copy; Esri"
          />
        
        {/* 自动移动视图 */}
        <LocationView />
        
        {/* 地图点击事件 */}
        <MapClickHandler />
        
        {/* 位置标记 */}
        <LocationMarkers />

        {/*笔记标记 */}
        <NoteMarker />
      </MapContainer>
    </div>
  );
};

export default WorldMap;