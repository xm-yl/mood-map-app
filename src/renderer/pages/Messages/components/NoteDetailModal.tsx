// components/NoteDetailModal.tsx
import React from 'react';
import { Note } from '../../services/noteApi.ts';
import { getCategoryColor } from '../utils/formatUtils';

interface NoteDetailModalProps {
  note: Note | null;
  isOpen: boolean;
  onClose: () => void;
}

export const NoteDetailModal: React.FC<NoteDetailModalProps> = ({
  note,
  isOpen,
  onClose
}) => {
  if (!isOpen || !note) return null;

  const categoryColor = getCategoryColor(note.category);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="note-detail-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{note.title}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-content">
          <div className="note-meta">
            <span 
              className="category"
              style={{ 
                backgroundColor: categoryColor + '20',
                color: categoryColor,
                border: `1px solid ${categoryColor}30`
              }}
            >
              {note.category}
            </span>
            <span className="time">
              {new Date(note.createdAt).toLocaleString('zh-CN')}
            </span>
            {note.favorite_count > 0 && (
              <span className="favorite-count">❤️ {note.favorite_count}</span>
            )}
          </div>
          
          <div className="note-content">
            {note.content}
          </div>
          
          {note.tags && note.tags.length > 0 && (
            <div className="note-tags">
              {note.tags.map((tag, index) => (
                <span key={index} className="tag">#{tag}</span>
              ))}
            </div>
          )}
          
          <div className="location-info">
            <span className="location-icon">📍</span>
            <span>纬度: {note.latitude.toFixed(6)}</span>
            <span>经度: {note.longitude.toFixed(6)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};