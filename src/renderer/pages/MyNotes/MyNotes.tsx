import React, { useState } from 'react';
import { useNotesData } from './useNotesData.ts';
import { usePlayback } from './usePlayback.ts';
import { NotesHeader } from './NotesHeader';
import { PlaybackControls } from './PlaybackControls';
import { TimelineView } from './TimelineView';
import { MapView } from './MapView';
import { LoadingStates } from './LoadingStates';
import './MyNotes.css';

const MyNotes: React.FC = () => {
  const [viewMode, setViewMode] = useState<'timeline' | 'map'>('timeline');
  const { notes, loading, error } = useNotesData();
  const playback = usePlayback(notes);

  // 处理加载/错误/空状态
  if (loading || error || notes.length === 0) {
    return (
      <div className="my-notes-page">
        <LoadingStates 
          loading={loading}
          error={error}
          isEmpty={notes.length === 0}
        />
      </div>
    );
  }

  return (
    <div className="my-notes-page">
      <NotesHeader 
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        notesCount={notes.length}
      />

      <PlaybackControls 
        {...playback}
        totalNotes={notes.length}
      />

      <div className="notes-content">
        {viewMode === 'timeline' ? (
          <TimelineView 
            notes={notes}
            currentNoteIndex={playback.currentNoteIndex}
            onNoteClick={playback.handleNoteClick}
          />
        ) : (
          <MapView 
            notes={notes}
            currentNoteIndex={playback.currentNoteIndex}
            onNoteClick={playback.handleNoteClick}
            currentNote={playback.currentNote}
          />
        )}
      </div>
    </div>
  );
};

export default MyNotes;
// import React, { useState, useEffect, useRef } from 'react';
// import { Play, Pause, Map, Clock, SkipBack, SkipForward } from 'lucide-react';
// import { noteApi, Note } from '../../services/noteApi.ts';

// import './MyNotes.css';

// const MyNotes: React.FC = () => {
//   const [viewMode, setViewMode] = useState<'timeline' | 'map'>('timeline');
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [currentNoteIndex, setCurrentNoteIndex] = useState(0);
//   const [progress, setProgress] = useState(0);
//   const [notes, setNotes] = useState<Note[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const animationRef = useRef<NodeJS.Timeout>();
  
//   // 🔧 从 API 获取真实数据
//   useEffect(() => {
//     const fetchNotes = async () => {
//       try {
//         setLoading(true);
//         const notesData = await noteApi.getAllNotes();
//         setNotes(notesData);
//         setError(null);
//       } catch (err) {
//         console.error('❌ 获取笔记失败:', err);
//         setError('获取笔记失败，请检查网络连接');
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchNotes();
//   }, []);

//   // 按创建时间排序
//   const sortedNotes = [...notes].sort((a, b) => 
//     new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
//   );


//   // 动画播放逻辑
//   useEffect(() => {
//     if (isPlaying && sortedNotes.length > 0) {
//       const interval = setInterval(() => {
//         setProgress(prev => {
//           if (prev >= 100) {
//             // 切换到下一个笔记
//             setCurrentNoteIndex(prevIndex => 
//               prevIndex === sortedNotes.length - 1 ? 0 : prevIndex + 1
//             );
//             return 0;
//           }
//           return prev + (100 / 300); // 3秒播放一个笔记
//         });
//       }, 10);
      
//       animationRef.current = interval;
//     } else {
//       if (animationRef.current) {
//         clearInterval(animationRef.current);
//       }
//     }

//     return () => {
//       if (animationRef.current) {
//         clearInterval(animationRef.current);
//       }
//     };
//   }, [isPlaying, sortedNotes.length]);

//   const handlePlayPause = () => {
//     if (sortedNotes.length === 0) return;
//     setIsPlaying(!isPlaying);
//   };

//   const handlePrevious = () => {
//     if (sortedNotes.length === 0) return;
//     setCurrentNoteIndex(prev => 
//       prev === 0 ? sortedNotes.length - 1 : prev - 1
//     );
//     setProgress(0);
//   };


//   const handleNext = () => {
//     if (sortedNotes.length === 0) return;
//     setCurrentNoteIndex(prev => 
//       prev === sortedNotes.length - 1 ? 0 : prev + 1
//     );
//     setProgress(0);
//   };

//   const handleNoteClick = (index: number) => {
//     if (sortedNotes.length === 0) return;
//     setCurrentNoteIndex(index);
//     setProgress(0);
//     setIsPlaying(false);
//   };

//   const currentNote = sortedNotes[currentNoteIndex];
// // 加载状态
//   if (loading) {
//     return (
//       <div className="my-notes-page">
//         <div className="loading-state">
//           <div className="spinner"></div>
//           <p>加载笔记中...</p>
//         </div>
//       </div>
//     );
//   }

//   // 错误状态
//   if (error) {
//     return (
//       <div className="my-notes-page">
//         <div className="error-state">
//           <p>❌ {error}</p>
//           <button onClick={() => window.location.reload()}>重试</button>
//         </div>
//       </div>
//     );
//   }

//   // 空状态
//   if (sortedNotes.length === 0) {
//     return (
//       <div className="my-notes-page">
//         <div className="empty-state">
//           <p>📝 还没有任何笔记</p>
//           <p>去创建你的第一条笔记吧！</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="my-notes-page">
//       {/* 页面头部 */}
//       <div className="notes-header">
//         <div className="header-content">
//           <h1>我的笔记旅程</h1>
//           <p>回顾您的位置记忆，按时间或空间重新体验</p>
//         </div>
        
