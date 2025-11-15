// MessagePage.tsx（确保布局正确）
import React from 'react';
import { MessageHeader } from './components/MessageHeader';
import { MessageFilters } from './components/MessageFilters';
import { MessageList } from './components/MessageList';
import { MessageStats } from './components/MessageStats';
import { NoteDetailModal } from './components/NoteDetailModal';
import { LoadingOverlay } from './components/LoadingOverlay';
import { useMessageData } from './hooks/useMessageData';
import { useMessageActions } from './hooks/useMessageActions';
import './MessagePage.css';

const MessagePage: React.FC = () => {
  const {
    messages,
    filteredMessages,
    loading,
    filter,
    setFilter,
    loadMessages
  } = useMessageData();

  const {
    selectedNote,
    isModalOpen,
    loadingNote,
    handleMessageClick,
    handleCloseModal,
    markAsRead,
    markAllAsRead,
    deleteMessage
  } = useMessageActions(loadMessages);

  if (loading) {
    return (
      <div className="message-page">
        <div className="message-loading">
          <div className="loading-spinner"></div>
          <p>加载消息中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-page">
      <MessageHeader 
        onRefresh={loadMessages}
        onMarkAllAsRead={markAllAsRead}
        hasUnreadMessages={messages.some(msg => !msg.isRead)}
        totalMessages={messages.length}
      />

      <MessageFilters 
        filter={filter}
        onFilterChange={setFilter}
        unreadCount={messages.filter(msg => !msg.isRead).length}
      />

      {/* 主要消息内容区域 */}
      <div className="message-content">
        <MessageList 
          messages={filteredMessages}
          onMessageClick={handleMessageClick}
          onDeleteMessage={deleteMessage}
          filter={filter}
        />
      </div>

      <MessageStats 
        totalMessages={messages.length}
        unreadCount={messages.filter(msg => !msg.isRead).length}
      />

      <NoteDetailModal
        note={selectedNote}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

      <LoadingOverlay visible={loadingNote} text="加载笔记详情中..." />
    </div>
  );
};

export default MessagePage;