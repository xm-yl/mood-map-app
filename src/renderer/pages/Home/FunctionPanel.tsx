import React, { useState } from 'react';
import { MapPin, Filter, Compass, Globe, Navigation, Target } from 'lucide-react';
import NotesGrid from './NoteGrid/NotesGrid';
import './FunctionPanel.css';

const FunctionPanel: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('全部');
  const [activeSort, setActiveSort] = useState('distance');

  const categories = ['全部', '美食', '景点', '学习', '工作', '生活', '娱乐', '其他'];
  const sortOptions = [
    { id: 'distance', label: '距离最近' },
    { id: 'latest', label: '最新发布' },
    { id: 'favorite', label: '最多收藏' },
    { id: 'rating', label: '评分最高' }
  ];

  // 功能特色展示
  const features = [
    { 
      icon: Compass, 
      title: '探索发现', 
      description: '发现身边的有趣地点',
      color: '#667eea'
    },
    { 
      icon: Globe, 
      title: '全球覆盖', 
      description: '随时随地记录分享',
      color: '#48bb78'
    },
    { 
      icon: Navigation, 
      title: '精准定位', 
      description: '精确定位每个故事',
      color: '#ed8936'
    },
    { 
      icon: Target, 
      title: '个性化推荐', 
      description: '根据兴趣智能推荐',
      color: '#9f7aea'
    }
  ];

  return (
    <div className="function-panel">
      {/* 面板头部 */}
      <div className="panel-header">
        <div className="panel-title-section">
          <div className="panel-title">
            <h2>探索地点笔记</h2>
            <span className="notes-subtitle">记录与发现身边的美好</span>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div key={index} className="feature-card">
                  <div 
                    className="feature-icon"
                    style={{ backgroundColor: feature.color }}
                  >
                    <IconComponent size={16} />
                  </div>
                  <div className="feature-content">
                    <div className="feature-title">{feature.title}</div>
                    <div className="feature-description">{feature.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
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
        <NotesGrid
          categoryFilter={activeCategory}
          sortBy={activeSort}
        />
      </div>

      {/* 底部信息 */}
      <div className="panel-footer">
        <div className="collection-stats">
          <MapPin size={14} />
          <span>探索更多精彩地点</span>
        </div>
        <button className="load-more-btn">
          加载更多...
        </button>
      </div>
    </div>
  );
};

export default FunctionPanel;