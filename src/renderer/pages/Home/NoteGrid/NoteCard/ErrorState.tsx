// NoteCard/ErrorState.tsx
import React from 'react';

interface ErrorStateProps {
  error: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ error }) => (
  <div className="notes-container error">
    <div className="error-state">
      <p>❌ {error}</p>
      <button 
        className="retry-btn"
        onClick={() => window.location.reload()}
      >
        重新加载
      </button>
    </div>
  </div>
);