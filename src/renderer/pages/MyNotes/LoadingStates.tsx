import React from 'react';

interface LoadingStatesProps {
  loading: boolean;
  error: string | null;
  isEmpty: boolean;
}

export const LoadingStates: React.FC<LoadingStatesProps> = ({
  loading,
  error,
  isEmpty
}) => {
  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>加载笔记中...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-state">
        <p>❌ {error}</p>
        <button onClick={() => window.location.reload()}>重试</button>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="empty-state">
        <p>📝 还没有任何笔记</p>
        <p>去创建你的第一条笔记吧！</p>
      </div>
    );
  }

  return null;
};