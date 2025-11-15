// hooks/useMessageActions.ts
import { useState } from 'react';
import { MessageResponse } from '../../../services/messageApi.ts';
import { noteApi, Note } from '../../../services/noteApi.ts';
import { messageApi } from '../../../services/messageApi.ts';

export const useMessageActions = (refreshMessages: () => void) => {
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingNote, setLoadingNote] = useState(false);

  const markAsRead = async (messageId: string) => {
    try {
      await messageApi.markAsRead(messageId);
    } catch (error) {
      console.error('❌ 标记已读失败:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await messageApi.markAllAsRead();
      refreshMessages();
    } catch (error) {
      console.error('❌ 全部标记已读失败:', error);
    }
  };

  const deleteMessage = async (messageId: string) => {
    try {
      await messageApi.deleteMessage(messageId);
      refreshMessages();
    } catch (error) {
      console.error('❌ 删除消息失败:', error);
    }
  };

  const handleMessageClick = async (message: MessageResponse) => {
    if (!message.isRead) {
      await markAsRead(message.id);
    }
    
    setLoadingNote(true);
    try {
      const note = await noteApi.getCloudNoteById(message.noteId);
      if (note) {
        setSelectedNote(note);
        setIsModalOpen(true);
      } else {
        alert('无法加载笔记详情，笔记可能已被删除');
      }
    } catch (error) {
      console.error('❌ 加载笔记详情失败:', error);
      alert('加载笔记详情失败，请检查网络连接');
    } finally {
      setLoadingNote(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedNote(null);
  };

  return {
    selectedNote,
    isModalOpen,
    loadingNote,
    handleMessageClick,
    handleCloseModal,
    markAsRead,
    markAllAsRead,
    deleteMessage
  };
};