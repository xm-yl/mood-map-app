import React from 'react';

interface ErrorStateProps {
  error: string;
  onRetry: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ error, onRetry }) => (
  <div style={{ 
    height: '100%', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    background: '#f8f9fa',
    flexDirection: 'column',
    gap: '16px'
  }}>
    <div style={{ fontSize: '48px' }}>❌</div>
    <div style={{ color: '#6c757d', marginBottom: '16px' }}>{error}</div>
    <button 
      onClick={onRetry}
      style={{
        padding: '8px 16px',
        background: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer'
      }}
    >
      重试
    </button>
  </div>
);