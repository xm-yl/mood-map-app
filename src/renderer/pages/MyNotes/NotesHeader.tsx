import React from 'react';
import { Clock, Map, BarChart3 } from 'lucide-react';

interface NotesHeaderProps {
  viewMode: 'timeline' | 'map' | 'analytics'; // 可以添加分析视图
  onViewModeChange: (mode: 'timeline' | 'map' | 'analytics') => void;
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
          <span>时间视图</span> {/* 改为"时间视图"更准确 */}
        </button>
        <button 
          className={`view-btn ${viewMode === 'map' ? 'active' : ''}`}
          onClick={() => onViewModeChange('map')}
        >
          <Map size={16} />
          <span>空间视图</span> {/* 改为"空间视图"更准确 */}
        </button>
        {/* 可选：添加分析视图 */}
        {/* <button 
          className={`view-btn ${viewMode === 'analytics' ? 'active' : ''}`}
          onClick={() => onViewModeChange('analytics')}
        >
          <BarChart3 size={16} />
          <span>数据分析</span>
        </button> */}
      </div>
    </div>
  );
};