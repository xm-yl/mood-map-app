// NoteCard/LoadingState.tsx
import React from 'react';
import { Loader } from 'lucide-react';

export const LoadingState: React.FC = () => (
  <div className="notes-container loading">
    <div className="loading-state">
      <Loader className="loading-spinner" size={32} />
      <p>正在加载云端笔记...</p>
    </div>
  </div>
);