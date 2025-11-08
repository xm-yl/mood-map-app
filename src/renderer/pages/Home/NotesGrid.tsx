import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Loader, Tag, Heart, ChevronDown } from 'lucide-react';
import { noteApi, Note } from '../../services/noteApi';
import { useLocationStore } from '../../../features/world-map/stores/locationStore';
import './NotesGrid.css';

interface NotesGridProps {
  viewMode: 'grid' | 'list';
}

// 扩展 Note 接口以包含收藏信息
interface NoteWithFavorite extends Note {
  isFavorited?: boolean;
  favoriteCount?: number;
}

const NotesGrid: React.FC<NotesGridProps> = ({ viewMode }) => {
  const [notes, setNotes] = useState<NoteWithFavorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scrollableNotes, setScrollableNotes] = useState<Set<string>>(new Set());
  const contentRefs = useRef<{ [key: string]: HTMLParagraphElement | null }>({});

    // 新增：获取设置笔记标记的方法
  const setNoteMarker = useLocationStore(state => state.setNoteMarker);

  // 新增：处理笔记卡片点击
  const handleNoteClick = (note: NoteWithFavorite) => {
    // 解析 tags
    const tags = parseTags(note.tags);
    
    // 设置笔记标记
    setNoteMarker({
      id: note.id,
      latitude: note.latitude,
      longitude: note.longitude,
      title: note.title,
      category: note.category || '未分类',
      content: note.content,
      tags: tags
    });
    
    console.log('📍 笔记点击:', note.title, '位置:', note.latitude, note.longitude);
  };

  useEffect(() => {
    const fetchCloudNotes = async () => {
      try {
        setLoading(true);
        const cloudNotes = await noteApi.getCloudNotes();
        // 为每个笔记添加收藏状态（这里先模拟数据，后续连接真实API）
        const notesWithFavorite = cloudNotes.map(note => ({
          ...note,
          isFavorited: false, // 默认未收藏
          favoriteCount: Math.floor(Math.random() * 50) // 模拟收藏数量
        }));
        setNotes(notesWithFavorite);
      } catch (err) {
        console.error('❌ 获取云端笔记失败:', err);
        setError(err instanceof Error ? err.message : '未知错误');
      } finally {
        setLoading(false);
      }
    };

    fetchCloudNotes();
  }, []);

  // 检查内容是否可滚动
  const checkIfContentScrollable = (noteId: string) => {
    const contentElement = contentRefs.current[noteId];
    if (contentElement) {
      const isScrollable = contentElement.scrollHeight > contentElement.clientHeight;
      setScrollableNotes(prev => {
        const newSet = new Set(prev);
        if (isScrollable) {
          newSet.add(noteId);
        } else {
          newSet.delete(noteId);
        }
        return newSet;
      });
    }
  };

  // 在内容加载后检查是否可滚动
  useEffect(() => {
    notes.forEach(note => {
      setTimeout(() => checkIfContentScrollable(note.id), 100);
    });
  }, [notes]);

  // 处理收藏/取消收藏
  const toggleFavorite = async (noteId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // 防止触发卡片点击事件
    
    setNotes(prevNotes => 
      prevNotes.map(note => {
        if (note.id === noteId) {
          const newIsFavorited = !note.isFavorited;
          const newFavoriteCount = newIsFavorited 
            ? (note.favoriteCount || 0) + 1 
            : Math.max(0, (note.favoriteCount || 1) - 1);
          
          return {
            ...note,
            isFavorited: newIsFavorited,
            favoriteCount: newFavoriteCount
          };
        }
        return note;
      })
    );

    // 这里可以调用后端的收藏API
    try {
      // await noteApi.toggleFavorite(noteId);
      console.log(`⭐ ${noteId} 收藏状态已更新`);
    } catch (error) {
      console.error('收藏操作失败:', error);
      // 可以在这里添加错误提示
    }
  };

  // 格式化时间显示
  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      
      // 检查日期是否有效
      if (isNaN(date.getTime())) {
        console.warn('无效的时间戳:', timestamp);
        return '时间未知';
      }
      
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      
      if (diff < 60 * 1000) return '刚刚';
      if (diff < 60 * 60 * 1000) return `${Math.floor(diff / (60 * 1000))}分钟前`;
      if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / (60 * 60 * 1000))}小时前`;
      if (diff < 7 * 24 * 60 * 60 * 1000) return `${Math.floor(diff / (24 * 60 * 60 * 1000))}天前`;
      
      // 超过一周显示具体日期
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('时间格式化错误:', error, timestamp);
      return '时间错误';
    }
  };

  // 格式化经纬度显示 - 保留2位小数
  const formatCoordinates = (lat: number, lng: number) => {
    return `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  };

  const parseTags = (tags: any): string[] => {
    if (!tags) return [];
    if (Array.isArray(tags)) return tags;
    if (typeof tags === 'string') {
      try {
        const parsed = JSON.parse(tags);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return tags.split(',').map((tag: string) => tag.trim()).filter(Boolean);
      }
    }
    return [];
  };

  const generateAuthorAvatar = (author: string = '匿名用户') => {
    return author.charAt(0).toUpperCase();
  };

  if (loading) {
    return (
      <div className="notes-container loading">
        <div className="loading-state">
          <Loader className="loading-spinner" size={32} />
          <p>正在加载云端笔记...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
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
  }

  if (notes.length === 0) {
    return (
      <div className="notes-container empty">
        <div className="empty-state">
          <MapPin size={48} />
          <h3>暂无公开笔记</h3>
          <p>附近还没有人分享公开笔记</p>
          <p>成为第一个分享者吧！</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`notes-container ${viewMode}`}>
      <div className="notes-scrollable">
        {notes.map((note) => {
          const tags = parseTags(note.tags);
          const hasTags = tags.length > 0;
          const favoriteCount = note.favoriteCount || 0;
          const isScrollable = scrollableNotes.has(note.id);
          
          return (
            <div 
              key={note.id} 
              className="note-card"
              onClick={() => handleNoteClick(note)}
            >
              <div className="note-header">
                <h3 className="note-title">{note.title}</h3>
                <div className="note-header-right">
                  <span className="note-category">{note.category || '未分类'}</span>
                  <button 
                    className={`favorite-btn ${note.isFavorited ? 'favorited' : ''}`}
                    onClick={(e) => toggleFavorite(note.id, e)}
                    title={note.isFavorited ? '取消收藏' : '收藏'}
                  >
                    <Heart size={14} fill={note.isFavorited ? 'currentColor' : 'none'} />
                    <span className="favorite-count">{favoriteCount}</span>
                  </button>
                </div>
              </div>

              <div className="note-content">
                <div className="content-container">
                  <p 
                    ref={el => contentRefs.current[note.id] = el}
                    className="note-description"
                    onScroll={() => checkIfContentScrollable(note.id)}
                  >
                    {note.content}
                  </p>
                </div>
                
                {hasTags && (
                  <div className="note-tags-section">
                    <div className="tags-header">
                      <Tag size={12} />
                      <span>标签</span>
                    </div>
                    <div className="note-tags-container">
                      {tags.map((tag, index) => (
                        <span key={index} className="note-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="note-footer">
                <div className="note-author">
                  <div className="author-avatar">
                    {generateAuthorAvatar(note.author)}
                  </div>
                  <span className="author-name">{note.author || '匿名用户'}</span>
                </div>
                
                <div className="note-meta">
                  <span className="note-distance" title={`精确位置: ${note.latitude}, ${note.longitude}`}>
                    📍 {formatCoordinates(note.latitude, note.longitude)}
                  </span>
                  <span className={`note-favorite-count ${note.isFavorited ? 'favorited' : ''}`}>
                    ❤️ {favoriteCount}
                  </span>
                  <span className="note-time">
                    {formatTime(note.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="notes-stats">
        共 {notes.length} 条公开笔记
      </div>
    </div>
  );
};

export default NotesGrid;