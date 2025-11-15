// NoteCard/NoteHeader.tsx
import React from 'react';
import { Heart } from 'lucide-react';
import { NoteWithFavorite } from './types';

interface NoteHeaderProps {
  note: NoteWithFavorite;
  onToggleFavorite: (noteId: string, e: React.MouseEvent) => void;
}

export const NoteHeader: React.FC<NoteHeaderProps> = ({ note, onToggleFavorite }) => (
  <div className="note-header">
    <h3 className="note-title">{note.title}</h3>
    <div className="note-header-right">
      <span className="note-category">{note.category || '未分类'}</span>
      <button 
        className={`favorite-btn ${note.isFavorited ? 'favorited' : ''}`}
        onClick={(e) => onToggleFavorite(note.id, e)}
        title={note.isFavorited ? '取消收藏' : '收藏'}
      >
        <Heart size={14} fill={note.isFavorited ? 'currentColor' : 'none'} />
        <span className="favorite-count">{note.favoriteCount || 0}</span>
      </button>
    </div>
  </div>
);