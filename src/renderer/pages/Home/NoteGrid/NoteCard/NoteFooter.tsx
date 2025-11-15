// NoteCard/NoteFooter.tsx
import React from 'react';
import { NoteWithFavorite } from './types';

interface NoteFooterProps {
  note: NoteWithFavorite;
}

export const NoteFooter: React.FC<NoteFooterProps> = ({ note }) => {
  const formatCoordinates = (lat: number, lng: number) => {
    return `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  };

  const generateAuthorAvatar = (author: string = '匿名用户') => {
    return author.charAt(0).toUpperCase();
  };

  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return '时间未知';
      
      const now = new Date();
      const diff = now.getTime() - date.getTime();
      
      if (diff < 60 * 1000) return '刚刚';
      if (diff < 60 * 60 * 1000) return `${Math.floor(diff / (60 * 1000))}分钟前`;
      if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / (60 * 60 * 1000))}小时前`;
      if (diff < 7 * 24 * 60 * 60 * 1000) return `${Math.floor(diff / (24 * 60 * 60 * 1000))}天前`;
      
      return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return '时间错误';
    }
  };

  return (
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
          ❤️ {note.favoriteCount || 0}
        </span>
        <span className="note-time">
          {formatTime(note.createdAt)}
        </span>
      </div>
    </div>
  );
};