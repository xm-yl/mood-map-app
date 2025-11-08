// src/features/world-map/components/NoteMarker.tsx
import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useLocationStore } from '../stores/locationStore';
// 导入图片
import noteMarkerImage from '../images/NoteMarker.png';

// 紫色优雅版本
const createNoteIcon = () => {
  return new L.DivIcon({
    html: `
      <div style="
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
      ">
        <!-- 图标主体 -->
        <div style="
          background: #fff;
          border: 2px solid #c9bdb5ff;
          border-radius: 14px;
          width: 64px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 15px rgba(216, 207, 234, 0.3);
          position: relative;
          z-index: 2;
          overflow: hidden;
        ">
          <img 
            src="${noteMarkerImage}" 
            style="
              width: 100%;
              height: 100%;
              object-fit: cover;
              border-radius: 12px;
            " 
            alt="笔记标记"
          />
        </div>
        <!-- 三角形指示器 -->
        <div style="
          width: 0;
          height: 0;
          border-left: 12px solid transparent;
          border-right: 12px solid transparent;
          border-top: 14px solid #c9bdb5ff;
          margin-top: -1px;
          position: relative;
          z-index: 1;
          filter: drop-shadow(0 2px 3px rgba(0,0,0,0.2));
        "></div>
      </div>
    `,
    className: 'note-marker',
    iconSize: [64, 84],
    iconAnchor: [32, 84],
  });
};

// 格式化时间函数
const formatTime = (timestamp: string) => {
  try {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60 * 1000) return '刚刚';
    if (diff < 60 * 60 * 1000) return `${Math.floor(diff / (60 * 1000))}分钟前`;
    if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / (60 * 60 * 1000))}小时前`;
    if (diff < 7 * 24 * 60 * 60 * 1000) return `${Math.floor(diff / (24 * 60 * 60 * 1000))}天前`;
    
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (error) {
    return '时间未知';
  }
};

export const NoteMarker: React.FC = () => {
  const noteMarker = useLocationStore(state => state.noteMarker);
  
  if (!noteMarker) return null;
  
  return (
    <Marker 
      position={[noteMarker.latitude, noteMarker.longitude]} 
      icon={createNoteIcon()}
    >
      <Popup className="custom-note-popup">
        {/* 完全自定义的Popup内容，不依赖Leaflet默认结构 */}
        <div style={{
          width: '260px', // 缩小宽度
          background: 'white',
          borderRadius: '8px', // 缩小圆角
          overflow: 'hidden',
          boxShadow: '0 6px 20px rgba(99, 62, 62, 0.15)', // 缩小阴影
          fontFamily: 'system-ui, -apple-system, sans-serif',
          fontSize: '13px' // 整体字体缩小
        }}>
          {/* 标题区域 - 缩小 */}
          <div style={{
            background: 'linear-gradient(135deg, #869edeff, #b8a9a1)',
            color: 'white',
            padding: '14px 16px 12px 16px', // 缩小内边距
            position: 'relative'
          }}>
            <h3 style={{
              margin: 0,
              fontSize: '15px', // 缩小标题字体
              fontWeight: '600',
              lineHeight: '1.3',
              textShadow: '0 1px 2px rgba(0,0,0,0.1)',
              paddingRight: '60px' // 缩小右边距
            }}>
              {noteMarker.title}
            </h3>
            <div style={{
              position: 'absolute',
              top: '14px', // 调整位置
              right: '16px',
              background: 'rgba(227, 240, 227, 0.25)',
              padding: '3px 10px', // 缩小内边距
              borderRadius: '10px',
              fontSize: '11px', // 缩小字体
              fontWeight: '500',
              backdropFilter: 'blur(8px)'
            }}>
              {noteMarker.category}
            </div>
          </div>

          {/* 内容主体区域 - 缩小 */}
          <div style={{ 
            padding: '16px', // 缩小内边距
            maxHeight: '200px', // 缩小最大高度
            overflowY: 'auto'
          }}>
            {/* 标签区域 - 缩小 */}
            {noteMarker.tags && noteMarker.tags.length > 0 && (
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px', // 缩小间距
                marginBottom: '12px' // 缩小间距
              }}>
                {noteMarker.tags.map((tag, index) => (
                  <span key={index} style={{
                    background: '#f8f9fa',
                    color: '#4885baff',
                    padding: '4px 10px', // 缩小内边距
                    borderRadius: '14px',
                    fontSize: '11px', // 缩小字体
                    fontWeight: '500',
                    border: '1px solid #e9ecef'
                  }}>
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* 内容区域 - 缩小 */}
            {noteMarker.content && (
              <div style={{
                background: '#e0fbf1ff',
                padding: '12px', // 缩小内边距
                borderRadius: '6px',
                marginBottom: '12px', // 缩小间距
                borderLeft: '3px solid #b1e6ebff' // 缩小边框
              }}>
                <div style={{
                  fontSize: '13px', // 缩小字体
                  lineHeight: '1.5',
                  color: '#de7ad6ff',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word'
                }}>
                  {noteMarker.content}
                </div>
              </div>
            )}
          </div>

          {/* 底部元信息 - 缩小 */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '11px', // 缩小字体
            color: '#4d7190ff',
            padding: '12px 16px', // 缩小内边距
            borderTop: '1px solid #f1f3f4',
            background: '#fafbfc'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>📍</span>
              <span style={{ fontWeight: '500' }}>
                {noteMarker.latitude.toFixed(4)}, {noteMarker.longitude.toFixed(4)}
              </span>
            </div>
            
            {noteMarker.createdAt && (
              <span style={{ fontWeight: '500' }}>
                {formatTime(noteMarker.createdAt)}
              </span>
            )}
          </div>
        </div>

        {/* 彻底覆盖Leaflet默认样式 */}
        <style>
          {`
            .custom-note-popup .leaflet-popup-content-wrapper {
              background: transparent !important;
              box-shadow: none !important;
              border-radius: 0 !important;
              padding: 0 !important;
              margin: 0 !important;
            }
            .custom-note-popup .leaflet-popup-content {
              margin: 0 !important;
              padding: 0 !important;
              width: auto !important;
            }
            .custom-note-popup .leaflet-popup-tip {
              background: #c9bdb5 !important;
            }
            /* 自定义滚动条 - 缩小 */
            div::-webkit-scrollbar {
              width: 4px;
            }
            div::-webkit-scrollbar-track {
              background: #f5f5f5;
              border-radius: 2px;
            }
            div::-webkit-scrollbar-thumb {
              background: #c9bdb5;
              border-radius: 2px;
            }
            div::-webkit-scrollbar-thumb:hover {
              background: #b8a9a1;
            }
          `}
        </style>
      </Popup>
    </Marker>
  );
};