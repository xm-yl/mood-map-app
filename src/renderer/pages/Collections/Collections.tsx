import React, { useState } from 'react';
import { Heart, MapPin, Calendar, User, Search, Filter, Grid, List, Share } from 'lucide-react';
import './Collections.css';

// 模拟收藏的笔记数据
const mockCollections = [
  {
    id: '1',
    title: '绝美日落观景点',
    content: '这里的日落景色非常壮观，金色的阳光洒在湖面上，是拍照的绝佳地点...',
    category: '景点',
    location: '东湖磨山',
    author: '旅行达人',
    collectedAt: '2024-10-20T15:30:00Z',
    likes: 156,
    isPublic: true,
    images: ['sunset.jpg']
  },
  {
    id: '2',
    title: '隐藏的咖啡馆',
    content: '这家咖啡馆藏在巷子深处，环境安静，手冲咖啡味道很正宗...',
    category: '美食',
    location: '武昌区',
    author: '咖啡爱好者',
    collectedAt: '2024-10-19T11:20:00Z',
    likes: 89,
    isPublic: true,
    images: ['cafe.jpg']
  },
  {
    id: '3',
    title: '自习好去处',
    content: '图书馆的四楼角落非常安静，插座充足，适合长时间学习...',
    category: '学习',
    location: '武汉大学',
    author: '学霸同学',
    collectedAt: '2024-10-18T09:15:00Z',
    likes: 234,
    isPublic: true,
    images: ['library.jpg']
  },
  {
    id: '4',
    title: '周末徒步路线',
    content: '这条徒步路线风景优美，难度适中，适合家庭出游...',
    category: '生活',
    location: '蛇山',
    author: '户外达人',
    collectedAt: '2024-10-17T16:45:00Z',
    likes: 167,
    isPublic: true,
    images: ['hiking.jpg']
  },
  {
    id: '5',
    title: '创意工作空间',
    content: '这个共享办公空间设计感很强，网络稳定，适合创意工作者...',
    category: '工作',
    location: '光谷',
    author: '设计师',
    collectedAt: '2024-10-16T14:20:00Z',
    likes: 78,
    isPublic: true,
    images: ['workspace.jpg']
  },
  {
    id: '6',
    title: '夜市美食探索',
    content: '夜市的烤串和特色小吃都很地道，价格实惠，烟火气十足...',
    category: '美食',
    location: '江汉路',
    author: '美食侦探',
    collectedAt: '2024-10-15T20:30:00Z',
    likes: 312,
    isPublic: true,
    images: ['nightmarket.jpg']
  }
];

const Collections: React.FC = () => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');

  const categories = ['全部', '美食', '景点', '学习', '工作', '生活', '娱乐'];

  // 过滤和排序收藏
  const filteredCollections = mockCollections
    .filter(collection => {
      const matchesSearch = collection.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           collection.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === '全部' || collection.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'latest') {
        return new Date(b.collectedAt).getTime() - new Date(a.collectedAt).getTime();
      } else {
        return b.likes - a.likes;
      }
    });

  const handleRemoveCollection = (id: string) => {
    console.log('移除收藏:', id);
    // 实际开发中这里会调用API
  };

  const handleShareCollection = (collection: any) => {
    console.log('分享收藏:', collection.title);
    // 实际开发中这里会调用分享功能
  };

  return (
    <div className="collections-page">
      {/* 页面头部 */}
      <div className="collections-header">
        <div className="header-content">
          <div className="header-title">
            <Heart className="header-icon" size={24} />
            <div>
              <h1>我的收藏</h1>
              <p>珍藏的美好地点与回忆</p>
            </div>
          </div>
          <div className="header-stats">
            <div className="stat-item">
              <span className="stat-number">{filteredCollections.length}</span>
              <span className="stat-label">个收藏</span>
            </div>
          </div>
        </div>
      </div>

      {/* 搜索和筛选栏 */}
      <div className="collections-toolbar">
        <div className="search-section">
          <div className="search-input-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="搜索收藏的笔记..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="filter-section">
          <div className="filter-group">
            <Filter size={16} />
            <select 
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'latest' | 'popular')}
              className="filter-select"
            >
              <option value="latest">最新收藏</option>
              <option value="popular">最多点赞</option>
            </select>
          </div>

          <div className="view-toggle">
            <button 
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid size={16} />
            </button>
            <button 
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* 收藏内容 - 修改了这里 */}
      <div className="collections-content">
        <div className="collections-container">
          {filteredCollections.length === 0 ? (
            <div className="empty-state">
              <Heart size={48} className="empty-icon" />
              <h3>暂无收藏</h3>
              <p>发现有趣的地点时，点击爱心图标收藏起来吧</p>
            </div>
          ) : (
            <div className={`collections-${viewMode}`}>
              {filteredCollections.map(collection => (
                <div key={collection.id} className="collection-item">
                  {/* 图片区域 */}
                  <div className="collection-image">
                    <div className="image-placeholder">
                      <MapPin size={24} />
                    </div>
                    <div className="collection-overlay">
                      <button 
                        className="icon-btn danger"
                        onClick={() => handleRemoveCollection(collection.id)}
                        title="取消收藏"
                      >
                        <Heart size={16} fill="currentColor" />
                      </button>
                      <button 
                        className="icon-btn"
                        onClick={() => handleShareCollection(collection)}
                        title="分享"
                      >
                        <Share size={16} />
                      </button>
                    </div>
                    <div className="category-badge">{collection.category}</div>
                  </div>

                  {/* 内容区域 */}
                  <div className="collection-content">
                    <h3 className="collection-title">{collection.title}</h3>
                    <p className="collection-description">
                      {collection.content.length > 80 
                        ? collection.content.substring(0, 80) + '...' 
                        : collection.content}
                    </p>

                    <div className="collection-meta">
                      <div className="meta-item">
                        <MapPin size={14} />
                        <span>{collection.location}</span>
                      </div>
                      <div className="meta-item">
                        <User size={14} />
                        <span>{collection.author}</span>
                      </div>
                    </div>

                    <div className="collection-footer">
                      <div className="likes">
                        <Heart size={14} fill="currentColor" />
                        <span>{collection.likes}</span>
                      </div>
                      <div className="collected-date">
                        <Calendar size={14} />
                        <span>{new Date(collection.collectedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Collections;