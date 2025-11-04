import React from 'react';
import Swal from 'sweetalert2';
import { Note } from '../../../services/noteApi';

interface TimelineViewProps {
  notes: Note[];
  currentNoteIndex: number;
  onNoteClick: (index: number) => void;
  onDeleteNote: (noteId: string) => void;
  onToggleNoteVisibility: (noteId: string, isPublic: boolean) => void; // 修改：改为切换可见性
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  notes,
  currentNoteIndex,
  onNoteClick,
  onDeleteNote,
  onToggleNoteVisibility
}) => {
  
const handleDelete = (e: React.MouseEvent, noteId: string) => {
  e.stopPropagation();
  
  Swal.fire({
    title: '删除笔记？',
    text: "此操作不可撤销",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    confirmButtonColor: '#d33',
    width: 360,
    padding: '8px 12px'
  }).then((result) => {
    if (result.isConfirmed) {
      onDeleteNote(noteId);
    }
  });
};

const handleToggleNoteVisibility = (e: React.MouseEvent, noteId: string, currentIsPublic: boolean) => {
  e.stopPropagation();
  const action = currentIsPublic ? '设为私有' : '公开';
  
  Swal.fire({
    title: `确认${action}？`,
    text: currentIsPublic ? '其他人将看不到此笔记' : '其他人可以看到此笔记',
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: action,
    cancelButtonText: '取消',
    width: 380,
    padding: '12px 16px'
  }).then((result) => {
    if (result.isConfirmed) {
      onToggleNoteVisibility(noteId, !currentIsPublic);
    }
  });
};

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
                      {/* 公开状态标识 */}
                      {note.isPublic ? (
                        <span className="public-badge">公开</span>
                      ) : (
                        <span className="private-badge">私有</span>
                      )}
                    </div>
                  </div>
                  
                  {/* 操作按钮区域 */}
                  <div className="note-actions" onClick={(e) => e.stopPropagation()}>
                    {/* 删除按钮 - 所有笔记都有 */}
                    <button 
                      className="btn-delete"
                      onClick={(e) => handleDelete(e, note.id)}
                      title="删除笔记"
                    >
                      🗑️
                    </button>
                    
                    {/* 可见性切换按钮 */}
                    <button 
                      className={note.isPublic ? "btn-privatize" : "btn-publish"}
                      onClick={(e) => handleToggleNoteVisibility(e, note.id, note.isPublic)}
                      title={note.isPublic ? "设为私有" : "公开笔记"}
                    >
                      {note.isPublic ? "🔒" : "🌐"}
                    </button>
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