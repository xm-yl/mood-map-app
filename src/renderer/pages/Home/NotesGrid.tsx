import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MapPin, Loader, Tag, Heart, ChevronDown } from 'lucide-react';
import { noteApi, Note } from '../../services/noteApi';
import { favoriteApi } from '../../services/favoriteApi';
import { useLocationStore } from '../../../features/world-map/stores/locationStore';
import './NotesGrid.css';

interface NotesGridProps {
  categoryFilter: string;
  sortBy: string;
}

// 扩展 Note 接口以包含收藏信息
interface NoteWithFavorite extends Note {
  isFavorited?: boolean;
  favoriteCount?: number;
}

const NotesGrid: React.FC<NotesGridProps> = ({ categoryFilter, sortBy }) => {
  const [notes, setNotes] = useState<NoteWithFavorite[]>([]);
  const [allNotes, setAllNotes] = useState<NoteWithFavorite[]>([]); // 保存所有笔记用于筛选
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scrollableNotes, setScrollableNotes] = useState<Set<string>>(new Set());
  const contentRefs = useRef<{ [key: string]: HTMLParagraphElement | null }>({});

  // 获取设置笔记标记的方法
  const setNoteMarker = useLocationStore(state => state.setNoteMarker);

  // 使用 useMemo 来处理筛选和排序
  const filteredAndSortedNotes = useMemo(() => {
    let filtered = allNotes;

    // 应用分类筛选
    if (categoryFilter && categoryFilter !== '全部') {
      filtered = filtered.filter(note => 
        note.category?.toLowerCase() === categoryFilter.toLowerCase()
      );
    }

    // 应用排序
    let sorted = [...filtered];
    switch (sortBy) {
      case 'latest':
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'oldest':
        sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        break;
      case 'popular':
        sorted.sort((a, b) => (b.favoriteCount || 0) - (a.favoriteCount || 0));
        break;
      case 'title':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        // 默认按最新排序
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return sorted;
  }, [allNotes, categoryFilter, sortBy]);

  // 处理笔记卡片点击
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

// 修改 useEffect，同时设置 notes 和 allNotes
useEffect(() => {
  const fetchCloudNotes = async () => {
    try {
      setLoading(true);
      const cloudNotes = await noteApi.getCloudNotes();
      
      // 获取所有笔记ID
      const noteIds = cloudNotes.map(note => note.id);
      
      // 批量获取收藏状态
      const favoriteStatus = await favoriteApi.getBatchStatus(noteIds);
      
      // 合并收藏状态到笔记数据
      const notesWithFavorite = cloudNotes.map(note => ({
        ...note,
        isFavorited: favoriteStatus[note.id] || false,
        favoriteCount: note.favorite_count || 0 // 使用云端的收藏计数
      }));
      
      // 同时设置 notes 和 allNotes
      setNotes(notesWithFavorite);
      setAllNotes(notesWithFavorite); // 这里添加这一行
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
    filteredAndSortedNotes.forEach(note => {
      setTimeout(() => checkIfContentScrollable(note.id), 100);
    });
  }, [filteredAndSortedNotes]);

  // 处理收藏/取消收藏
  // 在 NotesGrid.tsx 中修改 toggleFavorite 方法
// 修改 toggleFavorite，同时更新 notes 和 allNotes
const toggleFavorite = async (noteId: string, e: React.MouseEvent) => {
  e.stopPropagation();
  console.log('🔄 开始收藏操作，笔记ID:', noteId);
  const currentNote = notes.find(note => note.id === noteId);
  if (!currentNote) 
    {
      console.log('❌ 未找到笔记:', noteId);
      return;
    }
  
  const currentIsFavorited = currentNote.isFavorited || false;
  const currentFavoriteCount = currentNote.favoriteCount || 0;
  
  // 乐观更新：同时更新 notes 和 allNotes
  const updateNotes = (prevNotes: NoteWithFavorite[]) => 
    prevNotes.map(note => {
      if (note.id === noteId) {
        const newIsFavorited = !currentIsFavorited;
        const newFavoriteCount = newIsFavorited 
          ? currentFavoriteCount + 1 
          : Math.max(0, currentFavoriteCount - 1);
        
        return {
          ...note,
          isFavorited: newIsFavorited,
          favoriteCount: newFavoriteCount
        };
      }
      return note;
    });
  
  setNotes(updateNotes);
  setAllNotes(prevAllNotes => updateNotes(prevAllNotes)); // 同时更新 allNotes

  // 调用后端API
  try {
    if (currentIsFavorited) {
      await favoriteApi.remove(noteId);
      console.log(`⭐ 取消收藏: ${noteId}`);
    } else {
      await favoriteApi.add(noteId);
      console.log(`⭐ 添加收藏: ${noteId}`);
    }
  } catch (error) {
    console.error('收藏操作失败:', error);
    // 回滚：同时回滚 notes 和 allNotes
    const rollbackNotes = (prevNotes: NoteWithFavorite[]) => 
      prevNotes.map(note => {
        if (note.id === noteId) {
          return {
            ...note,
            isFavorited: currentIsFavorited,
            favoriteCount: currentFavoriteCount
          };
        }
        return note;
      });
    
    setNotes(rollbackNotes);
    setAllNotes(prevAllNotes => rollbackNotes(prevAllNotes));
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

  if (filteredAndSortedNotes.length === 0) {
    return (
      <div className="notes-container empty">
        <div className="empty-state">
          <MapPin size={48} />
          <h3>暂无公开笔记</h3>
          <p>
            {categoryFilter && categoryFilter !== 'all' 
              ? `在"${categoryFilter}"分类下没有找到笔记` 
              : '附近还没有人分享公开笔记'}
          </p>
          <p>成为第一个分享者吧！</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`notes-container`}>
      <div className="notes-scrollable">
        {filteredAndSortedNotes.map((note) => {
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
        共 {filteredAndSortedNotes.length} 条公开笔记
        {categoryFilter && categoryFilter !== 'all' && (
          <span className="filter-info"> • 分类: {categoryFilter}</span>
        )}
        {sortBy && sortBy !== 'latest' && (
          <span className="sort-info"> • 排序: {
            sortBy === 'oldest' ? '最旧' :
            sortBy === 'popular' ? '最受欢迎' :
            sortBy === 'title' ? '标题' : '最新'
          }</span>
        )}
      </div>
    </div>
  );
};

export default NotesGrid;