// NotesGrid.tsx (使用 hooks 优化后)
import React, { useRef, useEffect } from 'react';
import { useLocationStore } from '../../../../features/world-map/stores/locationStore.ts';
import { favoriteApi } from '../../../services/favoriteApi.ts';
import { 
  NoteCard, 
  LoadingState, 
  ErrorState, 
  EmptyState, 
  NotesStats,
  NoteWithFavorite 
} from './NoteCard';
import { useNotesData } from './hooks/useNotesData.ts';
import { useNoteFilters } from './hooks/useNoteFilter.ts';
import { parseTags } from './NoteCard/utils';
import './NotesGrid.css';

interface NotesGridProps {
  categoryFilter: string;
  sortBy: string;
}

const NotesGrid: React.FC<NotesGridProps> = ({ categoryFilter, sortBy }) => {
  const {
    notes,
    allNotes,
    loading,
    error,
    updateNotes
  } = useNotesData();

  const filteredAndSortedNotes = useNoteFilters(allNotes, categoryFilter, sortBy);
  
  const [scrollableNotes, setScrollableNotes] = React.useState<Set<string>>(new Set());
  const contentRefs = useRef<{ [key: string]: HTMLParagraphElement | null }>({});

  const setNoteMarker = useLocationStore(state => state.setNoteMarker);

  // 处理笔记卡片点击
  const handleNoteClick = (note: NoteWithFavorite) => {
    const tags = parseTags(note.tags);
    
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
  const toggleFavorite = async (noteId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    console.log('🔄 开始收藏操作，笔记ID:', noteId);
    
    const currentNote = notes.find(note => note.id === noteId);
    if (!currentNote) {
      console.log('❌ 未找到笔记:', noteId);
      return;
    }
    
    const currentIsFavorited = currentNote.isFavorited || false;
    const currentFavoriteCount = currentNote.favoriteCount || 0;

    // 乐观更新
    const newIsFavorited = !currentIsFavorited;
    const newFavoriteCount = newIsFavorited 
      ? currentFavoriteCount + 1 
      : Math.max(0, currentFavoriteCount - 1);
    
    updateNotes(noteId, {
      isFavorited: newIsFavorited,
      favoriteCount: newFavoriteCount
    });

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
      // 回滚
      updateNotes(noteId, {
        isFavorited: currentIsFavorited,
        favoriteCount: currentFavoriteCount
      });
    }
  };

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} />;
  }

  if (filteredAndSortedNotes.length === 0) {
    return <EmptyState categoryFilter={categoryFilter} />;
  }

  return (
    <div className={`notes-container`}>
      <div className="notes-scrollable">
        {filteredAndSortedNotes.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            isScrollable={scrollableNotes.has(note.id)}
            onNoteClick={handleNoteClick}
            onToggleFavorite={toggleFavorite}
            onCheckScrollable={checkIfContentScrollable}
            contentRefs={contentRefs}
          />
        ))}
      </div>
      
      <NotesStats 
        notesCount={filteredAndSortedNotes.length}
        categoryFilter={categoryFilter}
        sortBy={sortBy}
      />
    </div>
  );
};

export default NotesGrid;