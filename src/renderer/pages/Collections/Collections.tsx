import React, { useState, useEffect } from 'react';
import { Heart, MapPin, Calendar, User, Search, Filter, Grid, List, Share } from 'lucide-react';
import { favoriteApi } from '../../services/favoriteApi';
import { noteApi, Note } from '../../services/noteApi';
import './Collections.css';

interface CollectionNote extends Note {
  collectedAt?: string;
  isFavorited?: boolean;
}

const Collections: React.FC = () => {
  const [collections, setCollections] = useState<CollectionNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');

  const categories = ['全部', '美食', '景点', '学习', '工作', '生活', '娱乐'];

  // 加载收藏数据 - 从云端获取
  useEffect(() => {
    const loadCollections = async () => {
      try {
        setLoading(true);
        console.log('🔄 加载收藏数据...');
        
        // 1. 获取收藏列表（笔记ID）
        const favorites = await favoriteApi.getFavorites();
        console.log('❤️ 收藏的笔记ID:', favorites);
        
        if (favorites.length === 0) {
          setCollections([]);
          return;
        }

        // 2. 从云端获取所有公开笔记
        console.log('☁️ 从云端获取公开笔记...');
        const allCloudNotes = await noteApi.getCloudNotes(1, 100); // 获取足够多的笔记
        
        // 3. 过滤出收藏的笔记
        const favoriteNoteIds = new Set(favorites.map(f => f.note_id));
        const collectionNotes: CollectionNote[] = [];
        
        for (const cloudNote of allCloudNotes) {
          if (favoriteNoteIds.has(cloudNote.id)) {
            // 找到对应的收藏记录
            const favoriteRecord = favorites.find(f => f.note_id === cloudNote.id);
            collectionNotes.push({
              ...cloudNote,
              collectedAt: favoriteRecord?.created_at,
              isFavorited: true
            });
          }
        }
        
        console.log('📚 收藏的云端笔记:', collectionNotes);
        setCollections(collectionNotes);
        
      } catch (error) {
        console.error('❌ 加载收藏数据失败:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCollections();
  }, []);

  // 过滤和排序收藏
  const filteredCollections = collections
    .filter(collection => {
      const matchesSearch = collection.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           collection.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === '全部' || collection.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'latest') {
        return new Date(b.collectedAt || b.createdAt).getTime() - new Date(a.collectedAt || a.createdAt).getTime();
      } else {
        return (b.favorite_count || 0) - (a.favorite_count || 0);
      }
    });

  // 取消收藏
  const handleRemoveCollection = async (id: string) => {
    try {
      console.log('🗑️ 取消收藏:', id);
      const success = await favoriteApi.remove(id);
      
      if (success) {
        // 从本地状态移除
        setCollections(prev => prev.filter(collection => collection.id !== id));
        console.log('✅ 取消收藏成功');
      } else {
        console.error('❌ 取消收藏失败');
      }
    } catch (error) {
      console.error('❌ 取消收藏操作失败:', error);
    }
  };

  const handleShareCollection = (collection: CollectionNote) => {
    console.log('分享收藏:', collection.title);
    // 实际开发中这里会调用分享功能
  };

  if (loading) {
    return (
      <div className="collections-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>正在加载收藏...</p>
        </div>
      </div>
    );
  }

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
              <span className="stat-number">{collections.length}</span>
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
              <option value="popular">最多收藏</option>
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

      {/* 收藏内容 */}
      <div className="collections-content">
        <div className="collections-container">
          {filteredCollections.length === 0 ? (
            <div className="empty-state">
              <Heart size={48} className="empty-icon" />
              <h3>{collections.length === 0 ? '暂无收藏' : '未找到相关收藏'}</h3>
              <p>
                {collections.length === 0 
                  ? '发现有趣的地点时，点击爱心图标收藏起来吧' 
                  : '尝试调整搜索条件或筛选条件'
                }
              </p>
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
                    <div className="category-badge">{collection.category || '未分类'}</div>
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
                        <span>{`${collection.latitude.toFixed(2)}, ${collection.longitude.toFixed(2)}`}</span>
                      </div>
                      <div className="meta-item">
                        <User size={14} />
                        <span>{collection.author || '匿名用户'}</span>
                      </div>
                    </div>

                    <div className="collection-footer">
                      <div className="likes">
                        <Heart size={14} fill="currentColor" />
                        <span>{collection.favorite_count || 0}</span>
                      </div>
                      <div className="collected-date">
                        <Calendar size={14} />
                        <span>
                          {collection.collectedAt 
                            ? new Date(collection.collectedAt).toLocaleDateString()
                            : new Date(collection.createdAt).toLocaleDateString()
                          }
                        </span>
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