// hooks/useMessageData.ts
import { useState, useEffect, useMemo } from 'react'; // 添加这行导入
import { messageApi, MessageResponse } from '../../../services/messageApi.ts';

export const useMessageData = () => {
  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const result = await messageApi.getMessages(filter);
      setMessages(result.messages);
    } catch (error) {
      console.error('❌ 加载消息失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [filter]);

  const filteredMessages = useMemo(() => 
    messages.filter(msg => filter === 'all' ? true : !msg.isRead),
    [messages, filter]
  );

  return {
    messages,
    filteredMessages,
    loading,
    filter,
    setFilter,
    loadMessages
  };
};