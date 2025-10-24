import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Map, Clock, SkipBack, SkipForward } from 'lucide-react';
import './MyNotes.css';

// 模拟笔记数据
const mockNotes = [
  {
    id: '1',
    title: '校园图书馆学习体验',
    content: '这里的自习环境很好，推荐三楼的靠窗位置，阳光充足且安静...',
    category: '学习',
    location: '武汉大学图书馆',
    latitude: 30.5314,
    longitude: 114.3558,
    createdAt: '2024-10-20T10:00:00Z',
    likes: 24,
    isPublic: true
  },
  {
    id: '2',
    title: '咖啡厅工作推荐',
    content: '拿铁味道不错，WiFi很快，适合工作学习，插座也很充足...',
    category: '工作',
    location: '星巴克咖啡',
    latitude: 30.5350,
    longitude: 114.3600,
    createdAt: '2024-10-19T15:30:00Z',
    likes: 18,
    isPublic: true
  },
  {
    id: '3',
    title: '东湖公园散步',
    content: '下午的阳光很适合散步，湖边风景很美，适合放松心情...',
    category: '生活',
    location: '东湖公园',
    latitude: 30.5400,
    longitude: 114.3650,
    createdAt: '2024-10-18T14:20:00Z',
    likes: 32,
    isPublic: false
  },
  {
    id: '4',
    title: '美食探店',
    content: '这家餐厅的披萨很正宗，价格也很合理，推荐尝试...',
    category: '美食',
    location: '意大利餐厅',
    latitude: 30.5380,
    longitude: 114.3620,
    createdAt: '2024-10-17T12:00:00Z',
    likes: 15,
    isPublic: true
  }
];

