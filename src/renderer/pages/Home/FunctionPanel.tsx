import React, { useState } from 'react';
import { Search, MapPin, Filter, Grid, List } from 'lucide-react';
import NotesGrid from './NotesGrid';
import './FunctionPanel.css';

const FunctionPanel: React.FC = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeCategory, setActiveCategory] = useState('全部');
  const [activeSort, setActiveSort] = useState('distance');

  const categories = ['全部', '美食', '景点', '学习', '工作', '生活', '娱乐', '其他'];
  const sortOptions = [
    { id: 'distance', label: '距离最近' },
    { id: 'latest', label: '最新发布' },
    { id: 'popular', label: '最受欢迎' },
    { id: 'rating', label: '评分最高' }
  ];

  return (
    <div className="function-panel">
      {/* 面板头部 */}
      <div className="panel-header">
        <div className="panel-title">
          <h2>精选地点</h2>
          <span className="notes-count">8个地点笔记</span>
        </div>
        <div className="panel-actions">
          <div className="view-toggle">
            <button 
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="网格视图"
            >
              <Grid size={16} />
            </button>
            <button 
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="列表视图"
            >
              <List size={16} />
            </button>
          </div>
          <button className="action-btn">
            <Search size={16} />
            <span>搜索地点...</span>
          </button>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="filter-section">
        <div className="filter-group">
          <div className="filter-header">
            <Filter size={14} />
            <span>分类筛选</span>
          </div>
          <div className="category-tags">
            {categories.map(category => (
              <button
                key={category}
                className={`category-tag ${activeCategory === category ? 'active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        
        <div className="filter-group">
          <div className="filter-header">
            <span>排序方式</span>
          </div>
          <div className="sort-options">
            {sortOptions.map(option => (
              <button
                key={option.id}
                className={`sort-option ${activeSort === option.id ? 'active' : ''}`}
                onClick={() => setActiveSort(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 笔记网格容器 */}
      <div className="notes-grid-container">
        <NotesGrid viewMode={viewMode} />
      </div>

      {/* 底部信息 */}
      <div className="panel-footer">
        <div className="collection-stats">
          <MapPin size={14} />
          <span>已收藏 12个地点</span>
        </div>
        <button className="load-more-btn">
          加载更多...
        </button>
      </div>
    </div>
  );
};

export default FunctionPanel;