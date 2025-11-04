// MessagePage.tsx
import React, { useState, useEffect } from 'react';
import './MessagePage.css';

// 消息数据类型
export interface NearbyNoteMessage {
  id: string;
  type: 'nearby_note';
  title: string;
  content: string;
  distance: number; // 距离（米）
  author: string;
  category: string;
  timestamp: string;
  noteId: string;
  isRead: boolean;
}

// 模拟数据
const mockMessages: NearbyNoteMessage[] = [
  {
    id: 'msg_1',
    type: 'nearby_note',
    title: '发现了附近的咖啡店',
    content: '在您附近100米处有人分享了一家很棒的咖啡店',
    distance: 100,
    author: '旅行者小王',
    category: '美食',
    timestamp: '2024-01-15T10:30:00Z',
    noteId: 'note_123',
    isRead: false
  },
  {
    id: 'msg_2',
    type: 'nearby_note',
    title: '公园美景分享',
    content: '在您附近250米处有人分享了公园的美丽景色',
    distance: 250,
    author: '摄影爱好者小李',
    category: '风景',
    timestamp: '2024-01-15T09:15:00Z',
    noteId: 'note_124',
    isRead: true
  },
  {
    id: 'msg_3',
    type: 'nearby_note',
    title: '隐藏的书店',
    content: '在您附近50米处有人发现了一家很有特色的书店',
    distance: 50,
    author: '读书人小张',
    category: '文化',
    timestamp: '2024-01-14T16:45:00Z',
    noteId: 'note_125',
    isRead: false
  }
];

const MessagePage: React.FC = () => {
  const [messages, setMessages] = useState<NearbyNoteMessage[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 模拟加载数据
    setTimeout(() => {
      setMessages(mockMessages);
      setLoading(false);
    }, 1000);
  }, []);

  // 标记消息为已读
  const markAsRead = (messageId: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, isRead: true } : msg
    ));
  };

  // 标记所有为已读
  const markAllAsRead = () => {
    setMessages(prev => prev.map(msg => ({ ...msg, isRead: true })));
  };

  // 删除消息
  const deleteMessage = (messageId: string) => {
    setMessages(prev => prev.filter(msg => msg.id !== messageId));
  };

  // 过滤消息
  const filteredMessages = messages.filter(msg => 
    filter === 'all' ? true : !msg.isRead
  );

  // 格式化时间
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60 * 1000) return '刚刚';
    if (diff < 60 * 60 * 1000) return `${Math.floor(diff / (60 * 1000))}分钟前`;
    if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / (60 * 60 * 1000))}小时前`;
    
    return date.toLocaleDateString();
  };

  // 处理点击消息
  const handleMessageClick = (message: NearbyNoteMessage) => {
    markAsRead(message.id);
    // 这里可以跳转到对应的笔记详情页
    console.log('查看笔记:', message.noteId);
    // 实际使用时：navigate(`/notes/${message.noteId}`);
  };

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
      {/* 头部 */}
      <div className="message-header">
        <h1>消息通知</h1>
        <div className="header-actions">
          <button 
            className="mark-all-read-btn"
            onClick={markAllAsRead}
            disabled={messages.every(msg => msg.isRead)}
          >
            全部标记已读
          </button>
        </div>
      </div>

      {/* 筛选标签 */}
      <div className="message-filters">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          全部消息
        </button>
        <button 
          className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
          onClick={() => setFilter('unread')}
        >
          未读消息
          {messages.filter(msg => !msg.isRead).length > 0 && (
            <span className="unread-badge">
              {messages.filter(msg => !msg.isRead).length}
            </span>
          )}
        </button>
      </div>

      {/* 消息列表 */}
      <div className="message-list">
        {filteredMessages.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <p>暂无消息</p>
            <span>当附近有人发布公开笔记时，你会收到通知</span>
          </div>
        ) : (
          filteredMessages.map(message => (
            <div 
              key={message.id}
              className={`message-item ${message.isRead ? 'read' : 'unread'}`}
              onClick={() => handleMessageClick(message)}
            >
              <div className="message-icon">
                📍
              </div>
              
              <div className="message-content">
                <div className="message-header">
                  <h3 className="message-title">{message.title}</h3>
                  {!message.isRead && <div className="unread-dot"></div>}
                </div>
                
                <p className="message-text">{message.content}</p>
                
                <div className="message-meta">
                  <span className="distance">{message.distance}米内</span>
                  <span className="category">{message.category}</span>
                  <span className="author">by {message.author}</span>
                  <span className="time">{formatTime(message.timestamp)}</span>
                </div>
              </div>

              <button 
                className="delete-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteMessage(message.id);
                }}
                title="删除消息"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>

      {/* 统计信息 */}
      {messages.length > 0 && (
        <div className="message-stats">
          <span>共 {messages.length} 条消息</span>
          <span>·</span>
          <span className="unread-count">
            {messages.filter(msg => !msg.isRead).length} 条未读
          </span>
        </div>
      )}
    </div>
  );
};

export default MessagePage;