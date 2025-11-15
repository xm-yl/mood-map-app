// NoteCard/NotesStats.tsx
import React from 'react';

interface NotesStatsProps {
  notesCount: number;
  categoryFilter: string;
  sortBy: string;
}

export const NotesStats: React.FC<NotesStatsProps> = ({ 
  notesCount, 
  categoryFilter, 
  sortBy 
}) => (
  <div className="notes-stats">
    共 {notesCount} 条公开笔记
    {categoryFilter && categoryFilter !== 'all' && (
      <span className="filter-info"> • 分类: {categoryFilter}</span>
    )}
    {sortBy && sortBy !== 'latest' && (
      <span className="sort-info"> • 排序: {
        sortBy === 'oldest' ? '最旧' :
        sortBy === 'popular' ? '最受欢迎' :
        sortBy === 'title' ? '标题' : '最新'
      }</span>
    )}
  </div>
);