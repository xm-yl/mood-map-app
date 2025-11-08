import React from 'react';

interface MapControlsProps {
  noteCount: number;
}

export const MapControls: React.FC<MapControlsProps> = ({ noteCount }) => (
  <div style={{
    position: 'absolute',
    top: '10px',
    left: '10px',
    zIndex: 1000,
    background: 'rgba(255, 255, 255, 0.95)',
    padding: '12px 16px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    backdropFilter: 'blur(10px)'
  }}>
    <h3 style={{ margin: '0 0 4px 0', color: '#333' }}>🗺️ 心境地图</h3>
    <div style={{ fontSize: '12px', color: '#666' }}>
      共 {noteCount} 个笔记地点
    </div>
  </div>
);