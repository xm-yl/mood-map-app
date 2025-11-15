// components/MessageStats.tsx
import React from 'react';

interface MessageStatsProps {
  totalMessages: number;
  unreadCount: number;
}

export const MessageStats: React.FC<MessageStatsProps> = ({
  totalMessages,
  unreadCount
}) => {
  if (totalMessages === 0) return null;

  return (
    <div className="message-stats">
      <span>共 {totalMessages} 条消息</span>
      <span>·</span>
      <span className="unread-count">{unreadCount} 条未读</span>
    </div>
  );
};