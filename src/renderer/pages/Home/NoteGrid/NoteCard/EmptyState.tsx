// NoteCard/EmptyState.tsx
import React from 'react';
import { MapPin } from 'lucide-react';

interface EmptyStateProps {
  categoryFilter: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ categoryFilter }) => (
  <div className="notes-container empty">
    <div className="empty-state">
      <MapPin size={48} />
      <h3>暂无公开笔记</h3>
      <p>
        {categoryFilter && categoryFilter !== 'all' 
          ? `在"${categoryFilter}"分类下没有找到笔记` 
          : '附近还没有人分享公开笔记'}
      </p>
      <p>成为第一个分享者吧！</p>
    </div>
  </div>
);