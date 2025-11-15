// components/LoadingOverlay.tsx
import React from 'react';

interface LoadingOverlayProps {
  visible: boolean;
  text?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  text = "加载中..."
}) => {
  if (!visible) return null;

  return (
    <div className="loading-overlay">
      <div className="loading-spinner"></div>
      <p>{text}</p>
    </div>
  );
};