const MyNotes: React.FC = () => {
  const [viewMode, setViewMode] = useState<'timeline' | 'map'>('timeline');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentNoteIndex, setCurrentNoteIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const animationRef = useRef<NodeJS.Timeout>();

  const sortedNotes = [...mockNotes].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // 动画播放逻辑
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            // 切换到下一个笔记
            setCurrentNoteIndex(prevIndex => 
              prevIndex === sortedNotes.length - 1 ? 0 : prevIndex + 1
            );
            return 0;
          }
          return prev + (100 / 300); // 3秒播放一个笔记
        });
      }, 10);
      
      animationRef.current = interval;
    } else {
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    };
  }, [isPlaying, sortedNotes.length]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handlePrevious = () => {
    setCurrentNoteIndex(prev => 
      prev === 0 ? sortedNotes.length - 1 : prev - 1
    );
    setProgress(0);
  };

  const handleNext = () => {
    setCurrentNoteIndex(prev => 
      prev === sortedNotes.length - 1 ? 0 : prev + 1
    );
    setProgress(0);
  };

  const handleNoteClick = (index: number) => {
    setCurrentNoteIndex(index);
    setProgress(0);
    setIsPlaying(false);
  };

  const currentNote = sortedNotes[currentNoteIndex];

  return (
    <div className="my-notes-page">
      {/* 页面头部 */}
      <div className="notes-header">
        <div className="header-content">
          <h1>我的笔记旅程</h1>
          <p>回顾您的位置记忆，按时间或空间重新体验</p>
        </div>
        
        {/* 视图切换 */}
        <div className="view-toggle">
          <button 
            className={`view-btn ${viewMode === 'timeline' ? 'active' : ''}`}
            onClick={() => setViewMode('timeline')}
          >
            <Clock size={16} />
            <span>时间轴视图</span>
          </button>
          <button 
            className={`view-btn ${viewMode === 'map' ? 'active' : ''}`}
            onClick={() => setViewMode('map')}
          >
            <Map size={16} />
            <span>地图视图</span>
          </button>
        </div>
      </div>

      {/* 播放控制栏 */}
      <div className="playback-controls">
        <div className="controls-left">
          <button className="control-btn" onClick={handlePrevious}>
            <SkipBack size={16} />
          </button>
          <button className="play-pause-btn" onClick={handlePlayPause}>
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button className="control-btn" onClick={handleNext}>
            <SkipForward size={16} />
          </button>
        </div>
        
        <div className="progress-section">
          <div className="note-info">
            <span className="note-title">{currentNote.title}</span>
            <span className="note-date">
              {new Date(currentNote.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        
        <div className="controls-right">
          <span className="progress-text">
            {currentNoteIndex + 1} / {sortedNotes.length}
          </span>
        </div>
      </div>

      {/* 主要内容区域 */}
      <div className="notes-content">
        {viewMode === 'timeline' ? (
          // 时间轴视图
          <div className="timeline-view">
            <div className="timeline">
              {sortedNotes.map((note, index) => (
                <div 
                  key={note.id}
                  className={`timeline-item ${index === currentNoteIndex ? 'active' : ''}`}
                  onClick={() => handleNoteClick(index)}
                >
                  <div className="timeline-marker" />
                  <div className="timeline-content">
                    <h3>{note.title}</h3>
                    <p>{note.content}</p>
                    <div className="timeline-meta">
                      <span className="category">{note.category}</span>
                      <span className="location">{note.location}</span>
                      <span className="date">
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
         // 地图视图
<div className="map-view">
  <div className="map-container">
    <div className="abstract-map">
      {/* 中心点 */}
      <div className="map-center"></div>
      
      {/* 笔记位置点 */}
      {sortedNotes.map((note, index) => {
        // 计算相对位置（基于经纬度的简化计算）
        const baseLat = 30.535;
        const baseLng = 114.36;
        const latDiff = note.latitude - baseLat;
        const lngDiff = note.longitude - baseLng;
        
        // 转换为相对坐标
        const x = 50 + (lngDiff * 1000); // 缩放因子
        const y = 50 - (latDiff * 1000);
        
        return (
          <div
            key={note.id}
            className={`map-point ${index === currentNoteIndex ? 'active' : ''} ${note.category}`}
            style={{
              left: `${Math.max(10, Math.min(90, x))}%`,
              top: `${Math.max(10, Math.min(90, y))}%`
            }}
            onClick={() => handleNoteClick(index)}
          >
            <div className="point-pulse"></div>
            <div className="point-core"></div>
            <div className="point-label">
              {note.title}
            </div>
            
            {/* 连接线到中心 */}
            <svg className="connection-line" width="100%" height="100%">
              <line
                x1="50%"
                y1="50%"
                x2={`${Math.max(10, Math.min(90, x))}%`}
                y2={`${Math.max(10, Math.min(90, y))}%`}
                stroke="rgba(0,123,255,0.3)"
                strokeWidth="1"
              />
            </svg>
          </div>
        );
      })}
      
      {/* 网格背景 */}
      <div className="map-grid">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={`h-${i}`} className="grid-line horizontal"></div>
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <div key={`v-${i}`} className="grid-line vertical"></div>
        ))}
      </div>
      
      {/* 当前激活的笔记卡片 */}
      <div className="active-note-overlay">
        <div className="active-note-card">
          <h3>{currentNote.title}</h3>
          <p className="note-excerpt">{currentNote.content}</p>
          <div className="note-meta">
            <span className="category-badge">{currentNote.category}</span>
            <span className="location">{currentNote.location}</span>
            <span className="date">
              {new Date(currentNote.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <div className="map-notes-list">
    {sortedNotes.map((note, index) => (
      <div
        key={note.id}
        className={`map-note-item ${index === currentNoteIndex ? 'active' : ''}`}
        onClick={() => handleNoteClick(index)}
      >
        <div className="note-preview">
          <div className="note-color-indicator" data-category={note.category}></div>
          <div className="note-info">
            <h4>{note.title}</h4>
            <p>{note.location}</p>
          </div>
        </div>
      </div>
    ))}
  </div>
</div>
        )}
      </div>
    </div>
  );
};

export default MyNotes;