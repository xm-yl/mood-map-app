// utils/formatUtils.ts
export const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    '美食': '#FF6B6B',
    '景点': '#4ECDC4', 
    '学习': '#45B7D1',
    '工作': '#96CEB4',
    '生活': '#FFEAA7',
    '娱乐': '#DDA0DD',
    '文化': '#FFA726',
    '未分类': '#95A5A6'
  };
  return colors[category] || '#95A5A6';
};

export const formatTime = (timestamp: string) => {
  const date = new Date(timestamp);
  const beijingTime = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  const now = new Date();
  const diff = now.getTime() - beijingTime.getTime();
  
  const isToday = beijingTime.toDateString() === now.toDateString();
  
  if (diff < 60 * 1000) return '刚刚';
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / (60 * 1000))}分钟前`;
  if (isToday) return `今天 ${beijingTime.getHours().toString().padStart(2, '0')}:${beijingTime.getMinutes().toString().padStart(2, '0')}`;
  
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (beijingTime.toDateString() === yesterday.toDateString()) {
    return `昨天 ${beijingTime.getHours().toString().padStart(2, '0')}:${beijingTime.getMinutes().toString().padStart(2, '0')}`;
  }
  
  return `${beijingTime.getMonth() + 1}月${beijingTime.getDate()}日`;
};