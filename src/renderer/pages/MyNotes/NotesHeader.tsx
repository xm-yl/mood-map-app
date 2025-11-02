import React from 'react';
import { Clock, Map } from 'lucide-react';

interface NotesHeaderProps {
  viewMode: 'timeline' | 'map';
  onViewModeChange: (mode: 'timeline' | 'map') => void;
  notesCount: number;
}

export const NotesHeader: React.FC<NotesHeaderProps> = ({
  viewMode,
  onViewModeChange,
  notesCount
}) => {
  return (
    <div className="notes-header">
      <div className="header-content">
        <h1>我的笔记旅程</h1>
        <p>回顾您的位置记忆，按时间或空间重新体验</p>
        <div className="notes-stats">
          <span>共 {notesCount} 条笔记</span>
        </div>
      </div>
      
      <div className="view-toggle">
        <button 
          className={`view-btn ${viewMode === 'timeline' ? 'active' : ''}`}
          onClick={() => onViewModeChange('timeline')}
        >
          <Clock size={16} />
          <span>时间轴视图</span>
        </button>
        <button 
          className={`view-btn ${viewMode === 'map' ? 'active' : ''}`}
          onClick={() => onViewModeChange('map')}
        >
          <Map size={16} />
          <span>地图视图</span>
        </button>
      </div>
    </div>
  );
};