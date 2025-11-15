// components/MessageEmptyState.tsx
import React from 'react';

interface MessageEmptyStateProps {
  filter: 'all' | 'unread';
}

export const MessageEmptyState: React.FC<MessageEmptyStateProps> = ({ filter }) => {
  return (
    <div className="empty-state">
      <div className="empty-icon">💬</div>
      <p>
        {filter === 'unread' ? '暂无未读消息' : '暂无消息'}
      </p>
      <span>
        {filter === 'unread' 
          ? '所有的消息都已经阅读过了' 
          : '当附近有人发布公开笔记时，你会收到通知'
        }
      </span>
    </div>
  );
};