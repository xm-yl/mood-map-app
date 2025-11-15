// components/MessageFilters.tsx
import React from 'react';

interface MessageFiltersProps {
  filter: 'all' | 'unread';
  onFilterChange: (filter: 'all' | 'unread') => void;
  unreadCount: number;
}

export const MessageFilters: React.FC<MessageFiltersProps> = ({
  filter,
  onFilterChange,
  unreadCount
}) => {
  return (
    <div className="message-filters">
      <button 
        className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
        onClick={() => onFilterChange('all')}
      >
        全部消息
      </button>
      <button 
        className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
        onClick={() => onFilterChange('unread')}
      >
        未读消息
        {unreadCount > 0 && (
          <span className="unread-badge">{unreadCount}</span>
        )}
      </button>
    </div>
  );
};