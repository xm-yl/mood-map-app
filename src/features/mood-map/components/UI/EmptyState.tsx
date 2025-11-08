import React from 'react';

export const EmptyState: React.FC = () => (
  <div style={{ 
    height: '100%', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    background: '#f8f9fa'
  }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>🗺️</div>
      <div style={{ color: '#6c757d', marginBottom: '8px' }}>还没有任何笔记</div>
      <div style={{ color: '#999', fontSize: '14px' }}>创建第一条笔记来点亮地图吧！</div>
    </div>
  </div>
);