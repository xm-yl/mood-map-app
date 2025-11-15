// components/MessageHeader.tsx
import React from 'react';

interface MessageHeaderProps {
  onRefresh: () => void;
  onMarkAllAsRead: () => void;
  hasUnreadMessages: boolean;
  totalMessages: number;
}

export const MessageHeader: React.FC<MessageHeaderProps> = ({
  onRefresh,
  onMarkAllAsRead,
  hasUnreadMessages,
  totalMessages
}) => {
  return (
    <div className="message-header">
      <h1>消息通知</h1>
      <div className="header-actions">
        <button 
          className="refresh-btn"
          onClick={onRefresh}
          title="刷新消息"
        >
          🔄
        </button>
        <button 
          className="mark-all-read-btn"
          onClick={onMarkAllAsRead}
          disabled={!hasUnreadMessages || totalMessages === 0}
        >
          全部标记已读
        </button>
      </div>
    </div>
  );
};