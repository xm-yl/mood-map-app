import React from 'react';
import { COLORS } from '../../utils/constants';

export const Legend: React.FC = () => (
  <div style={{
    position: 'absolute',
    bottom: '10px',
    right: '10px',
    zIndex: 1000,
    background: 'rgba(255, 255, 255, 0.95)',
    padding: '12px',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    backdropFilter: 'blur(10px)',
    fontSize: '12px'
  }}>
    <div style={{ marginBottom: '8px', fontWeight: 'bold', color: '#333' }}>图例</div>
    {Object.entries(COLORS).map(([category, color]) => (
      <div key={category} style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
        <div style={{
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          background: color,
          marginRight: '6px'
        }}></div>
        <span style={{ color: '#666' }}>{category}</span>
      </div>
    ))}
  </div>
);