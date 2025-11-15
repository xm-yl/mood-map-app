import React, { useMemo } from 'react';
import { Note } from '../../../services/noteApi';
import './MapView.css';

interface MapViewProps {
  notes: Note[];
}

export const MapView: React.FC<MapViewProps> = ({ notes }) => {
  // 分析写作行为数据
  const writingAnalytics = useMemo(() => {
    const areaDensity = calculateAreaDensity(notes);
    const categoryStats = calculateCategoryDistribution(notes);
    const activityStats = calculateActivityStats(notes);
    
    return { areaDensity, categoryStats, activityStats };
  }, [notes]);

  // 计算写作活跃度等级
  const getActivityLevel = (note: Note): number => {
    const contentLength = note.content.length;
    const hasTags = note.tags && note.tags.length > 0;
    
    let score = 0;
    if (contentLength > 50) score += 1;
    if (contentLength > 150) score += 1;
    if (contentLength > 300) score += 1;
    if (hasTags) score += 1;
    
    return Math.min(score / 4, 1);
  };

  return (
    <div className="writing-analytics-view">
      {/* 统计概览 */}
      <div className="analytics-overview">
        <div className="stat-card">
          <div className="stat-number">{notes.length}</div>
          <div className="stat-label">总笔记数</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">
            {notes.reduce((sum, note) => sum + note.content.length, 0).toLocaleString()}
          </div>
          <div className="stat-label">总字数</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">
            {Math.round(notes.reduce((sum, note) => sum + note.content.length, 0) / notes.length)}
          </div>
          <div className="stat-label">平均字数</div>
        </div>
      </div>

      {/* 主要分析区域 - 添加滚动容器 */}
      <div className="analytics-main-scroll">
        <div className="analytics-main">
          {/* 左侧：写作密度热力图 */}
          <div className="density-map-section">
            <h3>📊 写作密度分布</h3>
            <div className="density-map">
              {/* 密度方块 - 降低z-index */}
              {writingAnalytics.areaDensity.map((density, index) => (
                <div 
                  key={index}
                  className="density-cell"
                  style={{
                    left: `${density.x}%`,
                    top: `${density.y}%`,
                    opacity: density.intensity * 0.7 + 0.3
                  }}
                  title={`区域密度: ${(density.intensity * 100).toFixed(0)}%`}
                />
              ))}
              
              {/* 笔记点位 - 提高z-index确保在最上层 */}
              {notes.map((note) => {
                const baseLat = 30.535;
                const baseLng = 114.36;
                const latDiff = note.latitude - baseLat;
                const lngDiff = note.longitude - baseLng;
                const x = 50 + (lngDiff * 1000);
                const y = 50 - (latDiff * 1000);
                const activityLevel = getActivityLevel(note);
                
                return (
                  <div
                    key={note.id}
                    className="writing-point"
                    style={{
                      left: `${Math.max(5, Math.min(95, x))}%`,
                      top: `${Math.max(5, Math.min(95, y))}%`,
                      '--activity-level': activityLevel,
                      '--category-color': getCategoryColor(note.category)
                    } as React.CSSProperties}
                    title={`${note.title}\n字数: ${note.content.length}\n分类: ${note.category}`}
                  >
                    <div className="activity-ring"></div>
                    <div className="point-core"></div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 右侧：分类和统计信息 */}
          <div className="stats-sidebar">
            {/* 分类分布 */}
            <div className="category-distribution-card">
              <div className="card-header">
                <h4>🏷️ 分类分布</h4>
                <span className="total-count">{notes.length} 篇</span>
              </div>
              
              <div className="category-chart">
                {writingAnalytics.categoryStats.map((category, index) => {
                  const percentage = (category.count / notes.length) * 100;
                  const color = getCategoryColor(category.name);
                  
                  return (
                    <div key={category.name} className="category-row">
                      <div className="category-info">
                        <div 
                          className="category-color-dot"
                          style={{ backgroundColor: color }}
                        />
                        <span className="category-name">{category.name}</span>
                        <span className="category-percentage">{percentage.toFixed(1)}%</span>
                      </div>
                      
                      <div className="progress-container">
                        <div 
                          className="progress-bar"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: color,
                            '--animation-delay': `${index * 0.1}s`
                          } as React.CSSProperties}
                        >
                          <div className="progress-glow"></div>
                        </div>
                      </div>
                      
                      <span className="category-count">{category.count}篇</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 写作时间段 */}
            <div className="time-distribution-card">
              <div className="card-header">
                <h4>⏰ 写作时间段</h4>
              </div>
              <div className="time-chart">
                {writingAnalytics.activityStats.timeSlots.map((slot, index) => (
                  <div key={slot.period} className="time-slot">
                    <span className="period">{slot.period}</span>
                    <div className="time-bar-container">
                      <div 
                        className="time-bar"
                        style={{
                          width: `${(slot.count / notes.length) * 100}%`,
                          '--animation-delay': `${index * 0.1}s`
                        } as React.CSSProperties}
                      />
                    </div>
                    <span className="time-count">{slot.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 笔记长度分布 */}
            <div className="length-distribution-card">
              <div className="card-header">
                <h4>📝 笔记长度</h4>
              </div>
              <div className="length-chart">
                {writingAnalytics.activityStats.lengthGroups.map((group, index) => (
                  <div key={group.range} className="length-group">
                    <span className="range">{group.range}</span>
                    <div className="length-bar-container">
                      <div 
                        className="length-bar"
                        style={{
                          width: `${(group.count / notes.length) * 100}%`,
                          '--animation-delay': `${index * 0.1}s`
                        } as React.CSSProperties}
                      />
                    </div>
                    <span className="length-count">{group.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


// 辅助函数
const calculateAreaDensity = (notes: Note[]) => {
  const gridSize = 10;
  const densityMap = [];
  
  for (let x = 0; x < gridSize; x++) {
    for (let y = 0; y < gridSize; y++) {
      const notesInCell = notes.filter(note => {
        const baseLat = 30.535;
        const baseLng = 114.36;
        const latDiff = note.latitude - baseLat;
        const lngDiff = note.longitude - baseLng;
        const cellX = Math.floor((lngDiff * 1000 + 40) / 8);
        const cellY = Math.floor((40 - latDiff * 1000) / 8);
        return cellX === x && cellY === y;
      });
      
      densityMap.push({
        x: (x / gridSize) * 80 + 10,
        y: (y / gridSize) * 80 + 10,
        intensity: notesInCell.length / Math.max(1, notes.length / (gridSize * gridSize))
      });
    }
  }
  
  return densityMap;
};

const calculateCategoryDistribution = (notes: Note[]) => {
  const categoryCounts = notes.reduce((acc, note) => {
    const category = note.category || '未分类';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return Object.entries(categoryCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
};

const calculateActivityStats = (notes: Note[]) => {
  // 时间段统计
  const timeSlots = {
    '深夜 (0-6点)': 0,
    '早晨 (6-12点)': 0,
    '下午 (12-18点)': 0,
    '晚上 (18-24点)': 0
  };
  
  // 长度分组
  const lengthGroups = {
    '短篇 (<100字)': 0,
    '中篇 (100-300字)': 0,
    '长篇 (>300字)': 0
  };
  
  notes.forEach(note => {
    // 时间段
    const hour = new Date(note.createdAt).getHours();
    if (hour < 6) timeSlots['深夜 (0-6点)']++;
    else if (hour < 12) timeSlots['早晨 (6-12点)']++;
    else if (hour < 18) timeSlots['下午 (12-18点)']++;
    else timeSlots['晚上 (18-24点)']++;
    
    // 长度分组
    const length = note.content.length;
    if (length < 100) lengthGroups['短篇 (<100字)']++;
    else if (length < 300) lengthGroups['中篇 (100-300字)']++;
    else lengthGroups['长篇 (>300字)']++;
  });
  
  return {
    timeSlots: Object.entries(timeSlots).map(([period, count]) => ({ period, count })),
    lengthGroups: Object.entries(lengthGroups).map(([range, count]) => ({ range, count }))
  };
};

const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    '美食': '#FF6B6B',
    '景点': '#4ECDC4',
    '学习': '#45B7D1',
    '工作': '#96CEB4',
    '生活': '#FFEAA7',
    '娱乐': '#DDA0DD',
    '未分类': '#95A5A6'
  };
  return colors[category] || '#95A5A6';
};