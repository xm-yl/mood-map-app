// components/MessageList.tsx
import React, { useState, useMemo, useEffect } from 'react';
import { MessageResponse } from '../../services/messageApi.ts';
import { MessageItem } from './MessageItem';
import { MessageEmptyState } from './MessageEmptyState';
import { MessagePagination } from './MessagePagination';

interface MessageListProps {
  messages: MessageResponse[];
  onMessageClick: (message: MessageResponse) => void;
  onDeleteMessage: (messageId: string) => void;
  filter: 'all' | 'unread';
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  onMessageClick,
  onDeleteMessage,
  filter
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3; // 每页显示4条消息

  // 计算分页数据
  const paginatedMessages = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return messages.slice(startIndex, endIndex);
  }, [messages, currentPage, itemsPerPage]);

  // 总页数
  const totalPages = Math.ceil(messages.length / itemsPerPage);

  // 当消息列表或筛选条件变化时重置到第一页
  useEffect(() => {
    setCurrentPage(1);
  }, [messages.length, filter]);

  if (messages.length === 0) {
    return <MessageEmptyState filter={filter} />;
  }

  return (
    <div className="message-list-container">
      {/* 消息列表 */}
      <div className="message-list-content">
        {paginatedMessages.map(message => (
          <MessageItem
            key={message.id}
            message={message}
            onClick={onMessageClick}
            onDelete={onDeleteMessage}
          />
        ))}
      </div>

      {/* 分页控件 */}
      {totalPages > 1 && (
        <MessagePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={messages.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};