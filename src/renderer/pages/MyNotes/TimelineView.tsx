import React from 'react';
import { Note } from '../../../services/noteApi';

interface TimelineViewProps {
  notes: Note[];
  currentNoteIndex: number;
  onNoteClick: (index: number) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  notes,
  currentNoteIndex,
  onNoteClick
}) => {
  return (
    <div className="timeline-view">
      <div className="timeline">
        {notes.map((note, index) => {
          const isActive = index === currentNoteIndex;
          
          return (
            <div 
              key={note.id}
              className={`timeline-item ${isActive ? 'active' : ''}`}
              onClick={() => onNoteClick(index)}
            >
              <div className="timeline-marker" />
              
              <div className="timeline-content">
                {/* 头部信息：始终显示 */}
                <div className="timeline-header">
                  <div className="header-main">
                    <h3>{note.title}</h3>
                    <div className="header-meta">
                      <span className="category">{note.category}</span>
                      <span className="date">
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 标签：始终显示 */}
                {note.tags && note.tags.length > 0 && (
                  <div className="tags-row">
                    {note.tags.map((tag, tagIndex) => (
                      <span key={tagIndex} className="tag">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* 位置预览：非激活状态显示 */}
                {!isActive && (
                <div className="location-preview">
                    📍 {note.latitude.toFixed(4)}°, {note.longitude.toFixed(4)}°
                </div>
                )}

                {/* 详细内容：只在激活时显示 */}
                {isActive && (
                  <div className="note-details">
                    <p className="note-content">{note.content}</p>
                    <div className="detailed-meta">
                      <span className="location">📍 {note.location || '未知位置'}</span>
                      {note.isRemoteMode && (
                        <span className="remote-indicator">🌐 远程记录</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};