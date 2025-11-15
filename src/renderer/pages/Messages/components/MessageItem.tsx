// components/MessageItem.tsx
import React from 'react';
import { MessageResponse } from '../../services/messageApi.ts';
import { getCategoryColor, formatTime } from '../utils/formatUtils';

interface MessageItemProps {
  message: MessageResponse;
  onClick: (message: MessageResponse) => void;
  onDelete: (messageId: string) => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  onClick,
  onDelete
}) => {
  const categoryColor = getCategoryColor(message.category);

  return (
    <div 
      className={`message-item ${message.isRead ? 'read' : 'unread'}`}
      onClick={() => onClick(message)}
    >
      <div 
        className="message-icon"
        style={{ backgroundColor: categoryColor, color: 'white' }}
      >
        {getCategoryIcon(message.category)}
      </div>
      
      <div className="message-content">
        <div className="message-header">
          <h3 className="message-title">{message.title}</h3>
          {!message.isRead && <div className="unread-dot"></div>}
        </div>
        
        <p className="message-text">{message.content}</p>
        
        <div className="message-meta">
          <span 
            className="category-tag"
            style={{ 
              backgroundColor: categoryColor + '20',
              color: categoryColor,
              border: `1px solid ${categoryColor}30`
            }}
          >
            {message.category}
          </span>
          <span className="distance">📍 {message.distance}米内</span>
          <span className="time">{formatTime(message.timestamp)}</span>
        </div>
      </div>

      <button 
        className="delete-btn"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(message.id);
        }}
        title="删除消息"
      >
        ×
      </button>
    </div>
  );
};

const getCategoryIcon = (category: string) => {
  const icons: Record<string, string> = {
    '美食': '🍽️',
    '景点': '🏞️',
    '学习': '📚',
    '工作': '💼',
    '生活': '🏠',
    '娱乐': '🎮',
    '文化': '📖'
  };
  return icons[category] || '📍';
};