//         {/* 视图切换 */}
//         <div className="view-toggle">
//           <button 
//             className={`view-btn ${viewMode === 'timeline' ? 'active' : ''}`}
//             onClick={() => setViewMode('timeline')}
//           >
//             <Clock size={16} />
//             <span>时间轴视图</span>
//           </button>
//           <button 
//             className={`view-btn ${viewMode === 'map' ? 'active' : ''}`}
//             onClick={() => setViewMode('map')}
//           >
//             <Map size={16} />
//             <span>地图视图</span>
//           </button>
//         </div>
//       </div>

//       {/* 播放控制栏 */}
//       <div className="playback-controls">
//         <div className="controls-left">
//           <button className="control-btn" onClick={handlePrevious}>
//             <SkipBack size={16} />
//           </button>
//           <button className="play-pause-btn" onClick={handlePlayPause}>
//             {isPlaying ? <Pause size={20} /> : <Play size={20} />}
//           </button>
//           <button className="control-btn" onClick={handleNext}>
//             <SkipForward size={16} />
//           </button>
//         </div>
        
//         <div className="progress-section">
//           <div className="note-info">
//             <span className="note-title">{currentNote.title}</span>
//             <span className="note-date">
//               {new Date(currentNote.createdAt).toLocaleDateString()}
//             </span>
//           </div>
//           <div className="progress-bar">
//             <div 
//               className="progress-fill" 
//               style={{ width: `${progress}%` }}
//             />
//           </div>
//         </div>
        
//         <div className="controls-right">
//           <span className="progress-text">
//             {currentNoteIndex + 1} / {sortedNotes.length}
//           </span>
//         </div>
//       </div>

//       {/* 主要内容区域 */}
//       <div className="notes-content">
//         {viewMode === 'timeline' ? (
//           // 时间轴视图
//           <div className="timeline-view">
//             <div className="timeline">
//               {sortedNotes.map((note, index) => (
//                 <div 
//                   key={note.id}
//                   className={`timeline-item ${index === currentNoteIndex ? 'active' : ''}`}
//                   onClick={() => handleNoteClick(index)}
//                 >
//                   <div className="timeline-marker" />
//                   <div className="timeline-content">
//                     <h3>{note.title}</h3>
//                     <p>{note.content}</p>
//                     <div className="timeline-meta">
//                       <span className="category">{note.category}</span>
//                       <span className="location">{note.location}</span>
//                       <span className="date">
//                         {new Date(note.createdAt).toLocaleDateString()}
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         ) : (
//          // 地图视图
// <div className="map-view">
//   <div className="map-container">
//     <div className="abstract-map">
//       {/* 中心点 */}
//       <div className="map-center"></div>
      
//       {/* 笔记位置点 */}
//       {sortedNotes.map((note, index) => {
//         // 计算相对位置（基于经纬度的简化计算）
//         const baseLat = 30.535;
//         const baseLng = 114.36;
//         const latDiff = note.latitude - baseLat;
//         const lngDiff = note.longitude - baseLng;
        
//         // 转换为相对坐标
//         const x = 50 + (lngDiff * 1000); // 缩放因子
//         const y = 50 - (latDiff * 1000);
        
//         return (
//           <div
//             key={note.id}
//             className={`map-point ${index === currentNoteIndex ? 'active' : ''} ${note.category}`}
//             style={{
//               left: `${Math.max(10, Math.min(90, x))}%`,
//               top: `${Math.max(10, Math.min(90, y))}%`
//             }}
//             onClick={() => handleNoteClick(index)}
//           >
//             <div className="point-pulse"></div>
//             <div className="point-core"></div>
//             <div className="point-label">
//               {note.title}
//             </div>
            
//             {/* 连接线到中心 */}
//             <svg className="connection-line" width="100%" height="100%">
//               <line
//                 x1="50%"
//                 y1="50%"
//                 x2={`${Math.max(10, Math.min(90, x))}%`}
//                 y2={`${Math.max(10, Math.min(90, y))}%`}
//                 stroke="rgba(0,123,255,0.3)"
//                 strokeWidth="1"
//               />
//             </svg>
//           </div>
//         );
//       })}
      
//       {/* 网格背景 */}
//       <div className="map-grid">
//         {Array.from({ length: 5 }, (_, i) => (
//           <div key={`h-${i}`} className="grid-line horizontal"></div>
//         ))}
//         {Array.from({ length: 5 }, (_, i) => (
//           <div key={`v-${i}`} className="grid-line vertical"></div>
//         ))}
//       </div>
      
//       {/* 当前激活的笔记卡片 */}
//       <div className="active-note-overlay">
//         <div className="active-note-card">
//           <h3>{currentNote.title}</h3>
//           <p className="note-excerpt">{currentNote.content}</p>
//           <div className="note-meta">
//             <span className="category-badge">{currentNote.category}</span>
//             <span className="location">{currentNote.location}</span>
//             <span className="date">
//               {new Date(currentNote.createdAt).toLocaleDateString()}
//             </span>
//           </div>
//         </div>
//       </div>
//     </div>
//   </div>
  
//   <div className="map-notes-list">
//     {sortedNotes.map((note, index) => (
//       <div
//         key={note.id}
//         className={`map-note-item ${index === currentNoteIndex ? 'active' : ''}`}
//         onClick={() => handleNoteClick(index)}
//       >
//         <div className="note-preview">
//           <div className="note-color-indicator" data-category={note.category}></div>
//           <div className="note-info">
//             <h4>{note.title}</h4>
//             <p>{note.location}</p>
//           </div>
//         </div>
//       </div>
//     ))}
//   </div>
// </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default MyNotes;